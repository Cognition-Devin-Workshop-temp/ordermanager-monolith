using Microsoft.AspNetCore.Authorization;
using OrderManager.Api.Configuration;

namespace OrderManager.Api.Authentication;

public static class VaultServiceExtensions
{
    public static IServiceCollection AddVaultAuthentication(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.Configure<VaultSettings>(configuration.GetSection(VaultSettings.SectionName));

        services.AddAuthentication("VaultAuth")
            .AddScheme<VaultAuthenticationOptions, VaultAuthenticationHandler>("VaultAuth", null);

        services.AddAuthorization(options =>
        {
            options.AddPolicy("VaultConsumerRead", policy =>
                policy.AddRequirements(new VaultPolicyRequirement("consumer-read")));

            options.AddPolicy("VaultConsumerAdmin", policy =>
                policy.AddRequirements(new VaultPolicyRequirement("consumer-admin")));
        });

        services.AddSingleton<IAuthorizationHandler, VaultPolicyHandler>();

        return services;
    }
}
