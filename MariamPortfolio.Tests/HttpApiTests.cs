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
        // Client met HTTPS en cookies
        private HttpClient MaakClient(PortfolioWebFactory factory)
        {
            return factory.CreateClient(
                new WebApplicationFactoryClientOptions
                {
                    BaseAddress = new Uri("https://localhost"),
                    HandleCookies = true,
                    AllowAutoRedirect = false
                });
        }

        // Geldig CSRF token ophalen
        private async Task HaalCsrfTokenOp(HttpClient client)
        {
            client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");

            var response = await client.GetAsync("/api/security/csrf");

            Assert.True(
                response.IsSuccessStatusCode,
                await response.Content.ReadAsStringAsync());

            var json = await response.Content
                .ReadFromJsonAsync<JsonElement>();

            var token = json.GetProperty("token").GetString();

            Assert.False(string.IsNullOrWhiteSpace(token));

            client.DefaultRequestHeaders.Add(
                "X-CSRF-TOKEN", token!);
        }

        // Voorbeeldgegevens voor een project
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

        // Voorbeeldgegevens voor een blogpost
        private object NieuweBlogpost()
        {
            return new
            {
                Title = "Mijn blog",
                Content = "Dit is mijn eerste blogpost.",
                PublicationDate = new DateTime(2026, 1, 1)
            };
        }

        // Nieuwe gegevens voor PUT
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

        // Registratie en login via Identity
        private async Task<(string Email, string Password)>
            RegistreerEnLogin(HttpClient client)
        {
            string email = $"test{Guid.NewGuid():N}@example.com";
            string password = "Aa1!" + Guid.NewGuid().ToString("N");

            await HaalCsrfTokenOp(client);

            var registratie = await client.PostAsJsonAsync(
                "/api/auth/register",
                new { Email = email, Password = password });

            Assert.True(
                registratie.IsSuccessStatusCode,
                await registratie.Content.ReadAsStringAsync());

            await HaalCsrfTokenOp(client);

            var login = await client.PostAsJsonAsync(
                "/login?useCookies=true",
                new { Email = email, Password = password });

            Assert.True(
                login.StatusCode == HttpStatusCode.OK,
                await login.Content.ReadAsStringAsync());

            Assert.True(login.Headers.TryGetValues(
                "Set-Cookie", out var cookies));

            Assert.NotEmpty(cookies);

            client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");

            return (email, password);
        }

        // Gebruiker een rol geven en opnieuw inloggen
        private async Task LoginMetRol(
            PortfolioWebFactory factory,
            HttpClient client,
            string rol)
        {
            var gegevens = await RegistreerEnLogin(client);

            using (var scope = factory.Services.CreateScope())
            {
                var userManager = scope.ServiceProvider
                    .GetRequiredService<UserManager<User>>();

                var gebruiker = await userManager
                    .FindByEmailAsync(gegevens.Email);

                Assert.NotNull(gebruiker);

                var resultaat = await userManager
                    .AddToRoleAsync(gebruiker!, rol);

                Assert.True(resultaat.Succeeded);
            }

            await HaalCsrfTokenOp(client);

            var login = await client.PostAsJsonAsync(
                "/login?useCookies=true",
                new
                {
                    Email = gegevens.Email,
                    Password = gegevens.Password
                });

            Assert.True(
                login.StatusCode == HttpStatusCode.OK,
                await login.Content.ReadAsStringAsync());

            client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        }

        // ID uit response lezen
        private async Task<int> LeesId(HttpResponseMessage response)
        {
            var json = await response.Content
                .ReadFromJsonAsync<JsonElement>();

            return json.GetProperty("id").GetInt32();
        }

        // Iedereen mag projecten en blogposts bekijken
        [Theory]
        [InlineData("/api/projects")]
        [InlineData("/api/blogposts")]
        public async Task GetAll_ZonderLogin_Geeft200(string route)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            var response = await client.GetAsync(route);

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }

        // Nieuwe gebruikers krijgen alleen Gast
        [Fact]
        public async Task RegistratieEnLogin_GebruikerKrijgtGastEnCookie()
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            var gegevens = await RegistreerEnLogin(client);

            using var scope = factory.Services.CreateScope();

            var userManager = scope.ServiceProvider
                .GetRequiredService<UserManager<User>>();

            var gebruiker = await userManager
                .FindByEmailAsync(gegevens.Email);

            Assert.NotNull(gebruiker);

            Assert.True(await userManager
                .IsInRoleAsync(gebruiker!, "Gast"));

            Assert.False(await userManager
                .IsInRoleAsync(gebruiker!, "Editor"));

            Assert.False(await userManager
                .IsInRoleAsync(gebruiker!, "Admin"));
        }

        // Verkeerde inloggegevens geven 401
        [Fact]
        public async Task Login_VerkeerdWachtwoord_Geeft401()
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await HaalCsrfTokenOp(client);

            var response = await client.PostAsJsonAsync(
                "/login?useCookies=true",
                new
                {
                    Email = "onbekend@example.com",
                    Password = "Verkeerd123!"
                });

            Assert.Equal(
                HttpStatusCode.Unauthorized,
                response.StatusCode);
        }

        // Zonder login mag niemand schrijven
        [Theory]
        [InlineData("POST", "/api/projects")]
        [InlineData("PUT", "/api/projects/999")]
        [InlineData("DELETE", "/api/projects/999")]
        [InlineData("POST", "/api/blogposts")]
        [InlineData("PUT", "/api/blogposts/999")]
        [InlineData("DELETE", "/api/blogposts/999")]
        public async Task Schrijfverzoek_ZonderLogin_Geeft401(
            string methode, string route)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            using var verzoek = new HttpRequestMessage(
                new HttpMethod(methode), route);

            var response = await client.SendAsync(verzoek);

            Assert.Equal(
                HttpStatusCode.Unauthorized,
                response.StatusCode);
        }

        // Gast mag niet schrijven
        [Theory]
        [InlineData("POST", "/api/projects")]
        [InlineData("PUT", "/api/projects/999")]
        [InlineData("DELETE", "/api/projects/999")]
        [InlineData("POST", "/api/blogposts")]
        [InlineData("PUT", "/api/blogposts/999")]
        [InlineData("DELETE", "/api/blogposts/999")]
        public async Task Schrijfverzoek_AlsGast_Geeft403(
            string methode, string route)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await RegistreerEnLogin(client);

            using var verzoek = new HttpRequestMessage(
                new HttpMethod(methode), route);

            var response = await client.SendAsync(verzoek);

            Assert.Equal(
                HttpStatusCode.Forbidden,
                response.StatusCode);
        }

        // Alle CRUD routes controleren
        private async Task ControleerCrud(
            string route, bool isProject, string rol)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await LoginMetRol(factory, client, rol);

            object gegevens = isProject
                ? NieuwProject()
                : NieuweBlogpost();

            // CREATE
            await HaalCsrfTokenOp(client);

            var post = await client.PostAsJsonAsync(
                route, gegevens);

            Assert.True(
                post.StatusCode == HttpStatusCode.Created,
                await post.Content.ReadAsStringAsync());

            int id = await LeesId(post);

            // READ alle gegevens
            var getAll = await client.GetAsync(route);

            Assert.Equal(HttpStatusCode.OK, getAll.StatusCode);

            var lijst = await getAll.Content
                .ReadFromJsonAsync<JsonElement>();

            Assert.Contains(
                lijst.EnumerateArray(),
                item => item.GetProperty("id").GetInt32() == id);

            // READ op ID
            var getById = await client.GetAsync($"{route}/{id}");

            Assert.Equal(HttpStatusCode.OK, getById.StatusCode);

            var gevonden = await getById.Content
                .ReadFromJsonAsync<JsonElement>();

            Assert.Equal(
                isProject ? "Portfolio" : "Mijn blog",
                gevonden.GetProperty("title").GetString());

            // UPDATE
            await HaalCsrfTokenOp(client);

            var put = await client.PutAsJsonAsync(
                $"{route}/{id}",
                GewijzigdeGegevens(isProject));

            Assert.True(
                put.StatusCode == HttpStatusCode.OK,
                await put.Content.ReadAsStringAsync());

            var naWijzigen = await client
                .GetFromJsonAsync<JsonElement>($"{route}/{id}");

            Assert.Equal(
                isProject ? "Gewijzigd project" : "Gewijzigde blog",
                naWijzigen.GetProperty("title").GetString());

            // DELETE
            await HaalCsrfTokenOp(client);

            var delete = await client.DeleteAsync($"{route}/{id}");

            Assert.Equal(
                HttpStatusCode.NoContent,
                delete.StatusCode);

            var naVerwijderen = await client
                .GetAsync($"{route}/{id}");

            Assert.Equal(
                HttpStatusCode.NotFound,
                naVerwijderen.StatusCode);
        }

        // Editor mag projecten beheren
        [Fact]
        public async Task Projecten_Editor_TestAlleVijfCrudRoutes()
        {
            await ControleerCrud("/api/projects", true, "Editor");
        }

        // Admin mag blogposts beheren
        [Fact]
        public async Task Blogposts_Admin_TestAlleVijfCrudRoutes()
        {
            await ControleerCrud("/api/blogposts", false, "Admin");
        }

        // Onbekend ID geeft 404
        [Theory]
        [InlineData("/api/projects/99999")]
        [InlineData("/api/blogposts/99999")]
        public async Task GetById_OnbekendId_Geeft404(string route)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            var response = await client.GetAsync(route);

            Assert.Equal(
                HttpStatusCode.NotFound,
                response.StatusCode);
        }

        // Ongeldige JSON geeft 400
        [Theory]
        [InlineData("/api/projects")]
        [InlineData("/api/blogposts")]
        public async Task Post_OngeldigeJson_Geeft400(string route)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await LoginMetRol(factory, client, "Editor");

            await HaalCsrfTokenOp(client);

            using var inhoud = new StringContent(
                "{ ongeldige json",
                Encoding.UTF8,
                "application/json");

            var response = await client.PostAsync(route, inhoud);

            Assert.Equal(
                HttpStatusCode.BadRequest,
                response.StatusCode);
        }

        // CSRF beveiliging: ontbrekend of ongeldig token
        [Theory]
        [InlineData("/api/projects", true, false)]
        [InlineData("/api/projects", true, true)]
        [InlineData("/api/blogposts", false, false)]
        [InlineData("/api/blogposts", false, true)]
        public async Task Schrijfverzoek_ZonderGeldigCsrfToken_Geeft400(
            string route, bool isProject, bool ongeldigToken)
        {
            using var factory = new PortfolioWebFactory();
            using var client = MaakClient(factory);

            await LoginMetRol(factory, client, "Editor");

            var vooraf = await client
                .GetFromJsonAsync<JsonElement>(route);

            await HaalCsrfTokenOp(client);

            client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");

            if (ongeldigToken)
            {
                client.DefaultRequestHeaders.Add(
                    "X-CSRF-TOKEN", "ongeldig-token");
            }

            object gegevens = isProject
                ? NieuwProject()
                : NieuweBlogpost();

            var response = await client.PostAsJsonAsync(
                route, gegevens);

            Assert.Equal(
                HttpStatusCode.BadRequest,
                response.StatusCode);

            var json = await response.Content
                .ReadFromJsonAsync<JsonElement>();

            Assert.Equal(
                "Ongeldig of ontbrekend CSRF-token.",
                json.GetProperty("message").GetString());

            // Controleren dat niets is toegevoegd
            var achteraf = await client
                .GetFromJsonAsync<JsonElement>(route);

            Assert.Equal(
                vooraf.GetArrayLength(),
                achteraf.GetArrayLength());
        }
    }
}
