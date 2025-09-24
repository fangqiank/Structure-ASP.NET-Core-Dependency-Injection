using Microsoft.Extensions.DependencyInjection.Extensions;
using Structure_ASP.NET_Core_Dependency_Injection.Services;
using System.Reflection;

namespace Structure_ASP.NET_Core_Dependency_Injection.Extensions
{
    public static class EndpointExtension
    {
        public static IServiceCollection AddEndpointServices(
            this IServiceCollection services,
            Assembly assembly
            )
        {
            ServiceDescriptor[] serviceDescriptors = assembly
                .DefinedTypes
                .Where(t => t is { IsAbstract: false, IsInterface: false } &&
                    t.IsAssignableTo(typeof(IEndpoint)))
                .Select(t => ServiceDescriptor.Transient(typeof(IEndpoint), t))
                .ToArray();
            ;

            services.TryAddEnumerable(serviceDescriptors);

            return services;
        }

        public static IApplicationBuilder MapEndpoints(
            this WebApplication app,
            RouteGroupBuilder? routeGroupBuilder
            )
        {
            IEnumerable<IEndpoint> endpoints = app.Services.GetRequiredService<IEnumerable<IEndpoint>>();

            IEndpointRouteBuilder builder = routeGroupBuilder is null ? app : routeGroupBuilder;

            foreach (IEndpoint endpoint in endpoints)
            {
                endpoint.MapEndpoints(builder);
            }

            return app;
        }
    }
}
