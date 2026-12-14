using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.Flight
{
    public class FlightCreateDto
    {
        [Required]
        public string FlightNumber { get; set; } = string.Empty;

        [Range(1, int.MaxValue)]
        public int OriginAirportID { get; set; }

        [Range(1, int.MaxValue)]
        public int DestinationAirportID { get; set; }

        [Range(1, int.MaxValue)]
        public int AircraftID { get; set; }

        [Required]
        public DateTime? DepartureTime { get; set; }

        [Required]
        public DateTime? ArrivalTime { get; set; }

        [Required]
        public string AirlineName { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        [Range(0, double.MaxValue)]
        public decimal BaggageAllowance { get; set; }

        public string? RefundPolicy { get; set; }
        public string? Gate { get; set; }
        public string? Status { get; set; }
    }

    public class FlightUpdateDto : FlightCreateDto
    {
    }

    public class FlightResponseDto
    {
        public int FlightID { get; set; }
        public string FlightNumber { get; set; } = string.Empty;
        public int OriginAirportID { get; set; }
        public string? OriginAirportName { get; set; }
        public string? OriginAirportCode { get; set; }
        public int DestinationAirportID { get; set; }
        public string? DestinationAirportName { get; set; }
        public string? DestinationAirportCode { get; set; }
        public int AircraftID { get; set; }
        public string? AircraftRegistrationNo { get; set; }
        public DateTime DepartureTime { get; set; }
        public DateTime ArrivalTime { get; set; }
        public string AirlineName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal BaggageAllowance { get; set; }
        public string? RefundPolicy { get; set; }
        public string? Gate { get; set; }
        public string? Status { get; set; }
        public int AvailableSeats { get; set; }
    }
}
