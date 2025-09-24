using Microsoft.AspNetCore.Mvc;
using Structure_ASP.NET_Core_Dependency_Injection.Services;

namespace Structure_ASP.NET_Core_Dependency_Injection.Endpoints
{
    public class AdminEndpoints : IEndpoint
    {
        public void MapEndpoints(IEndpointRouteBuilder app)
        {
            // Admin statistics endpoint
            app.MapGet("/api/admin/stats", async (IUserService userService, IUserRepository userRepository) =>
            {
                var users = await userService.GetAllUsersAsync();

                return new {
                    TotalUsers = users.Count,
                    UsersCreatedToday = users.Count(u => u.CreatedAt.Date == DateTime.Today),
                    UsersCreatedThisWeek = users.Count(u => u.CreatedAt >= DateTime.Today.AddDays(-7)),
                    MostRecentUser = users.OrderByDescending(u => u.CreatedAt).FirstOrDefault(),
                    RepositoryType = userRepository.GetType().Name,
                    SystemStatus = "All systems operational"
                };
            })
            .WithName("GetAdminStats")
            .WithTags("Admin");

            // Admin actions endpoint
            app.MapGet("/api/admin/actions", () =>
            {
                return new {
                    AvailableActions = new[] {
                        "View System Statistics",
                        "Monitor User Activity",
                        "Manage Service Lifetimes",
                        "View Dependency Injection Tree"
                    },
                    LastUpdated = DateTime.UtcNow
                };
            })
            .WithName("GetAdminActions")
            .WithTags("Admin");

            // Clear cache simulation
            app.MapPost("/api/admin/cache/clear", () =>
            {
                // Simulate cache clearing
                return Results.Ok(new {
                    Message = "Cache cleared successfully",
                    CacheSizeBefore = "2.4 MB",
                    CacheSizeAfter = "0 MB",
                    Timestamp = DateTime.UtcNow
                });
            })
            .WithName("ClearCache")
            .WithTags("Admin");
        }
    }
}