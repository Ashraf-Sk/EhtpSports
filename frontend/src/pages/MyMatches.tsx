import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usersAPI } from '../services/api';
import { Match } from '../types';
import { MatchCard } from '../components/Match/MatchCard';
import './MyMatches.css';

export const MyMatches: React.FC = () => {
  const { user } = useAuth();
  const [upcoming, setUpcoming] = useState<Match[]>([]);
  const [past, setPast] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    const fetchMatches = async () => {
      if (!user) return;

      try {
        const response = await usersAPI.getMatches(user.id);
        setUpcoming(response.data.upcoming);
        setPast(response.data.past);
      } catch (error) {
        console.error('Failed to fetch matches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [user]);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading your matches...</div>
      </div>
    );
  }

  const matches = activeTab === 'upcoming' ? upcoming : past;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Matches</h1>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          className={`tab ${activeTab === 'past' ? 'active' : ''}`}
          onClick={() => setActiveTab('past')}
        >
          Past ({past.length})
        </button>
      </div>

      {matches.length === 0 ? (
        <div className="no-matches">
          <p>
            {activeTab === 'upcoming'
              ? "You don't have any upcoming matches. Create one now!"
              : "You don't have any past matches yet."}
          </p>
          {activeTab === 'upcoming' && (
            <Link to="/create-match" className="btn-create">
              Create Match
            </Link>
          )}
        </div>
      ) : (
        <div className="matches-list">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
};

