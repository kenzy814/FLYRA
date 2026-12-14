using FLYRA.DTOs.Employee; 
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Authorization; 
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]"), Authorize(Roles="Admin")]
public class EmployeeController : ControllerBase
{
 private readonly IEmployeeService _service; public EmployeeController(IEmployeeService service)=>_service=service;
 [HttpGet]
 public async Task<IActionResult> GetAll()=>Ok(await _service.GetAllAsync());
 [HttpGet("{id:int}")] 
 public async Task<IActionResult> GetById(int id)=>Ok(await _service.GetByIdAsync(id));
 [HttpPost]
 public async Task<IActionResult> Create(EmployeeCreateDto dto)=>Ok(await _service.CreateAsync(dto));
 [HttpPut("{id:int}")] 
 public async Task<IActionResult> Update(int id,EmployeeUpdateDto dto)=>Ok(await _service.UpdateAsync(id,dto));
 [HttpDelete("{id:int}")]
public async Task<IActionResult> Delete(int id){await _service.DeleteAsync(id);return NoContent();}
}
