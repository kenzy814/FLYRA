
using Microsoft.AspNetCore.Mvc;
using FLYRA.DTOs.Common;

namespace FLYRA.Controllers
{
    [ApiController]
    public class BaseApiController : ControllerBase
    {
        protected async Task<IActionResult> ExecuteAsync<T>(
            Func<Task<T>> action)
        {
            try
            {
                var result = await action();

                return Ok(new ApiResponse<T>(
                    true,
                    "Operation completed successfully",
                    result
                ));
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    ex.Message,
                    null
                ));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    ex.Message,
                    null
                ));
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new ApiResponse<object>(
                    false,
                    ex.Message,
                    null
                ));
            }
        }

        protected async Task<IActionResult> ExecuteDeleteAsync(
            Func<Task> action)
        {
            try
            {
                await action();

                return Ok(new ApiResponse<object>(
                    true,
                    "Deleted successfully",
                    null
                ));
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new ApiResponse<object>(
                    false,
                    ex.Message,
                    null
                ));
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new ApiResponse<object>(
                    false,
                    ex.Message,
                    null
                ));
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new ApiResponse<object>(
                    false,
                    ex.Message,
                    null
                ));
            }
        }
    }
}
