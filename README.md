# FlowState — Smart Project Management (MERN Stack)

Full-stack Project Management web application built with **MongoDB Atlas, Express.js, React (Vite + Tailwind CSS), and Node.js**.

## Features
- **Authentication & Security:** JWT Access + `httpOnly` Refresh Token rotation, `bcryptjs` password hashing, Zod request validation, Helmet, CORS, and rate limiting.
- **Workspace & RBAC:** Multi-workspace support with Role-Based Access Control (`Owner`, `Manager`, `Member`, `Viewer`) and configurable role permissions.
- **Projects & Tasks:** Grid/List project views with live completion stats, Kanban board (`To do`, `In progress`, `Review`, `Done`), sequential ticket IDs (`FS-101+`), subtasks, comments, and calendar date-range filtering.
- **Time Tracking & Notifications:** Live session time tracker logs and mention/update notifications.
- **Responsive UI & Themes:** Collapsible sidebar, mobile drawer, and Light / Dark / System theme support.

## Project Structure
- `server/` — Express.js + Mongoose REST API
- `client/` — React + Vite + Tailwind CSS frontend

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env   # Fill in MONGO_URI and JWT secrets
npm install
npm run dev            # Runs on http://localhost:5000
```

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env   # Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev            # Runs on http://localhost:5173
```
