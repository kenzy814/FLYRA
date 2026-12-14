
namespace FLYRA.Models
{
    public class Permission
    {
        public int PermissionID { get; set; }

        public string PermissionCode { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        // Navigation Property
        public ICollection<RolePermission> RolePermissions { get; set; }
            = new List<RolePermission>();
    }
}
