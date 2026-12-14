using System.Security.Claims; 
using FLYRA.DTOs.Passenger;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Authorization; 
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController,Route("api/[controller]"),Authorize]
public class PassengerController : ControllerBase
{
 private readonly IPassengerService _service; 
 public PassengerController(IPassengerService service)=>_service=service;
 [HttpGet]
 [Authorize(Policy="Bookings.Read")] 
 public async Task<IActionResult> GetAll()=>Ok(await _service.GetAllAsync());
 [HttpGet("{id:int}")] 
 public async Task<IActionResult> GetById(int id){if(User.FindFirstValue("user_type")=="Customer"){if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var cid))return Forbid();
            return Ok(await _service.GetByIdForCustomerAsync(id,cid));}if(!User.HasClaim("permission","Bookings.Read"))return Forbid();
            return Ok(await _service.GetByIdAsync(id));}
 [HttpPost] 
 public async Task<IActionResult> Create(PassengerCreateDto dto){if(User.FindFirstValue("user_type")=="Customer"){if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var cid))return Forbid();
            return Ok(await _service.CreateForCustomerAsync(dto,cid));}if(!User.HasClaim("permission","Bookings.Manage"))return Forbid();
        return Ok(await _service.CreateAsync(dto));}
 [HttpPut("{id:int}")]
 public async Task<IActionResult> Update(int id,PassengerUpdateDto dto){if(User.FindFirstValue("user_type")=="Customer"){if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var cid))return Forbid();
            return Ok(await _service.UpdateForCustomerAsync(id,dto,cid));}if(!User.HasClaim("permission","Bookings.Manage"))return Forbid();
            return Ok(await _service.UpdateAsync(id,dto));}
 [HttpDelete("{id:int}")]

public async Task<IActionResult> Delete(int id){if(User.FindFirstValue("user_type")=="Customer"){if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var cid))return Forbid();
            await _service.DeleteForCustomerAsync(id,cid);
            return NoContent();}if(!User.HasClaim("permission","Bookings.Manage"))return Forbid();
            await _service.DeleteAsync(id);return NoContent();}
}
