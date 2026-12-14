
namespace FLYRA.Models
{
    public class RolePermission
    {
        public int RoleID { get; set; }

        public int PermissionID { get; set; }

        // Navigation Properties
        public Role Role { get; set; } = null!;

        public Permission Permission { get; set; } = null!;
    }
}
