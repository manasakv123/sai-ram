# Gadi Dundo - Ride Booking Application

A full-stack MERN application for booking rides, connecting passengers with drivers, and sharing travel stories.

## Features

### For Users
- Book rides with pickup/drop locations, date, and time
- Track ride status in real-time
- View ride history
- Share travel stories with photos
- Browse travel stories from the community

### For Drivers
- View available ride requests
- Accept and manage rides
- Update ride status (accepted, in progress, completed)
- View ride history
- Share travel experiences

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Lucide React for icons

### Backend
- Node.js with Express
- Supabase (PostgreSQL) for database
- JWT for authentication
- Multer for file uploads

## Project Structure

```
gadi-dundo/
├── backend/
│   ├── src/
│   │   ├── config/        # Configuration files (Supabase)
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Auth and upload middleware
│   │   ├── routes/        # API routes
│   │   └── server.js      # Express server
│   ├── uploads/           # Uploaded images
│   └── package.json
├── src/
│   ├── components/        # React components (Navbar)
│   ├── contexts/          # Auth context
│   ├── pages/             # Page components
│   ├── services/          # API service layer
│   ├── types/             # TypeScript types
│   └── App.tsx            # Main app component
└── package.json
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in backend directory:
```
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

Start backend server:
```bash
npm start
```

### 2. Frontend Setup

```bash
npm install
```

Create `.env` file in root directory:
```
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup

The database schema is already created with Supabase migrations. It includes:
- Users table (authentication and profiles)
- Rides table (ride bookings)
- Travel stories table (user stories)

### 4. Run the Application

Start frontend:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## User Flow

1. **Home Page**: Landing page with login/register options
2. **Role Selection**: Choose between User or Driver
3. **Authentication**: Login or register with email/password
4. **Dashboard**: View statistics and quick actions
5. **Book Ride** (Users): Fill form with ride details
6. **Available Rides** (Drivers): Browse and accept rides
7. **My Rides**: View and manage rides
8. **Travel Stories**: Share and browse travel experiences

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Rides
- `POST /api/rides` - Create new ride
- `GET /api/rides/my-rides` - Get user's rides
- `GET /api/rides/available` - Get available rides (drivers)
- `GET /api/rides/driver-rides` - Get driver's accepted rides
- `PUT /api/rides/:id/accept` - Accept ride (drivers)
- `PUT /api/rides/:id/status` - Update ride status

### Stories
- `POST /api/stories` - Create travel story
- `GET /api/stories` - Get all stories
- `GET /api/stories/my-stories` - Get user's stories
- `DELETE /api/stories/:id` - Delete story

## Security

- JWT-based authentication
- Row Level Security (RLS) on all database tables
- Password hashing with bcrypt
- Protected API routes with authentication middleware
- Input validation and sanitization

## Design

The application features a modern, professional design with:
- Blue and cyan gradient color scheme
- Responsive layout for all devices
- Smooth transitions and hover effects
- Clean typography and spacing
- Intuitive navigation

## License

MIT
