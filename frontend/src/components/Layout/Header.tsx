import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import './Header.css';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <h1>🏆 EHTP Sports</h1>
        </Link>
        
        <nav className="nav">
          {user ? (
            <>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/create-match" className="nav-link">Create Match</Link>
              <Link to="/my-matches" className="nav-link">My Matches</Link>
              <Link to={`/profile/${user.id}`} className="nav-link">Profile</Link>
              <Link to="/notifications" className="nav-link notification-link">
                Notifications
                {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
              </Link>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="nav-link">Signup</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

