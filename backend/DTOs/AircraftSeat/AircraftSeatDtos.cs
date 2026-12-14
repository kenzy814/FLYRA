using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.AircraftSeat
{
    public class AircraftSeatCreateDto
    {
        [Range(1, int.MaxValue)]
        public int AircraftID { get; set; }

        [Required]
        public string SeatNumber { get; set; } = string.Empty;

        [Required]
        public string SeatClass { get; set; } = string.Empty;

        [Required]
        public string SeatType { get; set; } = string.Empty;
    }

    public class AircraftSeatUpdateDto : AircraftSeatCreateDto
    {
    }

    public class AircraftSeatResponseDto
    {
        public int AircraftSeatID { get; set; }
        public int AircraftID { get; set; }
        public string SeatNumber { get; set; } = string.Empty;
        public string SeatClass { get; set; } = string.Empty;
        public string SeatType { get; set; } = string.Empty;
        public string? AircraftRegistrationNo { get; set; }
    }
}
