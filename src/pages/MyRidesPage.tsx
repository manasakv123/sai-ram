import { useEffect, useState } from 'react';
import { MapPin, Calendar, Clock, Users, Phone, User as UserIcon } from 'lucide-react';
import { api } from '../services/api';
import { Ride } from '../types';
import { useAuth } from '../contexts/AuthContext';

export const MyRidesPage = () => {
  const { user } = useAuth();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    try {
      const response = user?.role === 'driver'
        ? await api.getDriverRides()
        : await api.getUserRides();
      setRides(response.rides || []);
    } catch (error) {
      console.error('Failed to load rides:', error);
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

  const filteredRides = rides.filter((ride) => {
    if (filter === 'all') return true;
    return ride.status === filter;
  });

  const handleUpdateStatus = async (rideId: string, newStatus: string) => {
    try {
      await api.updateRideStatus(rideId, newStatus);
      loadRides();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Rides</h1>
        <p className="text-gray-600">View and manage your rides</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {['all', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 capitalize ${
              filter === status
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {status === 'all' ? 'All Rides' : status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading rides...</p>
        </div>
      ) : filteredRides.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No rides found</h3>
          <p className="text-gray-600">
            {filter === 'all'
              ? "You don't have any rides yet."
              : `No ${filter} rides at the moment.`}
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredRides.map((ride) => (
            <div key={ride.id} className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                        ride.status
                      )}`}
                    >
                      {ride.status.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(ride.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Pickup</p>
                        <p className="font-semibold text-gray-900">{ride.pickup_location}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Drop</p>
                        <p className="font-semibold text-gray-900">{ride.drop_location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(ride.ride_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">{ride.ride_time}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {ride.passengers} {ride.passengers === 1 ? 'passenger' : 'passengers'}
                      </span>
                    </div>
                  </div>

                  {ride.notes && (
                    <div className="bg-gray-50 p-3 rounded-lg mb-4">
                      <p className="text-sm text-gray-700">{ride.notes}</p>
                    </div>
                  )}

                  {user?.role === 'user' && ride.driver && (
                    <div className="bg-blue-50 p-3 rounded-lg flex items-center space-x-3">
                      <UserIcon className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Driver: {ride.driver.name}</p>
                        {ride.driver.phone && (
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <Phone className="h-3 w-3" />
                            <span>{ride.driver.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {user?.role === 'driver' && ride.user && (
                    <div className="bg-cyan-50 p-3 rounded-lg flex items-center space-x-3">
                      <UserIcon className="h-5 w-5 text-cyan-600" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Passenger: {ride.user.name}</p>
                        {ride.user.phone && (
                          <div className="flex items-center space-x-1 text-sm text-gray-600">
                            <Phone className="h-3 w-3" />
                            <span>{ride.user.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {user?.role === 'driver' && ride.status === 'accepted' && (
                <div className="flex space-x-3 mt-4">
                  <button
                    onClick={() => handleUpdateStatus(ride.id, 'in_progress')}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors duration-200"
                  >
                    Start Ride
                  </button>
                </div>
              )}

              {user?.role === 'driver' && ride.status === 'in_progress' && (
                <div className="flex space-x-3 mt-4">
                  <button
                    onClick={() => handleUpdateStatus(ride.id, 'completed')}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors duration-200"
                  >
                    Complete Ride
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
