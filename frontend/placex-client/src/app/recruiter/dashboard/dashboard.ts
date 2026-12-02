
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  JobService,
  Job,
  JobApplication
} from '../../services/job.service';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  myJobs: Job[] = [];
  applicants: JobApplication[] = [];

  selectedJobId: number | null = null;

  loading = false;
  message = '';

  jobForm = {
    title: '',
    description: '',
    location: '',
    jobType: 'Full-Time',
    requiredSkills: '',
    salary: null as number | null,
    minCGPA: null as number | null
  };

  constructor(
    private jobService: JobService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadMyJobs();
  }

  loadMyJobs(): void {
    this.loading = true;
    this.message = '';

    this.jobService.getMyJobs().subscribe({

      next: (data) => {
        console.log('Recruiter jobs received:', data);

        this.myJobs = Array.isArray(data) ? data : [];
        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Unable to load recruiter jobs:', err);

        this.myJobs = [];
        this.loading = false;
        this.message =
          err.error?.message || 'Unable to load your jobs.';

        this.cdr.detectChanges();
      }

    });
  }

  createJob(): void {
    this.message = '';

    this.jobService.createJob(this.jobForm).subscribe({

      next: (res) => {
        this.message = res.message || 'Job posted successfully!';

        this.jobForm = {
          title: '',
          description: '',
          location: '',
          jobType: 'Full-Time',
          requiredSkills: '',
          salary: null,
          minCGPA: null
        };

        this.loadMyJobs();
      },

      error: (err) => {
        console.error('Job creation error:', err);

        this.message =
          err.error?.message || 'Unable to post job.';
      }

    });
  }

  viewApplicants(jobId: number): void {
    this.selectedJobId = jobId;
    this.applicants = [];
    this.message = '';

    this.jobService.getApplicants(jobId).subscribe({

      next: (data) => {
        console.log('Applicants received:', data);

        this.applicants = data;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Applicants loading error:', err);

        this.message =
          err.error?.message || 'Unable to load applicants.';

        this.cdr.detectChanges();
      }

    });
  }

  updateStatus(
    applicationId: number,
    status: 'Accepted' | 'Rejected'
  ): void {

    this.jobService
      .updateApplicationStatus(applicationId, status)
      .subscribe({

        next: (res) => {
          this.message =
            res.message || `Application ${status.toLowerCase()}.`;

          if (this.selectedJobId !== null) {
            this.viewApplicants(this.selectedJobId);
          }
        },

        error: (err) => {
          console.error('Status update error:', err);

          this.message =
            err.error?.message || 'Unable to update application.';
        }

      });
  }

  get totalApplicants(): number {
    return this.applicants.length;
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/login';
  }

}
