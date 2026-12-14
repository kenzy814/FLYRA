
using Microsoft.EntityFrameworkCore;
using FLYRA.Models;

namespace FLYRA.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Aircraft> Aircrafts { get; set; }
        public DbSet<AircraftSeat> AircraftSeats { get; set; }
        public DbSet<Airport> Airports { get; set; }
        public DbSet<Flight> Flights { get; set; }
        public DbSet<FlightSeat> FlightSeats { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Passenger> Passengers { get; set; }
        public DbSet<Booking> Bookings { get; set; }
        public DbSet<BookingPassenger> BookingPassengers { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<Employee> Employees { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<ActivityLog> ActivityLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Composite Primary Key
            modelBuilder.Entity<RolePermission>()
                .HasKey(rp => new { rp.RoleID, rp.PermissionID });

            // Decimal Precision
            modelBuilder.Entity<Booking>()
                .Property(b => b.TotalPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<BookingPassenger>()
                .Property(bp => bp.PassengerFare)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Payment>()
                .Property(p => p.Amount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Payment>()
                .Property(p => p.PaymentMethod)
                .HasMaxLength(40);

            modelBuilder.Entity<Payment>()
                .Property(p => p.TransactionReference)
                .HasMaxLength(150);

            modelBuilder.Entity<Payment>()
                .HasIndex(p => p.TransactionReference)
                .IsUnique()
                .HasFilter("[TransactionReference] IS NOT NULL");

            modelBuilder.Entity<Flight>()
                .Property(f => f.Price)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Flight>()
                .Property(f => f.BaggageAllowance)
                .HasPrecision(8, 2);

            // Unique Indexes
            modelBuilder.Entity<AircraftSeat>()
                .HasIndex(s => new { s.AircraftID, s.SeatNumber })
                .IsUnique();

            modelBuilder.Entity<FlightSeat>()
                .HasIndex(s => new { s.FlightID, s.AircraftSeatID })
                .IsUnique();

            modelBuilder.Entity<BookingPassenger>()
                .HasIndex(bp => bp.FlightSeatID)
                .IsUnique();

            // Check Constraints
            modelBuilder.Entity<Notification>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_Notification_OneRecipient",
                    "(CASE WHEN CustomerID IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN EmployeeID IS NOT NULL THEN 1 ELSE 0 END) = 1"
                ));

            modelBuilder.Entity<ActivityLog>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_ActivityLog_OneActor",
                    "(CASE WHEN CustomerID IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN EmployeeID IS NOT NULL THEN 1 ELSE 0 END) = 1"
                ));

            // Delete Behavior: NoAction

            modelBuilder.Entity<AircraftSeat>()
                .HasOne(s => s.Aircraft)
                .WithMany()
                .HasForeignKey(s => s.AircraftID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Flight>()
                .HasOne(f => f.Aircraft)
                .WithMany()
                .HasForeignKey(f => f.AircraftID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Flight>()
                .HasOne(f => f.OriginAirport)
                .WithMany()
                .HasForeignKey(f => f.OriginAirportID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Flight>()
                .HasOne(f => f.DestinationAirport)
                .WithMany()
                .HasForeignKey(f => f.DestinationAirportID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<FlightSeat>()
                .HasOne(fs => fs.Flight)
                .WithMany(f => f.FlightSeats)
                .HasForeignKey(fs => fs.FlightID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<FlightSeat>()
                .HasOne(fs => fs.AircraftSeat)
                .WithMany(s => s.FlightSeats)
                .HasForeignKey(fs => fs.AircraftSeatID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Customer)
                .WithMany(c => c.Bookings)
                .HasForeignKey(b => b.CustomerID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Booking>()
                .HasOne(b => b.Flight)
                .WithMany()
                .HasForeignKey(b => b.FlightID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Passenger>()
                .HasOne(p => p.Customer)
                .WithMany(c => c.Passengers)
                .HasForeignKey(p => p.CustomerID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Booking)
                .WithMany(b => b.Payments)
                .HasForeignKey(p => p.BookingID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<BookingPassenger>()
                .HasOne(bp => bp.Booking)
                .WithMany(b => b.BookingPassengers)
                .HasForeignKey(bp => bp.BookingID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<BookingPassenger>()
                .HasOne(bp => bp.Passenger)
                .WithMany(p => p.BookingPassengers)
                .HasForeignKey(bp => bp.PassengerID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<BookingPassenger>()
                .HasOne(bp => bp.FlightSeat)
                .WithMany()
                .HasForeignKey(bp => bp.FlightSeatID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Employee>()
                .HasOne(e => e.Role)
                .WithMany(r => r.Employees)
                .HasForeignKey(e => e.RoleID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Role)
                .WithMany(r => r.RolePermissions)
                .HasForeignKey(rp => rp.RoleID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Permission)
                .WithMany(p => p.RolePermissions)
                .HasForeignKey(rp => rp.PermissionID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Customer)
                .WithMany(c => c.Notifications)
                .HasForeignKey(n => n.CustomerID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<Notification>()
                .HasOne(n => n.Employee)
                .WithMany(e => e.Notifications)
                .HasForeignKey(n => n.EmployeeID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ActivityLog>()
                .HasOne(a => a.Customer)
                .WithMany(c => c.ActivityLogs)
                .HasForeignKey(a => a.CustomerID)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ActivityLog>()
                .HasOne(a => a.Employee)
                .WithMany(e => e.ActivityLogs)
                .HasForeignKey(a => a.EmployeeID)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
