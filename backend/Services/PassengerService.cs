using FLYRA.DTOs.Passenger; using FLYRA.Models; using FLYRA.Repositories.Interfaces; using FLYRA.Services.Interfaces; using Microsoft.EntityFrameworkCore;
namespace FLYRA.Services;
public class PassengerService : IPassengerService
{
 private readonly IGenericRepository<Passenger> _repo; private readonly IGenericRepository<BookingPassenger> _bookingPassengers;
 public PassengerService(IGenericRepository<Passenger> repo,IGenericRepository<BookingPassenger> bookingPassengers){_repo=repo;_bookingPassengers=bookingPassengers;}
 public async Task<IEnumerable<PassengerResponseDto>> GetAllAsync(){var rows=await _repo.Query().ToListAsync();return rows.Select(Map);}
 public async Task<PassengerResponseDto> GetByIdAsync(int id){var x=await _repo.GetByIdAsync(id)??throw new KeyNotFoundException("Passenger not found.");return Map(x);}
 public async Task<PassengerResponseDto> GetByIdForCustomerAsync(int id,int customerId){var x=await _repo.Query().FirstOrDefaultAsync(p=>p.PassengerID==id&&p.CustomerID==customerId)??throw new KeyNotFoundException("Passenger not found.");return Map(x);}
 public async Task<PassengerResponseDto> CreateAsync(PassengerCreateDto dto)=>await CreateCoreAsync(dto,null);
 public async Task<PassengerResponseDto> CreateForCustomerAsync(PassengerCreateDto dto,int customerId)=>await CreateCoreAsync(dto,customerId);
 private async Task<PassengerResponseDto> CreateCoreAsync(PassengerCreateDto dto,int? customerId){if(dto.DateOfBirth.Date>=DateTime.UtcNow.Date)throw new ArgumentException("Invalid date of birth.");if(await _repo.Query().AnyAsync(p=>p.PassportNumber==dto.PassportNumber))throw new InvalidOperationException("Passport number already exists.");var x=new Passenger{FullName=dto.FullName,PassportNumber=dto.PassportNumber,DateOfBirth=dto.DateOfBirth,CustomerID=customerId};await _repo.AddAsync(x);await _repo.SaveChangesAsync();return Map(x);}
 public async Task<PassengerResponseDto> UpdateAsync(int id,PassengerUpdateDto dto){var x=await _repo.GetByIdAsync(id)??throw new KeyNotFoundException("Passenger not found.");return await UpdateCoreAsync(x,dto);}
 public async Task<PassengerResponseDto> UpdateForCustomerAsync(int id,PassengerUpdateDto dto,int customerId){var x=await _repo.Query().FirstOrDefaultAsync(p=>p.PassengerID==id&&p.CustomerID==customerId)??throw new KeyNotFoundException("Passenger not found.");return await UpdateCoreAsync(x,dto);}
 private async Task<PassengerResponseDto> UpdateCoreAsync(Passenger x,PassengerUpdateDto dto){if(dto.DateOfBirth.Date>=DateTime.UtcNow.Date)throw new ArgumentException("Invalid date of birth.");if(await _repo.Query().AnyAsync(p=>p.PassportNumber==dto.PassportNumber&&p.PassengerID!=x.PassengerID))throw new InvalidOperationException("Passport number already exists.");x.FullName=dto.FullName;x.PassportNumber=dto.PassportNumber;x.DateOfBirth=dto.DateOfBirth;_repo.Update(x);await _repo.SaveChangesAsync();return Map(x);}
 public async Task DeleteAsync(int id){var x=await _repo.GetByIdAsync(id)??throw new KeyNotFoundException("Passenger not found.");await DeleteCoreAsync(x);}
 public async Task DeleteForCustomerAsync(int id,int customerId){var x=await _repo.Query().FirstOrDefaultAsync(p=>p.PassengerID==id&&p.CustomerID==customerId)??throw new KeyNotFoundException("Passenger not found.");await DeleteCoreAsync(x);}
 private async Task DeleteCoreAsync(Passenger x){if(await _bookingPassengers.Query().AnyAsync(bp=>bp.PassengerID==x.PassengerID))throw new InvalidOperationException("Cannot delete passenger because booking records exist.");_repo.Delete(x);await _repo.SaveChangesAsync();}
 private static PassengerResponseDto Map(Passenger x)=>new(){PassengerID=x.PassengerID,CustomerID=x.CustomerID,FullName=x.FullName,PassportNumber=x.PassportNumber,DateOfBirth=x.DateOfBirth};
}
