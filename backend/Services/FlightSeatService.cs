using FLYRA.DTOs.FlightSeat;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace FLYRA.Services
{
    public class FlightSeatService : IFlightSeatService
    {
        private readonly IGenericRepository<FlightSeat> _repository;
        private readonly IGenericRepository<Flight> _flightRepository;
        private readonly IGenericRepository<AircraftSeat> _aircraftSeatRepository;
        private readonly IGenericRepository<BookingPassenger> _bookingPassengerRepository;

        public FlightSeatService(
            IGenericRepository<FlightSeat> repository,
            IGenericRepository<Flight> flightRepository,
            IGenericRepository<AircraftSeat> aircraftSeatRepository,
            IGenericRepository<BookingPassenger> bookingPassengerRepository)
        {
            _repository = repository;
            _flightRepository = flightRepository;
            _aircraftSeatRepository = aircraftSeatRepository;
            _bookingPassengerRepository = bookingPassengerRepository;
        }

        public async Task<IEnumerable<FlightSeatResponseDto>> GetAllAsync()
        {
            return await _repository.Query()
                .Include(s => s.Flight)
                .Include(s => s.AircraftSeat)
                .Select(s => new FlightSeatResponseDto
                {
                    FlightSeatID = s.FlightSeatID,
                    FlightID = s.FlightID,
                    FlightNumber = s.Flight.FlightNumber,
                    AircraftSeatID = s.AircraftSeatID,
                    SeatNumber = s.AircraftSeat.SeatNumber,
                    SeatStatus = s.SeatStatus
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<FlightSeatResponseDto>> GetAvailableForFlightAsync(int flightId)
        {
            if (await _flightRepository.GetByIdAsync(flightId) == null)
                throw new KeyNotFoundException("Flight not found.");
            return await _repository.Query()
                .Include(s => s.Flight)
                .Include(s => s.AircraftSeat)
                .Where(s => s.FlightID == flightId && s.SeatStatus == "Available")
                .OrderBy(s => s.AircraftSeat.SeatNumber)
                .Select(s => new FlightSeatResponseDto
                {
                    FlightSeatID = s.FlightSeatID,
                    FlightID = s.FlightID,
                    FlightNumber = s.Flight.FlightNumber,
                    AircraftSeatID = s.AircraftSeatID,
                    SeatNumber = s.AircraftSeat.SeatNumber,
                    SeatStatus = s.SeatStatus
                }).ToListAsync();
        }

        public async Task<FlightSeatResponseDto> GetByIdAsync(int id)
        {
            var seat = await _repository.Query()
                .Include(s => s.Flight)
                .Include(s => s.AircraftSeat)
                .FirstOrDefaultAsync(s => s.FlightSeatID == id);

            if (seat == null)
                throw new KeyNotFoundException("Flight seat not found.");

            return MapToDto(seat);
        }

        public async Task<FlightSeatResponseDto> CreateAsync(
            FlightSeatCreateDto dto)
        {
            var flight = await _flightRepository.GetByIdAsync(dto.FlightID);

            if (flight == null)
                throw new KeyNotFoundException("Flight not found.");

            var aircraftSeat = await _aircraftSeatRepository.GetByIdAsync(dto.AircraftSeatID);

            if (aircraftSeat == null)
                throw new KeyNotFoundException("Aircraft seat not found.");

            if (flight.AircraftID != aircraftSeat.AircraftID)
                throw new ArgumentException(
                    "The selected seat does not belong to the aircraft assigned to this flight.");

            var exists = await _repository.Query()
                .AnyAsync(s => s.FlightID == dto.FlightID
                            && s.AircraftSeatID == dto.AircraftSeatID);

            if (exists)
                throw new InvalidOperationException("This seat is already assigned to this flight.");

            var flightSeat = new FlightSeat
            {
                FlightID = dto.FlightID,
                AircraftSeatID = dto.AircraftSeatID,
                SeatStatus = dto.SeatStatus
            };

            await _repository.AddAsync(flightSeat);
            await _repository.SaveChangesAsync();

            return await GetByIdAsync(flightSeat.FlightSeatID);
        }

        public async Task<FlightSeatResponseDto> UpdateAsync(
            int id, FlightSeatUpdateDto dto)
        {
            var flightSeat = await _repository.GetByIdAsync(id);

            if (flightSeat == null)
                throw new KeyNotFoundException("Flight seat not found.");

            var flight = await _flightRepository.GetByIdAsync(dto.FlightID);

            if (flight == null)
                throw new KeyNotFoundException("Flight not found.");

            var aircraftSeat = await _aircraftSeatRepository.GetByIdAsync(dto.AircraftSeatID);

            if (aircraftSeat == null)
                throw new KeyNotFoundException("Aircraft seat not found.");

            if (flight.AircraftID != aircraftSeat.AircraftID)
                throw new ArgumentException(
                    "The selected seat does not belong to the aircraft assigned to this flight.");

            var exists = await _repository.Query()
                .AnyAsync(s => s.FlightID == dto.FlightID
                            && s.AircraftSeatID == dto.AircraftSeatID
                            && s.FlightSeatID != id);

            if (exists)
                throw new InvalidOperationException("This seat is already assigned to this flight.");

            var isBooked = await _bookingPassengerRepository.Query()
                .AnyAsync(bp => bp.FlightSeatID == id);

            if (isBooked &&
                (flightSeat.FlightID != dto.FlightID ||
                 flightSeat.AircraftSeatID != dto.AircraftSeatID))
            {
                throw new InvalidOperationException(
                    "Cannot change a seat that is already booked.");
            }

            flightSeat.FlightID = dto.FlightID;
            flightSeat.AircraftSeatID = dto.AircraftSeatID;
            flightSeat.SeatStatus = dto.SeatStatus;

            _repository.Update(flightSeat);
            await _repository.SaveChangesAsync();

            return await GetByIdAsync(id);
        }

        public async Task DeleteAsync(int id)
        {
            var flightSeat = await _repository.GetByIdAsync(id);

            if (flightSeat == null)
                throw new KeyNotFoundException("Flight seat not found.");

            var isBooked = await _bookingPassengerRepository.Query()
                .AnyAsync(bp => bp.FlightSeatID == id);

            if (isBooked)
                throw new InvalidOperationException("Cannot delete a booked seat.");

            _repository.Delete(flightSeat);
            await _repository.SaveChangesAsync();
        }

        private static FlightSeatResponseDto MapToDto(FlightSeat seat)
        {
            return new FlightSeatResponseDto
            {
                FlightSeatID = seat.FlightSeatID,
                FlightID = seat.FlightID,
                FlightNumber = seat.Flight?.FlightNumber,
                AircraftSeatID = seat.AircraftSeatID,
                SeatNumber = seat.AircraftSeat?.SeatNumber,
                SeatStatus = seat.SeatStatus
            };
        }
    }
}
