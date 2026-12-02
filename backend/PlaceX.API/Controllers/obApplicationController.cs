
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlaceX.API.Data;
using PlaceX.API.Models;
using System.Security.Claims;

namespace PlaceX.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class JobApplicationController : ControllerBase
    {
        private readonly AppDbContext _context;

        public JobApplicationController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("apply/{jobId}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> ApplyForJob(int jobId)
        {
            int studentId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var job = await _context.Jobs.FirstOrDefaultAsync(j => j.Id == jobId && j.IsActive);

            if (job == null)
                return NotFound(new { message = "Job not found or inactive." });

            var student = await _context.Users.FirstOrDefaultAsync(u => u.Id == studentId);

            if (student == null)
                return NotFound(new { message = "Student not found." });

            if (job.MinCGPA.HasValue &&
                (!student.CGPA.HasValue || student.CGPA.Value < job.MinCGPA.Value))
                return BadRequest(new { message = "Your CGPA does not meet the minimum requirement." });

            bool alreadyApplied = await _context.JobApplications
                .AnyAsync(a => a.JobId == jobId && a.StudentId == studentId);

            if (alreadyApplied)
                return BadRequest(new { message = "You have already applied for this job." });

            var application = new JobApplication
            {
                JobId = jobId,
                StudentId = studentId,
                Status = "Pending"
            };

            _context.JobApplications.Add(application);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Application submitted successfully!",
                applicationId = application.Id,
                status = application.Status
            });
        }

        [HttpGet("my-applications")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetMyApplications()
        {
            int studentId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var applications = await _context.JobApplications
                .Where(a => a.StudentId == studentId)
                .Include(a => a.Job)
                .ThenInclude(j => j!.Recruiter)
                .OrderByDescending(a => a.AppliedAt)
                .Select(a => new
                {
                    a.Id,
                    a.Status,
                    a.AppliedAt,
                    JobTitle = a.Job!.Title,
                    CompanyName = a.Job.Recruiter!.CompanyName,
                    a.Job.Location,
                    a.Job.JobType
                })
                .ToListAsync();

            return Ok(applications);
        }

        [HttpGet("job/{jobId}/applicants")]
        [Authorize(Roles = "Recruiter")]
        public async Task<IActionResult> GetApplicants(int jobId)
        {
            int recruiterId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            bool ownsJob = await _context.Jobs
                .AnyAsync(j => j.Id == jobId && j.RecruiterId == recruiterId);

            if (!ownsJob)
                return NotFound(new { message = "Job not found." });

            var applicants = await _context.JobApplications
                .Where(a => a.JobId == jobId)
                .Include(a => a.Student)
                .Select(a => new
                {
                    a.Id,
                    a.Status,
                    a.AppliedAt,
                    StudentName = a.Student!.FullName,
                    a.Student.Email,
                    a.Student.Branch,
                    a.Student.CGPA,
                    a.Student.GraduationYear
                })
                .ToListAsync();

            return Ok(applicants);
        }

        [HttpPut("{applicationId}/status")]
        [Authorize(Roles = "Recruiter")]
        public async Task<IActionResult> UpdateStatus(
            int applicationId,
            UpdateApplicationStatusRequest request)
        {
            int recruiterId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            if (request.Status != "Accepted" && request.Status != "Rejected")
                return BadRequest(new { message = "Status must be Accepted or Rejected." });

            var application = await _context.JobApplications
                .Include(a => a.Job)
                .FirstOrDefaultAsync(a =>
                    a.Id == applicationId &&
                    a.Job!.RecruiterId == recruiterId);

            if (application == null)
                return NotFound(new { message = "Application not found." });

            application.Status = request.Status;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Application status updated successfully!",
                status = application.Status
            });
        }
    }

    public class UpdateApplicationStatusRequest
    {
        public string Status { get; set; } = string.Empty;
    }
}
