import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Header } from './components/Layout/Header';
import { Footer } from './components/Layout/Footer';
import { Home } from './pages/Home';
import { Login } from './components/Auth/Login';
import { Signup } from './components/Auth/Signup';
import { CreateMatch } from './pages/CreateMatch';
import { MatchDetails } from './pages/MatchDetails';
import { MyMatches } from './pages/MyMatches';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/404';
import { NotificationCenter } from './components/Notifications/NotificationCenter';
import './styles/globals.css';

const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" />;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<Home />} />
      <Route
        path="/create-match"
        element={
          <PrivateRoute>
            <CreateMatch />
          </PrivateRoute>
        }
      />
      <Route path="/matches/:id" element={<MatchDetails />} />
      <Route
        path="/my-matches"
        element={
          <PrivateRoute>
            <MyMatches />
          </PrivateRoute>
        }
      />
      <Route path="/profile/:id" element={<Profile />} />
      <Route
        path="/notifications"
        element={
          <PrivateRoute>
            <NotificationCenter />
          </PrivateRoute>
        }
      />
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="app">
            <Header />
            <main className="main-content">
              <AppRoutes />
            </main>
            <Footer />
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;

