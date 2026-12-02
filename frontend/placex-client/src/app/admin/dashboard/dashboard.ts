import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';

import { Router } from '@angular/router';

import { forkJoin, of } from 'rxjs';

import {
  catchError,
  finalize,
  timeout
} from 'rxjs/operators';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private apiUrl = 'http://localhost:5037/api/Admin';

  stats: any = {
    totalStudents: 0,
    totalRecruiters: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingApplications: 0
  };

  students: any[] = [];

  recruiters: any[] = [];

  jobs: any[] = [];

  applications: any[] = [];

  loading = false;

  errorMessage = '';

  successMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadDashboard();
  }

  // Authentication headers
  getHeaders(): HttpHeaders {

    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Convert API response to array
  private toArray(data: any): any[] {

    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.$values)) {
      return data.$values;
    }

    if (Array.isArray(data?.data?.$values)) {
      return data.data.$values;
    }

    return [];
  }

  // Load Admin Dashboard
  loadDashboard(): void {

    if (this.loading) {
      return;
    }

    this.loading = true;

    this.errorMessage = '';

    const headers = this.getHeaders();

    forkJoin({

      // Dashboard Statistics
      stats: this.http.get<any>(
        `${this.apiUrl}/dashboard-stats`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {

          console.error('Admin Stats API:', error);

          this.errorMessage +=
            ' Statistics could not be loaded.';

          return of(null);
        })
      ),

      // Students
      students: this.http.get<any>(
        `${this.apiUrl}/students`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {

          console.error('Students API:', error);

          this.errorMessage +=
            ' Students could not be loaded.';

          return of([]);
        })
      ),

      // Recruiters
      recruiters: this.http.get<any>(
        `${this.apiUrl}/recruiters`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {

          console.error('Recruiters API:', error);

          this.errorMessage +=
            ' Recruiters could not be loaded.';

          return of([]);
        })
      ),

      // Jobs
      jobs: this.http.get<any>(
        `${this.apiUrl}/jobs`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {

          console.error('Jobs API:', error);

          this.errorMessage +=
            ' Jobs could not be loaded.';

          return of([]);
        })
      ),

      // Applications
      applications: this.http.get<any>(
        `${this.apiUrl}/applications`,
        { headers }
      ).pipe(
        timeout(15000),
        catchError(error => {

          console.error('Applications API:', error);

          this.errorMessage +=
            ' Applications could not be loaded.';

          return of([]);
        })
      )

    }).pipe(

      finalize(() => {

        this.loading = false;

        this.cdr.detectChanges();

      })

    ).subscribe({

      next: (result) => {

        this.students = this.toArray(result.students);

        this.recruiters = this.toArray(result.recruiters);

        this.jobs = this.toArray(result.jobs);

        this.applications = this.toArray(result.applications);

        // Update statistics
        const apiStats =
          result.stats?.data ?? result.stats;

        this.stats = {
          totalStudents:
            apiStats?.totalStudents ?? this.students.length,

          totalRecruiters:
            apiStats?.totalRecruiters ?? this.recruiters.length,

          totalJobs:
            apiStats?.totalJobs ?? this.jobs.length,

          totalApplications:
            apiStats?.totalApplications ?? this.applications.length,

          pendingApplications:
            apiStats?.pendingApplications ?? this.pendingApplications
        };

        console.log('Admin Stats:', this.stats);

        console.log('Students:', this.students);

        console.log('Recruiters:', this.recruiters);

        console.log('Jobs:', this.jobs);

        console.log('Applications:', this.applications);

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Admin Dashboard Error:', error);

        this.errorMessage =
          'Unable to load admin dashboard.';

        this.cdr.detectChanges();

      }

    });

  }

  // Delete User
  deleteUser(userId: number): void {

    if (!userId) {
      return;
    }

    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.http.delete(
      `${this.apiUrl}/users/${userId}`,
      { headers: this.getHeaders() }
    ).pipe(
      timeout(15000)
    ).subscribe({

      next: () => {

        this.successMessage =
          'User deleted successfully.';

        this.loadDashboard();

      },

      error: (error) => {

        console.error('Delete User API:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to delete user.';

      }

    });

  }

  // Delete Job
  deleteJob(jobId: number): void {

    if (!jobId) {
      return;
    }

    if (!confirm('Are you sure you want to delete this job?')) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.http.delete(
      `${this.apiUrl}/jobs/${jobId}`,
      { headers: this.getHeaders() }
    ).pipe(
      timeout(15000)
    ).subscribe({

      next: () => {

        this.successMessage =
          'Job deleted successfully.';

        this.loadDashboard();

      },

      error: (error) => {

        console.error('Delete Job API:', error);

        this.errorMessage =
          error.error?.message ||
          'Unable to delete job.';

      }

    });

  }

  // Get student name from application
  getStudentName(application: any): string {

    return application?.studentName
      || application?.student?.fullName
      || 'N/A';

  }

  // Get job title from application
  getJobTitle(application: any): string {

    return application?.jobTitle
      || application?.job?.title
      || 'N/A';

  }

  // Pending applications
  get pendingApplications(): number {

    return this.applications.filter(
      application => {

        const status = (
          application.status || 'Pending'
        ).toLowerCase();

        return [
          'pending',
          'under review',
          'applied'
        ].includes(status);

      }
    ).length;

  }

  // Logout
  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);

  }

}
