# ThinkNova – AI-Powered Startup Incubation Platform

ThinkNova is an AI-powered startup incubation platform designed to help students transform innovative ideas into potential startups. It brings students, alumni mentors, and incubation administrators together in one platform.

The platform uses AI-assisted idea evaluation to help assess startup concepts and supports mentor discovery, mentorship coordination, and startup progress tracking.

## Key Features

- **AI-Powered Idea Analysis:** Evaluate startup ideas based on feasibility, innovation, and market potential.
- **Student Dashboard:** Submit startup ideas, explore analysis results, discover mentors, and track progress.
- **Alumni & Mentor Module:** Manage alumni profiles and support student mentorship.
- **Mentor Recommendations:** Discover relevant mentors based on startup domains and interests.
- **Mentorship Scheduling:** Coordinate mentorship sessions.
- **Admin Module:** Support platform administration and management.
- **Secure Authentication:** Role-based access and JWT-based authentication.

## Technology Stack

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- TanStack React Query
- Axios
- React Hook Form

### Backend
- Java 21
- Spring Boot 3.3.2
- Spring Security
- Spring Data JPA
- REST APIs
- JWT Authentication
- Flyway Database Migration
- Lombok
- MapStruct
- SpringDoc OpenAPI

### Database
- PostgreSQL

### AI Integration
- Google Gemini API

## Architecture

ThinkNova follows a modular full-stack architecture with separate frontend and backend applications.

```text
ThinkNova/
│
├── backend/
│   ├── src/main/java/com/thinknova/
│   │   ├── admin/
│   │   ├── ai/
│   │   ├── alumni/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── enums/
│   │   ├── exception/
│   │   ├── idea/
│   │   ├── mentor/
│   │   ├── notification/
│   │   ├── progress/
│   │   ├── security/
│   │   ├── student/
│   │   └── util/
│   ├── src/main/resources/
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
├── .editorconfig
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Java 21
- PostgreSQL
- Node.js (LTS)
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ThinkNova.git
cd ThinkNova
```

### 2. Backend Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE "Think_Nova";
```

Configure the database credentials and other required application properties in the appropriate backend configuration file.

Keep sensitive credentials and API keys in environment variables. Never commit them to GitHub.

Navigate to the backend:

```bash
cd backend
```

Run the Spring Boot application:

**Windows:**
```powershell
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
./mvnw spring-boot:run
```

The backend runs on:

`http://localhost:8080`

### 3. Frontend Setup

Open another terminal and navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend runs on:

`http://localhost:5173`

### 4. API Documentation

Once the backend is running, access the Swagger UI:

`http://localhost:8080/api/swagger-ui.html`

## Development

Build the frontend:

```bash
npm run build
```

Run frontend lint checks:

```bash
npm run lint
```

Run backend tests:

```bash
cd backend
./mvnw test
```

## Future Enhancements

- Enhanced AI-powered startup guidance.
- Advanced startup progress analytics.
- Expanded mentor and alumni collaboration.
- Improved incubation and startup management workflows.

## Project Information

**Project Name:** ThinkNova – AI-Powered Startup Incubation Platform

**Domain:** Artificial Intelligence | Full-Stack Development | Startup Incubation

**Backend:** Java, Spring Boot, PostgreSQL

**Frontend:** React, TypeScript, Tailwind CSS

**AI Integration:** Google Gemini API

---

*ThinkNova aims to bridge the gap between student innovation and startup opportunities through AI-assisted guidance and mentorship.*