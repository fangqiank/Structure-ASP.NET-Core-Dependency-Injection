using Structure_ASP.NET_Core_Dependency_Injection.Models;

namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;
        private readonly IEmailService _emailService;
        private readonly ILogger<UserService> _logger;

        public UserService(
            IUserRepository userRepository,
            IEmailService emailService,
            ILogger<UserService> logger)
        {
            _userRepository = userRepository;
            _emailService = emailService;
            _logger = logger;
            _logger.LogInformation("UserService instance created: {Id}", GetHashCode());
        }
        public async Task<User> CreateUserAsync(string name, string email)
        {
            _logger.LogInformation("Creating new user: {Name}", name);

            var user = new User { Name = name, Email = email };
            var createdUser = await _userRepository.AddUserAsync(user);

            // Send welcome email
            await _emailService.SendWelcomeEmailAsync(createdUser.Email, createdUser.Name);

            return createdUser;
        }

        public async Task<bool> DeleteUserAsync(int id)
        {
            _logger.LogInformation("Deleting user {Id} through UserService", id);
            return await _userRepository.DeleteUserAsync(id);
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            _logger.LogInformation("Getting all users through UserService");
            return await _userRepository.GetAllUsersAsync();
        }

        public async Task<User?> GetUserAsync(int id)
        {
            _logger.LogInformation("Getting user {Id} through UserService", id);
            return await _userRepository.GetUserByIdAsync(id);
        }
    }
}
