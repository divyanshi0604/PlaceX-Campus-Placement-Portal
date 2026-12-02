
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  role: 'Student' | 'Recruiter' = 'Student';

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  branch = '';
  cgpa: number | null = null;
  graduationYear: number | null = 2027;

  companyName = '';
  designation = '';

  message = '';
  messageType: 'success' | 'error' = 'error';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onRegister() {
    this.message = '';
    this.messageType = 'error';

    // Common Validation
    if (this.password.length < 8) {
      this.message = 'Password must contain at least 8 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.message = 'Passwords do not match.';
      return;
    }

    // Student Validation
    if (this.role === 'Student') {

      if (!this.branch) {
        this.message = 'Please select your branch.';
        return;
      }

      if (this.cgpa === null || this.cgpa < 0 || this.cgpa > 10) {
        this.message = 'Please enter a valid CGPA between 0 and 10.';
        return;
      }

      if (!this.graduationYear) {
        this.message = 'Please select your graduation year.';
        return;
      }
    }

    // Recruiter Validation
    if (this.role === 'Recruiter') {

      if (!this.companyName.trim()) {
        this.message = 'Please enter your company name.';
        return;
      }

      if (!this.designation.trim()) {
        this.message = 'Please enter your designation.';
        return;
      }
    }

    // Prepare API Data
    const registrationData = {
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password,
      role: this.role,

      branch: this.role === 'Student' ? this.branch : null,
      cgpa: this.role === 'Student' ? this.cgpa : null,
      graduationYear: this.role === 'Student' ? this.graduationYear : null,

      companyName: this.role === 'Recruiter' ? this.companyName.trim() : null,
      designation: this.role === 'Recruiter' ? this.designation.trim() : null
    };

    // Call Backend API
    this.isLoading = true;

    this.authService.register(registrationData).subscribe({

      next: (response) => {
        this.isLoading = false;
        this.messageType = 'success';
        this.message = response.message ||
          'Registration successful! Redirecting to login...';

        // Redirect to Login after successful registration
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      error: (error) => {
        this.isLoading = false;
        this.messageType = 'error';

        this.message =
          error.error?.message ||
          'Registration failed. Please try again.';
      }
    });
  }
}
