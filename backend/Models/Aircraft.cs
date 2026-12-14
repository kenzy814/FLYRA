namespace FLYRA.Models
{
    public class Aircraft
    {
        public int AircraftID { get; set; }

        public string RegistrationNo { get; set; } = string.Empty;

        public string Model { get; set; } = string.Empty;

        public int TotalSeats { get; set; }

        public bool IsActive { get; set; }
    }
}
