# Complaint Portal

A full-stack web application for managing local complaints built with React, Node.js, Express, and MongoDB.

[Here’s the Step-by-Step Guide to Create a Helpdesk-Style Complaint Tracking Portal in ReactJs.](https://www.sevensquaretech.com/build-helpdesk-complaint-tracking-portal-reactjs-with-github-code/)

## Features

- User authentication (Login/Register)
- Submit complaints with details (title, description, location, category)
- View complaints list
- Admin dashboard for complaint management
- Responsive design with Tailwind CSS

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/complaint-portal
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm start
   ```

The application will be available at http://localhost:3000

## Usage

1. Register a new account or login with existing credentials
2. Submit complaints through the complaint form
3. View submitted complaints in the dashboard
4. Admins can manage complaints and update their status

## Tech Stack

- Frontend:
  - React
  - React Router
  - Axios
  - Tailwind CSS
  - @heroicons/react

- Backend:
  - Node.js
  - Express
  - MongoDB
  - Mongoose
  - JWT Authentication
  - bcryptjs
  - cors
