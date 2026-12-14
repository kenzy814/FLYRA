using FLYRA.DTOs.FlightSeat;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FLYRA.Controllers
{
    [Microsoft.AspNetCore.Authorization.Authorize(Policy = "Flights.Manage")]
    [Route("api/[controller]")]
    public class FlightSeatController : BaseApiController
    {
        private readonly IFlightSeatService _service;

        public FlightSeatController(IFlightSeatService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => await ExecuteAsync(() => _service.GetAllAsync());

        [Microsoft.AspNetCore.Authorization.AllowAnonymous]
        [HttpGet("flight/{flightId:int}/available")]
        public async Task<IActionResult> GetAvailableForFlight(int flightId)
            => await ExecuteAsync(() => _service.GetAvailableForFlightAsync(flightId));

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
            => await ExecuteAsync(() => _service.GetByIdAsync(id));

        [HttpPost]
        public async Task<IActionResult> Create(FlightSeatCreateDto dto)
            => await ExecuteAsync(() => _service.CreateAsync(dto));

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, FlightSeatUpdateDto dto)
            => await ExecuteAsync(() => _service.UpdateAsync(id, dto));

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
            => await ExecuteDeleteAsync(() => _service.DeleteAsync(id));
    }
}
