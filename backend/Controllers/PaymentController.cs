using System.Security.Claims;
using FLYRA.DTOs.Payment; 
using FLYRA.Services.Interfaces; 
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController,Route("api/[controller]"),Authorize]
public class PaymentController : ControllerBase
{
 private readonly IPaymentService _service; 
    public PaymentController(IPaymentService service)=>_service=service;
 [HttpGet]
 [Authorize(Policy="Payments.Read")] public async Task<IActionResult> GetAll()=>Ok(await _service.GetAllAsync());
 [HttpGet("mine")]
 public async Task<IActionResult> Mine(){if(User.FindFirstValue("user_type")!="Customer"||!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var id))return Forbid();
        return Ok(await _service.GetForCustomerAsync(id));}
 [HttpPost] 
  public async Task<IActionResult> Create(PaymentCreateDto dto){if(User.FindFirstValue("user_type")!="Customer"||!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var id))return Forbid();
        return Ok(await _service.CreateAsync(dto,id));}
 [HttpPatch("{id:int}/status")]
 [Authorize(Policy="Refunds.Manage")] public async Task<IActionResult> UpdateStatus(int id,PaymentStatusUpdateDto dto)=>Ok(await _service.UpdateStatusAsync(id,dto));
}
