# Gadi Dundo - Quick Start Guide

## Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file with your Supabase credentials:
```
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
JWT_SECRET=your_random_secret_key_here
NODE_ENV=development
```

4. Start the backend server:
```bash
npm start
```

Backend will run on `http://localhost:5000`

## Frontend Setup

1. From the project root directory, install dependencies:
```bash
npm install
```

2. Create `.env` file in the root directory:
```
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. The database is already configured with all necessary tables and default data.

4. Start the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Testing the Application

### As a User:
1. Click "Register" on the home page
2. Select "User" role
3. Fill in registration details
4. Access dashboard and book a ride
5. View rides in "My Rides"
6. Share travel stories

### As a Driver:
1. Click "Register" on the home page
2. Select "Driver" role
3. Fill in registration details
4. View available rides
5. Accept rides
6. Update ride status (in progress, completed)

## Default Travel Stories

The application comes with 3 default travel stories pre-loaded in the database to showcase the feature.

## Features Included

- User and Driver authentication with JWT
- Role-based dashboards
- Ride booking with date, time, and location
- Real-time ride status updates
- Travel stories with image upload
- Responsive design for all devices
- Professional UI with blue/cyan gradient theme

## Need Help?

Check the main README.md for detailed documentation and API endpoints.
