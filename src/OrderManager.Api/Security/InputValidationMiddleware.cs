using System.Text.RegularExpressions;

namespace OrderManager.Api.Security;

public partial class InputValidationMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<InputValidationMiddleware> _logger;

    public InputValidationMiddleware(RequestDelegate next, ILogger<InputValidationMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var validationResult = ValidateRequest(context.Request);

        if (!validationResult.IsValid)
        {
            _logger.LogWarning(
                "Request blocked due to input validation failure: {Reason} from {IP}",
                validationResult.Reason,
                context.Connection.RemoteIpAddress);

            context.Response.StatusCode = StatusCodes.Status400BadRequest;
            await context.Response.WriteAsJsonAsync(new
            {
                error = "Input validation failed",
                reason = validationResult.Reason,
                timestamp = DateTime.UtcNow
            });
            return;
        }

        await _next(context);
    }

    private static ValidationResult ValidateRequest(HttpRequest request)
    {
        foreach (var query in request.Query)
        {
            if (ContainsSqlInjection(query.Value.ToString()))
            {
                return ValidationResult.Failure($"Potential SQL injection detected in query parameter '{query.Key}'.");
            }

            if (ContainsXss(query.Value.ToString()))
            {
                return ValidationResult.Failure($"Potential XSS detected in query parameter '{query.Key}'.");
            }
        }

        foreach (var header in request.Headers)
        {
            if (header.Key.Equals("X-Vault-Token", StringComparison.OrdinalIgnoreCase))
                continue;

            if (ContainsXss(header.Value.ToString()))
            {
                return ValidationResult.Failure($"Potential XSS detected in header '{header.Key}'.");
            }
        }

        if (request.Path.HasValue && ContainsPathTraversal(request.Path.Value))
        {
            return ValidationResult.Failure("Potential path traversal detected.");
        }

        return ValidationResult.Success();
    }

    private static bool ContainsSqlInjection(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return false;

        return SqlInjectionPattern().IsMatch(input);
    }

    private static bool ContainsXss(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return false;

        return XssPattern().IsMatch(input);
    }

    private static bool ContainsPathTraversal(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return false;

        return PathTraversalPattern().IsMatch(input);
    }

    [GeneratedRegex(@"(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC|EXECUTE)\b\s)|(--|;|'|\bOR\b\s+\b\d+\b\s*=\s*\b\d+\b)", RegexOptions.IgnoreCase)]
    private static partial Regex SqlInjectionPattern();

    [GeneratedRegex(@"<\s*(script|iframe|object|embed|form|img\s+[^>]*onerror)[^>]*>|javascript\s*:", RegexOptions.IgnoreCase)]
    private static partial Regex XssPattern();

    [GeneratedRegex(@"\.\./|\.\.\\|%2e%2e%2f|%2e%2e/|\.%2e/|%2e\.\\/", RegexOptions.IgnoreCase)]
    private static partial Regex PathTraversalPattern();
}

public class ValidationResult
{
    public bool IsValid { get; private set; }
    public string? Reason { get; private set; }

    public static ValidationResult Success() => new() { IsValid = true };
    public static ValidationResult Failure(string reason) => new() { IsValid = false, Reason = reason };
}
