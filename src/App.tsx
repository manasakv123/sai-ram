import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { HomePage } from './pages/HomePage';
import { RoleSelectionPage } from './pages/RoleSelectionPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { BookRidePage } from './pages/BookRidePage';
import { MyRidesPage } from './pages/MyRidesPage';
import { AvailableRidesPage } from './pages/AvailableRidesPage';
import { TravelStoriesPage } from './pages/TravelStoriesPage';
import { Navbar } from './components/Navbar';

type Page =
  | 'home'
  | 'login'
  | 'register'
  | 'role-selection-login'
  | 'role-selection-register'
  | 'dashboard'
  | 'book-ride'
  | 'my-rides'
  | 'available-rides'
  | 'stories';

function AppContent() {
  const { isAuthenticated, loading, user } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedRole, setSelectedRole] = useState<'user' | 'driver' | null>(null);

  const navigate = (page: Page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600"></div>
          <p className="text-gray-600 mt-4 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar currentPage={currentPage} onNavigate={navigate} />
        {currentPage === 'dashboard' && <DashboardPage onNavigate={navigate} />}
        {currentPage === 'book-ride' && user?.role === 'user' && (
          <BookRidePage onNavigate={navigate} />
        )}
        {currentPage === 'my-rides' && <MyRidesPage />}
        {currentPage === 'available-rides' && user?.role === 'driver' && <AvailableRidesPage />}
        {currentPage === 'stories' && <TravelStoriesPage />}
      </div>
    );
  }

  if (currentPage === 'home') {
    return <HomePage onNavigate={navigate} />;
  }

  if (currentPage === 'role-selection-login') {
    return (
      <RoleSelectionPage
        mode="login"
        onSelectRole={(role) => {
          setSelectedRole(role);
          navigate('login');
        }}
        onBack={() => navigate('home')}
      />
    );
  }

  if (currentPage === 'role-selection-register') {
    return (
      <RoleSelectionPage
        mode="register"
        onSelectRole={(role) => {
          setSelectedRole(role);
          navigate('register');
        }}
        onBack={() => navigate('home')}
      />
    );
  }

  if (currentPage === 'login' && selectedRole) {
    return (
      <LoginPage
        role={selectedRole}
        onBack={() => {
          setSelectedRole(null);
          navigate('role-selection-login');
        }}
        onSuccess={() => navigate('dashboard')}
      />
    );
  }

  if (currentPage === 'register' && selectedRole) {
    return (
      <RegisterPage
        role={selectedRole}
        onBack={() => {
          setSelectedRole(null);
          navigate('role-selection-register');
        }}
        onSuccess={() => navigate('dashboard')}
      />
    );
  }

  if (currentPage === 'login') {
    navigate('role-selection-login');
  }

  if (currentPage === 'register') {
    navigate('role-selection-register');
  }

  return <HomePage onNavigate={navigate} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
