
using FLYRA.DTOs.Customer;

namespace FLYRA.Services.Interfaces
{
    public interface ICustomerService
    {
        Task<IEnumerable<CustomerResponseDto>> GetAllAsync();
        Task<CustomerResponseDto> GetByIdAsync(int id);
        Task<CustomerResponseDto> CreateAsync(CustomerCreateDto dto);
        Task<CustomerResponseDto> UpdateAsync(int id, CustomerUpdateDto dto);
        Task DeleteAsync(int id);
    }
}
