using FLYRA.DTOs.Permission;
using FLYRA.Services.Interfaces; 
using Microsoft.AspNetCore.Authorization; 
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]"), Authorize(Roles="Admin")]
public class PermissionController : ControllerBase
{
 private readonly IPermissionService _service; 
 public PermissionController(IPermissionService service)=>_service=service;
 [HttpGet]
 public async Task<IActionResult> GetAll()=>Ok(await _service.GetAllAsync());
 [HttpPost] 
 public async Task<IActionResult> Create(PermissionCreateDto dto)=>Ok(await _service.CreateAsync(dto));
 [HttpDelete("{id:int}")] 
 public async Task<IActionResult> Delete(int id){await _service.DeleteAsync(id);return NoContent();}
}
