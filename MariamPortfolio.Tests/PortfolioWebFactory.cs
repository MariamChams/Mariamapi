using MariamPortfolio.backend.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace MariamPortfolio.Tests
{

    // nieuwe class die erft van de applicatie zodat factory weet welke applicatie het meot hosten
    public class PortfolioWebFactory : WebApplicationFactory<MariamPortfolio.Program>
    {


        // Elke testfactory gebruikt een eigen InMemory database
        private readonly string databaseNaam = Guid.NewGuid().ToString();




        // start applicatie voor de test maar eerst wat veranderen
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.ConfigureServices(services =>
            {
                // Verwijder de bestaande SQL Server databaseconfiguratie
                services.RemoveAll<DbContextOptions<PortfolioDbContext>>();
                services.RemoveAll<IDbContextOptionsConfiguration<PortfolioDbContext>>();

                // Verwijder ook eventuele losse databasecontextregistraties
                services.RemoveAll<PortfolioDbContext>();

                // Voeg de tijdelijke testdatabase toe
                // wanneer dbcontext nodig is gebruik die
                services.AddDbContext<PortfolioDbContext>(options =>
                    options.UseInMemoryDatabase(databaseNaam));
            });
        }
    }
}
