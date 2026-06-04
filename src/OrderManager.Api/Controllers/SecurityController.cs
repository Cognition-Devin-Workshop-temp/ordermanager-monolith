using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderManager.Api.Security;

namespace OrderManager.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(AuthenticationSchemes = "VaultAuth", Policy = "VaultConsumerAdmin")]
public class SecurityController : ControllerBase
{
    private readonly VulnerabilityScanner _scanner;
    private readonly IWebHostEnvironment _environment;

    public SecurityController(VulnerabilityScanner scanner, IWebHostEnvironment environment)
    {
        _scanner = scanner;
        _environment = environment;
    }

    [HttpGet("scan")]
    public async Task<IActionResult> ScanVulnerabilities()
    {
        var projectPath = Path.Combine(_environment.ContentRootPath, "OrderManager.Api.csproj");
        var result = await _scanner.ScanDependenciesAsync(projectPath);

        return Ok(new
        {
            result.ScanTimestamp,
            result.IsSuccessful,
            result.TotalVulnerabilities,
            result.HasVulnerabilities,
            result.Vulnerabilities,
            result.ErrorMessage
        });
    }

    [HttpGet("health")]
    [AllowAnonymous]
    public IActionResult HealthCheck()
    {
        return Ok(new
        {
            status = "healthy",
            securityFeatures = new
            {
                inputValidation = true,
                vaultAuthentication = true,
                vulnerabilityScanning = true,
                sqlInjectionProtection = true,
                xssProtection = true,
                pathTraversalProtection = true
            },
            timestamp = DateTime.UtcNow
        });
    }
}
