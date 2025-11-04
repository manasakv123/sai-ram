export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'user' | 'driver';
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export interface Ride {
  id: string;
  user_id: string;
  driver_id?: string;
  pickup_location: string;
  drop_location: string;
  ride_date: string;
  ride_time: string;
  passengers: number;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
  driver?: {
    id: string;
    name: string;
    phone?: string;
  };
  user?: {
    id: string;
    name: string;
    phone?: string;
  };
}

export interface TravelStory {
  id: string;
  user_id: string;
  title: string;
  content: string;
  location?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    name: string;
  };
}
