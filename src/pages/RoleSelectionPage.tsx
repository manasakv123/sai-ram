import { Car, UserCircle } from 'lucide-react';

interface RoleSelectionPageProps {
  onSelectRole: (role: 'user' | 'driver') => void;
  mode: 'login' | 'register';
  onBack: () => void;
}

export const RoleSelectionPage = ({ onSelectRole, mode, onBack }: RoleSelectionPageProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <button
            onClick={onBack}
            className="text-blue-600 hover:text-blue-700 font-medium mb-4 inline-flex items-center"
          >
            ← Back
          </button>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {mode === 'login' ? 'Login' : 'Register'} as
          </h1>
          <p className="text-gray-600">Choose your role to continue</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <button
            onClick={() => onSelectRole('user')}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border-2 border-transparent hover:border-blue-600 group"
          >
            <div className="bg-gradient-to-br from-blue-100 to-cyan-100 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
              <UserCircle className="h-10 w-10 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">User</h2>
            <p className="text-gray-600">
              Book rides, manage your trips, and share your travel stories with the community.
            </p>
          </button>

          <button
            onClick={() => onSelectRole('driver')}
            className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 border-2 border-transparent hover:border-cyan-600 group"
          >
            <div className="bg-gradient-to-br from-cyan-100 to-blue-100 w-20 h-20 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
              <Car className="h-10 w-10 text-cyan-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Driver</h2>
            <p className="text-gray-600">
              Accept ride requests, manage your trips, and provide excellent service to passengers.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
