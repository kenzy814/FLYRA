IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [Aircrafts] (
    [AircraftID] int NOT NULL IDENTITY,
    [RegistrationNo] nvarchar(max) NOT NULL,
    [Model] nvarchar(max) NOT NULL,
    [TotalSeats] int NOT NULL,
    [IsActive] bit NOT NULL,
    CONSTRAINT [PK_Aircrafts] PRIMARY KEY ([AircraftID])
);

CREATE TABLE [Airports] (
    [AirportID] int NOT NULL IDENTITY,
    [Code] nvarchar(max) NOT NULL,
    [Name] nvarchar(max) NOT NULL,
    [City] nvarchar(max) NOT NULL,
    [Country] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Airports] PRIMARY KEY ([AirportID])
);

CREATE TABLE [Customers] (
    [CustomerID] int NOT NULL IDENTITY,
    [Email] nvarchar(max) NOT NULL,
    [FullName] nvarchar(max) NOT NULL,
    [PasswordHash] nvarchar(max) NOT NULL,
    [PhoneNumber] nvarchar(max) NOT NULL,
    [IsEmailVerified] bit NOT NULL,
    [AccountStatus] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Customers] PRIMARY KEY ([CustomerID])
);

CREATE TABLE [Passengers] (
    [PassengerID] int NOT NULL IDENTITY,
    [FullName] nvarchar(max) NOT NULL,
    [PassportNumber] nvarchar(max) NOT NULL,
    [DateOfBirth] datetime2 NOT NULL,
    CONSTRAINT [PK_Passengers] PRIMARY KEY ([PassengerID])
);

CREATE TABLE [Permissions] (
    [PermissionID] int NOT NULL IDENTITY,
    [PermissionCode] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Permissions] PRIMARY KEY ([PermissionID])
);

CREATE TABLE [Roles] (
    [RoleID] int NOT NULL IDENTITY,
    [RoleName] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Roles] PRIMARY KEY ([RoleID])
);

CREATE TABLE [AircraftSeats] (
    [AircraftSeatID] int NOT NULL IDENTITY,
    [AircraftID] int NOT NULL,
    [SeatNumber] nvarchar(450) NOT NULL,
    [SeatClass] nvarchar(max) NOT NULL,
    [SeatType] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_AircraftSeats] PRIMARY KEY ([AircraftSeatID]),
    CONSTRAINT [FK_AircraftSeats_Aircrafts_AircraftID] FOREIGN KEY ([AircraftID]) REFERENCES [Aircrafts] ([AircraftID])
);

CREATE TABLE [Flights] (
    [FlightID] int NOT NULL IDENTITY,
    [FlightNumber] nvarchar(max) NOT NULL,
    [OriginAirportID] int NOT NULL,
    [DestinationAirportID] int NOT NULL,
    [AircraftID] int NOT NULL,
    [DepartureTime] datetime2 NOT NULL,
    [ArrivalTime] datetime2 NOT NULL,
    [AirlineName] nvarchar(max) NOT NULL,
    [Price] decimal(18,2) NOT NULL,
    [BaggageAllowance] decimal(8,2) NOT NULL,
    [RefundPolicy] nvarchar(max) NOT NULL,
    [Gate] nvarchar(max) NOT NULL,
    [Status] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_Flights] PRIMARY KEY ([FlightID]),
    CONSTRAINT [FK_Flights_Aircrafts_AircraftID] FOREIGN KEY ([AircraftID]) REFERENCES [Aircrafts] ([AircraftID]),
    CONSTRAINT [FK_Flights_Airports_DestinationAirportID] FOREIGN KEY ([DestinationAirportID]) REFERENCES [Airports] ([AirportID]),
    CONSTRAINT [FK_Flights_Airports_OriginAirportID] FOREIGN KEY ([OriginAirportID]) REFERENCES [Airports] ([AirportID])
);

CREATE TABLE [Employees] (
    [EmployeeID] int NOT NULL IDENTITY,
    [Email] nvarchar(max) NOT NULL,
    [RoleID] int NOT NULL,
    [FullName] nvarchar(max) NOT NULL,
    [PasswordHash] nvarchar(max) NOT NULL,
    [PhoneNumber] nvarchar(max) NOT NULL,
    [AccountStatus] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Employees] PRIMARY KEY ([EmployeeID]),
    CONSTRAINT [FK_Employees_Roles_RoleID] FOREIGN KEY ([RoleID]) REFERENCES [Roles] ([RoleID])
);

CREATE TABLE [RolePermissions] (
    [RoleID] int NOT NULL,
    [PermissionID] int NOT NULL,
    CONSTRAINT [PK_RolePermissions] PRIMARY KEY ([RoleID], [PermissionID]),
    CONSTRAINT [FK_RolePermissions_Permissions_PermissionID] FOREIGN KEY ([PermissionID]) REFERENCES [Permissions] ([PermissionID]),
    CONSTRAINT [FK_RolePermissions_Roles_RoleID] FOREIGN KEY ([RoleID]) REFERENCES [Roles] ([RoleID])
);

CREATE TABLE [Bookings] (
    [BookingID] int NOT NULL IDENTITY,
    [BookingReference] nvarchar(max) NOT NULL,
    [CustomerID] int NOT NULL,
    [FlightID] int NOT NULL,
    [TotalPrice] decimal(18,2) NOT NULL,
    [Status] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Bookings] PRIMARY KEY ([BookingID]),
    CONSTRAINT [FK_Bookings_Customers_CustomerID] FOREIGN KEY ([CustomerID]) REFERENCES [Customers] ([CustomerID]),
    CONSTRAINT [FK_Bookings_Flights_FlightID] FOREIGN KEY ([FlightID]) REFERENCES [Flights] ([FlightID])
);

CREATE TABLE [FlightSeats] (
    [FlightSeatID] int NOT NULL IDENTITY,
    [FlightID] int NOT NULL,
    [AircraftSeatID] int NOT NULL,
    [SeatStatus] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_FlightSeats] PRIMARY KEY ([FlightSeatID]),
    CONSTRAINT [FK_FlightSeats_AircraftSeats_AircraftSeatID] FOREIGN KEY ([AircraftSeatID]) REFERENCES [AircraftSeats] ([AircraftSeatID]),
    CONSTRAINT [FK_FlightSeats_Flights_FlightID] FOREIGN KEY ([FlightID]) REFERENCES [Flights] ([FlightID])
);

CREATE TABLE [ActivityLogs] (
    [ActivityLogID] int NOT NULL IDENTITY,
    [EmployeeID] int NULL,
    [CustomerID] int NULL,
    [Action] nvarchar(max) NOT NULL,
    [EntityName] nvarchar(max) NOT NULL,
    [EntityID] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_ActivityLogs] PRIMARY KEY ([ActivityLogID]),
    CONSTRAINT [CK_ActivityLog_OneActor] CHECK ((CASE WHEN CustomerID IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN EmployeeID IS NOT NULL THEN 1 ELSE 0 END) = 1),
    CONSTRAINT [FK_ActivityLogs_Customers_CustomerID] FOREIGN KEY ([CustomerID]) REFERENCES [Customers] ([CustomerID]),
    CONSTRAINT [FK_ActivityLogs_Employees_EmployeeID] FOREIGN KEY ([EmployeeID]) REFERENCES [Employees] ([EmployeeID])
);

CREATE TABLE [Notifications] (
    [NotificationID] int NOT NULL IDENTITY,
    [CustomerID] int NULL,
    [EmployeeID] int NULL,
    [Title] nvarchar(max) NOT NULL,
    [Message] nvarchar(max) NOT NULL,
    [Channel] nvarchar(max) NOT NULL,
    [DeliveryStatus] nvarchar(max) NOT NULL,
    [IsRead] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Notifications] PRIMARY KEY ([NotificationID]),
    CONSTRAINT [CK_Notification_OneRecipient] CHECK ((CASE WHEN CustomerID IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN EmployeeID IS NOT NULL THEN 1 ELSE 0 END) = 1),
    CONSTRAINT [FK_Notifications_Customers_CustomerID] FOREIGN KEY ([CustomerID]) REFERENCES [Customers] ([CustomerID]),
    CONSTRAINT [FK_Notifications_Employees_EmployeeID] FOREIGN KEY ([EmployeeID]) REFERENCES [Employees] ([EmployeeID])
);

CREATE TABLE [BookingPassengers] (
    [BookingPassengerID] int NOT NULL IDENTITY,
    [BookingID] int NOT NULL,
    [PassengerID] int NOT NULL,
    [FlightSeatID] int NOT NULL,
    [PassengerFare] decimal(18,2) NOT NULL,
    CONSTRAINT [PK_BookingPassengers] PRIMARY KEY ([BookingPassengerID]),
    CONSTRAINT [FK_BookingPassengers_Bookings_BookingID] FOREIGN KEY ([BookingID]) REFERENCES [Bookings] ([BookingID]),
    CONSTRAINT [FK_BookingPassengers_FlightSeats_FlightSeatID] FOREIGN KEY ([FlightSeatID]) REFERENCES [FlightSeats] ([FlightSeatID]),
    CONSTRAINT [FK_BookingPassengers_Passengers_PassengerID] FOREIGN KEY ([PassengerID]) REFERENCES [Passengers] ([PassengerID])
);

CREATE INDEX [IX_ActivityLogs_CustomerID] ON [ActivityLogs] ([CustomerID]);

CREATE INDEX [IX_ActivityLogs_EmployeeID] ON [ActivityLogs] ([EmployeeID]);

CREATE UNIQUE INDEX [IX_AircraftSeats_AircraftID_SeatNumber] ON [AircraftSeats] ([AircraftID], [SeatNumber]);

CREATE INDEX [IX_BookingPassengers_BookingID] ON [BookingPassengers] ([BookingID]);

CREATE UNIQUE INDEX [IX_BookingPassengers_FlightSeatID] ON [BookingPassengers] ([FlightSeatID]);

CREATE INDEX [IX_BookingPassengers_PassengerID] ON [BookingPassengers] ([PassengerID]);

CREATE INDEX [IX_Bookings_CustomerID] ON [Bookings] ([CustomerID]);

CREATE INDEX [IX_Bookings_FlightID] ON [Bookings] ([FlightID]);

CREATE INDEX [IX_Employees_RoleID] ON [Employees] ([RoleID]);

CREATE INDEX [IX_Flights_AircraftID] ON [Flights] ([AircraftID]);

CREATE INDEX [IX_Flights_DestinationAirportID] ON [Flights] ([DestinationAirportID]);

CREATE INDEX [IX_Flights_OriginAirportID] ON [Flights] ([OriginAirportID]);

CREATE INDEX [IX_FlightSeats_AircraftSeatID] ON [FlightSeats] ([AircraftSeatID]);

CREATE UNIQUE INDEX [IX_FlightSeats_FlightID_AircraftSeatID] ON [FlightSeats] ([FlightID], [AircraftSeatID]);

CREATE INDEX [IX_Notifications_CustomerID] ON [Notifications] ([CustomerID]);

CREATE INDEX [IX_Notifications_EmployeeID] ON [Notifications] ([EmployeeID]);

CREATE INDEX [IX_RolePermissions_PermissionID] ON [RolePermissions] ([PermissionID]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261201055455_InitialCreate', N'10.0.0');

COMMIT;
GO

