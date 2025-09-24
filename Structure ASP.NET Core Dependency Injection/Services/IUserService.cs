using Structure_ASP.NET_Core_Dependency_Injection.Models;

namespace Structure_ASP.NET_Core_Dependency_Injection.Services
{
    public interface IUserService
    {
        Task<User?> GetUserAsync(int id);
        Task<List<User>> GetAllUsersAsync();
        Task<User> CreateUserAsync(string name, string email);
        Task<bool> DeleteUserAsync(int id);
    }
}
