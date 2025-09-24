namespace Structure_ASP.NET_Core_Dependency_Injection
{
    public class AppSettings
    {
        public string ApplicationName { get; set; } = "Dependency Injection Demo";
        public string Version { get; set; } = "1.0.0";
        public int MaxUsers { get; set; } = 100;
    }
}
