using FLYRA.DTOs.Permission; using FLYRA.Models; using FLYRA.Repositories.Interfaces; using FLYRA.Services.Interfaces; using Microsoft.EntityFrameworkCore;
namespace FLYRA.Services;
public class PermissionService : IPermissionService
{
 private readonly IGenericRepository<Permission> _permissions; private readonly IGenericRepository<RolePermission> _links;
 public PermissionService(IGenericRepository<Permission> permissions,IGenericRepository<RolePermission> links){_permissions=permissions;_links=links;}
 public async Task<IEnumerable<PermissionResponseDto>> GetAllAsync()=>await _permissions.Query().Select(x=>new PermissionResponseDto{PermissionID=x.PermissionID,PermissionCode=x.PermissionCode,Description=x.Description}).ToListAsync();
 public async Task<PermissionResponseDto> CreateAsync(PermissionCreateDto dto){if(await _permissions.Query().AnyAsync(x=>x.PermissionCode.ToLower()==dto.PermissionCode.Trim().ToLower()))throw new InvalidOperationException("Permission code already exists.");var x=new Permission{PermissionCode=dto.PermissionCode.Trim(),Description=dto.Description.Trim()};await _permissions.AddAsync(x);await _permissions.SaveChangesAsync();return new(){PermissionID=x.PermissionID,PermissionCode=x.PermissionCode,Description=x.Description};}
 public async Task DeleteAsync(int id){var x=await _permissions.GetByIdAsync(id)??throw new KeyNotFoundException("Permission not found.");var links=await _links.Query().Where(l=>l.PermissionID==id).ToListAsync();foreach(var link in links)_links.Delete(link);_permissions.Delete(x);await _permissions.SaveChangesAsync();}
}
