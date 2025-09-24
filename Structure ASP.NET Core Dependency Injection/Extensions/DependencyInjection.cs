using Scrutor;
using Structure_ASP.NET_Core_Dependency_Injection.Services;

namespace Structure_ASP.NET_Core_Dependency_Injection.Extensions
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            // Use Scrutor for automatic service registration with lifetime attributes
            services.Scan(s => s
                .FromAssembliesOf(typeof(IEmailService), typeof(IUserService), typeof(IUserRepository))
                .AddClasses(c => c.AssignableTo<IEmailService>())
                .AsImplementedInterfaces()
                .WithTransientLifetime()
                .AddClasses(c => c.AssignableTo<IUserService>())
                .AsImplementedInterfaces()
                .WithScopedLifetime()
                .AddClasses(c => c.AssignableTo<IUserRepository>())
                .AsImplementedInterfaces()
                .WithSingletonLifetime());

            // Register service factory manually as it doesn't follow the interface pattern
            services.AddSingleton<IServiceFactory, ServiceFactory>();

            return services;
        }
    }
}
