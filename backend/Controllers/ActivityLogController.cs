using FLYRA.DTOs.ActivityLog; 
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]"), Authorize(Roles="Admin")]
public class ActivityLogController : ControllerBase
{
 private readonly IActivityLogService _service; public ActivityLogController(IActivityLogService service)=>_service=service;
 [HttpGet] 
 public async Task<IActionResult> GetAll()=>Ok(await _service.GetAllAsync());
 [HttpPost] 
 public async Task<IActionResult> Create(ActivityLogCreateDto dto)=>Ok(await _service.CreateAsync(dto));
}
