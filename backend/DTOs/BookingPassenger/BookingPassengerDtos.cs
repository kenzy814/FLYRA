
using System.ComponentModel.DataAnnotations;

namespace FLYRA.DTOs.BookingPassenger
{
    public class BookingPassengerCreateDto
    {
        [Range(1, int.MaxValue)]
        public int BookingID { get; set; }

        [Range(1, int.MaxValue)]
        public int PassengerID { get; set; }

        [Range(1, int.MaxValue)]
        public int FlightSeatID { get; set; }

        [Range(0, 1000000)]
        public decimal PassengerFare { get; set; }
    }

    public class BookingPassengerUpdateDto
    {
        [Range(1, int.MaxValue)]
        public int FlightSeatID { get; set; }

        [Range(0, 1000000)]
        public decimal PassengerFare { get; set; }
    }

    public class BookingPassengerResponseDto
    {
        public int BookingPassengerID { get; set; }
        public int BookingID { get; set; }
        public int PassengerID { get; set; }
        public string? PassengerName { get; set; }
        public int FlightSeatID { get; set; }
        public string? SeatNumber { get; set; }
        public decimal PassengerFare { get; set; }
    }
}
