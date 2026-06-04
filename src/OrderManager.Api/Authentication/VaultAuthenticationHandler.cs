using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;
using VaultSharp;
using VaultSharp.V1.AuthMethods.Token;
using OrderManager.Api.Configuration;

namespace OrderManager.Api.Authentication;

public class VaultAuthenticationHandler : AuthenticationHandler<VaultAuthenticationOptions>
{
    private readonly VaultSettings _vaultSettings;

    public VaultAuthenticationHandler(
        IOptionsMonitor<VaultAuthenticationOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        IOptions<VaultSettings> vaultSettings)
        : base(options, logger, encoder)
    {
        _vaultSettings = vaultSettings.Value;
    }

    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.ContainsKey("X-Vault-Token"))
        {
            return AuthenticateResult.Fail("Missing X-Vault-Token header.");
        }

        var clientToken = Request.Headers["X-Vault-Token"].ToString();

        if (string.IsNullOrWhiteSpace(clientToken))
        {
            return AuthenticateResult.Fail("X-Vault-Token header is empty.");
        }

        try
        {
            var authMethod = new TokenAuthMethodInfo(clientToken);
            var vaultClientSettings = new VaultClientSettings(_vaultSettings.Address, authMethod);
            var vaultClient = new VaultClient(vaultClientSettings);

            var tokenInfo = await vaultClient.V1.Auth.Token.LookupSelfAsync();

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, tokenInfo.Data.Id),
                new(ClaimTypes.Name, tokenInfo.Data.DisplayName ?? "vault-user"),
                new("vault_token_accessor", tokenInfo.Data.Accessor ?? string.Empty)
            };

            if (tokenInfo.Data.Policies != null)
            {
                foreach (var policy in tokenInfo.Data.Policies)
                {
                    claims.Add(new Claim(ClaimTypes.Role, policy));
                }
            }

            var identity = new ClaimsIdentity(claims, Scheme.Name);
            var principal = new ClaimsPrincipal(identity);
            var ticket = new AuthenticationTicket(principal, Scheme.Name);

            return AuthenticateResult.Success(ticket);
        }
        catch (Exception ex)
        {
            Logger.LogWarning(ex, "Vault token validation failed.");
            return AuthenticateResult.Fail($"Vault token validation failed: {ex.Message}");
        }
    }
}

public class VaultAuthenticationOptions : AuthenticationSchemeOptions
{
}
