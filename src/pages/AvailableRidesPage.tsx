import { useEffect, useState } from 'react';
import { MapPin, Calendar, Clock, Users, Phone, User as UserIcon, CheckCircle } from 'lucide-react';
import { api } from '../services/api';
import { Ride } from '../types';

export const AvailableRidesPage = () => {
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    try {
      const response = await api.getAvailableRides();
      setRides(response.rides || []);
    } catch (error) {
      console.error('Failed to load rides:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRide = async (rideId: string) => {
    try {
      await api.acceptRide(rideId);
      loadRides();
    } catch (error) {
      console.error('Failed to accept ride:', error);
      alert(error instanceof Error ? error.message : 'Failed to accept ride');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Available Rides</h1>
        <p className="text-gray-600">Browse and accept ride requests from passengers</p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading available rides...</p>
        </div>
      ) : rides.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center">
          <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No available rides</h3>
          <p className="text-gray-600">Check back later for new ride requests.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {rides.map((ride) => (
            <div
              key={ride.id}
              className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition-shadow duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="mb-3">
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 border border-yellow-200 rounded-full text-xs font-medium">
                      Pending
                    </span>
                    <span className="ml-2 text-sm text-gray-500">
                      Posted {new Date(ride.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Pickup Location</p>
                        <p className="font-semibold text-gray-900">{ride.pickup_location}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Drop Location</p>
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
                      <p className="text-sm font-medium text-gray-700 mb-1">Additional Notes:</p>
                      <p className="text-sm text-gray-600">{ride.notes}</p>
                    </div>
                  )}

                  {ride.user && (
                    <div className="bg-blue-50 p-3 rounded-lg flex items-center space-x-3 mb-4">
                      <UserIcon className="h-5 w-5 text-blue-600" />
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

                  <button
                    onClick={() => handleAcceptRide(ride.id)}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <CheckCircle className="h-5 w-5" />
                    <span>Accept Ride</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
