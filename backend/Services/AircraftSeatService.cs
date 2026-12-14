using FLYRA.DTOs.AircraftSeat;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace FLYRA.Services
{
    public class AircraftSeatService : IAircraftSeatService
    {
        private readonly IGenericRepository<AircraftSeat> _repository;
        private readonly IGenericRepository<Aircraft> _aircraftRepository;
        private readonly IGenericRepository<FlightSeat> _flightSeatRepository;

        public AircraftSeatService(
            IGenericRepository<AircraftSeat> repository,
            IGenericRepository<Aircraft> aircraftRepository,
            IGenericRepository<FlightSeat> flightSeatRepository)
        {
            _repository = repository;
            _aircraftRepository = aircraftRepository;
            _flightSeatRepository = flightSeatRepository;
        }

        public async Task<IEnumerable<AircraftSeatResponseDto>> GetAllAsync()
        {
            return await _repository.Query()
                .Include(s => s.Aircraft)
                .Select(s => new AircraftSeatResponseDto
                {
                    AircraftSeatID = s.AircraftSeatID,
                    AircraftID = s.AircraftID,
                    SeatNumber = s.SeatNumber,
                    SeatClass = s.SeatClass,
                    SeatType = s.SeatType,
                    AircraftRegistrationNo = s.Aircraft.RegistrationNo
                })
                .ToListAsync();
        }

        public async Task<AircraftSeatResponseDto> GetByIdAsync(int id)
        {
            var seat = await _repository.Query()
                .Include(s => s.Aircraft)
                .FirstOrDefaultAsync(s => s.AircraftSeatID == id);

            if (seat == null)
                throw new KeyNotFoundException("Aircraft seat not found.");

            return MapToDto(seat);
        }

        public async Task<AircraftSeatResponseDto> CreateAsync(
            AircraftSeatCreateDto dto)
        {
            var aircraft = await _aircraftRepository.GetByIdAsync(dto.AircraftID);

            if (aircraft == null)
                throw new KeyNotFoundException("Aircraft not found.");

            var exists = await _repository.Query()
                .AnyAsync(s => s.AircraftID == dto.AircraftID
                            && s.SeatNumber == dto.SeatNumber);

            if (exists)
                throw new InvalidOperationException("Seat number already exists for this aircraft.");

            var seat = new AircraftSeat
            {
                AircraftID = dto.AircraftID,
                SeatNumber = dto.SeatNumber,
                SeatClass = dto.SeatClass,
                SeatType = dto.SeatType
            };

            await _repository.AddAsync(seat);
            await _repository.SaveChangesAsync();

            seat.Aircraft = aircraft;
            return MapToDto(seat);
        }

        public async Task<AircraftSeatResponseDto> UpdateAsync(
            int id, AircraftSeatUpdateDto dto)
        {
            var seat = await _repository.GetByIdAsync(id);

            if (seat == null)
                throw new KeyNotFoundException("Aircraft seat not found.");

            var aircraft = await _aircraftRepository.GetByIdAsync(dto.AircraftID);

            if (aircraft == null)
                throw new KeyNotFoundException("Aircraft not found.");

            var exists = await _repository.Query()
                .AnyAsync(s => s.AircraftID == dto.AircraftID
                            && s.SeatNumber == dto.SeatNumber
                            && s.AircraftSeatID != id);

            if (exists)
                throw new InvalidOperationException("Seat number already exists for this aircraft.");

            var isUsed = await _flightSeatRepository.Query()
                .AnyAsync(fs => fs.AircraftSeatID == id);

            if (isUsed && seat.AircraftID != dto.AircraftID)
                throw new InvalidOperationException("Cannot move a seat that is already assigned to a flight.");

            seat.AircraftID = dto.AircraftID;
            seat.SeatNumber = dto.SeatNumber;
            seat.SeatClass = dto.SeatClass;
            seat.SeatType = dto.SeatType;

            _repository.Update(seat);
            await _repository.SaveChangesAsync();

            seat.Aircraft = aircraft;
            return MapToDto(seat);
        }

        public async Task DeleteAsync(int id)
        {
            var seat = await _repository.GetByIdAsync(id);

            if (seat == null)
                throw new KeyNotFoundException("Aircraft seat not found.");

            var isUsed = await _flightSeatRepository.Query()
                .AnyAsync(fs => fs.AircraftSeatID == id);

            if (isUsed)
                throw new InvalidOperationException("Cannot delete a seat assigned to a flight.");

            _repository.Delete(seat);
            await _repository.SaveChangesAsync();
        }

        private static AircraftSeatResponseDto MapToDto(AircraftSeat seat)
        {
            return new AircraftSeatResponseDto
            {
                AircraftSeatID = seat.AircraftSeatID,
                AircraftID = seat.AircraftID,
                SeatNumber = seat.SeatNumber,
                SeatClass = seat.SeatClass,
                SeatType = seat.SeatType,
                AircraftRegistrationNo = seat.Aircraft?.RegistrationNo
            };
        }
    }
}
