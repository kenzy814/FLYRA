using System.Security.Claims;
using FLYRA.DTOs.Notification;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]"), Authorize]
public class NotificationController : ControllerBase
{
 private readonly INotificationService _service; public NotificationController(INotificationService service)=>_service=service;
 [HttpGet("mine")] 
 public async Task<IActionResult> Mine(){if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var id))return Unauthorized();var type=User.FindFirstValue("user_type");return Ok(type=="Customer"?await _service.GetForCustomerAsync(id):await _service.GetForEmployeeAsync(id));}
 [HttpPost] 
 [Authorize(Policy="Notifications.Manage")] public async Task<IActionResult> Create(NotificationCreateDto dto)=>Ok(await _service.CreateAsync(dto));
 [HttpPatch("{id:int}/read")] 
 public async Task<IActionResult> MarkRead(int id){if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var userId))return Unauthorized();await _service.MarkReadAsync(id,userId,User.FindFirstValue("user_type")??string.Empty);return NoContent();}
 [HttpDelete("{id:int}")] 
 [Authorize(Roles="Admin")] public async Task<IActionResult> Delete(int id){await _service.DeleteAsync(id);return NoContent();}
}
