using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using LawnCareApp.Models;
using LawnCareApp.Services;

namespace LawnCareApp.Data
{
    public class LawnCareDbContext : IdentityDbContext<IdentityUser>
    {
        private readonly FieldEncryptor _encryptor;

        public LawnCareDbContext(DbContextOptions<LawnCareDbContext> options, FieldEncryptor encryptor)
            : base(options)
        {
            _encryptor = encryptor;
        }

        public DbSet<Client> Clients => Set<Client>();
        public DbSet<Property> Properties => Set<Property>();
        public DbSet<Job> Jobs => Set<Job>();
        public DbSet<Payment> Payments => Set<Payment>();
        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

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

            modelBuilder.Entity<RefreshToken>()
                .HasIndex(t => t.TokenHash)
                .IsUnique();

            // Encrypted on save and decrypted on load, so the rest of the app sees plain text.
            // The database can't search or sort these columns.
            ValueConverter encrypted = new ValueConverter<string, string>(
                plainText => _encryptor.Encrypt(plainText),
                storedText => _encryptor.Decrypt(storedText));

            modelBuilder.Entity<Client>().Property(c => c.PhoneNumber).HasConversion(encrypted);
            modelBuilder.Entity<Client>().Property(c => c.Email).HasConversion(encrypted);
            modelBuilder.Entity<Property>().Property(p => p.AccessNotes).HasConversion(encrypted);
        }
    }
}