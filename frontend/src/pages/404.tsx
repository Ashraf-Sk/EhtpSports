import React from 'react';
import { Link } from 'react-router-dom';
import './404.css';

export const NotFound: React.FC = () => {
  return (
    <div className="page-container">
      <div className="not-found">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>The page you're looking for doesn't exist.</p>
        <Link to="/" className="home-link">
          Go Home
        </Link>
      </div>
    </div>
  );
};

