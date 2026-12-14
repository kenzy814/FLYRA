using FLYRA.DTOs.Airport;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FLYRA.Controllers
{
    [Microsoft.AspNetCore.Authorization.Authorize(Policy = "Airports.Manage")]
    [Route("api/[controller]")]
    public class AirportController : BaseApiController
    {
        private readonly IAirportService _service;

        public AirportController(IAirportService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
            => await ExecuteAsync(() => _service.GetAllAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
            => await ExecuteAsync(() => _service.GetByIdAsync(id));

        [HttpPost]
        public async Task<IActionResult> Create(AirportCreateDto dto)
            => await ExecuteAsync(() => _service.CreateAsync(dto));

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, AirportUpdateDto dto)
            => await ExecuteAsync(() => _service.UpdateAsync(id, dto));

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
            => await ExecuteDeleteAsync(() => _service.DeleteAsync(id));
    }
}
