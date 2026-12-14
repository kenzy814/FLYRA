using FLYRA.DTOs.Aircraft;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace FLYRA.Controllers
{
    [Microsoft.AspNetCore.Authorization.Authorize(Policy = "Aircraft.Manage")]
    [Route("api/[controller]")]
    public class AircraftController : BaseApiController
    {
        private readonly IAircraftService _service;

        public AircraftController(IAircraftService service)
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
        public async Task<IActionResult> Create(AircraftCreateDto dto)
            => await ExecuteAsync(() => _service.CreateAsync(dto));

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, AircraftUpdateDto dto)
            => await ExecuteAsync(() => _service.UpdateAsync(id, dto));

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
            => await ExecuteDeleteAsync(() => _service.DeleteAsync(id));
    }
}
