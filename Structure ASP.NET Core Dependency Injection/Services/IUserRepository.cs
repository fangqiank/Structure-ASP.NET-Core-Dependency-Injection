using Structure_ASP.NET_Core_Dependency_Injection.Models;

namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public interface IUserRepository
    {
        Task<User?> GetUserByIdAsync(int id);
        Task<List<User>> GetAllUsersAsync();
        Task<User> AddUserAsync(User user);
        Task<bool> DeleteUserAsync(int id);
    }
}
