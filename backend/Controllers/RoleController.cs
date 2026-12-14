using FLYRA.DTOs.Role; 
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Authorization; 
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]"), Authorize(Roles="Admin")]
public class RoleController : ControllerBase
{
 private readonly IRoleService _service;
 public RoleController(IRoleService service)=>_service=service;
 [HttpGet] 
 public async Task<IActionResult> GetAll()=>Ok(await _service.GetAllAsync());
 [HttpGet("{id:int}")] 
 public async Task<IActionResult> GetById(int id)=>Ok(await _service.GetByIdAsync(id));
 [HttpPost]
 public async Task<IActionResult> Create(RoleCreateDto dto)=>Ok(await _service.CreateAsync(dto));
 [HttpPut("{id:int}")] 
 public async Task<IActionResult> Update(int id,RoleUpdateDto dto)=>Ok(await _service.UpdateAsync(id,dto));
 [HttpPut("{id:int}/permissions")] 
 public async Task<IActionResult> AssignPermissions(int id,AssignPermissionsDto dto){await _service.AssignPermissionsAsync(id,dto);
        return NoContent();}
 [HttpDelete("{id:int}")] 
 public async Task<IActionResult> Delete(int id){await _service.DeleteAsync(id);
        return NoContent();}
}
