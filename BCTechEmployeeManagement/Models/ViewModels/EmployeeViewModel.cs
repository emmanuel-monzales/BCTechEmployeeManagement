using BCTechEmployeeManagement.Models;
using Microsoft.AspNetCore.Mvc.Rendering;
using System.Collections.Generic;

namespace BCTechEmployeeManagement.Models.ViewModels
{
    public class EmployeeViewModel
    {
        public IEnumerable<Employee>? Employees { get; set; }
        public SelectList? PositionList { get; set; }
    }
}