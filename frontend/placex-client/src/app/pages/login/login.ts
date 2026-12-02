
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email = '';
  password = '';
  role = 'Student';

  message = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onLogin() {
    this.message = '';

    if (!this.email || !this.password) {
      this.message = 'Please enter email and password.';
      return;
    }

    this.isLoading = true;

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.message = response.message;

        const userRole = response.user?.role;

        if (userRole === 'Student') {
          this.router.navigate(['/student/dashboard']);
        }
        else if (userRole === 'Recruiter') {
          this.router.navigate(['/recruiter/dashboard']);
        }
        else if (userRole === 'Admin') {
          this.router.navigate(['/admin/dashboard']);
        }
        else {
          this.message = 'Unknown user role.';
        }
      },

      error: (error) => {
        this.isLoading = false;

        this.message =
          error.error?.message ||
          'Login failed. Please check your credentials.';
      }
    });
  }
}
