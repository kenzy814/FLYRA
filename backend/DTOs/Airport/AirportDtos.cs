using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.Airport
{
    public class AirportCreateDto
    {
        [Required]
        public string Code { get; set; } = string.Empty;

        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string City { get; set; } = string.Empty;

        [Required]
        public string Country { get; set; } = string.Empty;
    }

    public class AirportUpdateDto : AirportCreateDto
    {
    }

    public class AirportResponseDto
    {
        public int AirportID { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string Country { get; set; } = string.Empty;
    }
}
