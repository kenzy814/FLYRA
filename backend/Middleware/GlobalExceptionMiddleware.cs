using FLYRA.DTOs.Common;
using Microsoft.EntityFrameworkCore;
namespace FLYRA.Middleware;
public class GlobalExceptionMiddleware
{
 private readonly RequestDelegate _next; private readonly ILogger<GlobalExceptionMiddleware> _logger;
 public GlobalExceptionMiddleware(RequestDelegate next,ILogger<GlobalExceptionMiddleware> logger){_next=next;_logger=logger;}
 public async Task InvokeAsync(HttpContext context)
 {
  try{await _next(context);}catch(Exception ex)
  {
   if(context.Response.HasStarted)throw;
   _logger.LogError(ex,"Request failed: {Path}",context.Request.Path);context.Response.Clear();context.Response.ContentType="application/json";
   var (status,message)=ex switch
   {
    KeyNotFoundException=>(StatusCodes.Status404NotFound,ex.Message),
    UnauthorizedAccessException=>(StatusCodes.Status401Unauthorized,ex.Message),
    ArgumentException=>(StatusCodes.Status400BadRequest,ex.Message),
    InvalidOperationException=>(StatusCodes.Status409Conflict,ex.Message),
    DbUpdateException=>(StatusCodes.Status409Conflict,"The requested change conflicts with existing data."),
    _=>(StatusCodes.Status500InternalServerError,"An unexpected error occurred.")
   };
   context.Response.StatusCode=status;await context.Response.WriteAsJsonAsync(new ApiResponse<object>(false,message,null));
  }
 }
}
