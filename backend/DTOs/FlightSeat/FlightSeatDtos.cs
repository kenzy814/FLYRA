using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.FlightSeat
{
    public class FlightSeatCreateDto
    {
        [Range(1, int.MaxValue)]
        public int FlightID { get; set; }

        [Range(1, int.MaxValue)]
        public int AircraftSeatID { get; set; }

        [Required]
        public string SeatStatus { get; set; } = string.Empty;
    }

    public class FlightSeatUpdateDto : FlightSeatCreateDto
    {
    }

    public class FlightSeatResponseDto
    {
        public int FlightSeatID { get; set; }
        public int FlightID { get; set; }
        public string? FlightNumber { get; set; }
        public int AircraftSeatID { get; set; }
        public string? SeatNumber { get; set; }
        public string SeatStatus { get; set; } = string.Empty;
    }
}
