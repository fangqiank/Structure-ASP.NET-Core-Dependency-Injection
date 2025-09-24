using Structure_ASP.NET_Core_Dependency_Injection.Services;

namespace Structure_ASP.NET_Core_Dependency_Injection.Extensions
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            // Register application services with appropriate lifetimes
            services.AddTransient<IEmailService, EmailService>(); // // Transient: New instance every time
            services.AddScoped<IUserService, UserService>();     // Scoped: one instance per request
            services.AddSingleton<IUserRepository, UserRepository>(); // Singleton: one instance for application lifetime
            
            return services;
        }
    }
}
