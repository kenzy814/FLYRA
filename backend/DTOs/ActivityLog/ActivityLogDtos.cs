using System.ComponentModel.DataAnnotations;
namespace FLYRA.DTOs.ActivityLog;
public class ActivityLogCreateDto
{
    public int? EmployeeID { get; set; } public int? CustomerID { get; set; }
    [Required, MaxLength(150)] public string Action { get; set; } = string.Empty;
    [Required, MaxLength(100)] public string EntityName { get; set; } = string.Empty;
    public int EntityID { get; set; }
}
public class ActivityLogResponseDto
{
    public int ActivityLogID { get; set; } public int? EmployeeID { get; set; } public string? EmployeeName { get; set; }
    public int? CustomerID { get; set; } public string? CustomerName { get; set; }
    public string Action { get; set; } = string.Empty; public string EntityName { get; set; } = string.Empty;
    public int EntityID { get; set; } public DateTime CreatedAt { get; set; }
}
