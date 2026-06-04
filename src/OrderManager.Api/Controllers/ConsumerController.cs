using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace OrderManager.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(AuthenticationSchemes = "VaultAuth")]
public class ConsumerController : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = "VaultConsumerRead")]
    public IActionResult GetConsumerResponse()
    {
        var response = new ConsumerResponse(
            Id: Guid.NewGuid().ToString(),
            Message: "Consumer data retrieved successfully",
            Timestamp: DateTime.UtcNow
        );

        return Ok(response);
    }

    [HttpGet("secure")]
    [Authorize(Policy = "VaultConsumerAdmin")]
    public IActionResult GetSecureConsumerResponse()
    {
        var response = new ConsumerResponse(
            Id: Guid.NewGuid().ToString(),
            Message: "Secure consumer data - admin access granted",
            Timestamp: DateTime.UtcNow
        );

        return Ok(response);
    }
}

public record ConsumerResponse(string Id, string Message, DateTime Timestamp);
