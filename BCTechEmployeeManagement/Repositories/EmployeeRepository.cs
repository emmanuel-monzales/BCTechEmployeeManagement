using BCTechEmployeeManagement.Data;
using BCTechEmployeeManagement.Models;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Data.Common;

namespace BCTechEmployeeManagement.Repositories
{
    public class EmployeeRepository : IEmployeeRepository
    {
        private readonly ApplicationDbContext _context;

        public EmployeeRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Employee>> GetAllAsync()
        {
            return await _context.Employees
                .FromSqlRaw("EXEC sp_GetAllEmployees")
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<Employee?> GetByIdAsync(int id)
        {
            var rows = await _context.Employees
                .FromSqlInterpolated($"EXEC sp_GetEmployeeById @Id={id}")
                .AsNoTracking()
                .ToListAsync();

            return rows.FirstOrDefault();
        }

        public async Task AddAsync(Employee employee)
        {
            var conn = _context.Database.GetDbConnection();

            if (conn.State == ConnectionState.Closed)
                await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "sp_CreateEmployee";
            cmd.CommandType = CommandType.StoredProcedure;

            var pFirst = cmd.CreateParameter(); pFirst.ParameterName = "@FirstName"; pFirst.Value = (object?)employee.FirstName ?? DBNull.Value; ((DbParameter)pFirst).DbType = DbType.String; ((DbParameter)pFirst).Size = 100; cmd.Parameters.Add(pFirst);
            var pLast = cmd.CreateParameter(); pLast.ParameterName = "@LastName"; pLast.Value = (object?)employee.LastName ?? DBNull.Value; ((DbParameter)pLast).DbType = DbType.String; ((DbParameter)pLast).Size = 100; cmd.Parameters.Add(pLast);
            var pEmail = cmd.CreateParameter(); pEmail.ParameterName = "@Email"; pEmail.Value = (object?)employee.Email ?? DBNull.Value; ((DbParameter)pEmail).DbType = DbType.String; ((DbParameter)pEmail).Size = 200; cmd.Parameters.Add(pEmail);
            var pPos = cmd.CreateParameter(); pPos.ParameterName = "@Position"; pPos.Value = (object?)employee.Position ?? DBNull.Value; ((DbParameter)pPos).DbType = DbType.String; ((DbParameter)pPos).Size = 100; cmd.Parameters.Add(pPos);
            var pDate = cmd.CreateParameter(); pDate.ParameterName = "@DateHired"; pDate.Value = (object?)employee.DateHired ?? DBNull.Value; ((DbParameter)pDate).DbType = DbType.DateTime2; cmd.Parameters.Add(pDate);
            var pSalary = cmd.CreateParameter(); pSalary.ParameterName = "@Salary"; pSalary.Value = (object?)employee.Salary ?? DBNull.Value; ((DbParameter)pSalary).DbType = DbType.Decimal; cmd.Parameters.Add(pSalary);

            var pId = cmd.CreateParameter();
            pId.ParameterName = "@Id";
            pId.DbType = DbType.Int32;
            pId.Direction = ParameterDirection.Output;
            cmd.Parameters.Add(pId);

            await cmd.ExecuteNonQueryAsync();

            if (pId.Value != DBNull.Value)
                employee.Id = Convert.ToInt32(pId.Value);
        }

        public async Task UpdateAsync(Employee employee)
        {
            var conn = _context.Database.GetDbConnection();

            if (conn.State == ConnectionState.Closed)
                await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "sp_UpdateEmployee";
            cmd.CommandType = CommandType.StoredProcedure;

            var pId = cmd.CreateParameter(); pId.ParameterName = "@Id"; pId.Value = employee.Id; ((DbParameter)pId).DbType = DbType.Int32; cmd.Parameters.Add(pId);
            var pFirst = cmd.CreateParameter(); pFirst.ParameterName = "@FirstName"; pFirst.Value = (object?)employee.FirstName ?? DBNull.Value; ((DbParameter)pFirst).DbType = DbType.String; ((DbParameter)pFirst).Size = 100; cmd.Parameters.Add(pFirst);
            var pLast = cmd.CreateParameter(); pLast.ParameterName = "@LastName"; pLast.Value = (object?)employee.LastName ?? DBNull.Value; ((DbParameter)pLast).DbType = DbType.String; ((DbParameter)pLast).Size = 100; cmd.Parameters.Add(pLast);
            var pEmail = cmd.CreateParameter(); pEmail.ParameterName = "@Email"; pEmail.Value = (object?)employee.Email ?? DBNull.Value; ((DbParameter)pEmail).DbType = DbType.String; ((DbParameter)pEmail).Size = 200; cmd.Parameters.Add(pEmail);
            var pPos = cmd.CreateParameter(); pPos.ParameterName = "@Position"; pPos.Value = (object?)employee.Position ?? DBNull.Value; ((DbParameter)pPos).DbType = DbType.String; ((DbParameter)pPos).Size = 100; cmd.Parameters.Add(pPos);
            var pDate = cmd.CreateParameter(); pDate.ParameterName = "@DateHired"; pDate.Value = (object?)employee.DateHired ?? DBNull.Value; ((DbParameter)pDate).DbType = DbType.DateTime2; cmd.Parameters.Add(pDate);
            var pSalary = cmd.CreateParameter(); pSalary.ParameterName = "@Salary"; pSalary.Value = (object?)employee.Salary ?? DBNull.Value; ((DbParameter)pSalary).DbType = DbType.Decimal; cmd.Parameters.Add(pSalary);

            await cmd.ExecuteNonQueryAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var conn = _context.Database.GetDbConnection();

            if (conn.State == ConnectionState.Closed)
                await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "sp_DeleteEmployee";
            cmd.CommandType = CommandType.StoredProcedure;

            var pId = cmd.CreateParameter(); pId.ParameterName = "@Id"; pId.Value = id; ((DbParameter)pId).DbType = DbType.Int32; cmd.Parameters.Add(pId);

            await cmd.ExecuteNonQueryAsync();
        }
    }
}