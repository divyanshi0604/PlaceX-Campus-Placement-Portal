# 🚀 PlaceX AI – Smart Placement Management System

**Connecting Students with Opportunities Through Technology**

PlaceX AI is a modern, AI-powered placement management platform designed to simplify and improve the campus recruitment process. It provides a centralized platform where students can explore job opportunities, apply for positions, and track their applications, while recruiters can manage job postings and student applications.

---

## 🌟 Project Overview

PlaceX AI aims to make the placement process faster, smarter, and more organized by bringing students and recruiters together on a single platform.

The system provides dedicated dashboards for students and recruiters, making placement activities easier to manage.

## ✨ Key Features

### 👨‍🎓 Student Module
- Student Registration and Login
- Secure Authentication using JWT
- Personalized Student Dashboard
- View Available Job Opportunities
- Apply for Jobs
- Track Job Application Status
- Manage Student Profile
- View CGPA, Branch and Graduation Year

### 💼 Recruiter Module
- Recruiter Registration and Login
- Recruiter Dashboard
- Post New Job Opportunities
- Manage Job Listings
- View Student Applications
- Manage Application Status

### 🔐 Security & Authentication
- JWT-Based Authentication
- Role-Based Access
- Protected API Endpoints
- Secure Login and Registration

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Angular | Frontend Development |
| TypeScript | Frontend Programming |
| HTML5 | Page Structure |
| CSS3 | UI Styling |
| ASP.NET Core Web API | Backend Development |
| C# | Backend Programming |
| Entity Framework Core | Database Operations |
| SQL Server | Database |
| JWT | Authentication |

---

## 📂 Project Structure

```text
PlaceX-AI/
│
├── frontend/
│   └── placex-client/
│       ├── src/
│       │   └── app/
│       │       ├── student/
│       │       ├── admin/
│       │       └── services/
│       ├── angular.json
│       └── package.json
│
├── backend/
│   └── PlaceX.API/
│       ├── Controllers/
│       ├── Models/
│       ├── Data/
│       ├── Services/
│       └── Program.cs
│
└── README.md
```

*Note: The structure above represents the main project organization.*

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Frontend Setup

Navigate to the frontend folder:

```bash
cd frontend/placex-client
```

Install dependencies:

```bash
npm install
```

Start Angular development server:

```bash
ng serve
```

Open your browser:

```text
http://localhost:4200
```

### 3. Backend Setup

Navigate to the backend project:

```bash
cd backend/PlaceX.API
```

Restore dependencies:

```bash
dotnet restore
```

Run the backend:

```bash
dotnet run
```

Backend API URL:

```text
http://localhost:5037
```

---

## 🔗 API Integration

The Angular frontend communicates with the ASP.NET Core Web API.

Main API modules include:

- Authentication API
- Student Profile API
- Job Management API
- Job Application API

---

## 🎯 Project Objectives

- Simplify campus placement activities.
- Provide a centralized platform for students and recruiters.
- Improve job application tracking.
- Reduce manual placement management work.
- Make recruitment activities more efficient and accessible.

---

## 🔮 Future Enhancements

- AI-Based Job Recommendations
- Resume Analysis and Screening
- Smart Student-Job Matching
- Email Notifications
- Advanced Analytics and Reports
- Interview Scheduling System

---

## 👩‍💻 Developer

**Developed as an Academic Project**

**Project Name:** PlaceX AI

**Domain:** Placement Management System

**Frontend:** Angular

**Backend:** ASP.NET Core Web API

---

## 📜 License

This project is developed for educational and learning purposes.

---

⭐ If you find this project interesting, consider giving the repository a star!

**PlaceX AI – Empowering Careers, Simplifying Placements.**
