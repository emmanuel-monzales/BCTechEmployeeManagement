using System.ComponentModel.DataAnnotations;

namespace BCTechEmployeeManagement.Models
{
    public class Employee
    {
        [Key]
        public int Id { get; set; }

        [MaxLength(150)]
        public string? FirstName { get; set; }

        [MaxLength(150)]
        public string? LastName { get; set; }

        [MaxLength(150)]
        public string? Email { get; set; }

        [StringLength(100)]
        public string? Position { get; set; }

        public DateTime? DateHired { get; set; }

        public decimal? Salary { get; set; }
        public bool? IsDeleted { get; set; }
    }
}