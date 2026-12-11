using MariamPortfolio.backend.Data;
using MariamPortfolio.backend.Services;
using MariamPortfolio.backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

namespace MariamPortfolio
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Laad appsettings.json vanuit de backend map zodat db verbinding gevonden kan worden
            builder.Configuration.AddJsonFile(
                "backend/appsettings.json",
                optional: false,
                reloadOnChange: true);

            // Omgevingsvariabelen van Docker en Azure krijgen voorrang
            builder.Configuration.AddEnvironmentVariables();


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






            // Identity voor gebruikers login en rollen
            // Identity gebruikt User model 
            // slaat gebruikers en rollen via EF Core DB
            builder.Services.AddIdentityApiEndpoints<User>()
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<PortfolioDbContext>();



            // Instellingen voor de authenticatiecookie
            // Cookie na inloggen
            builder.Services.ConfigureApplicationCookie(options =>
            {
                // JS kan cookie niet uitlezen
                options.Cookie.HttpOnly = true;
                // Cookie wordt alleen via HTTPS verstuurd
                options.Cookie.SecurePolicy = CookieSecurePolicy.Always;


                // Zonder geldige login 401 terug
                options.Events.OnRedirectToLogin = context =>
                {
                    context.Response.StatusCode = 401;
                    return Task.CompletedTask;
                };


                // Ingelogde maar niet rol heeft 403
                options.Events.OnRedirectToAccessDenied = context =>
                {
                    context.Response.StatusCode = 403;
                    return Task.CompletedTask;
                };
            });







            // Policy Editor en Admin kunnen projecten en blogposts aanpassen
            builder.Services.AddAuthorizationBuilder()
                .AddPolicy("CanEditContent", policy =>
                    policy.RequireRole("Editor", "Admin"));







            var app = builder.Build();

            // Swagger pagina aanzetten
            app.UseSwagger();
            app.UseSwaggerUI();

            app.UseHttpsRedirection();



            // Controleert of gebruiker is ingelogd
            app.UseAuthentication();

            // Controleert of gebruiker toestemming heeft
            app.UseAuthorization();


            // Controllers koppelen
            app.MapControllers();



            app.MapIdentityApi<User>();


            // Maak Identity rollen aan die missen
            // await wacht totdat het klaar is
            await DbSeeder.SeedAsync(app.Services);

            app.Run();
        }
    }
}