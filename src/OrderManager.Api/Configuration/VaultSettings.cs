namespace OrderManager.Api.Configuration;

public class VaultSettings
{
    public const string SectionName = "Vault";

    public string Address { get; set; } = "http://127.0.0.1:8200";
    public string Token { get; set; } = string.Empty;
    public string SecretPath { get; set; } = "secret/data/ordermanager";
    public string AuthMethod { get; set; } = "token";
}
