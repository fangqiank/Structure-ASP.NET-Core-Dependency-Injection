namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public interface IEmailService
    {
        Task SendWelcomeEmailAsync(string email, string userName);
        Task SendNotificationAsync(string email, string message);

        // Additional methods to demonstrate Transient lifecycle benefits
        string GetInstanceInfo();
        string GetEmailLog();
    }
}
