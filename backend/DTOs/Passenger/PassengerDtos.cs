
using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.Passenger
{
    public class PassengerCreateDto
    {
        [Required, MaxLength(150)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        public string PassportNumber { get; set; } = string.Empty;

        [Required]
        public DateTime DateOfBirth { get; set; }
    }

    public class PassengerUpdateDto : PassengerCreateDto
    {
    }

    public class PassengerResponseDto
    {
        public int PassengerID { get; set; }
        public int? CustomerID { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string PassportNumber { get; set; } = string.Empty;
        public DateTime DateOfBirth { get; set; }
    }
}
