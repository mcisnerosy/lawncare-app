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
        private readonly CurrentUser _currentUser;

        public LawnCareDbContext(DbContextOptions<LawnCareDbContext> options, FieldEncryptor encryptor, CurrentUser currentUser)
            : base(options)
        {
            _encryptor = encryptor;
            _currentUser = currentUser;
        }

        public DbSet<Client> Clients => Set<Client>();
        public DbSet<Property> Properties => Set<Property>();
        public DbSet<Job> Jobs => Set<Job>();
        public DbSet<Payment> Payments => Set<Payment>();
        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
        public DbSet<Invitation> Invitations => Set<Invitation>();
        public DbSet<ScheduleSlot> ScheduleSlots => Set<ScheduleSlot>();

        // EF Core reads these again for every query, so each request gets its own answer.
        private bool SeesEverything => _currentUser.SeesEverything;
        private string? UserId => _currentUser.Id;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Payment>()
                .Property(p => p.Method)
                .HasConversion<string>();

            // Saving fails if the status changed since it was read, for example because
            // the client cancelled.
            modelBuilder.Entity<Job>()
                .Property(j => j.Status)
                .HasConversion<string>()
                .IsConcurrencyToken();
            
            modelBuilder.Entity<Job>()
                .Property(j => j.Recurrence)
                .HasConversion<string>();

            modelBuilder.Entity<Job>()
                .Property(j => j.Period)
                .HasConversion<string>();

            modelBuilder.Entity<ScheduleSlot>()
                .Property(s => s.Period)
                .HasConversion<string>();

            modelBuilder.Entity<ScheduleSlot>()
                .HasKey(s => new { s.Date, s.Period });

            // One live link per client.
            modelBuilder.Entity<Invitation>()
                .HasOne(i => i.Client)
                .WithOne()
                .HasForeignKey<Invitation>(i => i.ClientId);

            modelBuilder.Entity<Invitation>()
                .HasIndex(i => i.TokenHash)
                .IsUnique();

            // One login per client. Removing the login keeps the client's records.
            modelBuilder.Entity<Client>()
                .HasOne(c => c.User)
                .WithOne()
                .HasForeignKey<Client>(c => c.UserId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<IdentityRole>().HasData(
                CreateRole(Models.Roles.Admin),
                CreateRole(Models.Roles.Client));

            // Adds a WHERE clause to every query, so a client can't load someone else's
            // records even if a controller forgets to check. The null test matters:
            // without it, a request with no user would match clients that have no login.
            modelBuilder.Entity<Client>().HasQueryFilter(c =>
                SeesEverything || (c.UserId != null && c.UserId == UserId));
            modelBuilder.Entity<Property>().HasQueryFilter(p =>
                SeesEverything || (p.Client!.UserId != null && p.Client.UserId == UserId));
            modelBuilder.Entity<Job>().HasQueryFilter(j =>
                SeesEverything || (j.Property!.Client!.UserId != null && j.Property.Client.UserId == UserId));
            modelBuilder.Entity<Payment>().HasQueryFilter(p =>
                SeesEverything || (p.Job!.Property!.Client!.UserId != null && p.Job.Property.Client.UserId == UserId));
            modelBuilder.Entity<Invitation>().HasQueryFilter(i => SeesEverything);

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

        // Fixed ids, so the same roles aren't seen as new ones in every migration.
        private static IdentityRole CreateRole(string name)
        {
            return new IdentityRole
            {
                Id = name.ToLowerInvariant(),
                Name = name,
                NormalizedName = name.ToUpperInvariant(),
                ConcurrencyStamp = name
            };
        }
    }
}