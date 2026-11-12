
using MariamPortfolio.backend.Data;
using MariamPortfolio.backend.Services;
using MariamPortfolio.backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

namespace MariamPortfolio
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Configuration.AddJsonFile(
                "backend/appsettings.json",
                optional: false,
                reloadOnChange: true);

            // Controllers gebruiken
            builder.Services.AddControllers();

            // Swagger toevoegen
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

            // Dependency injection voor services
            builder.Services.AddScoped<ProjectService>();
            builder.Services.AddScoped<BlogpostService>();

            // Database registreren met EF Core
            builder.Services.AddDbContext<PortfolioDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("PortfolioDatabase")));

            builder.Services.AddIdentityApiEndpoints<User>()
                .AddRoles<IdentityRole>()
                .AddEntityFrameworkStores<PortfolioDbContext>();

            builder.Services.AddAuthentication();
            builder.Services.AddAuthorization();




            var app = builder.Build();

            // Swagger pagina aanzetten
            app.UseSwagger();
            app.UseSwaggerUI();



            app.UseHttpsRedirection();

            app.UseAuthentication();
            app.UseAuthorization();

            // Controllers koppelen
            app.MapControllers();

            app.Run();
        }
    }
}
