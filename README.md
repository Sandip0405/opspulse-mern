# OpsPulse — Cloud Incident & Issue Tracker

OpsPulse is a full-stack MERN application built for engineering teams to log, monitor, filter, and resolve cloud infrastructure incidents with JWT-authenticated user isolation and live severity/status metrics.

## Features
- **JWT Authentication:** Secure user registration and login with `bcryptjs` password hashing and Bearer token authorization.
- **Incident CRUD Management:** Create, view, edit, quick-update status, and delete cloud incidents.
- **Real-Time Metrics Dashboard:** MongoDB aggregation pipeline (`$group`) computes live counts for Total, Open, Investigating, Resolved, and Critical incidents.
- **Debounced Search & Filtering:** Filter incidents by status, severity, and case-insensitive keyword search across title, service, and description.
- **Centralized Error Handling & Validation:** `express-validator` request checks plus custom Mongoose error middleware (`CastError`, duplicate key `11000`, `ValidationError`).
- **Automated API Tests:** Integration tests covering health checks, auth protection, JWT registration, incident CRUD, and stats aggregation using Jest and Supertest.

## Tech Stack
- **Frontend:** React 19, Vite, Axios, Lucide React, Custom CSS
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, express-validator, Morgan
- **Database:** MongoDB Atlas
- **Testing:** Jest, Supertest

## Project Structure
```text
opspulse-mern/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # Axios instance with JWT interceptor
│   │   ├── components/     # AuthForm, Dashboard, StatsBar, IncidentModal
│   │   └── context/        # AuthContext state provider
│   └── .env.example
├── server/                 # Express + MongoDB backend
│   ├── config/             # MongoDB connection setup
│   ├── controllers/        # Auth & Incident controllers
│   ├── middleware/         # JWT protect & centralized error handler
│   ├── models/             # User & Incident Mongoose schemas
│   ├── routes/             # REST API route definitions
│   ├── tests/              # Jest + Supertest API test suite
│   └── .env.example
└── .gitignore
```

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/incidents` | Private | List user incidents (`?status=&severity=&search=`) |
| `GET` | `/api/incidents/stats` | Private | Aggregated incident counts by status/severity |
| `POST` | `/api/incidents` | Private | Create a new incident |
| `PUT` | `/api/incidents/:id` | Private | Update an existing incident |
| `DELETE` | `/api/incidents/:id` | Private | Delete an incident |

## Local Setup

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/opspulse-mern.git](https://github.com/YOUR_USERNAME/opspulse-mern.git)
cd opspulse-mern
```

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
```
Copy `server/.env.example` to `server/.env` and fill in your MongoDB Atlas URI and JWT secret:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLIENT_URL=http://localhost:5173
```
Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup (`client/`)
Open a new terminal:
```bash
cd client
npm install
```
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Run Automated Backend Tests
```bash
cd server
npm test
```

## CodeZero AI Workflow Log
CodeZero (VS Code extension connected via OpenRouter) was used during development to assist with code generation and review, followed by manual verification:
1. **Error Middleware (`server/middleware/errorMiddleware.js`):** Generated and reviewed centralized handling for Mongoose `CastError`, duplicate key (`11000`), and `ValidationError`. Verified that stack traces are hidden in production (`NODE_ENV === 'production'`).
2. **Query Filtering & Aggregation (`server/controllers/incidentController.js`):** Reviewed `$regex` search filtering and MongoDB `$group` aggregation logic. Verified strict tenant isolation by scoping every query and mutation to `createdBy: req.user._id`.
3. **Dashboard Data Sync (`client/src/components/Dashboard.jsx`):** Reviewed frontend search debouncing (300ms) and parallel fetching (`Promise.all`) so incident lists and summary stats stay synchronized after create, update, and delete actions.

## Author
**Sandip Ganpat Gore** — `sandipgore0504@gmail.com`
## Live Deployment

- **Live Application:** https://opspulse-mern.vercel.app
- **API Health Check:** https://opspulse-mern.vercel.app/api/health
- **GitHub Repository:** https://github.com/Sandip0405/opspulse-mern

> Reviewers can register a new account directly on the live app to test full incident creation, filtering, search, status updates, and deletion.
## Live Deployment

- **Live Application:** https://opspulse-mern-six.vercel.app
- **API Health Check:** https://opspulse-mern-six.vercel.app/api/health
- **GitHub Repository:** https://github.com/Sandip0405/opspulse-mern

> Reviewers can register a new account directly on the live app to test full incident creation, filtering, search, status updates, and deletion.