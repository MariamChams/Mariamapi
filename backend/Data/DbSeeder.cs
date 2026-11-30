using MariamPortfolio.backend.Models;
using Microsoft.AspNetCore.Identity;

namespace MariamPortfolio.backend.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();

        var roleManager = scope.ServiceProvider
            .GetRequiredService<RoleManager<IdentityRole>>();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<User>>();



        // Maak de drie rollen aan als ze nog niet bestaan.
        string[] roles = { "Gast", "Editor", "Admin" };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                var result = await roleManager.CreateAsync(
                    new IdentityRole(role));

                if (!result.Succeeded)
                    throw new Exception(
                        $"Rol {role} kon niet worden aangemaakt.");
            }
        }




        // Alleen in Development mogen we lokaal
        // rollen toekennen via omgevingsvariabelen
        var environment = scope.ServiceProvider
            .GetRequiredService<IHostEnvironment>();

        if (!environment.IsDevelopment())
            return;

        await GeefRol(userManager, "LOCAL_EDITOR_EMAIL", "Editor");
        await GeefRol(userManager, "LOCAL_ADMIN_EMAIL", "Admin");
    }



    // zoek bestaande gebruiker en geef die bepaalde rolen 
    private static async Task GeefRol(
        UserManager<User> userManager,
        string variabele,
        string rol)
    {
        // Haal het mail op uit de lokale omgeving
        var email = Environment.GetEnvironmentVariable(variabele);

        if (string.IsNullOrWhiteSpace(email))
            return;

        // Zoek een bestaand account in de database
        var user = await userManager.FindByEmailAsync(email);

        if (user == null)
            throw new Exception($"Gebruiker {email} bestaat niet.");

        // Voeg de rol alleen toe als de gebruiker
        // deze nog niet heeft
        if (!await userManager.IsInRoleAsync(user, rol))
        {
            var result = await userManager.AddToRoleAsync(user, rol);

            if (!result.Succeeded)
                throw new Exception($"Rol {rol} toekennen mislukt.");
        }
    }
}


