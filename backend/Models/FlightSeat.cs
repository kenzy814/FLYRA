
namespace FLYRA.Models
{
    public class FlightSeat
    {
        public int FlightSeatID { get; set; }

        public int FlightID { get; set; }

        public int AircraftSeatID { get; set; }

        public string SeatStatus { get; set; } = string.Empty;

        // Navigation Properties
        public Flight Flight { get; set; } = null!;

        public AircraftSeat AircraftSeat { get; set; } = null!;
    }
}
