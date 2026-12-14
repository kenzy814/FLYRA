using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FLYRA.Migrations;

public partial class AddPayments : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Payments",
            columns: table => new
            {
                PaymentID = table.Column<int>(type: "int", nullable: false).Annotation("SqlServer:Identity", "1, 1"),
                BookingID = table.Column<int>(type: "int", nullable: false),
                Amount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                PaymentMethod = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                PaymentStatus = table.Column<string>(type: "nvarchar(max)", nullable: false),
                TransactionReference = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                PaidAt = table.Column<DateTime>(type: "datetime2", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Payments", x => x.PaymentID);
                table.ForeignKey(name: "FK_Payments_Bookings_BookingID", column: x => x.BookingID, principalTable: "Bookings", principalColumn: "BookingID");
            });

        migrationBuilder.AddColumn<int>(name: "CustomerID", table: "Passengers", type: "int", nullable: true);
        migrationBuilder.CreateIndex(name: "IX_Passengers_CustomerID", table: "Passengers", column: "CustomerID");
        migrationBuilder.AddForeignKey(name: "FK_Passengers_Customers_CustomerID", table: "Passengers", column: "CustomerID", principalTable: "Customers", principalColumn: "CustomerID");
        migrationBuilder.CreateIndex(name: "IX_Payments_BookingID", table: "Payments", column: "BookingID");
        migrationBuilder.CreateIndex(name: "IX_Payments_TransactionReference", table: "Payments", column: "TransactionReference", unique: true, filter: "[TransactionReference] IS NOT NULL");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "Payments");
        migrationBuilder.DropForeignKey(name: "FK_Passengers_Customers_CustomerID", table: "Passengers");
        migrationBuilder.DropIndex(name: "IX_Passengers_CustomerID", table: "Passengers");
        migrationBuilder.DropColumn(name: "CustomerID", table: "Passengers");
    }
}
