namespace FLYRA.Models
{
    public class AircraftSeat
    {
        public int AircraftSeatID { get; set; }

        public int AircraftID { get; set; }

        public string SeatNumber { get; set; } = string.Empty;

        public string SeatClass { get; set; } = string.Empty;

        public string SeatType { get; set; } = string.Empty;

        public Aircraft Aircraft { get; set; } = null!;

        public ICollection<FlightSeat> FlightSeats { get; set; }
            = new List<FlightSeat>();
    }
}