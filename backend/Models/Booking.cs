
namespace FLYRA.Models
{
    public class Booking
    {
        public int BookingID { get; set; }

        public string BookingReference { get; set; } = string.Empty;

        public int CustomerID { get; set; }

        public int FlightID { get; set; }

        public decimal TotalPrice { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        // Navigation Properties
        public Customer Customer { get; set; } = null!;

        public Flight Flight { get; set; } = null!;

        public ICollection<Payment> Payments { get; set; } = new List<Payment>();

        public ICollection<BookingPassenger> BookingPassengers { get; set; }
            = new List<BookingPassenger>();
    }
}
