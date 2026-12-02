
using System.ComponentModel.DataAnnotations;

namespace PlaceX.API.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        [Required]
        [MaxLength(30)]
        public string Role { get; set; } = "Student";

        // Student Details
        [MaxLength(100)]
        public string? Branch { get; set; }

        public decimal? CGPA { get; set; }

        public int? GraduationYear { get; set; }

        // Recruiter Details
        [MaxLength(150)]
        public string? CompanyName { get; set; }

        [MaxLength(100)]
        public string? Designation { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
