
using FLYRA.DTOs.Airport;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace FLYRA.Services
{
    public class AirportService : IAirportService
    {
        private readonly IGenericRepository<Airport> _repository;
        private readonly IGenericRepository<Flight> _flightRepository;

        public AirportService(
            IGenericRepository<Airport> repository,
            IGenericRepository<Flight> flightRepository)
        {
            _repository = repository;
            _flightRepository = flightRepository;
        }

        public async Task<IEnumerable<AirportResponseDto>> GetAllAsync()
        {
            return await _repository.Query()
                .Select(a => new AirportResponseDto
                {
                    AirportID = a.AirportID,
                    Code = a.Code,
                    Name = a.Name,
                    City = a.City,
                    Country = a.Country
                })
                .ToListAsync();
        }

        public async Task<AirportResponseDto> GetByIdAsync(int id)
        {
            var airport = await _repository.GetByIdAsync(id);

            if (airport == null)
                throw new KeyNotFoundException("Airport not found.");

            return MapToDto(airport);
        }

        public async Task<AirportResponseDto> CreateAsync(AirportCreateDto dto)
        {
            var exists = await _repository.Query()
                .AnyAsync(a => a.Code == dto.Code);

            if (exists)
                throw new InvalidOperationException("Airport code already exists.");

            var airport = new Airport
            {
                Code = dto.Code,
                Name = dto.Name,
                City = dto.City,
                Country = dto.Country
            };

            await _repository.AddAsync(airport);
            await _repository.SaveChangesAsync();

            return MapToDto(airport);
        }

        public async Task<AirportResponseDto> UpdateAsync(
            int id, AirportUpdateDto dto)
        {
            var airport = await _repository.GetByIdAsync(id);

            if (airport == null)
                throw new KeyNotFoundException("Airport not found.");

            var exists = await _repository.Query()
                .AnyAsync(a => a.Code == dto.Code && a.AirportID != id);

            if (exists)
                throw new InvalidOperationException("Airport code already exists.");

            airport.Code = dto.Code;
            airport.Name = dto.Name;
            airport.City = dto.City;
            airport.Country = dto.Country;

            _repository.Update(airport);
            await _repository.SaveChangesAsync();

            return MapToDto(airport);
        }

        public async Task DeleteAsync(int id)
        {
            var airport = await _repository.GetByIdAsync(id);

            if (airport == null)
                throw new KeyNotFoundException("Airport not found.");

            var isUsed = await _flightRepository.Query()
                .AnyAsync(f => f.OriginAirportID == id
                            || f.DestinationAirportID == id);

            if (isUsed)
                throw new InvalidOperationException("Cannot delete an airport used by flights.");

            _repository.Delete(airport);
            await _repository.SaveChangesAsync();
        }

        private static AirportResponseDto MapToDto(Airport airport)
        {
            return new AirportResponseDto
            {
                AirportID = airport.AirportID,
                Code = airport.Code,
                Name = airport.Name,
                City = airport.City,
                Country = airport.Country
            };
        }
    }
}
