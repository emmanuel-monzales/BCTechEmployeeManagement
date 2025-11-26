using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BCTechEmployeeManagement.Models;
using BCTechEmployeeManagement.Models.ViewModels;
using BCTechEmployeeManagement.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.Extensions.Logging;

namespace BCTechEmployeeManagement.Controllers
{
    public class EmployeeController : Controller
    {
        private readonly IEmployeeService _employeeService;
        private readonly ILogger<EmployeeController> _logger;

        public EmployeeController(IEmployeeService employeeService, ILogger<EmployeeController> logger)
        {
            _employeeService = employeeService;
            _logger = logger;
        }

        public async Task<IActionResult> Index()
        {
            IEnumerable<Employee> employees;

            try
            {
                employees = await _employeeService.GetAllAsync();
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Could not load employees for the index page.");
                ViewData["DbError"] =
                    "Ooops! No database found. Restore the .bak included in the project and update the Server value in appsettings.Development.json. — Emman";
                employees = Enumerable.Empty<Employee>();
            }

            var positions = employees
                .Where(e => !string.IsNullOrWhiteSpace(e.Position))
                .Select(e => e.Position!.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(p => p)
                .ToList();

            var model = new EmployeeViewModel
            {
                Employees = employees,
                PositionList = new SelectList(positions)
            };

            return View(model);
        }
    }
}