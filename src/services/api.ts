const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  async register(data: { email: string; password: string; name: string; phone?: string; role: string }) {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Registration failed');
    }
    return response.json();
  },

  async login(email: string, password: string) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }
    return response.json();
  },

  async getProfile() {
    const response = await fetch(`${API_URL}/auth/profile`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  },

  async createRide(data: {
    pickup_location: string;
    drop_location: string;
    ride_date: string;
    ride_time: string;
    passengers?: number;
    notes?: string;
  }) {
    const response = await fetch(`${API_URL}/rides`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to book ride');
    }
    return response.json();
  },

  async getUserRides() {
    const response = await fetch(`${API_URL}/rides/my-rides`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch rides');
    return response.json();
  },

  async getAvailableRides() {
    const response = await fetch(`${API_URL}/rides/available`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch available rides');
    return response.json();
  },

  async getDriverRides() {
    const response = await fetch(`${API_URL}/rides/driver-rides`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch driver rides');
    return response.json();
  },

  async acceptRide(rideId: string) {
    const response = await fetch(`${API_URL}/rides/${rideId}/accept`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to accept ride');
    }
    return response.json();
  },

  async updateRideStatus(rideId: string, status: string) {
    const response = await fetch(`${API_URL}/rides/${rideId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error('Failed to update ride status');
    return response.json();
  },

  async getAllStories() {
    const response = await fetch(`${API_URL}/stories`);
    if (!response.ok) throw new Error('Failed to fetch stories');
    return response.json();
  },

  async createStory(formData: FormData) {
    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API_URL}/stories`, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Server error' }));
        if (response.status === 401) {
          throw new Error('Please log in again to continue');
        }
        throw new Error(error.error || 'Failed to create story');
      }

      return response.json();
    } catch (error) {
      if (error instanceof Error) throw error;
      throw new Error('Network error while creating story');
    }
  },

  async deleteStory(storyId: string) {
    const response = await fetch(`${API_URL}/stories/${storyId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete story');
    return response.json();
  },
};
