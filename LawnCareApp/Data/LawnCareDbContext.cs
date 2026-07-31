using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using LawnCareApp.Models;

namespace LawnCareApp.Data
{
    public class LawnCareDbContext : IdentityDbContext<IdentityUser>
    {
        public LawnCareDbContext(DbContextOptions<LawnCareDbContext> options)
            : base(options)
        {
        }

        public DbSet<Client> Clients => Set<Client>();
        public DbSet<Property> Properties => Set<Property>();
        public DbSet<Job> Jobs => Set<Job>();
        public DbSet<Payment> Payments => Set<Payment>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Payment>()
                .Property(p => p.Method)
                .HasConversion<string>();

            modelBuilder.Entity<Job>()
                .Property(j => j.Status)
                .HasConversion<string>();
            
            modelBuilder.Entity<Job>()
                .Property(j => j.Recurrence)
                .HasConversion<string>();
        }
    }
}