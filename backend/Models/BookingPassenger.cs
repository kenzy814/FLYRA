
namespace FLYRA.Models
{
    public class BookingPassenger
    {
        public int BookingPassengerID { get; set; }

        public int BookingID { get; set; }

        public int PassengerID { get; set; }

        public int FlightSeatID { get; set; }

        public decimal PassengerFare { get; set; }

        // Navigation Properties
        public Booking Booking { get; set; } = null!;

        public Passenger Passenger { get; set; } = null!;

        public FlightSeat FlightSeat { get; set; } = null!;
    }
}
