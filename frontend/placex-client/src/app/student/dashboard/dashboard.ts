
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';
import { Router } from '@angular/router';

import { forkJoin, of } from 'rxjs';
import { catchError, finalize, timeout } from 'rxjs/operators';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private apiUrl = 'http://localhost:5037/api';

  student: any = null;

  jobs: any[] = [];

  applications: any[] = [];

  loading = false;
  profileLoading = false;

  applyingJobId: number | null = null;

  errorMessage = '';
  successMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadDashboard();
  }

  getHeaders(): HttpHeaders {
    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  private toArray(data: any): any[] {

    if (Array.isArray(data)) return data;

    if (Array.isArray(data?.data)) return data.data;

    if (Array.isArray(data?.$values)) return data.$values;

    if (Array.isArray(data?.data?.$values)) {
      return data.data.$values;
    }

    return [];
  }

  loadDashboard(): void {

    if (this.loading) return;

    this.loading = true;
    this.profileLoading = true;

    this.errorMessage = '';

    const headers = this.getHeaders();

    forkJoin({

      profile: this.http.get<any>(
        `${this.apiUrl}/Profile/me`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {
          console.error('Profile Error:', error);
          this.errorMessage += ' Profile loading failed.';
          return of(null);
        })
      ),

      jobs: this.http.get<any>(
        `${this.apiUrl}/Job/all`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {
          console.error('Jobs Error:', error);
          this.errorMessage += ' Jobs loading failed.';
          return of([]);
        })
      ),

      applications: this.http.get<any>(
        `${this.apiUrl}/JobApplication/my-applications`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {
          console.error('Applications Error:', error);
          this.errorMessage += ' Applications loading failed.';
          return of([]);
        })
      )

    }).pipe(

      finalize(() => {
        this.loading = false;
        this.profileLoading = false;
      })

    ).subscribe({

      next: (result) => {

        // Normalize student profile
        const profile = result.profile?.data ?? result.profile;

        if (profile) {
          this.student = {
            ...profile,
            name: profile.fullName ?? profile.name ?? 'Student',
            fullName: profile.fullName ?? profile.name ?? 'Student',
            email: profile.email ?? '',
            branch: profile.branch ?? '-',
            cgpa: profile.cgpa ?? '-',
            graduationYear:
              profile.graduationYear ??
              profile.graduationyear ??
              '-'
          };
        }

        // Normalize available jobs
        this.jobs = this.toArray(result.jobs).map(job => ({
          ...job,
          id: job.id,
          title: job.title ?? 'Untitled Job',
          companyName: job.companyName ?? 'Company',
          location: job.location ?? 'Not specified',
          jobType: job.jobType ?? 'Full Time',
          requiredSkills: job.requiredSkills ?? '',
          salary: job.salary ?? 0,
          description: job.description ?? ''
        }));

        // Normalize applications
        this.applications = this.toArray(
          result.applications
        ).map(application => ({
          ...application,
          jobTitle: application.jobTitle ??
            application.job?.title ??
            'Job Application',
          companyName: application.companyName ??
            application.job?.companyName ??
            'Company',
          location: application.location ?? '-',
          jobType: application.jobType ?? '-',
          status: application.status ?? 'Pending',
          appliedAt: application.appliedAt ?? null
        }));

        console.log('Student:', this.student);
        console.log('Jobs:', this.jobs);
        console.log('Applications:', this.applications);

      },

      error: error => {
        console.error('Dashboard Error:', error);
        this.errorMessage = 'Unable to load dashboard data.';
      }

    });

  }

  applyJob(jobId: number): void {

    if (
      !jobId ||
      this.hasApplied(jobId) ||
      this.applyingJobId !== null
    ) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.applyingJobId = jobId;

    this.http.post<any>(
      `${this.apiUrl}/JobApplication/apply/${jobId}`,
      {},
      { headers: this.getHeaders() }
    ).pipe(

      timeout(15000),

      finalize(() => {
        this.applyingJobId = null;
      })

    ).subscribe({

      next: response => {

        this.successMessage =
          response?.message ??
          'Application submitted successfully!';

        this.loadDashboard();

      },

      error: error => {

        console.error('Apply Error:', error);

        this.errorMessage =
          error.error?.message ??
          'Unable to apply for this job. Please try again.';

      }

    });

  }

  hasApplied(jobId: number): boolean {

    const job = this.jobs.find(
      item => Number(item.id) === Number(jobId)
    );

    return this.applications.some(application => {

      const appliedJobId =
        application.jobId ??
        application.job?.id;

      if (appliedJobId != null) {
        return Number(appliedJobId) === Number(jobId);
      }

      return job
        ? application.jobTitle?.toLowerCase() ===
        job.title?.toLowerCase()
        : false;

    });

  }

  get pendingApplications(): number {

    return this.applications.filter(application => {

      const status = (
        application.status ?? 'Pending'
      ).toLowerCase();

      return [
        'pending',
        'under review',
        'applied'
      ].includes(status);

    }).length;

  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);

  }

}
