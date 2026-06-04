using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace OrderManager.Api.Authentication;

public class VaultPolicyRequirement : IAuthorizationRequirement
{
    public string PolicyName { get; }

    public VaultPolicyRequirement(string policyName)
    {
        PolicyName = policyName;
    }
}

public class VaultPolicyHandler : AuthorizationHandler<VaultPolicyRequirement>
{
    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        VaultPolicyRequirement requirement)
    {
        var userPolicies = context.User.FindAll(ClaimTypes.Role).Select(c => c.Value);

        if (userPolicies.Contains(requirement.PolicyName) || userPolicies.Contains("root"))
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }
}
