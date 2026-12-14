using FLYRA.DTOs.Aircraft;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace FLYRA.Services
{
    public class AircraftService : IAircraftService
    {
        private readonly IGenericRepository<Aircraft> _repository;
        private readonly IGenericRepository<AircraftSeat> _seatRepository;
        private readonly IGenericRepository<Flight> _flightRepository;

        public AircraftService(
            IGenericRepository<Aircraft> repository,
            IGenericRepository<AircraftSeat> seatRepository,
            IGenericRepository<Flight> flightRepository)
        {
            _repository = repository;
            _seatRepository = seatRepository;
            _flightRepository = flightRepository;
        }

        public async Task<IEnumerable<AircraftResponseDto>> GetAllAsync()
        {
            return await _repository.Query()
                .Select(a => new AircraftResponseDto
                {
                    AircraftID = a.AircraftID,
                    RegistrationNo = a.RegistrationNo,
                    Model = a.Model,
                    TotalSeats = a.TotalSeats,
                    IsActive = a.IsActive
                })
                .ToListAsync();
        }

        public async Task<AircraftResponseDto> GetByIdAsync(int id)
        {
            var aircraft = await _repository.GetByIdAsync(id);

            if (aircraft == null)
                throw new KeyNotFoundException("Aircraft not found.");

            return MapToDto(aircraft);
        }

        public async Task<AircraftResponseDto> CreateAsync(AircraftCreateDto dto)
        {
            var exists = await _repository.Query()
                .AnyAsync(a => a.RegistrationNo == dto.RegistrationNo);

            if (exists)
                throw new InvalidOperationException("Registration number already exists.");

            var aircraft = new Aircraft
            {
                RegistrationNo = dto.RegistrationNo,
                Model = dto.Model,
                TotalSeats = dto.TotalSeats,
                IsActive = dto.IsActive
            };

            await _repository.AddAsync(aircraft);
            await _repository.SaveChangesAsync();

            return MapToDto(aircraft);
        }

        public async Task<AircraftResponseDto> UpdateAsync(
            int id, AircraftUpdateDto dto)
        {
            var aircraft = await _repository.GetByIdAsync(id);

            if (aircraft == null)
                throw new KeyNotFoundException("Aircraft not found.");

            var exists = await _repository.Query()
                .AnyAsync(a => a.RegistrationNo == dto.RegistrationNo
                            && a.AircraftID != id);

            if (exists)
                throw new InvalidOperationException("Registration number already exists.");

            aircraft.RegistrationNo = dto.RegistrationNo;
            aircraft.Model = dto.Model;
            aircraft.TotalSeats = dto.TotalSeats;
            aircraft.IsActive = dto.IsActive;

            _repository.Update(aircraft);
            await _repository.SaveChangesAsync();

            return MapToDto(aircraft);
        }

        public async Task DeleteAsync(int id)
        {
            var aircraft = await _repository.GetByIdAsync(id);

            if (aircraft == null)
                throw new KeyNotFoundException("Aircraft not found.");

            var hasSeats = await _seatRepository.Query()
                .AnyAsync(s => s.AircraftID == id);

            var hasFlights = await _flightRepository.Query()
                .AnyAsync(f => f.AircraftID == id);

            if (hasSeats || hasFlights)
                throw new InvalidOperationException(
                    "Cannot delete aircraft because it is used by seats or flights.");

            _repository.Delete(aircraft);
            await _repository.SaveChangesAsync();
        }

        private static AircraftResponseDto MapToDto(Aircraft aircraft)
        {
            return new AircraftResponseDto
            {
                AircraftID = aircraft.AircraftID,
                RegistrationNo = aircraft.RegistrationNo,
                Model = aircraft.Model,
                TotalSeats = aircraft.TotalSeats,
                IsActive = aircraft.IsActive
            };
        }
    }
}
