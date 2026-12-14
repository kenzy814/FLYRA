using FLYRA.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace FLYRA.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider services, ApplicationDbContext db, IConfiguration configuration)
    {
        await db.Database.MigrateAsync();

        // 1. Seed Roles
        var roleNames = new[] { "Admin", "Flight Manager", "Customer Service", "Finance" };
        foreach (var name in roleNames)
            if (!await db.Roles.AnyAsync(r => r.RoleName == name))
                db.Roles.Add(new Role { RoleName = name, Description = $"{name} role" });

        // 2. Seed Permissions
        var permissionCodes = new[]
        {
            "Flights.Read", "Flights.Manage", "Aircraft.Manage", "Airports.Manage",
            "Bookings.Read", "Bookings.Manage", "Customers.Read", "Employees.Manage",
            "Roles.Manage", "Permissions.Manage", "Payments.Read", "Refunds.Manage",
            "Notifications.Manage", "ActivityLogs.Read"
        };
        foreach (var code in permissionCodes)
            if (!await db.Permissions.AnyAsync(p => p.PermissionCode == code))
                db.Permissions.Add(new Permission { PermissionCode = code, Description = code.Replace('.', ' ') });
        await db.SaveChangesAsync();

        // 3. Map Roles to Permissions
        var rolePermissionMap = new Dictionary<string, string[]>
        {
            ["Admin"] = permissionCodes,
            ["Flight Manager"] = new[] { "Flights.Read", "Flights.Manage", "Aircraft.Manage", "Airports.Manage" },
            ["Customer Service"] = new[] { "Bookings.Read", "Bookings.Manage", "Customers.Read", "Notifications.Manage" },
            ["Finance"] = new[] { "Payments.Read", "Refunds.Manage", "Bookings.Read" }
        };
        foreach (var pair in rolePermissionMap)
        {
            var role = await db.Roles.FirstAsync(r => r.RoleName == pair.Key);
            var permissionIds = await db.Permissions
                .Where(p => pair.Value.Contains(p.PermissionCode))
                .Select(p => p.PermissionID)
                .ToListAsync();
            foreach (var permissionId in permissionIds)
                if (!await db.RolePermissions.AnyAsync(rp => rp.RoleID == role.RoleID && rp.PermissionID == permissionId))
                    db.RolePermissions.Add(new RolePermission { RoleID = role.RoleID, PermissionID = permissionId });
        }
        await db.SaveChangesAsync();

        // 4. Optional environment-configured Admin
        var employeeHasher = services.GetRequiredService<IPasswordHasher<Employee>>();
        var adminEmail = configuration["SeedAdmin:Email"];
        var adminPassword = configuration["SeedAdmin:Password"];
        if (!string.IsNullOrWhiteSpace(adminEmail) && !string.IsNullOrWhiteSpace(adminPassword)
            && !await db.Employees.AnyAsync(e => e.Email == adminEmail.Trim().ToLowerInvariant()))
        {
            var adminRole = await db.Roles.FirstAsync(r => r.RoleName == "Admin");
            var cfgAdmin = new Employee
            {
                Email = adminEmail.Trim().ToLowerInvariant(),
                FullName = configuration["SeedAdmin:FullName"] ?? "System Administrator",
                PhoneNumber = configuration["SeedAdmin:PhoneNumber"] ?? string.Empty,
                RoleID = adminRole.RoleID,
                AccountStatus = "Active",
                CreatedAt = DateTime.UtcNow
            };
            cfgAdmin.PasswordHash = employeeHasher.HashPassword(cfgAdmin, adminPassword);
            db.Employees.Add(cfgAdmin);
            await db.SaveChangesAsync();
        }

        // 5. Seed Default Staff Accounts (Admin, Flight Manager, Finance, Customer Service)
        var defaultEmployees = new[]
        {
            new { Email = "admin@flyra.com", FullName = "Admin User", Phone = "+971501000001", Role = "Admin", Password = "Admin@123" },
            new { Email = "omar.farsi@flyra.com", FullName = "Omar Al-Farsi", Phone = "+971502001122", Role = "Flight Manager", Password = "Flight@123" },
            new { Email = "khaled.ibrahim@flyra.com", FullName = "Khaled Ibrahim", Phone = "+971504003344", Role = "Finance", Password = "Finance@123" },
            new { Email = "mariam.saleh@flyra.com", FullName = "Mariam Saleh", Phone = "+971503002233", Role = "Customer Service", Password = "Support@123" }
        };
        foreach (var item in defaultEmployees)
        {
            if (!await db.Employees.AnyAsync(e => e.Email.ToLower() == item.Email))
            {
                var role = await db.Roles.FirstAsync(r => r.RoleName == item.Role);
                var emp = new Employee
                {
                    Email = item.Email,
                    FullName = item.FullName,
                    PhoneNumber = item.Phone,
                    RoleID = role.RoleID,
                    AccountStatus = "Active",
                    CreatedAt = DateTime.UtcNow
                };
                emp.PasswordHash = employeeHasher.HashPassword(emp, item.Password);
                db.Employees.Add(emp);
            }
        }
        await db.SaveChangesAsync();

        // 6. Seed Default Customers
        var customerHasher = services.GetRequiredService<IPasswordHasher<Customer>>();
        var defaultCustomers = new[]
        {
            new { Email = "ahmed.rashid@gmail.com", FullName = "Ahmed Al-Rashid", Phone = "+971501234567", Password = "Customer@123" },
            new { Email = "sarah.mitchell@gmail.com", FullName = "Sarah Mitchell", Phone = "+447700900456", Password = "Customer@123" },
            new { Email = "mohammed.hassan@gmail.com", FullName = "Mohammed Hassan", Phone = "+201002345678", Password = "Customer@123" }
        };
        foreach (var item in defaultCustomers)
        {
            if (!await db.Customers.AnyAsync(c => c.Email.ToLower() == item.Email))
            {
                var customer = new Customer
                {
                    Email = item.Email,
                    FullName = item.FullName,
                    PhoneNumber = item.Phone,
                    IsEmailVerified = true,
                    AccountStatus = "Active",
                    CreatedAt = DateTime.UtcNow
                };
                customer.PasswordHash = customerHasher.HashPassword(customer, item.Password);
                db.Customers.Add(customer);
            }
        }
        await db.SaveChangesAsync();

        // 7. Seed Airports
        if (!await db.Airports.AnyAsync())
        {
            db.Airports.AddRange(
                new Airport { Code = "DXB", Name = "Dubai International Airport", City = "Dubai", Country = "UAE" },
                new Airport { Code = "JED", Name = "King Abdulaziz International Airport", City = "Jeddah", Country = "Saudi Arabia" },
                new Airport { Code = "CAI", Name = "Cairo International Airport", City = "Cairo", Country = "Egypt" },
                new Airport { Code = "IST", Name = "Istanbul Airport", City = "Istanbul", Country = "Turkey" },
                new Airport { Code = "RUH", Name = "King Khalid International Airport", City = "Riyadh", Country = "Saudi Arabia" },
                new Airport { Code = "DOH", Name = "Hamad International Airport", City = "Doha", Country = "Qatar" },
                new Airport { Code = "LHR", Name = "London Heathrow Airport", City = "London", Country = "UK" },
                new Airport { Code = "CDG", Name = "Charles de Gaulle Airport", City = "Paris", Country = "France" }
            );
            await db.SaveChangesAsync();
        }

        // 8. Seed Aircraft and AircraftSeats
        if (!await db.Aircrafts.AnyAsync())
        {
            var fleet = new[]
            {
                new Aircraft { RegistrationNo = "A6-FLY1", Model = "Boeing 737-800", TotalSeats = 30, IsActive = true },
                new Aircraft { RegistrationNo = "SU-FLY2", Model = "Airbus A320", TotalSeats = 30, IsActive = true },
                new Aircraft { RegistrationNo = "HZ-FLY3", Model = "Boeing 787-9", TotalSeats = 36, IsActive = true },
                new Aircraft { RegistrationNo = "A7-FLY4", Model = "Boeing 777-300ER", TotalSeats = 36, IsActive = true }
            };
            db.Aircrafts.AddRange(fleet);
            await db.SaveChangesAsync();

            var letters = new[] { "A", "B", "C", "D", "E", "F" };
            var seatTypes = new[] { "Window", "Middle", "Aisle", "Aisle", "Middle", "Window" };
            foreach (var ac in fleet)
            {
                for (var i = 0; i < ac.TotalSeats; i++)
                {
                    var row = (i / 6) + 1;
                    var col = i % 6;
                    db.AircraftSeats.Add(new AircraftSeat
                    {
                        AircraftID = ac.AircraftID,
                        SeatNumber = $"{row}{letters[col]}",
                        SeatClass = row <= 2 ? "Business" : "Economy",
                        SeatType = seatTypes[col]
                    });
                }
            }
            await db.SaveChangesAsync();
        }

        // 9. Seed Flights (upcoming UTC dates so Flight/search returns them)
        if (!await db.Flights.AnyAsync())
        {
            var airports = await db.Airports.ToDictionaryAsync(a => a.Code, a => a.AirportID);
            var aircrafts = await db.Aircrafts.OrderBy(a => a.AircraftID).ToListAsync();
            var baseDate = DateTime.UtcNow.Date.AddDays(1);

            db.Flights.AddRange(
                new Flight { FlightNumber = "FY-101", OriginAirportID = airports["DXB"], DestinationAirportID = airports["JED"], AircraftID = aircrafts[0].AircraftID, DepartureTime = baseDate.AddHours(8), ArrivalTime = baseDate.AddHours(10.5), AirlineName = "Flyra", Price = 320, BaggageAllowance = 23, RefundPolicy = "Refundable up to 24h before departure", Gate = "B12", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-204", OriginAirportID = airports["CAI"], DestinationAirportID = airports["DXB"], AircraftID = aircrafts[1].AircraftID, DepartureTime = baseDate.AddDays(1).AddHours(10), ArrivalTime = baseDate.AddDays(1).AddHours(13), AirlineName = "Flyra", Price = 280, BaggageAllowance = 23, RefundPolicy = "Standard flexible fare", Gate = "A04", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-310", OriginAirportID = airports["JED"], DestinationAirportID = airports["IST"], AircraftID = aircrafts[2 % aircrafts.Count].AircraftID, DepartureTime = baseDate.AddDays(2).AddHours(14), ArrivalTime = baseDate.AddDays(2).AddHours(17.5), AirlineName = "Flyra", Price = 410, BaggageAllowance = 30, RefundPolicy = "Refundable with small fee", Gate = "C08", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-505", OriginAirportID = airports["RUH"], DestinationAirportID = airports["CAI"], AircraftID = aircrafts[1].AircraftID, DepartureTime = baseDate.AddDays(3).AddHours(6.75), ArrivalTime = baseDate.AddDays(3).AddHours(9.25), AirlineName = "Flyra", Price = 290, BaggageAllowance = 23, RefundPolicy = "Standard fare", Gate = "A05", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-607", OriginAirportID = airports["DOH"], DestinationAirportID = airports["LHR"], AircraftID = aircrafts[3 % aircrafts.Count].AircraftID, DepartureTime = baseDate.AddDays(4).AddHours(22.5), ArrivalTime = baseDate.AddDays(5).AddHours(4), AirlineName = "Flyra", Price = 680, BaggageAllowance = 32, RefundPolicy = "Free cancellation 48h prior", Gate = "D02", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-108", OriginAirportID = airports["DXB"], DestinationAirportID = airports["CDG"], AircraftID = aircrafts[3 % aircrafts.Count].AircraftID, DepartureTime = baseDate.AddDays(5).AddHours(1.25), ArrivalTime = baseDate.AddDays(5).AddHours(7.75), AirlineName = "Flyra", Price = 720, BaggageAllowance = 32, RefundPolicy = "Free cancellation 48h prior", Gate = "D09", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-215", OriginAirportID = airports["CAI"], DestinationAirportID = airports["LHR"], AircraftID = aircrafts[2 % aircrafts.Count].AircraftID, DepartureTime = baseDate.AddDays(6).AddHours(11.5), ArrivalTime = baseDate.AddDays(6).AddHours(16.75), AirlineName = "Flyra", Price = 550, BaggageAllowance = 30, RefundPolicy = "Standard flexible fare", Gate = "C14", Status = "Scheduled" },
                new Flight { FlightNumber = "FY-330", OriginAirportID = airports["JED"], DestinationAirportID = airports["CAI"], AircraftID = aircrafts[0].AircraftID, DepartureTime = baseDate.AddDays(7).AddHours(9), ArrivalTime = baseDate.AddDays(7).AddHours(11), AirlineName = "Flyra", Price = 230, BaggageAllowance = 20, RefundPolicy = "Non-refundable promotional fare", Gate = "A11", Status = "Delayed" }
            );
            await db.SaveChangesAsync();
        }

        // 10. Ensure every Flight has FlightSeats
        var flightsWithoutSeats = await db.Flights.Where(f => !db.FlightSeats.Any(fs => fs.FlightID == f.FlightID)).ToListAsync();
        foreach (var flight in flightsWithoutSeats)
        {
            var aircraftSeatIds = await db.AircraftSeats
                .Where(s => s.AircraftID == flight.AircraftID)
                .Select(s => s.AircraftSeatID)
                .ToListAsync();
            foreach (var seatId in aircraftSeatIds)
                db.FlightSeats.Add(new FlightSeat { FlightID = flight.FlightID, AircraftSeatID = seatId, SeatStatus = "Available" });
        }
        await db.SaveChangesAsync();

        // 11. Seed Sample Bookings, Passengers, Payments, Notifications & ActivityLogs
        if (!await db.Bookings.AnyAsync())
        {
            var ahmed = await db.Customers.FirstOrDefaultAsync(c => c.Email == "ahmed.rashid@gmail.com");
            var sarah = await db.Customers.FirstOrDefaultAsync(c => c.Email == "sarah.mitchell@gmail.com");
            var mohammed = await db.Customers.FirstOrDefaultAsync(c => c.Email == "mohammed.hassan@gmail.com");

            var f101 = await db.Flights.FirstOrDefaultAsync(f => f.FlightNumber == "FY-101");
            var f204 = await db.Flights.FirstOrDefaultAsync(f => f.FlightNumber == "FY-204");
            var f310 = await db.Flights.FirstOrDefaultAsync(f => f.FlightNumber == "FY-310");

            var adminEmp = await db.Employees.FirstOrDefaultAsync(e => e.Email == "admin@flyra.com");
            var fmEmp = await db.Employees.FirstOrDefaultAsync(e => e.Email == "omar.farsi@flyra.com");
            var finEmp = await db.Employees.FirstOrDefaultAsync(e => e.Email == "khaled.ibrahim@flyra.com");

            if (ahmed != null && sarah != null && mohammed != null && f101 != null && f204 != null && f310 != null)
            {
                var p1 = new Passenger { CustomerID = ahmed.CustomerID, FullName = "Ahmed Al-Rashid", PassportNumber = "P9001001", DateOfBirth = new DateTime(1992, 5, 14) };
                var p2 = new Passenger { CustomerID = sarah.CustomerID, FullName = "Sarah Mitchell", PassportNumber = "P9001002", DateOfBirth = new DateTime(1995, 8, 22) };
                var p3 = new Passenger { CustomerID = mohammed.CustomerID, FullName = "Mohammed Hassan", PassportNumber = "P9001003", DateOfBirth = new DateTime(1990, 2, 10) };
                var p4 = new Passenger { CustomerID = mohammed.CustomerID, FullName = "Layla Hassan", PassportNumber = "P9001004", DateOfBirth = new DateTime(1993, 11, 3) };
                db.Passengers.AddRange(p1, p2, p3, p4);
                await db.SaveChangesAsync();

                var b1 = new Booking { BookingReference = "BK-1001", CustomerID = ahmed.CustomerID, FlightID = f101.FlightID, TotalPrice = f101.Price, Status = "Confirmed", CreatedAt = DateTime.UtcNow.AddDays(-2) };
                var b2 = new Booking { BookingReference = "BK-1002", CustomerID = sarah.CustomerID, FlightID = f204.FlightID, TotalPrice = f204.Price, Status = "Pending", CreatedAt = DateTime.UtcNow.AddDays(-1) };
                var b3 = new Booking { BookingReference = "BK-1003", CustomerID = mohammed.CustomerID, FlightID = f310.FlightID, TotalPrice = f310.Price * 2, Status = "Confirmed", CreatedAt = DateTime.UtcNow.AddHours(-6) };
                db.Bookings.AddRange(b1, b2, b3);
                await db.SaveChangesAsync();

                var s1 = await db.FlightSeats.FirstAsync(s => s.FlightID == f101.FlightID && s.SeatStatus == "Available");
                var s2 = await db.FlightSeats.FirstAsync(s => s.FlightID == f204.FlightID && s.SeatStatus == "Available");
                var s3List = await db.FlightSeats.Where(s => s.FlightID == f310.FlightID && s.SeatStatus == "Available").Take(2).ToListAsync();

                s1.SeatStatus = "Booked";
                s2.SeatStatus = "Booked";
                foreach (var seat in s3List) seat.SeatStatus = "Booked";

                db.BookingPassengers.AddRange(
                    new BookingPassenger { BookingID = b1.BookingID, PassengerID = p1.PassengerID, FlightSeatID = s1.FlightSeatID, PassengerFare = f101.Price },
                    new BookingPassenger { BookingID = b2.BookingID, PassengerID = p2.PassengerID, FlightSeatID = s2.FlightSeatID, PassengerFare = f204.Price },
                    new BookingPassenger { BookingID = b3.BookingID, PassengerID = p3.PassengerID, FlightSeatID = s3List[0].FlightSeatID, PassengerFare = f310.Price },
                    new BookingPassenger { BookingID = b3.BookingID, PassengerID = p4.PassengerID, FlightSeatID = s3List[1].FlightSeatID, PassengerFare = f310.Price }
                );

                db.Payments.AddRange(
                    new Payment { BookingID = b1.BookingID, Amount = b1.TotalPrice, PaymentMethod = "Card", PaymentStatus = "Paid", TransactionReference = "TXN-SEED-1001", CreatedAt = DateTime.UtcNow.AddDays(-2), PaidAt = DateTime.UtcNow.AddDays(-2) },
                    new Payment { BookingID = b2.BookingID, Amount = b2.TotalPrice, PaymentMethod = "Card", PaymentStatus = "Pending", TransactionReference = "TXN-SEED-1002", CreatedAt = DateTime.UtcNow.AddDays(-1) },
                    new Payment { BookingID = b3.BookingID, Amount = b3.TotalPrice, PaymentMethod = "Wallet", PaymentStatus = "Paid", TransactionReference = "TXN-SEED-1003", CreatedAt = DateTime.UtcNow.AddHours(-6), PaidAt = DateTime.UtcNow.AddHours(-5) }
                );

                if (adminEmp != null)
                {
                    db.Notifications.Add(new Notification { EmployeeID = adminEmp.EmployeeID, Title = "New Booking Pending Verification", Message = "Booking BK-1002 by Sarah Mitchell has a pending payment.", Channel = "InApp", DeliveryStatus = "Created", IsRead = false, CreatedAt = DateTime.UtcNow.AddHours(-2) });
                    db.Notifications.Add(new Notification { EmployeeID = adminEmp.EmployeeID, Title = "Flight FY-330 Delayed", Message = "Flight FY-330 (JED -> CAI) was marked as Delayed.", Channel = "InApp", DeliveryStatus = "Created", IsRead = false, CreatedAt = DateTime.UtcNow.AddHours(-1) });
                    db.ActivityLogs.Add(new ActivityLog { EmployeeID = adminEmp.EmployeeID, Action = "seeded initial flights and system data", EntityName = "Flight", EntityID = f101.FlightID, CreatedAt = DateTime.UtcNow.AddDays(-2) });
                }
                if (fmEmp != null)
                {
                    db.Notifications.Add(new Notification { EmployeeID = fmEmp.EmployeeID, Title = "Flight FY-330 Delayed", Message = "Flight FY-330 status updated to Delayed.", Channel = "InApp", DeliveryStatus = "Created", IsRead = false, CreatedAt = DateTime.UtcNow.AddHours(-1) });
                    db.ActivityLogs.Add(new ActivityLog { EmployeeID = fmEmp.EmployeeID, Action = "scheduled flight", EntityName = "Flight", EntityID = f310.FlightID, CreatedAt = DateTime.UtcNow.AddDays(-1) });
                }
                if (finEmp != null)
                {
                    db.Notifications.Add(new Notification { EmployeeID = finEmp.EmployeeID, Title = "Payment Pending Verification", Message = "Payment TXN-SEED-1002 ($280) awaits verification.", Channel = "InApp", DeliveryStatus = "Created", IsRead = false, CreatedAt = DateTime.UtcNow.AddHours(-2) });
                    db.ActivityLogs.Add(new ActivityLog { EmployeeID = finEmp.EmployeeID, Action = "verified payment", EntityName = "Payment", EntityID = 1, CreatedAt = DateTime.UtcNow.AddHours(-5) });
                }
                db.ActivityLogs.Add(new ActivityLog { CustomerID = ahmed.CustomerID, Action = "created booking", EntityName = "Booking", EntityID = b1.BookingID, CreatedAt = DateTime.UtcNow.AddDays(-2) });
                db.ActivityLogs.Add(new ActivityLog { CustomerID = sarah.CustomerID, Action = "initiated payment", EntityName = "Booking", EntityID = b2.BookingID, CreatedAt = DateTime.UtcNow.AddDays(-1) });

                await db.SaveChangesAsync();
            }
        }
    }
}
