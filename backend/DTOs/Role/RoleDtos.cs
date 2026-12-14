using System.ComponentModel.DataAnnotations;
namespace FLYRA.DTOs.Role;
public class RoleCreateDto { [Required, MaxLength(80)] public string RoleName { get; set; } = string.Empty; [MaxLength(300)] public string Description { get; set; } = string.Empty; }
public class RoleUpdateDto : RoleCreateDto { }
public class RoleResponseDto { public int RoleID { get; set; } public string RoleName { get; set; } = string.Empty; public string Description { get; set; } = string.Empty; public List<string> Permissions { get; set; } = new(); }
public class AssignPermissionsDto { public List<int> PermissionIDs { get; set; } = new(); }
