
using FLYRA.DTOs.BookingPassenger;

namespace FLYRA.Services.Interfaces
{
    public interface IBookingPassengerService
    {
        Task<IEnumerable<BookingPassengerResponseDto>> GetAllAsync();
        Task<IEnumerable<BookingPassengerResponseDto>> GetForBookingAsync(int bookingId, int? customerId);
        Task<BookingPassengerResponseDto> GetByIdAsync(int id);
        Task<BookingPassengerResponseDto> GetByIdForCustomerAsync(int id, int customerId);
        Task<BookingPassengerResponseDto> CreateForCustomerAsync(BookingPassengerCreateDto dto, int customerId);
        Task<BookingPassengerResponseDto> UpdateForCustomerAsync(int id, BookingPassengerUpdateDto dto, int customerId);
        Task DeleteForCustomerAsync(int id, int customerId);
        Task<BookingPassengerResponseDto> CreateAsync(BookingPassengerCreateDto dto);
        Task<BookingPassengerResponseDto> UpdateAsync(int id, BookingPassengerUpdateDto dto);
        Task DeleteAsync(int id);
    }
}
