namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public interface IServiceFactory
    {
        IEmailService CreateEmailService();
        string GetServiceInfo();
    }
}
