import { Car, Users, MapPin, Star } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export const HomePage = ({ onNavigate }: HomePageProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-2 rounded-lg">
              <Car className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Gadi Dundo
            </span>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => onNavigate('login')}
              className="px-6 py-2 text-blue-600 font-semibold hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              Login
            </button>
            <button
              onClick={() => onNavigate('register')}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold rounded-lg hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
            >
              Register
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Your Journey,{' '}
            <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Our Priority
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Book rides effortlessly, share your travel stories, and connect with trusted drivers for a seamless travel experience.
          </p>
          <button
            onClick={() => onNavigate('register')}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-lg font-semibold rounded-xl hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
          >
            Get Started Today
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300">
            <div className="bg-blue-100 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Car className="h-7 w-7 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Booking</h3>
            <p className="text-gray-600">
              Book your rides in seconds with our intuitive interface and real-time availability.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300">
            <div className="bg-cyan-100 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Users className="h-7 w-7 text-cyan-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Trusted Drivers</h3>
            <p className="text-gray-600">
              Connect with verified drivers who prioritize your safety and comfort.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300">
            <div className="bg-blue-100 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <MapPin className="h-7 w-7 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Track Rides</h3>
            <p className="text-gray-600">
              Monitor your ride status and history with our comprehensive tracking system.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300">
            <div className="bg-cyan-100 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
              <Star className="h-7 w-7 text-cyan-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Share Stories</h3>
            <p className="text-gray-600">
              Document and share your travel experiences with the community.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of satisfied customers who trust Gadi Dundo for their travel needs.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button
              onClick={() => onNavigate('register')}
              className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200"
            >
              Register Now
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="px-8 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-blue-600 transition-all duration-200"
            >
              Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
