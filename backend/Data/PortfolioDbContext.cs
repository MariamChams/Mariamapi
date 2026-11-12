
using MariamPortfolio.backend.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace MariamPortfolio.backend.Data
{
  
    public class PortfolioDbContext : IdentityDbContext<User>
    {
        // De constructor ontvangt de db instellingen vanuit Program.cs
        // base(options) geeft die instellingen door aan EF core
        public PortfolioDbContext(
            DbContextOptions<PortfolioDbContext> options)
            : base(options)
        {
        }

        // koppelt het Project-model aan de database.
        public DbSet<Project> Projects { get; set; }
        public DbSet<Blogpost> Blogposts { get; set; }



        protected override void OnModelCreating(
            ModelBuilder modelBuilder)
        {
            
            // standaardconfiguratie van Identity
            base.OnModelCreating(modelBuilder);
        }
    }
}
