
using FLYRA.DTOs.Customer;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;

namespace FLYRA.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly IGenericRepository<Customer> _repository;
        private readonly IGenericRepository<Booking> _bookingRepository;
        private readonly IGenericRepository<Notification> _notificationRepository;
        private readonly IGenericRepository<ActivityLog> _activityLogRepository;
        private readonly IPasswordHasher<Customer> _passwordHasher;

        public CustomerService(
            IGenericRepository<Customer> repository,
            IGenericRepository<Booking> bookingRepository,
            IGenericRepository<Notification> notificationRepository,
            IGenericRepository<ActivityLog> activityLogRepository,
            IPasswordHasher<Customer> passwordHasher)
        {
            _repository = repository;
            _bookingRepository = bookingRepository;
            _notificationRepository = notificationRepository;
            _activityLogRepository = activityLogRepository;
            _passwordHasher = passwordHasher;
        }

        public async Task<IEnumerable<CustomerResponseDto>> GetAllAsync()
        {
            return await _repository.Query()
                .Select(c => new CustomerResponseDto
                {
                    CustomerID = c.CustomerID,
                    Email = c.Email,
                    FullName = c.FullName,
                    PhoneNumber = c.PhoneNumber,
                    IsEmailVerified = c.IsEmailVerified,
                    AccountStatus = c.AccountStatus,
                    CreatedAt = c.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<CustomerResponseDto> GetByIdAsync(int id)
        {
            var customer = await _repository.GetByIdAsync(id);

            if (customer == null)
                throw new KeyNotFoundException("Customer not found.");

            return MapToDto(customer);
        }

        public async Task<CustomerResponseDto> CreateAsync(CustomerCreateDto dto)
        {
            var exists = await _repository.Query()
                .AnyAsync(c => c.Email == dto.Email);

            if (exists)
                throw new InvalidOperationException("Email already exists.");

            var customer = new Customer
            {
                Email = dto.Email,
                FullName = dto.FullName,
                PhoneNumber = dto.PhoneNumber,
                IsEmailVerified = false,
                AccountStatus = "Active",
                CreatedAt = DateTime.UtcNow
            };

            customer.PasswordHash = _passwordHasher.HashPassword(customer, dto.Password);
            await _repository.AddAsync(customer);
            await _repository.SaveChangesAsync();

            return MapToDto(customer);
        }

        public async Task<CustomerResponseDto> UpdateAsync(
            int id, CustomerUpdateDto dto)
        {
            var customer = await _repository.GetByIdAsync(id);

            if (customer == null)
                throw new KeyNotFoundException("Customer not found.");

            var exists = await _repository.Query()
                .AnyAsync(c => c.Email == dto.Email &&
                               c.CustomerID != id);

            if (exists)
                throw new InvalidOperationException("Email already exists.");

            customer.Email = dto.Email;
            customer.FullName = dto.FullName;
            customer.PhoneNumber = dto.PhoneNumber;
            customer.AccountStatus = dto.AccountStatus;
            customer.IsEmailVerified = dto.IsEmailVerified;

            _repository.Update(customer);
            await _repository.SaveChangesAsync();

            return MapToDto(customer);
        }

        public async Task DeleteAsync(int id)
        {
            var customer = await _repository.GetByIdAsync(id);

            if (customer == null)
                throw new KeyNotFoundException("Customer not found.");

            var hasBookings = await _bookingRepository.Query()
                .AnyAsync(b => b.CustomerID == id);
            var hasPassengers = await _repository.Query().Where(c => c.CustomerID == id).SelectMany(c => c.Passengers).AnyAsync();

            var hasNotifications = await _notificationRepository.Query()
                .AnyAsync(n => n.CustomerID == id);

            var hasActivityLogs = await _activityLogRepository.Query()
                .AnyAsync(a => a.CustomerID == id);

            if (hasBookings || hasPassengers || hasNotifications || hasActivityLogs)
                throw new InvalidOperationException(
                    "Cannot delete customer because related records exist.");

            _repository.Delete(customer);
            await _repository.SaveChangesAsync();
        }

        private static CustomerResponseDto MapToDto(Customer customer)
        {
            return new CustomerResponseDto
            {
                CustomerID = customer.CustomerID,
                Email = customer.Email,
                FullName = customer.FullName,
                PhoneNumber = customer.PhoneNumber,
                IsEmailVerified = customer.IsEmailVerified,
                AccountStatus = customer.AccountStatus,
                CreatedAt = customer.CreatedAt
            };
        }
    }
}
