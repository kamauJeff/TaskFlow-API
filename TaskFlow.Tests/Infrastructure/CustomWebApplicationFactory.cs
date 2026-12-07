
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using TaskFlow.Api.Data;

namespace TaskFlow.Tests.Infrastructure;

public class CustomWebApplicationFactory
    : WebApplicationFactory<Program>
{
    private readonly string _databaseName =
        Guid.NewGuid().ToString();

    protected override void ConfigureWebHost(
        IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        var jwtKey = Convert.ToBase64String(
            System.Security.Cryptography.RandomNumberGenerator.GetBytes(64)
        );

        builder.UseSetting("Jwt:Key", jwtKey);
        builder.UseSetting("Jwt:Issuer", "TaskFlow.Tests");
        builder.UseSetting("Jwt:Audience", "TaskFlow.Tests");
        builder.UseSetting("Jwt:ExpirationMinutes", "60");

        builder.ConfigureServices(services =>
        {
            // Remove the original PostgreSQL configuration.
            services.RemoveAll<
                IDbContextOptionsConfiguration<TaskFlowDbContext>
            >();

            services.RemoveAll<
                DbContextOptions<TaskFlowDbContext>
            >();

            services.RemoveAll<TaskFlowDbContext>();

            // Register the InMemory provider for integration tests.
            services.AddDbContext<TaskFlowDbContext>(options =>
            {
                options.UseInMemoryDatabase(_databaseName);
            });
        });
    }
}
