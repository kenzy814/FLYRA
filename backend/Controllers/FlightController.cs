using FLYRA.DTOs.Flight;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FLYRA.Controllers
{
    [Microsoft.AspNetCore.Authorization.Authorize(Policy = "Flights.Manage")]
    [Route("api/[controller]")]
    public class FlightController : BaseApiController
    {
        private readonly IFlightService _service;

        public FlightController(IFlightService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => await ExecuteAsync(() => _service.GetAllAsync());

        [Microsoft.AspNetCore.Authorization.AllowAnonymous]
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] string? originCode, [FromQuery] string? destinationCode, [FromQuery] DateTime? departureDate)
            => await ExecuteAsync(() => _service.SearchAsync(originCode, destinationCode, departureDate));

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
            => await ExecuteAsync(() => _service.GetByIdAsync(id));

        [HttpPost]
        public async Task<IActionResult> Create(FlightCreateDto dto)
            => await ExecuteAsync(() => _service.CreateAsync(dto));

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, FlightUpdateDto dto)
            => await ExecuteAsync(() => _service.UpdateAsync(id, dto));

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
            => await ExecuteDeleteAsync(() => _service.DeleteAsync(id));
    }
}
