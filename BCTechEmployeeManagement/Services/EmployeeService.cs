using BCTechEmployeeManagement.Models;
using BCTechEmployeeManagement.Repositories;

namespace BCTechEmployeeManagement.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IEmployeeRepository _employeeRepository;

        public EmployeeService(IEmployeeRepository employeeRepository)
        {
            _employeeRepository = employeeRepository;
        }

        public Task<IEnumerable<Employee>> GetAllAsync() {
           return _employeeRepository.GetAllAsync();
        }

        public Task<Employee?> GetByIdAsync(int id) {
            return _employeeRepository.GetByIdAsync(id);
        }

        public Task AddAsync(Employee employee) {
            return _employeeRepository.AddAsync(employee);
        }

        public Task UpdateAsync(Employee employee) { 
            return _employeeRepository.UpdateAsync(employee);
        }

        public Task DeleteAsync(int id) {
            return _employeeRepository.DeleteAsync(id);
        }
    }
}