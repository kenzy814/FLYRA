using System.ComponentModel.DataAnnotations;
namespace FLYRA.DTOs.Permission;
public class PermissionCreateDto { [Required, MaxLength(100)] public string PermissionCode { get; set; } = string.Empty; [MaxLength(300)] public string Description { get; set; } = string.Empty; }
public class PermissionResponseDto { public int PermissionID { get; set; } public string PermissionCode { get; set; } = string.Empty; public string Description { get; set; } = string.Empty; }
