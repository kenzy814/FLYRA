using System.Security.Claims;
using FLYRA.DTOs.Booking;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]"), Authorize]
public class BookingController : ControllerBase
{
    private readonly IBookingService _service;
    public BookingController(IBookingService service) => _service = service;

    [HttpGet]
    [Authorize(Policy = "Bookings.Read")]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("mine")]
    public async Task<IActionResult> GetMine()
    {
        if (User.FindFirstValue("user_type") != "Customer" || !int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var customerId)) return Forbid();
        return Ok(await _service.GetForCustomerAsync(customerId));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        if (User.FindFirstValue("user_type") == "Customer")
        {
            if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var customerId)) return Forbid();
            return Ok(await _service.GetByIdForCustomerAsync(id, customerId));
        }
        if (!User.HasClaim("permission", "Bookings.Read")) return Forbid();
        return Ok(await _service.GetByIdAsync(id));
    }

    [HttpPost]
    public async Task<IActionResult> Create(BookingCreateDto dto)
    {
        if (User.FindFirstValue("user_type") == "Customer")
        {
            if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var customerId)) return Forbid();
            dto.CustomerID = customerId;
        }
        else if (!User.HasClaim("permission", "Bookings.Manage")) return Forbid();
        return Ok(await _service.CreateAsync(dto));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, BookingUpdateDto dto)
    {
        if (User.FindFirstValue("user_type") == "Customer")
        {
            if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var customerId)) return Forbid();
            return Ok(await _service.UpdateForCustomerAsync(id, dto, customerId));
        }
        if (!User.HasClaim("permission", "Bookings.Manage")) return Forbid();
        return Ok(await _service.UpdateAsync(id, dto));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Policy = "Bookings.Manage")]
    public async Task<IActionResult> Delete(int id) { await _service.DeleteAsync(id); return NoContent(); }
}
