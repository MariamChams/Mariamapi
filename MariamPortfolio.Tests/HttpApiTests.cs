using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using MariamPortfolio.backend.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace MariamPortfolio.Tests
{
    public class HttpApiTests
    {

        // Maakt een client die HTTPS en login cookies gebruikt
        // om later api verzoek te sturen
        private HttpClient MaakClient(PortfolioWebFactory factory)
        {
            return factory.CreateClient(
                new WebApplicationFactoryClientOptions
                {
                    BaseAddress = new Uri("https://localhost"),
                    HandleCookies = true
                });
        }


        // Voorbeeldgegevens voor een project.
        private object NieuwProject()
        {
            return new
            {
                Title = "Portfolio",
                Description = "Mijn portfolio project",
                Category = "Web",
                GitHubUrl = "https://github.com",
                Date = new DateTime(2026, 1, 1)
            };
        }


        // Voorbeeldgegevens voor een blogpost.
        private object NieuweBlogpost()
        {
            return new
            {
                Title = "Mijn blog",
                Content = "Dit is mijn eerste blogpost.",
                PublicationDate = new DateTime(2026, 1, 1)
            };
        }


        // Nieuwe gegevens voor een PUT verzoek
        private object GewijzigdeGegevens(bool isProject)
        {
            if (isProject)
            {
                return new
                {
                    Title = "Gewijzigd project",
                    Description = "Nieuwe beschrijving",
                    Category = "Web",
                    GitHubUrl = "https://github.com",
                    Date = new DateTime(2026, 2, 1)
                };
            }

            return new
            {
                Title = "Gewijzigde blog",
                Content = "Nieuwe bloginhoud.",
                PublicationDate = new DateTime(2026, 2, 1)
            };
        }


        // registratie en login via HTTP
        // De echte ASP.NET Core Identity configuratie wordt gebruikt
        private async Task<(string Email, string Password)>
            RegistreerEnLogin(HttpClient client)
        {
            // Arrange uniek testaccount
            // genereert nieuwe waardes zodat testen geen conflicten krijgen
            string email = $"test{Guid.NewGuid():N}@example.com";
            string password = "Aa1!" + Guid.NewGuid().ToString("N");

            // Act registreren via HTTP
            var registratie = await client.PostAsJsonAsync(
                "/api/auth/register",
                new { Email = email, Password = password });

            // Assert registratie is gelukt
            Assert.True(
                registratie.IsSuccessStatusCode,
                await registratie.Content.ReadAsStringAsync());


            // Act inloggen via HTTP met Identity cookie
            var login = await client.PostAsJsonAsync(
                "/login?useCookies=true",
                new { Email = email, Password = password });

            // Assert login geeft 200 OK
            Assert.Equal(HttpStatusCode.OK, login.StatusCode);

            // na login moet Identity een cookie teruggeven
            Assert.True(
                login.Headers.TryGetValues(
                    "Set-Cookie", out var cookies));

            Assert.NotEmpty(cookies);

            return (email, password);
        }


        // Editor en Admin moeten kunnen schrijven
        // De gebruiker krijgt lokaal een rol en logt opnieuw in
        private async Task LoginMetRol(
            PortfolioWebFactory factory,
            HttpClient client,
            string rol)
        {
            // Arrange gebruiker registreren en inloggen
            var gegevens = await RegistreerEnLogin(client);

            // Act rol toekennen via Identity UserManager
            using (var scope = factory.Services.CreateScope())
            {
                var userManager = scope.ServiceProvider
                    .GetRequiredService<UserManager<User>>();

                var gebruiker = await userManager
                    .FindByEmailAsync(gegevens.Email);

                Assert.NotNull(gebruiker);

                var resultaat = await userManager
                    .AddToRoleAsync(gebruiker!, rol);

                // Assert rol is toegekend
                Assert.True(resultaat.Succeeded);
            }

            // eis na een rolwijziging opnieuw inloggen
            var opnieuwInloggen = await client.PostAsJsonAsync(
                "/login?useCookies=true",
                new
                {
                    Email = gegevens.Email,
                    Password = gegevens.Password
                });

            // Assert opnieuw inloggen is gelukt
            Assert.Equal(
                HttpStatusCode.OK,
                opnieuwInloggen.StatusCode);
        }


        // Leest het ID uit de response van POST
        // later voor get, put of delete
        private async Task<int> LeesId(HttpResponseMessage response)
        {
            var json = await response.Content
                .ReadFromJsonAsync<JsonElement>();

            return json.GetProperty("id").GetInt32();
        }


        // publieke get routes
        // iedereen heeft recht op projecten en blogposts bekijken
        [Theory]
        [InlineData("/api/projects")]
        [InlineData("/api/blogposts")]
        public async Task GetAll_ZonderLogin_Geeft200(string route)
        {
            // Arrange
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            // Act
            var response = await client.GetAsync(route);

            // Assert zonder login moet GET 200 geven
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }


        // registratie en login
        // nieuwe gebruikers zijn nooit editor of admin
        [Fact]
        public async Task RegistratieEnLogin_GebruikerKrijgtGastEnCookie()
        {
            // Arrange
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            // Act registreren en inloggen via HTTP
            var gegevens = await RegistreerEnLogin(client);

            // Assert controleer de rol met Identity UserManager
            using var scope = factory.Services.CreateScope();

            var userManager = scope.ServiceProvider
                .GetRequiredService<UserManager<User>>();

            var gebruiker = await userManager
                .FindByEmailAsync(gegevens.Email);

            Assert.NotNull(gebruiker);

            // nieuwe gebruiker krijgt Gast
            Assert.True(await userManager
                .IsInRoleAsync(gebruiker!, "Gast"));

            // publieke registratie geeft nooit Editor
            Assert.False(await userManager
                .IsInRoleAsync(gebruiker!, "Editor"));

            // publieke registratie geeft nooit Admin
            Assert.False(await userManager
                .IsInRoleAsync(gebruiker!, "Admin"));
        }


        [Fact]
        public async Task Login_VerkeerdWachtwoord_Geeft401()
        {
            // Arrange
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            // Act proberen in te loggen met onjuiste gegevens
            var response = await client.PostAsJsonAsync(
                "/login?useCookies=true",
                new
                {
                    Email = "onbekend@example.com",
                    Password = "Verkeerd123!"
                });

            // Assert login wordt geweigerd
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                response.StatusCode);
        }


        // geen login = 401
        // post, put en delete beveiligd
        [Theory]
        [InlineData("POST", "/api/projects")]
        [InlineData("PUT", "/api/projects/999")]
        [InlineData("DELETE", "/api/projects/999")]
        [InlineData("POST", "/api/blogposts")]
        [InlineData("PUT", "/api/blogposts/999")]
        [InlineData("DELETE", "/api/blogposts/999")]
        public async Task Schrijfverzoek_ZonderLogin_Geeft401(
            string methode,
            string route)
        {
            // Arrange client zonder login
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            using var verzoek = new HttpRequestMessage(
                new HttpMethod(methode), route);

            // Act
            var response = await client.SendAsync(verzoek);

            // Assert geen login 401 Unauthorized
            Assert.Equal(
                HttpStatusCode.Unauthorized,
                response.StatusCode);
        }


        // ingelogd gast maar die kan niet wijzigen
        [Theory]
        [InlineData("POST", "/api/projects")]
        [InlineData("PUT", "/api/projects/999")]
        [InlineData("DELETE", "/api/projects/999")]
        [InlineData("POST", "/api/blogposts")]
        [InlineData("PUT", "/api/blogposts/999")]
        [InlineData("DELETE", "/api/blogposts/999")]
        public async Task Schrijfverzoek_AlsGast_Geeft403(
            string methode,
            string route)
        {
            // Arrange registreren en inloggen als Gast
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await RegistreerEnLogin(client);

            using var verzoek = new HttpRequestMessage(
                new HttpMethod(methode), route);

            // Act
            var response = await client.SendAsync(verzoek);

            // Assert 403 Forbidden
            Assert.Equal(
                HttpStatusCode.Forbidden,
                response.StatusCode);
        }


        // alle 10 crud routes via http
        // editor en admin mogen aanmaken, wijzigen en verwijderen
        private async Task ControleerCrud(
            string route,
            bool isProject,
            string rol)
        {
            // Arrange aparte testdatabase en ingelogde gebruiker
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await LoginMetRol(factory, client, rol);

            object gegevens = isProject
                ? NieuwProject()
                : NieuweBlogpost();


            // aanmaken item

            // Act nieuw item aanmaken
            var post = await client.PostAsJsonAsync(route, gegevens);

            // Assert POST geeft 201 Created
            Assert.Equal(HttpStatusCode.Created, post.StatusCode);

            int id = await LeesId(post);


            // GET alle projecten of blogposts

            // Act
            var getAll = await client.GetAsync(route);

            // Assert 200 en het item staat in de lijst
            Assert.Equal(HttpStatusCode.OK, getAll.StatusCode);

            var lijst = await getAll.Content
                .ReadFromJsonAsync<JsonElement>();

            Assert.Contains(
                lijst.EnumerateArray(),
                item => item.GetProperty("id").GetInt32() == id);


            // GET op ID

            // Act
            var getById = await client.GetAsync($"{route}/{id}");

            // Assert 200 en de juiste titel
            Assert.Equal(HttpStatusCode.OK, getById.StatusCode);

            var gevonden = await getById.Content
                .ReadFromJsonAsync<JsonElement>();

            string origineleTitel = isProject
                ? "Portfolio"
                : "Mijn blog";

            Assert.Equal(
                origineleTitel,
                gevonden.GetProperty("title").GetString());


            // PUT moet het item echt wijzigen

            // Act bestaand item aanpassen
            var put = await client.PutAsJsonAsync(
                $"{route}/{id}",
                GewijzigdeGegevens(isProject));

            // Assert PUT geeft 200 OK
            Assert.Equal(HttpStatusCode.OK, put.StatusCode);

            // Act opnieuw ophalen om de wijziging te controleren
            var naWijzigen = await client
                .GetFromJsonAsync<JsonElement>($"{route}/{id}");

            string nieuweTitel = isProject
                ? "Gewijzigd project"
                : "Gewijzigde blog";

            // Assert nieuwe titel is daadwerkelijk opgeslagen
            Assert.Equal(
                nieuweTitel,
                naWijzigen.GetProperty("title").GetString());


            // DELETE moet het item echt verwijderen

            // Act item verwijderen
            var delete = await client.DeleteAsync($"{route}/{id}");

            // Assert DELETE geeft 204 No Content
            Assert.Equal(
                HttpStatusCode.NoContent,
                delete.StatusCode);

            // Act proberen het verwijderde item op te halen
            var naVerwijderen = await client
                .GetAsync($"{route}/{id}");

            // Assert item bestaat niet meer, dus 404
            Assert.Equal(
                HttpStatusCode.NotFound,
                naVerwijderen.StatusCode);
        }


        // vijf projectroutes via HTTP
        // Editor mag schrijven
        [Fact]
        public async Task Projecten_Editor_TestAlleVijfCrudRoutes()
        {
            // Arrange, Act en Assert staan in ControleerCrud
            await ControleerCrud("/api/projects", true, "Editor");
        }


        // vijf blogpostroutes via HTTP
        // Admin mag schrijven
        [Fact]
        public async Task Blogposts_Admin_TestAlleVijfCrudRoutes()
        {
            // Arrange, Act en Assert staan in ControleerCrud
            await ControleerCrud("/api/blogposts", false, "Admin");
        }


        // Onbekend ID geeft 404
        // Voor projecten en blogposts
        [Theory]
        [InlineData("/api/projects/99999")]
        [InlineData("/api/blogposts/99999")]
        public async Task GetById_OnbekendId_Geeft404(
            string route)
        {
            // Arrange lege testdatabase
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            // Act
            var response = await client.GetAsync(route);

            // Assert onbekend ID geeft 404 Not Found
            Assert.Equal(
                HttpStatusCode.NotFound,
                response.StatusCode);
        }


        // Ongeldige invoer geeft 400
        [Theory]
        [InlineData("/api/projects")]
        [InlineData("/api/blogposts")]
        public async Task Post_OngeldigeJson_Geeft400(
            string route)
        {
            // Arrange Editor mag POST gebruiken
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await LoginMetRol(factory, client, "Editor");

            // Bewust ongeldige JSON
            using var inhoud = new StringContent(
                "{ ongeldige json",
                Encoding.UTF8,
                "application/json");

            // Act
            var response = await client.PostAsync(route, inhoud);

            // Assert API geeft 400 Bad Request
            Assert.Equal(
                HttpStatusCode.BadRequest,
                response.StatusCode);
        }
    }
}