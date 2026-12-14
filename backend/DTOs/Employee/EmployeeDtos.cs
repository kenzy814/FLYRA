using System.ComponentModel.DataAnnotations;
namespace FLYRA.DTOs.Employee;
public class EmployeeCreateDto
{
    [Required, EmailAddress, MaxLength(150)] public string Email { get; set; } = string.Empty;
    [Required, MaxLength(150)] public string FullName { get; set; } = string.Empty;
    [Required, MinLength(8)] public string Password { get; set; } = string.Empty;
    [Required, MaxLength(30)] public string PhoneNumber { get; set; } = string.Empty;
    [Range(1, int.MaxValue)] public int RoleID { get; set; }
}
public class EmployeeUpdateDto
{
    [Required, EmailAddress, MaxLength(150)] public string Email { get; set; } = string.Empty;
    [Required, MaxLength(150)] public string FullName { get; set; } = string.Empty;
    [Required, MaxLength(30)] public string PhoneNumber { get; set; } = string.Empty;
    [Range(1, int.MaxValue)] public int RoleID { get; set; }
    [Required] public string AccountStatus { get; set; } = "Active";
}
public class EmployeeResponseDto
{
    public int EmployeeID { get; set; } public string Email { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty; public string PhoneNumber { get; set; } = string.Empty;
    public int RoleID { get; set; } public string RoleName { get; set; } = string.Empty;
    public string AccountStatus { get; set; } = string.Empty; public DateTime CreatedAt { get; set; }
}
