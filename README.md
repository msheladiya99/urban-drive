# UrbanDrive - Vehicle Rental Platform

UrbanDrive is a full-stack vehicle listing and booking platform built using the MERN stack.

## Features

- **Authentication**: Secure JWT-based registration and login.
- **Vehicle Management**: Users can list, edit, and delete their vehicles with image upload support.
- **Search & Filter**: Find vehicles by type, price range, and location.
- **Booking System**: Real-time booking requests and status management.
- **Admin Panel**: Oversight of users, listings, and platform statistics.
- **Wishlist**: Save favorite vehicles for later.
- **Premium UI**: Modern, responsive design with glassmorphism and smooth animations.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, React Router, Axios, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, Multer, Bcrypt.
- **Styling**: Vanilla CSS with modern design tokens.

## Getting Started

### Prerequisites

- Node.js installed
- MongoDB running locally or a MongoDB Atlas URI

### Installation

1. Clone the repository
2. Install root dependencies:
   ```bash
   npm install
   ```
3. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
4. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

From the root directory, run:

```bash
npm start
```

This will start both the backend (port 5000) and frontend (port 5173) concurrently.

### Configuration

Update `backend/.env` with your settings:

- `PORT`: Server port
- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: Secret key for token signing
