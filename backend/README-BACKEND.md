# FLYRA Backend API

This package contains the ASP.NET Core Web API backend. Frontend integration is intentionally not included in this delivery.

## Included backend work

- JWT authentication for customers and employees.
- Secure password hashing with ASP.NET Core PasswordHasher.
- Employee management and role/permission management.
- Permission claims in employee JWTs and policy-based API authorization.
- Notifications and activity-log APIs.
- Flight search by origin airport code, destination airport code, and departure date.
- Automatic FlightSeat creation from the selected aircraft's AircraftSeats.
- Booking seat reservation, seat release on cancellation, and booking total recalculation. Passenger fares are calculated server-side from the selected flight price; clients cannot set them.
- Customer-owned passenger profiles, booking passenger assignment, seat reservation, and total recalculation.
- Basic payment records, finance verification, booking confirmation, and refund status handling.
- Swagger UI, JWT authorization in Swagger, CORS configuration, global exception handling.
- Startup seeding for employee roles and permissions, optional initial Admin account.

## Important payment limitation

The payment endpoints implement payment **records and a manual finance verification workflow**. The customer creates a Pending payment; a Finance/Admin employee verifies the transaction and marks it Paid or Failed. A paid payment can later be marked Refunded. They do not connect to a real card processor, wallet, bank, or payment gateway. Finance/Admin must mark a pending payment as `Paid`, `Failed`, or a paid payment as `Refunded`. Do not collect or store card numbers, CVVs, or other sensitive payment credentials in this API.

## 1. Configure the database

Edit `ConnectionStrings:DefaultConnection` in `appsettings.json` for your SQL Server instance.

## 2. Configure JWT and the first Admin account

For local development, set environment variables before running the project (PowerShell):

```powershell
$env:Jwt__Key = "REPLACE_WITH_A_LONG_RANDOM_SECRET_AT_LEAST_32_BYTES"
$env:SeedAdmin__Email = "admin@flyra.local"
$env:SeedAdmin__Password = "Use_A_Strong_Development_Password_123!"
$env:SeedAdmin__FullName = "Flyra Administrator"
$env:SeedAdmin__PhoneNumber = ""
```

The seeder creates the Admin employee only when both `SeedAdmin:Email` and `SeedAdmin:Password` are configured and that email does not already exist. Do not commit real secrets to source control. For production, use user-secrets or a secure environment/secret provider and replace the development JWT key.

## 3. Apply database migrations

A new `Payments` table was added. The project includes the `AddPayments` migration. In Visual Studio Package Manager Console, run:

```powershell
Update-Database
```

Or with the .NET CLI:

```powershell
dotnet ef database update
```

`Program.cs` also calls `Database.Migrate()` at startup, but apply and verify migrations during development before testing the API.

## 4. Run and open Swagger

Run the `FLYRA` project. Open:

```text
https://localhost:<your-https-port>/swagger
```

Use `POST /api/Auth/employee/login` with the configured Admin email/password. Copy the returned token, click **Authorize** in Swagger, and paste the token without adding `Bearer` (Swagger adds the scheme).

## 5. Authentication endpoints

- `POST /api/Auth/customer/register`
- `POST /api/Auth/customer/login`
- `POST /api/Auth/employee/login`

Customer registration body:

```json
{
  "email": "customer@example.com",
  "fullName": "Test Customer",
  "password": "StrongPassword123!",
  "phoneNumber": "01000000000"
}
```

Login body:

```json
{
  "email": "admin@flyra.local",
  "password": "Use_A_Strong_Development_Password_123!"
}
```

## 6. Main endpoints

### Flights
- `GET /api/Flight/search?originCode=CAI&destinationCode=JED&departureDate=2026-12-20` (public search)
- `GET /api/FlightSeat/flight/{flightId}/available` (public available seat map)
- `GET /api/Flight`
- `GET /api/Flight/{id}`
- `POST /api/Flight`, `PUT /api/Flight/{id}`, `DELETE /api/Flight/{id}` (Flights.Manage)

### Bookings and passengers
- `POST /api/Passenger` (Customer token; creates a passenger profile owned by the logged-in customer)
- `GET /api/Passenger/{id}` (customer can only access their own passenger profile)
- `POST /api/Booking` (Customer token; CustomerID is taken from the token)
- `GET /api/Booking/mine` (Customer token)
- `GET /api/Booking/{id}` (owner customer or employee with Bookings.Read)
- `GET /api/BookingPassenger/booking/{bookingId}` (owner customer or employee with Bookings.Read)
- `POST /api/BookingPassenger` (owner customer or employee with Bookings.Manage)
- `PUT /api/Booking/{id}` with `{ "status": "Cancelled" }` (owner can cancel; employee with Bookings.Manage can manage)
- `POST /api/BookingPassenger` and related endpoints (Bookings.Manage employee permission)

### Payments
- `POST /api/Payment` (Customer token; creates a Pending payment for the customer's own booking)
- `GET /api/Payment/mine` (Customer token)
- `GET /api/Payment` (Payments.Read)
- `PATCH /api/Payment/{id}/status` with `{ "paymentStatus": "Paid" }`, `Failed`, or `Refunded` (Refunds.Manage)

### Employees, roles, and permissions
- `api/Employee` (Admin role)
- `api/Role` (Admin role)
- `api/Permission` (Admin role)
- `PUT /api/Role/{id}/permissions` with `{ "permissionIDs": [1,2,3] }`

### Notifications and activity logs
- `GET /api/Notification/mine`
- `PATCH /api/Notification/{id}/read`
- `POST /api/Notification` (Notifications.Manage)
- `GET /api/ActivityLog` (ActivityLogs.Read)

## 7. Roles and permission seeding

At startup the database seeder creates these employee roles:

- Admin
- Flight Manager
- Customer Service
- Finance

It seeds permission codes and default mappings. Employee JWTs include the permissions assigned to their role at login time. If an Admin changes a role's permissions, employees should log in again to receive an updated token.

## 8. CORS

Allowed frontend origins are configured under `Cors:AllowedOrigins` in `appsettings.json`. Add the actual frontend origin there when the integration phase begins. Frontend integration itself has not been performed.

## 9. Verification notes

The project files were updated and reviewed statically in this environment. A .NET SDK/SQL Server runtime was not available here, so a real `dotnet build`, migration execution, database test, and Postman run could not be performed. Run `dotnet restore`, `dotnet build`, and the API tests locally before considering the backend runtime-verified.
