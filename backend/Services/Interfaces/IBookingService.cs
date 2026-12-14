
using FLYRA.DTOs.Booking;

namespace FLYRA.Services.Interfaces
{
    public interface IBookingService
    {
        Task<IEnumerable<BookingResponseDto>> GetAllAsync();
        Task<IEnumerable<BookingResponseDto>> GetForCustomerAsync(int customerId);
        Task<BookingResponseDto> GetByIdForCustomerAsync(int id, int customerId);
        Task<BookingResponseDto> UpdateForCustomerAsync(int id, BookingUpdateDto dto, int customerId);
        Task<BookingResponseDto> GetByIdAsync(int id);
        Task<BookingResponseDto> CreateAsync(BookingCreateDto dto);
        Task<BookingResponseDto> UpdateAsync(int id, BookingUpdateDto dto);
        Task DeleteAsync(int id);
    }
}
