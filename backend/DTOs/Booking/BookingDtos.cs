
using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.Booking
{
    public class BookingCreateDto
    {
        [Range(1, int.MaxValue)]
        public int CustomerID { get; set; }

        [Range(1, int.MaxValue)]
        public int FlightID { get; set; }
    }

    public class BookingUpdateDto
    {
        [Required]
        public string Status { get; set; } = string.Empty;
    }

    public class BookingResponseDto
    {
        public int BookingID { get; set; }
        public string BookingReference { get; set; } = string.Empty;
        public int CustomerID { get; set; }
        public string? CustomerName { get; set; }
        public int FlightID { get; set; }
        public string? FlightNumber { get; set; }
        public decimal TotalPrice { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}
