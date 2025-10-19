import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import MainLayout from './components/layout/MainLayout';
import LoginPage from './pages/Login';
import SignUpPage from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import PermissionsPage from './pages/Permissions';
import UsersPage from './pages/Users';
import CountriesPage from './pages/Countries';
import ProvincesPage from './pages/Provinces';
import CitiesPage from './pages/Cities';
import TownsPage from './pages/Towns';
import BlocksPage from './pages/Blocks';
import StreetsPage from './pages/Streets';
import FamiliesPage from './pages/Families';
import NotificationHandler from './components/ui/NotificationHandler';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loading = useAuthStore((state) => state.loading);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading session...</p>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes = () => {
  const checkSession = useAuthStore((state) => state.checkSession);

  useEffect(() => {
    checkSession();
  }, [checkSession]);
  
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route 
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="permissions" element={<PermissionsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="countries" element={<CountriesPage />} />
        <Route path="provinces" element={<ProvincesPage />} />
        <Route path="cities" element={<CitiesPage />} />
        <Route path="towns" element={<TownsPage />} />
        <Route path="blocks" element={<BlocksPage />} />
        <Route path="streets" element={<StreetsPage />} />
        <Route path="families" element={<FamiliesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

const AppInitializer: React.FC = () => {
  const initializing = useAuthStore((state) => state.initializing);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const checkInitialization = useAuthStore((state) => state.checkInitialization);

  useEffect(() => {
    checkInitialization();
  }, [checkInitialization]);

  if (initializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Initializing System...</p>
      </div>
    );
  }

  if (!isInitialized) {
    return (
      <Routes>
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="*" element={<Navigate to="/signup" />} />
      </Routes>
    );
  }

  return <AppRoutes />;
};


const App = () => {
  return (
    <>
      <NotificationHandler />
      <AppInitializer />
    </>
  );
};

export default App;
