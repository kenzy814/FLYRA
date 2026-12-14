
namespace FLYRA.Models
{
    public class Passenger
    {
        public int PassengerID { get; set; }

        public int? CustomerID { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string PassportNumber { get; set; } = string.Empty;

        public DateTime DateOfBirth { get; set; }

        public Customer? Customer { get; set; }

        // Navigation Property
        public ICollection<BookingPassenger> BookingPassengers { get; set; }
            = new List<BookingPassenger>();
    }
}
