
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
	public class JobController : ControllerBase
	{
		private readonly AppDbContext _context;

		public JobController(AppDbContext context)
		{
			_context = context;
		}

		// RECRUITER: POST A JOB
		[HttpPost("create")]
		[Authorize(Roles = "Recruiter")]
		public async Task<IActionResult> CreateJob(JobRequest request)
		{
			if (!ModelState.IsValid)
				return BadRequest(ModelState);

			var userId = int.Parse(
				User.FindFirstValue(ClaimTypes.NameIdentifier)!
			);

			var job = new Job
			{
				Title = request.Title.Trim(),
				Description = request.Description.Trim(),
				Location = request.Location.Trim(),
				JobType = request.JobType.Trim(),
				RequiredSkills = request.RequiredSkills,
				Salary = request.Salary,
				MinCGPA = request.MinCGPA,
				RecruiterId = userId
			};

			_context.Jobs.Add(job);
			await _context.SaveChangesAsync();

			return Ok(new
			{
				message = "Job posted successfully!",
				jobId = job.Id,
				title = job.Title
			});
		}

		// STUDENTS: VIEW ALL ACTIVE JOBS
		[HttpGet("all")]
		[Authorize(Roles = "Student")]
		public async Task<IActionResult> GetAllJobs()
		{
			var jobs = await _context.Jobs
				.Where(j => j.IsActive)
				.Include(j => j.Recruiter)
				.OrderByDescending(j => j.CreatedAt)
				.Select(j => new
				{
					j.Id,
					j.Title,
					j.Description,
					j.Location,
					j.JobType,
					j.RequiredSkills,
					j.Salary,
					j.MinCGPA,
					CompanyName = j.Recruiter!.CompanyName,
					RecruiterName = j.Recruiter.FullName,
					j.CreatedAt
				})
				.ToListAsync();

			return Ok(jobs);
		}

		// RECRUITER: VIEW OWN JOBS
		[HttpGet("my-jobs")]
		[Authorize(Roles = "Recruiter")]
		public async Task<IActionResult> GetMyJobs()
		{
			var userId = int.Parse(
				User.FindFirstValue(ClaimTypes.NameIdentifier)!
			);

			var jobs = await _context.Jobs
				.Where(j => j.RecruiterId == userId)
				.OrderByDescending(j => j.CreatedAt)
				.ToListAsync();

			return Ok(jobs);
		}
	}

	public class JobRequest
	{
		public string Title { get; set; } = string.Empty;
		public string Description { get; set; } = string.Empty;
		public string Location { get; set; } = string.Empty;
		public string JobType { get; set; } = "Full-Time";
		public string? RequiredSkills { get; set; }
		public decimal? Salary { get; set; }
		public decimal? MinCGPA { get; set; }
	}
}
