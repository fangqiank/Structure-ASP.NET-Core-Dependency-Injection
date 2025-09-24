namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public class ServiceFactory(
        IServiceProvider serviceProvider,
        ILogger<ServiceFactory> logger
        ) : IServiceFactory
    {
        public IEmailService CreateEmailService()
        {
            logger.LogInformation("Creating new EmailService instance via factory");
            return serviceProvider.GetRequiredService<IEmailService>();
        }

        public string GetServiceInfo()
        {
            return $"Factory created at: {DateTime.UtcNow}";
        }
    }
}
