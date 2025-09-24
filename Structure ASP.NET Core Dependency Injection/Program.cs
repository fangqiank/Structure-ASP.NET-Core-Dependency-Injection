using Structure_ASP.NET_Core_Dependency_Injection;
using Structure_ASP.NET_Core_Dependency_Injection.Extensions;
using Structure_ASP.NET_Core_Dependency_Injection.Services;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.UseUrls("http://localhost:7000;https://localhost:7001");

builder.Services.AddOpenApi();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddControllersWithViews();

// Register all application services using Scrutor
builder.Services.AddApplicationServices();

// Register endpoint services for automatic endpoint discovery
builder.Services.AddEndpointServices(typeof(Program).Assembly);

builder.Services.Configure<AppSettings>(
    builder.Configuration.GetSection("AppSettings"));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowAll");

// Comment out HTTPS redirection for development to allow HTTP access
// app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseRouting();
app.UseAuthorization();

app.MapControllers();

app.MapGet("/health", () => new { status = "Healthy", timestamp = DateTime.UtcNow });

app.MapGet("/service-info", (HttpContext context) =>
{
    var serviceProvider = context.RequestServices;
    var logger = serviceProvider.GetRequiredService<ILogger<Program>>();

    var emailService1 = serviceProvider.GetRequiredService<IEmailService>();
    var emailService2 = serviceProvider.GetRequiredService<IEmailService>();

    var userService1 = serviceProvider.GetRequiredService<IUserService>();
    var userService2 = serviceProvider.GetRequiredService<IUserService>();

    var userRepo1 = serviceProvider.GetRequiredService<IUserRepository>();
    var userRepo2 = serviceProvider.GetRequiredService<IUserRepository>();

    return new
    {
        transientServicesSameInstance = ReferenceEquals(emailService1, emailService2),
        scopedServicesSameInstance = ReferenceEquals(userService1, userService2),
        singletonServicesSameInstance = ReferenceEquals(userRepo1, userRepo2),
        message = "Check the console logs to see service instance creation",
        timestamp = DateTime.UtcNow
    };
});

// Users API endpoints - using dependency injection with async/await
app.MapGet("/api/users", async (IUserService userService) =>
{
    var users = await userService.GetAllUsersAsync();
    return Results.Ok(users);
});

app.MapGet("/api/users/{id}", async (int id, IUserService userService) =>
{
    var user = await userService.GetUserAsync(id);
    return user is not null ? Results.Ok(user) : Results.NotFound();
});

app.MapPost("/api/users", async (CreateUserRequest request, IUserService userService) =>
{
    if (string.IsNullOrWhiteSpace(request.Name) || string.IsNullOrWhiteSpace(request.Email))
    {
        return Results.BadRequest("Name and email are required");
    }

    var user = await userService.CreateUserAsync(request.Name, request.Email);
    return Results.Created($"/api/users/{user.Id}", user);
});

app.MapDelete("/api/users/{id}", async (int id, IUserService userService) =>
{
    var success = await userService.DeleteUserAsync(id);
    return success ? Results.NoContent() : Results.NotFound();
});

// Email service demonstration endpoint - shows Transient lifecycle
app.MapGet("/api/email-demo", async (IEmailService emailService, IEmailService emailService2) =>
{
    // Send an email with the first instance
    await emailService.SendNotificationAsync("demo@example.com", "This is a demo email from instance 1");

    // Get instance information to show they are different instances
    var instance1Info = emailService.GetInstanceInfo();
    var instance2Info = emailService2.GetInstanceInfo();
    var instance1Log = emailService.GetEmailLog();
    var instance2Log = emailService2.GetEmailLog();

    return new
    {
        Instance1 = instance1Info,
        Instance2 = instance2Info,
        AreSameInstance = ReferenceEquals(emailService, emailService2),
        Instance1Log = instance1Log,
        Instance2Log = instance2Log,
        Message = "Transient services create new instances each time they're requested"
    };
});

// Map all registered endpoints automatically
app.MapEndpoints(null);

app.MapFallbackToFile("index.html");

app.Run();

public record CreateUserRequest(string Name, string Email);