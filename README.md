# SportTrack — Sports Tournament Management System

A complete MERN stack application for managing sports tournaments, teams, players, fixtures, and results. Built for a college project demonstration.

## Features

*   **Role-Based Access**: Admin and User roles with separate dashboards.
*   **Tournament Management**: Create and manage knockout, league, or round-robin tournaments.
*   **Team & Player Management**: Add teams, assign players, track statistics.
*   **Match Fixtures & Live Scores**: Schedule matches, enter scores, declare winners.
*   **Automatic Points Table**: Points tables are automatically calculated from match results for league formats.
*   **Responsive UI**: Modern sports-themed UI built with Tailwind CSS.
*   **Authentication**: JWT-based secure authentication.
*   **Local Persistent Database**: Uses an embedded `mongodb-memory-server` binding to `127.0.0.1:27017` to provide a real local database that can be inspected with **MongoDB Compass**.

## Technology Stack

*   **Frontend**: React.js, Create React App (CRA), Tailwind CSS, React Router DOM, Axios, React Icons
*   **Backend**: Node.js, Express.js, Mongoose, JWT, bcryptjs
*   **Database**: MongoDB (via local persistent database engine at `mongodb://127.0.0.1:27017/sporttrack`)

## Prerequisites

*   Node.js (v16+)
*   MongoDB Compass (to inspect data)

## Setup & Running Instructions

### 1. Database Setup (Port 27017)

To run the local database compatible with MongoDB Compass:

```bash
cd server
node start-db.js
```
*(Leave this terminal window running. It persists data to `server/db_data`)*

**MongoDB Compass Connection:**
*   URI: `mongodb://127.0.0.1:27017/`
*   Database: `sporttrack`

### 2. Backend Setup (Port 5000)

In a **new** terminal:

```bash
cd server
npm install
# Seed the initial admin user & sample data
npm run seed:admin
node seed/data.js
# Start the backend API server
npm start
```
*(The backend API runs at `http://localhost:5000`)*

### 3. Frontend Setup (Port 3000)

In a **new** terminal:

```bash
cd client
npm install
# Start Create React App frontend
npm start
```
*(The frontend runs at `http://localhost:3000`)*

## Default Accounts

**Admin User** (Created via seed script):
*   Email: `admin@sporttrack.com`
*   Password: `password123`

**End User**:
*   Register a new user from the homepage `Register` button.

## Application Structure

```text
SportTrack/
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── UserDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── Tournaments.jsx
│   │   │   └── TournamentDetails.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── .env
│   ├── package.json
│   └── tailwind.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── tournamentController.js
│   │   ├── teamController.js
│   │   ├── playerController.js
│   │   ├── matchController.js
│   │   └── resultController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Tournament.js
│   │   ├── Team.js
│   │   ├── Player.js
│   │   ├── Match.js
│   │   └── Result.js
│   ├── routes/
│   ├── seed/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── start-db.js
├── .gitignore
└── README.md
```

## Environment Variables

*   **Frontend (`client/.env`)**:
    ```env
    PORT=3000
    REACT_APP_API_URL=http://localhost:5000/api
    ```
*   **Backend (`server/.env`)**:
    ```env
    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/sporttrack
    JWT_SECRET=sporttrack_super_secret_key
    ```
