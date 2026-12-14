
namespace FLYRA.Models
{
    public class Flight
    {
        public int FlightID { get; set; }

        public string FlightNumber { get; set; } = string.Empty;

        public int OriginAirportID { get; set; }

        public int DestinationAirportID { get; set; }

        public int AircraftID { get; set; }

        public DateTime DepartureTime { get; set; }

        public DateTime ArrivalTime { get; set; }

        public string AirlineName { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public decimal BaggageAllowance { get; set; }

        public string RefundPolicy { get; set; } = string.Empty;

        public string Gate { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;

        // Relationships

        public Airport OriginAirport { get; set; } = null!;

        public Airport DestinationAirport { get; set; } = null!;

        public Aircraft Aircraft { get; set; } = null!;

        public ICollection<FlightSeat> FlightSeats { get; set; }
             = new List<FlightSeat>();
    }
}

