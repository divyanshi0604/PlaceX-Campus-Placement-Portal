
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlaceX.API.Data;

namespace PlaceX.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AdminController(AppDbContext context)
        {
            _context = context;
        }

        // DASHBOARD STATISTICS
        [HttpGet("dashboard-stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var stats = new
            {
                totalStudents = await _context.Users.CountAsync(u => u.Role == "Student"),
                totalRecruiters = await _context.Users.CountAsync(u => u.Role == "Recruiter"),
                totalJobs = await _context.Jobs.CountAsync(),
                activeJobs = await _context.Jobs.CountAsync(j => j.IsActive),
                totalApplications = await _context.JobApplications.CountAsync(),
                pendingApplications = await _context.JobApplications.CountAsync(a => a.Status == "Pending")
            };

            return Ok(stats);
        }

        // GET ALL STUDENTS
        [HttpGet("students")]
        public async Task<IActionResult> GetStudents()
        {
            var students = await _context.Users
                .AsNoTracking()
                .Where(u => u.Role == "Student")
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.Branch,
                    u.CGPA,
                    u.GraduationYear,
                    u.CreatedAt
                })
                .ToListAsync();

            return Ok(students);
        }

        // GET ALL RECRUITERS
        [HttpGet("recruiters")]
        public async Task<IActionResult> GetRecruiters()
        {
            var recruiters = await _context.Users
                .AsNoTracking()
                .Where(u => u.Role == "Recruiter")
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email,
                    u.CompanyName,
                    u.Designation,
                    u.CreatedAt
                })
                .ToListAsync();

            return Ok(recruiters);
        }

        // GET ALL JOBS
        [HttpGet("jobs")]
        public async Task<IActionResult> GetJobs()
        {
            var jobs = await _context.Jobs
                .AsNoTracking()
                .OrderByDescending(j => j.CreatedAt)
                .Select(j => new
                {
                    j.Id,
                    j.Title,
                    j.Location,
                    j.JobType,
                    j.Salary,
                    j.MinCGPA,
                    j.IsActive,
                    j.CreatedAt,
                    RecruiterName = j.Recruiter != null
                        ? j.Recruiter.FullName : "Unknown",
                    CompanyName = j.Recruiter != null
                        ? j.Recruiter.CompanyName : null,
                    ApplicationsCount = j.Applications.Count()
                })
                .ToListAsync();

            return Ok(jobs);
        }

        // GET ALL APPLICATIONS
        [HttpGet("applications")]
        public async Task<IActionResult> GetApplications()
        {
            var applications = await _context.JobApplications
                .AsNoTracking()
                .OrderByDescending(a => a.AppliedAt)
                .Select(a => new
                {
                    a.Id,
                    a.Status,
                    a.AppliedAt,
                    StudentName = a.Student != null
                        ? a.Student.FullName : "Unknown",
                    StudentEmail = a.Student != null
                        ? a.Student.Email : null,
                    JobTitle = a.Job != null
                        ? a.Job.Title : "Unknown",
                    CompanyName = a.Job != null && a.Job.Recruiter != null
                        ? a.Job.Recruiter.CompanyName : null
                })
                .ToListAsync();

            return Ok(applications);
        }

        // DELETE STUDENT OR RECRUITER
        [HttpDelete("users/{id:int}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "User not found." });

            if (user.Role == "Admin")
                return BadRequest(new { message = "Admin accounts cannot be deleted here." });

            if (user.Role == "Recruiter")
            {
                bool hasJobs = await _context.Jobs
                    .AnyAsync(j => j.RecruiterId == id);

                if (hasJobs)
                {
                    return Conflict(new
                    {
                        message = "This recruiter has posted jobs. Remove or reassign those jobs first."
                    });
                }
            }

            if (user.Role == "Student")
            {
                var applications = await _context.JobApplications
                    .Where(a => a.StudentId == id)
                    .ToListAsync();

                _context.JobApplications.RemoveRange(applications);
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully." });
        }

        // DELETE JOB
        [HttpDelete("jobs/{id:int}")]
        public async Task<IActionResult> DeleteJob(int id)
        {
            var job = await _context.Jobs.FindAsync(id);

            if (job == null)
                return NotFound(new { message = "Job not found." });

            // Related applications are deleted through configured cascade.
            _context.Jobs.Remove(job);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Job and its applications deleted successfully." });
        }
    }
}
