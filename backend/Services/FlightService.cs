using FLYRA.DTOs.Flight;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace FLYRA.Services
{
    public class FlightService : IFlightService
    {
        private readonly IGenericRepository<Flight> _repository;
        private readonly IGenericRepository<Aircraft> _aircraftRepository;
        private readonly IGenericRepository<Airport> _airportRepository;
        private readonly IGenericRepository<Booking> _bookingRepository;
        private readonly IGenericRepository<FlightSeat> _flightSeatRepository;
        private readonly IGenericRepository<AircraftSeat> _aircraftSeatRepository;

        public FlightService(
            IGenericRepository<Flight> repository,
            IGenericRepository<Aircraft> aircraftRepository,
            IGenericRepository<Airport> airportRepository,
            IGenericRepository<Booking> bookingRepository,
            IGenericRepository<FlightSeat> flightSeatRepository,
            IGenericRepository<AircraftSeat> aircraftSeatRepository)
        {
            _repository = repository;
            _aircraftRepository = aircraftRepository;
            _airportRepository = airportRepository;
            _bookingRepository = bookingRepository;
            _flightSeatRepository = flightSeatRepository;
            _aircraftSeatRepository = aircraftSeatRepository;
        }


        public async Task<IEnumerable<FlightResponseDto>> GetAllAsync()
        {
            var flights = await _repository.Query()
                .Include(f => f.Aircraft)
                .Include(f => f.OriginAirport)
                .Include(f => f.DestinationAirport)
                .ToListAsync();

            var results = flights.Select(MapToDto).ToList();
            foreach (var item in results)
                item.AvailableSeats = await _flightSeatRepository.Query().CountAsync(s => s.FlightID == item.FlightID && s.SeatStatus == "Available");
            return results;
        }


        public async Task<IEnumerable<FlightResponseDto>> SearchAsync(string? originCode, string? destinationCode, DateTime? departureDate)
        {
            var query = _repository.Query()
                .Include(f => f.OriginAirport)
                .Include(f => f.DestinationAirport)
                .Include(f => f.Aircraft)
                .Where(f => f.Status == "Scheduled" && f.DepartureTime > DateTime.UtcNow);
            if (!string.IsNullOrWhiteSpace(originCode))
                query = query.Where(f => f.OriginAirport.Code == originCode.Trim().ToUpper());
            if (!string.IsNullOrWhiteSpace(destinationCode))
                query = query.Where(f => f.DestinationAirport.Code == destinationCode.Trim().ToUpper());
            if (departureDate.HasValue)
            {
                var start = departureDate.Value.Date;
                var end = start.AddDays(1);
                query = query.Where(f => f.DepartureTime >= start && f.DepartureTime < end);
            }
            var flights = await query.OrderBy(f => f.DepartureTime).ToListAsync();
            var results = new List<FlightResponseDto>();
            foreach (var flight in flights)
            {
                var dto = MapToDto(flight);
                dto.AvailableSeats = await _flightSeatRepository.Query()
                    .CountAsync(s => s.FlightID == flight.FlightID && s.SeatStatus == "Available");
                results.Add(dto);
            }
            return results;
        }

        public async Task<FlightResponseDto> GetByIdAsync(int id)
        {
            var flight = await _repository.Query()
                .Include(f => f.Aircraft)
                .Include(f => f.OriginAirport)
                .Include(f => f.DestinationAirport)
                .FirstOrDefaultAsync(f => f.FlightID == id);

            if (flight == null)
                throw new KeyNotFoundException("Flight not found.");

            return MapToDto(flight);
        }

        public async Task<FlightResponseDto> CreateAsync(FlightCreateDto dto)
        {
            await ValidateFlightAsync(dto);

            var flight = new Flight
            {
                FlightNumber = dto.FlightNumber,
                OriginAirportID = dto.OriginAirportID,
                DestinationAirportID = dto.DestinationAirportID,
                AircraftID = dto.AircraftID,
                DepartureTime = dto.DepartureTime!.Value,
                ArrivalTime = dto.ArrivalTime!.Value,
                AirlineName = dto.AirlineName,
                Price = dto.Price,
                BaggageAllowance = dto.BaggageAllowance,
                RefundPolicy = dto.RefundPolicy,
                Gate = dto.Gate,
                Status = string.IsNullOrWhiteSpace(dto.Status) ? "Scheduled" : dto.Status
            };

            await _repository.AddAsync(flight);
            await _repository.SaveChangesAsync();

            var aircraftSeats = await _aircraftSeatRepository.Query()
                .Where(s => s.AircraftID == flight.AircraftID).ToListAsync();
            if (aircraftSeats.Count == 0)
                throw new InvalidOperationException("The selected aircraft has no configured seats. Add aircraft seats before creating a flight.");
            foreach (var aircraftSeat in aircraftSeats)
                await _flightSeatRepository.AddAsync(new FlightSeat
                {
                    FlightID = flight.FlightID,
                    AircraftSeatID = aircraftSeat.AircraftSeatID,
                    SeatStatus = "Available"
                });
            await _flightSeatRepository.SaveChangesAsync();

            return await GetByIdAsync(flight.FlightID);
        }

        public async Task<FlightResponseDto> UpdateAsync(
            int id, FlightUpdateDto dto)
        {
            var flight = await _repository.GetByIdAsync(id);

            if (flight == null)
                throw new KeyNotFoundException("Flight not found.");

            await ValidateFlightAsync(dto);
            if (flight.AircraftID != dto.AircraftID)
            {
                var hasBookings = await _bookingRepository.Query().AnyAsync(b => b.FlightID == id);
                if (hasBookings)
                    throw new InvalidOperationException("Cannot change the aircraft after bookings have been created.");
                var existingSeats = await _flightSeatRepository.Query().Where(s => s.FlightID == id).ToListAsync();
                foreach (var existingSeat in existingSeats) _flightSeatRepository.Delete(existingSeat);
                var newAircraftSeats = await _aircraftSeatRepository.Query().Where(s => s.AircraftID == dto.AircraftID).ToListAsync();
                if (newAircraftSeats.Count == 0)
                    throw new InvalidOperationException("The selected aircraft has no configured seats.");
                foreach (var aircraftSeat in newAircraftSeats)
                    await _flightSeatRepository.AddAsync(new FlightSeat { FlightID = id, AircraftSeatID = aircraftSeat.AircraftSeatID, SeatStatus = "Available" });
            }

            flight.FlightNumber = dto.FlightNumber;
            flight.OriginAirportID = dto.OriginAirportID;
            flight.DestinationAirportID = dto.DestinationAirportID;
            flight.AircraftID = dto.AircraftID;
            flight.DepartureTime = dto.DepartureTime!.Value;
            flight.ArrivalTime = dto.ArrivalTime!.Value;
            flight.AirlineName = dto.AirlineName;
            flight.Price = dto.Price;
            flight.BaggageAllowance = dto.BaggageAllowance;
            flight.RefundPolicy = dto.RefundPolicy;
            flight.Gate = dto.Gate;
            flight.Status = dto.Status;

            _repository.Update(flight);
            await _repository.SaveChangesAsync();
            await _flightSeatRepository.SaveChangesAsync();

            return await GetByIdAsync(id);
        }

        public async Task DeleteAsync(int id)
        {
            var flight = await _repository.GetByIdAsync(id);

            if (flight == null)
                throw new KeyNotFoundException("Flight not found.");

            var hasBookings = await _bookingRepository.Query()
                .AnyAsync(b => b.FlightID == id);

            var hasSeats = await _flightSeatRepository.Query()
                .AnyAsync(s => s.FlightID == id);

            if (hasBookings || hasSeats)
                throw new InvalidOperationException(
                    "Cannot delete a flight that has bookings or assigned seats.");

            _repository.Delete(flight);
            await _repository.SaveChangesAsync();
        }

        private async Task ValidateFlightAsync(FlightCreateDto dto)
        {
            if (dto.DepartureTime == null || dto.ArrivalTime == null)
                throw new ArgumentException("Departure and arrival times are required.");

            if (dto.DepartureTime >= dto.ArrivalTime)
                throw new ArgumentException("Arrival time must be after departure time.");

            if (dto.OriginAirportID == dto.DestinationAirportID)
                throw new ArgumentException("Origin and destination airports must be different.");

            var aircraft = await _aircraftRepository.GetByIdAsync(dto.AircraftID);

            if (aircraft == null)
                throw new KeyNotFoundException("Aircraft not found.");

            if (!aircraft.IsActive)
                throw new InvalidOperationException("Selected aircraft is not active.");

            var configuredSeatCount = await _aircraftSeatRepository.Query().CountAsync(s => s.AircraftID == dto.AircraftID);
            if (configuredSeatCount == 0)
                throw new InvalidOperationException("The selected aircraft has no configured seats. Add aircraft seats before creating a flight.");

            var origin = await _airportRepository.GetByIdAsync(dto.OriginAirportID);
            if (origin == null)
                throw new KeyNotFoundException("Origin airport not found.");

            var destination = await _airportRepository.GetByIdAsync(dto.DestinationAirportID);
            if (destination == null)
                throw new KeyNotFoundException("Destination airport not found.");
        }

        private static FlightResponseDto MapToDto(Flight flight)
        {
            return new FlightResponseDto
            {
                FlightID = flight.FlightID,
                FlightNumber = flight.FlightNumber,
                OriginAirportID = flight.OriginAirportID,
                OriginAirportName = flight.OriginAirport?.Name,
                OriginAirportCode = flight.OriginAirport?.Code,
                DestinationAirportID = flight.DestinationAirportID,
                DestinationAirportName = flight.DestinationAirport?.Name,
                DestinationAirportCode = flight.DestinationAirport?.Code,
                AircraftID = flight.AircraftID,
                AircraftRegistrationNo = flight.Aircraft?.RegistrationNo,
                DepartureTime = flight.DepartureTime,
                ArrivalTime = flight.ArrivalTime,
                AirlineName = flight.AirlineName,
                Price = flight.Price,
                BaggageAllowance = flight.BaggageAllowance,
                RefundPolicy = flight.RefundPolicy,
                Gate = flight.Gate,
                Status = flight.Status,
                AvailableSeats = 0
            };
        }
    }
}
