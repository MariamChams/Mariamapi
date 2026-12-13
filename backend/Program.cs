using MariamPortfolio.backend.Data;
using MariamPortfolio.backend.Services;
using MariamPortfolio.backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Antiforgery;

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


            // CSRF beveiliging registreren
            builder.Services.AddAntiforgery(options =>
            {
                // React stuurt het token mee via deze header
                options.HeaderName = "X-CSRF-TOKEN";

                // JavaScript kan de antiforgery cookie niet uitlezen
                options.Cookie.HttpOnly = true;

                // Cookie wordt alleen bij same-site verzoeken meegestuurd
                options.Cookie.SameSite = SameSiteMode.Strict;
            });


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

            app.UseRouting();


            // Cookies beveiligen, ook achter de Azure reverse proxy
            app.UseCookiePolicy(new CookiePolicyOptions
            {
                Secure = CookieSecurePolicy.Always
            });


            // Controleert of gebruiker is ingelogd
            app.UseAuthentication();

            // Controleert of gebruiker toestemming heeft
            app.UseAuthorization();


            // CSRF controle bij schrijfacties
            app.Use(async (context, next) =>
            {
                var methode = context.Request.Method;

                // Leesverzoeken hebben geen CSRF token nodig
                var veiligVerzoek =
                    HttpMethods.IsGet(methode) ||
                    HttpMethods.IsHead(methode) ||
                    HttpMethods.IsOptions(methode) ||
                    HttpMethods.IsTrace(methode);


                // Contactformulier is openbaar en gebruikt geen loginrechten
                var contactVerzoek =
                    context.Request.Path.StartsWithSegments("/api/contact");


                if (!veiligVerzoek &&
                    !contactVerzoek &&
                    context.GetEndpoint() != null)
                {
                    var antiforgery = context.RequestServices
                        .GetRequiredService<IAntiforgery>();

                    try
                    {
                        // Controleer token uit de requestheader
                        // samen met de antiforgery cookie
                        await antiforgery.ValidateRequestAsync(context);
                    }
                    catch (AntiforgeryValidationException)
                    {
                        // Ongeldig of ontbrekend token
                        context.Response.StatusCode = 400;

                        await context.Response.WriteAsJsonAsync(new
                        {
                            message = "Ongeldig of ontbrekend CSRF-token."
                        });

                        return;
                    }
                }

                // Verzoek mag verder
                await next(context);
            });


            // Endpoint waarmee React een CSRF token kan ophalen
            app.MapGet("/api/security/csrf",
                (HttpContext context, IAntiforgery antiforgery) =>
                {
                    var tokens = antiforgery.GetAndStoreTokens(context);

                    // Token mag niet worden gecachet
                    context.Response.Headers["Cache-Control"] = "no-store";

                    return Results.Ok(new
                    {
                        token = tokens.RequestToken
                    });
                })
                .AllowAnonymous();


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