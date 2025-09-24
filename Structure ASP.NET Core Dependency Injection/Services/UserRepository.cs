using Structure_ASP.NET_Core_Dependency_Injection.Models;

namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public class UserRepository : IUserRepository, IDisposable
    {
        private readonly List<User> _users = new();
        private readonly ILogger<UserRepository> _logger;
        private static int _nextId = 1;

        public UserRepository(ILogger<UserRepository> logger)
        {
            _logger = logger;
            _logger.LogInformation("UserRepository instance created: {Id}", GetHashCode());

            // Seed some demo data
            _users.Add(new User { Id = _nextId++, Name = "John Doe", Email = "john@example.com", CreatedAt = DateTime.UtcNow });
            _users.Add(new User { Id = _nextId++, Name = "Jane Smith", Email = "jane@example.com", CreatedAt = DateTime.UtcNow });
        }

        public Task<User> AddUserAsync(User user)
        {
            user.Id = _nextId++;
            user.CreatedAt = DateTime.UtcNow;
            _users.Add(user);
            _logger.LogInformation("Added new user: {Name} (ID: {Id})", user.Name, user.Id);
            return Task.FromResult(user);
        }

        public Task<bool> DeleteUserAsync(int id)
        {
            var user = _users.FirstOrDefault(u => u.Id == id);
            if (user != null)
            {
                _users.Remove(user);
                _logger.LogInformation("Deleted user with ID: {Id}", id);
                return Task.FromResult(true);
            }
            return Task.FromResult(false);
        }

        public void Dispose()
        {
            _logger.LogInformation("UserRepository instance disposed: {Id}", GetHashCode());
        }

        public Task<List<User>> GetAllUsersAsync()
        {
            _logger.LogInformation("Getting all users");
            return Task.FromResult(_users.ToList());
        }

        public Task<User?> GetUserByIdAsync(int id)
        {
            _logger.LogInformation("Getting user with ID: {Id}", id);
            var user = _users.FirstOrDefault(u => u.Id == id);
            return Task.FromResult(user);
        }
    }
}
