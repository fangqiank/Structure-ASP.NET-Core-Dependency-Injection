
using Microsoft.AspNetCore.Mvc;

namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public class Endpoint : IEndpoint
    {
        public void MapEndpoints(IEndpointRouteBuilder app)
        {
            // System info endpoint
            app.MapGet("/api/system/info", () =>
                new {
                    Application = "User Management System",
                    Version = "1.0.0",
                    Framework = ".NET 9",
                    Architecture = System.Runtime.InteropServices.RuntimeInformation.ProcessArchitecture,
                    Timestamp = DateTime.UtcNow
                })
                .WithName("GetSystemInfo")
                .WithTags("System");

            // Diagnostics endpoint
            app.MapGet("/api/system/diagnostics", async (IUserService userService, IEmailService emailService) =>
            {
                var users = await userService.GetAllUsersAsync();

                return new {
                    TotalUsers = users.Count,
                    EmailServiceType = emailService.GetType().Name,
                    UserServiceType = userService.GetType().Name,
                    Dependencies = new[] {
                        "IUserService -> UserService",
                        "IEmailService -> EmailService",
                        "IUserRepository -> UserRepository"
                    },
                    ScrutorEnabled = true,
                    AutoDiscoveryEnabled = true,
                    Timestamp = DateTime.UtcNow
                };
            })
            .WithName("GetDiagnostics")
            .WithTags("System");

            // Health check with more details
            app.MapGet("/api/health/detailed", (IUserRepository userRepository) =>
            {
                var isHealthy = userRepository != null;

                return Results.Json(new {
                    Status = isHealthy ? "Healthy" : "Unhealthy",
                    Timestamp = DateTime.UtcNow,
                    Services = new {
                        UserRepository = isHealthy ? "OK" : "Failed",
                        Database = "In-Memory",
                        AutoDiscovery = "Enabled"
                    },
                    Uptime = DateTime.UtcNow - DateTime.Today
                });
            })
            .WithName("GetDetailedHealth")
            .WithTags("Health");
        }
    }
}
