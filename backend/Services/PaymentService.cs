using FLYRA.DTOs.Payment; using FLYRA.Models; using FLYRA.Repositories.Interfaces; using FLYRA.Services.Interfaces; using Microsoft.EntityFrameworkCore;
namespace FLYRA.Services;
public class PaymentService : IPaymentService
{
 private readonly IGenericRepository<Payment> _payments; private readonly IGenericRepository<Booking> _bookings;
 private readonly IGenericRepository<BookingPassenger> _bookingPassengers; private readonly IGenericRepository<FlightSeat> _flightSeats;
 private readonly INotificationService _notifications; private readonly IActivityLogService _logs;
 public PaymentService(IGenericRepository<Payment> payments,IGenericRepository<Booking> bookings,IGenericRepository<BookingPassenger> bookingPassengers,IGenericRepository<FlightSeat> flightSeats,INotificationService notifications,IActivityLogService logs)
 { _payments=payments;_bookings=bookings;_bookingPassengers=bookingPassengers;_flightSeats=flightSeats;_notifications=notifications;_logs=logs; }
 public async Task<IEnumerable<PaymentResponseDto>> GetAllAsync(){var rows=await _payments.Query().Include(p=>p.Booking).OrderByDescending(p=>p.CreatedAt).ToListAsync();return rows.Select(Map);}
 public async Task<IEnumerable<PaymentResponseDto>> GetForCustomerAsync(int customerId){var rows=await _payments.Query().Include(p=>p.Booking).Where(p=>p.Booking.CustomerID==customerId).OrderByDescending(p=>p.CreatedAt).ToListAsync();return rows.Select(Map);}
 public async Task<PaymentResponseDto> CreateAsync(PaymentCreateDto dto,int customerId)
 {
  var booking=await _bookings.GetByIdAsync(dto.BookingID)??throw new KeyNotFoundException("Booking not found.");
  if(booking.CustomerID!=customerId)throw new UnauthorizedAccessException("You can only pay for your own bookings.");
  if(booking.Status!="Pending")throw new InvalidOperationException("Only pending bookings can be paid.");
  if(booking.TotalPrice<=0)throw new InvalidOperationException("Add at least one passenger and seat before starting payment.");
  if(dto.Amount!=booking.TotalPrice)throw new ArgumentException("Payment amount must match the booking total.");
  if(await _payments.Query().AnyAsync(p=>p.BookingID==dto.BookingID&&p.PaymentStatus=="Pending"))throw new InvalidOperationException("A pending payment already exists for this booking.");
  var allowedMethods=new[]{"Card","Wallet","BankTransfer","Cash"};if(!allowedMethods.Contains(dto.PaymentMethod,StringComparer.OrdinalIgnoreCase))throw new ArgumentException("Unsupported payment method.");
  var payment=new Payment{BookingID=booking.BookingID,Amount=dto.Amount,PaymentMethod=dto.PaymentMethod,PaymentStatus="Pending",TransactionReference=string.IsNullOrWhiteSpace(dto.TransactionReference)?null:dto.TransactionReference.Trim(),CreatedAt=DateTime.UtcNow};
  await _payments.AddAsync(payment);await _payments.SaveChangesAsync();
  await _notifications.CreateAsync(new FLYRA.DTOs.Notification.NotificationCreateDto{CustomerID=customerId,Title="Payment initiated",Message=$"Payment for booking {booking.BookingReference} is pending verification."});
  await _logs.LogCustomerAsync(customerId,"Initiated payment","Payment",payment.PaymentID);
  return await GetByIdAsync(payment.PaymentID);
 }
 public async Task<PaymentResponseDto> UpdateStatusAsync(int id,PaymentStatusUpdateDto dto)
 {
  var payment=await _payments.GetByIdAsync(id)??throw new KeyNotFoundException("Payment not found.");
  var booking=await _bookings.GetByIdAsync(payment.BookingID)??throw new KeyNotFoundException("Booking not found.");
  if(dto.PaymentStatus is not ("Paid" or "Failed" or "Refunded"))throw new ArgumentException("Payment status must be Paid, Failed, or Refunded.");
  if(payment.PaymentStatus!="Pending"&&!(payment.PaymentStatus=="Paid"&&dto.PaymentStatus=="Refunded"))throw new InvalidOperationException("This payment status cannot be changed.");
  if(dto.PaymentStatus=="Paid")
  {
   if(await _payments.Query().AnyAsync(p=>p.BookingID==booking.BookingID&&p.PaymentID!=id&&p.PaymentStatus=="Paid"))throw new InvalidOperationException("This booking already has a paid payment.");
   payment.PaymentStatus="Paid";payment.PaidAt=DateTime.UtcNow;booking.Status="Confirmed";_bookings.Update(booking);
   await _notifications.CreateAsync(new FLYRA.DTOs.Notification.NotificationCreateDto{CustomerID=booking.CustomerID,Title="Payment confirmed",Message=$"Payment for booking {booking.BookingReference} was confirmed."});
  }
  else if(dto.PaymentStatus=="Failed")
  {
   payment.PaymentStatus="Failed";
   await _notifications.CreateAsync(new FLYRA.DTOs.Notification.NotificationCreateDto{CustomerID=booking.CustomerID,Title="Payment failed",Message=$"Payment for booking {booking.BookingReference} was not approved."});
  }
  else
  {
   if(payment.PaymentStatus!="Paid")throw new InvalidOperationException("Only paid payments can be refunded.");
   payment.PaymentStatus="Refunded";booking.Status="Cancelled";_bookings.Update(booking);
   var passengers=await _bookingPassengers.Query().Where(x=>x.BookingID==booking.BookingID).ToListAsync();
   foreach(var passenger in passengers){var seat=await _flightSeats.GetByIdAsync(passenger.FlightSeatID);if(seat!=null){seat.SeatStatus="Available";_flightSeats.Update(seat);}_bookingPassengers.Delete(passenger);}
   await _notifications.CreateAsync(new FLYRA.DTOs.Notification.NotificationCreateDto{CustomerID=booking.CustomerID,Title="Payment refunded",Message=$"Payment for booking {booking.BookingReference} was marked as refunded."});
  }
  _payments.Update(payment);await _payments.SaveChangesAsync();return await GetByIdAsync(id);
 }
 private async Task<PaymentResponseDto> GetByIdAsync(int id){var p=await _payments.Query().Include(x=>x.Booking).FirstOrDefaultAsync(x=>x.PaymentID==id)??throw new KeyNotFoundException("Payment not found.");return Map(p);}
 private static PaymentResponseDto Map(Payment p)=>new(){PaymentID=p.PaymentID,BookingID=p.BookingID,BookingReference=p.Booking?.BookingReference??string.Empty,Amount=p.Amount,PaymentMethod=p.PaymentMethod,PaymentStatus=p.PaymentStatus,TransactionReference=p.TransactionReference,CreatedAt=p.CreatedAt,PaidAt=p.PaidAt};
}
