
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  jobType: string;
  requiredSkills: string;
  salary: number | null;
  minCGPA: number | null;
  companyName?: string;
  recruiterName?: string;
  createdAt?: string;
  isActive?: boolean;
}

export interface JobApplication {
  id: number;
  status: string;
  appliedAt: string;
  jobTitle?: string;
  companyName?: string;
  location?: string;
  jobType?: string;
  studentName?: string;
  email?: string;
  branch?: string;
  cgpa?: number;
  graduationYear?: number;
}

@Injectable({
  providedIn: 'root'
})
export class JobService {

  private apiUrl = 'http://localhost:5037/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.getToken()}`
    });
  }

  // STUDENT: GET ALL JOBS
  getAllJobs(): Observable<Job[]> {
    return this.http.get<Job[]>(
      `${this.apiUrl}/Job/all`,
      { headers: this.getHeaders() }
    );
  }

  // RECRUITER: CREATE JOB
  createJob(data: Partial<Job>): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/Job/create`,
      data,
      { headers: this.getHeaders() }
    );
  }

  // RECRUITER: GET MY JOBS
  getMyJobs(): Observable<Job[]> {
    return this.http.get<Job[]>(
      `${this.apiUrl}/Job/my-jobs`,
      { headers: this.getHeaders() }
    );
  }

  // STUDENT: APPLY FOR JOB
  applyForJob(jobId: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/JobApplication/apply/${jobId}`,
      {},
      { headers: this.getHeaders() }
    );
  }

  // STUDENT: MY APPLICATIONS
  getMyApplications(): Observable<JobApplication[]> {
    return this.http.get<JobApplication[]>(
      `${this.apiUrl}/JobApplication/my-applications`,
      { headers: this.getHeaders() }
    );
  }

  // RECRUITER: GET APPLICANTS
  getApplicants(jobId: number): Observable<JobApplication[]> {
    return this.http.get<JobApplication[]>(
      `${this.apiUrl}/JobApplication/job/${jobId}/applicants`,
      { headers: this.getHeaders() }
    );
  }

  // RECRUITER: ACCEPT / REJECT
  updateApplicationStatus(
    applicationId: number,
    status: 'Accepted' | 'Rejected'
  ): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/JobApplication/${applicationId}/status`,
      { status },
      { headers: this.getHeaders() }
    );
  }
}
