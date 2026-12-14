
using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.Aircraft
{
    public class AircraftCreateDto
    {
        [Required]
        public string RegistrationNo { get; set; } = string.Empty;

        [Required]
        public string Model { get; set; } = string.Empty;

        [Range(1, 1000)]
        public int TotalSeats { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public class AircraftUpdateDto : AircraftCreateDto
    {
    }

    public class AircraftResponseDto
    {
        public int AircraftID { get; set; }
        public string RegistrationNo { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public int TotalSeats { get; set; }
        public bool IsActive { get; set; }
    }
}
