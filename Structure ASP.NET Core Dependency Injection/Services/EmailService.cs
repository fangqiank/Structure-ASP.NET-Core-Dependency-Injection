
using Microsoft.Extensions.Logging;

namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public class EmailService : IEmailService, IDisposable
    {
        private readonly ILogger<EmailService> _logger;
        private readonly Guid _instanceId;
        private readonly DateTime _createdAt;
        private int _emailsSent;
        private string _lastRecipient;
        private readonly System.Text.StringBuilder _emailLog;

        public EmailService(ILogger<EmailService> logger)
        {
            _logger = logger;
            _instanceId = Guid.NewGuid();
            _createdAt = DateTime.UtcNow;
            _emailsSent = 0;
            _lastRecipient = string.Empty;
            _emailLog = new System.Text.StringBuilder();

            _logger.LogInformation("EmailService instance created: {Id}, InstanceGuid: {InstanceId}", GetHashCode(), _instanceId);
        }

        public Task SendNotificationAsync(string email, string message)
        {
            _emailsSent++;
            _lastRecipient = email;

            // Log this specific email operation
            var operationId = Guid.NewGuid();
            _emailLog.AppendLine($"[{DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}] Operation {operationId}: Notification to {email}");

            _logger.LogInformation("Instance {InstanceId} sending notification to {Email}: {Message} (Email #{EmailCount})",
                _instanceId, email, message, _emailsSent);

            // Simulate email sending with network-like delay
            return Task.Delay(new Random().Next(50, 200));
        }

        public Task SendWelcomeEmailAsync(string email, string userName)
        {
            _emailsSent++;
            _lastRecipient = email;

            // Log this specific email operation
            var operationId = Guid.NewGuid();
            _emailLog.AppendLine($"[{DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}] Operation {operationId}: Welcome email to {email} for user {userName}");

            _logger.LogInformation("Instance {InstanceId} sending welcome email to {Email} for user {UserName} (Email #{EmailCount})",
                _instanceId, email, userName, _emailsSent);

            // Simulate email sending with network-like delay
            return Task.Delay(new Random().Next(100, 300));
        }

        // Instance-specific information that shows why Transient is useful
        public string GetInstanceInfo()
        {
            return $"EmailService Instance {_instanceId}\n" +
                   $"Created: {_createdAt:yyyy-MM-dd HH:mm:ss}\n" +
                   $"Emails Sent: {_emailsSent}\n" +
                   $"Last Recipient: {_lastRecipient}\n" +
                   $"Uptime: {DateTime.UtcNow - _createdAt}";
        }

        public string GetEmailLog()
        {
            return _emailLog.ToString();
        }

        public void Dispose()
        {
            _logger.LogInformation("EmailService instance {InstanceId} being disposed. Sent {EmailCount} emails during its lifetime.",
                _instanceId, _emailsSent);

            _emailLog?.Clear();
        }
    }
}
