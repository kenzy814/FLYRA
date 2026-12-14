using FLYRA.DTOs.Aircraft;
using FLYRA.DTOs.AircraftSeat;
using FLYRA.DTOs.Airport;
using FLYRA.DTOs.Flight;
using FLYRA.DTOs.FlightSeat;

namespace FLYRA.Services.Interfaces
{
    public interface IAircraftService
    {
        Task<IEnumerable<AircraftResponseDto>> GetAllAsync();
        Task<AircraftResponseDto> GetByIdAsync(int id);
        Task<AircraftResponseDto> CreateAsync(AircraftCreateDto dto);
        Task<AircraftResponseDto> UpdateAsync(int id, AircraftUpdateDto dto);
        Task DeleteAsync(int id);
    }

    public interface IAircraftSeatService
    {
        Task<IEnumerable<AircraftSeatResponseDto>> GetAllAsync();
        Task<AircraftSeatResponseDto> GetByIdAsync(int id);
        Task<AircraftSeatResponseDto> CreateAsync(AircraftSeatCreateDto dto);
        Task<AircraftSeatResponseDto> UpdateAsync(int id, AircraftSeatUpdateDto dto);
        Task DeleteAsync(int id);
    }

    public interface IAirportService
    {
        Task<IEnumerable<AirportResponseDto>> GetAllAsync();
        Task<AirportResponseDto> GetByIdAsync(int id);
        Task<AirportResponseDto> CreateAsync(AirportCreateDto dto);
        Task<AirportResponseDto> UpdateAsync(int id, AirportUpdateDto dto);
        Task DeleteAsync(int id);
    }

    public interface IFlightService
    {
        Task<IEnumerable<FlightResponseDto>> GetAllAsync();
        Task<IEnumerable<FlightResponseDto>> SearchAsync(string? originCode, string? destinationCode, DateTime? departureDate);
        Task<FlightResponseDto> GetByIdAsync(int id);
        Task<FlightResponseDto> CreateAsync(FlightCreateDto dto);
        Task<FlightResponseDto> UpdateAsync(int id, FlightUpdateDto dto);
        Task DeleteAsync(int id);
    }

    public interface IFlightSeatService
    {
        Task<IEnumerable<FlightSeatResponseDto>> GetAllAsync();
        Task<IEnumerable<FlightSeatResponseDto>> GetAvailableForFlightAsync(int flightId);
        Task<FlightSeatResponseDto> GetByIdAsync(int id);
        Task<FlightSeatResponseDto> CreateAsync(FlightSeatCreateDto dto);
        Task<FlightSeatResponseDto> UpdateAsync(int id, FlightSeatUpdateDto dto);
        Task DeleteAsync(int id);
    }
}

