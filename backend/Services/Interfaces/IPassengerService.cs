
using FLYRA.DTOs.Passenger;

namespace FLYRA.Services.Interfaces
{
    public interface IPassengerService
    {
        Task<IEnumerable<PassengerResponseDto>> GetAllAsync();
        Task<PassengerResponseDto> GetByIdAsync(int id);
        Task<PassengerResponseDto> GetByIdForCustomerAsync(int id, int customerId);
        Task<PassengerResponseDto> CreateForCustomerAsync(PassengerCreateDto dto, int customerId);
        Task<PassengerResponseDto> UpdateForCustomerAsync(int id, PassengerUpdateDto dto, int customerId);
        Task DeleteForCustomerAsync(int id, int customerId);
        Task<PassengerResponseDto> CreateAsync(PassengerCreateDto dto);
        Task<PassengerResponseDto> UpdateAsync(int id, PassengerUpdateDto dto);
        Task DeleteAsync(int id);
    }
}
