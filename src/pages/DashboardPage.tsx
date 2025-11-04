import { Car, MapPin, Calendar, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Ride } from '../types';

interface DashboardPageProps {
  onNavigate: (page: string) => void;
}

export const DashboardPage = ({ onNavigate }: DashboardPageProps) => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRides: 0,
    pendingRides: 0,
    completedRides: 0,
  });
  const [recentRides, setRecentRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = user?.role === 'driver'
        ? await api.getDriverRides()
        : await api.getUserRides();

      const rides = response.rides || [];
      setRecentRides(rides.slice(0, 5));

      setStats({
        totalRides: rides.length,
        pendingRides: rides.filter((r: Ride) => r.status === 'pending').length,
        completedRides: rides.filter((r: Ride) => r.status === 'completed').length,
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      accepted: 'bg-blue-100 text-blue-800 border-blue-200',
      in_progress: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      completed: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Here's what's happening with your rides today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border border-blue-100">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-600 p-3 rounded-xl">
              <Car className="h-6 w-6 text-white" />
            </div>
            <TrendingUp className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-gray-600 text-sm mb-1">Total Rides</p>
          <p className="text-3xl font-bold text-gray-900">{stats.totalRides}</p>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-2xl border border-yellow-100">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-yellow-600 p-3 rounded-xl">
              <Calendar className="h-6 w-6 text-white" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Pending Rides</p>
          <p className="text-3xl font-bold text-gray-900">{stats.pendingRides}</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-600 p-3 rounded-xl">
              <MapPin className="h-6 w-6 text-white" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Completed Rides</p>
          <p className="text-3xl font-bold text-gray-900">{stats.completedRides}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="space-y-3">
            {user?.role === 'user' ? (
              <>
                <button
                  onClick={() => onNavigate('book-ride')}
                  className="w-full p-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 text-left font-semibold"
                >
                  Book a New Ride
                </button>
                <button
                  onClick={() => onNavigate('my-rides')}
                  className="w-full p-4 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-all duration-200 text-left font-semibold"
                >
                  View My Rides
                </button>
                <button
                  onClick={() => onNavigate('stories')}
                  className="w-full p-4 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-all duration-200 text-left font-semibold"
                >
                  Share Travel Story
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('available-rides')}
                  className="w-full p-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 text-left font-semibold"
                >
                  View Available Rides
                </button>
                <button
                  onClick={() => onNavigate('my-rides')}
                  className="w-full p-4 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-all duration-200 text-left font-semibold"
                >
                  My Accepted Rides
                </button>
                <button
                  onClick={() => onNavigate('stories')}
                  className="w-full p-4 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-all duration-200 text-left font-semibold"
                >
                  Browse Travel Stories
                </button>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          {loading ? (
            <p className="text-gray-600">Loading...</p>
          ) : recentRides.length === 0 ? (
            <p className="text-gray-600">No rides yet. Start by booking your first ride!</p>
          ) : (
            <div className="space-y-3">
              {recentRides.map((ride) => (
                <div
                  key={ride.id}
                  className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">
                        {ride.pickup_location}
                      </p>
                      <p className="text-gray-600 text-sm">to {ride.drop_location}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                        ride.status
                      )}`}
                    >
                      {ride.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(ride.ride_date).toLocaleDateString()} at {ride.ride_time}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
