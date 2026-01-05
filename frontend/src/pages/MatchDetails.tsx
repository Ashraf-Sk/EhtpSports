import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Match } from '../types';
import { matchesAPI } from '../services/api';
import { MatchDetail } from '../components/Match/MatchDetail';
import { PlayerList } from '../components/Match/PlayerList';
import { Chat } from '../components/Match/Chat';
import { useAuth } from '../hooks/useAuth';
import './MatchDetails.css';

export const MatchDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [isJoined, setIsJoined] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMatch = async () => {
      try {
        const response = await matchesAPI.getById(id!);
        setMatch(response.data.match);
        
        // Check if user is joined
        const playersResponse = await matchesAPI.getPlayers(id!);
        const joined = playersResponse.data.players.some(
          (p) => p.user_id === user?.id
        );
        setIsJoined(joined);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to load match');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMatch();
    }
  }, [id, user]);

  const handleJoin = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setActionLoading(true);
    try {
      await matchesAPI.join(id!);
      setIsJoined(true);
      // Refresh match data
      const response = await matchesAPI.getById(id!);
      setMatch(response.data.match);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to join match');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    setActionLoading(true);
    try {
      await matchesAPI.leave(id!);
      setIsJoined(false);
      // Refresh match data
      const response = await matchesAPI.getById(id!);
      setMatch(response.data.match);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to leave match');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this match?')) {
      return;
    }

    const reason = window.prompt('Cancellation reason (optional):') || undefined;

    setActionLoading(true);
    try {
      await matchesAPI.cancel(id!, reason);
      navigate('/my-matches');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to cancel match');
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading match details...</div>
      </div>
    );
  }

  if (error && !match) {
    return (
      <div className="page-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="page-container">
        <div className="error">Match not found</div>
      </div>
    );
  }

  const isOrganizer = user?.id === match.organizer_id;

  return (
    <div className="page-container">
      <div className="match-details-page">
        {error && <div className="error-message">{error}</div>}
        <MatchDetail
          match={match}
          isOrganizer={isOrganizer}
          isJoined={isJoined}
          onJoin={handleJoin}
          onLeave={handleLeave}
          onCancel={handleCancel}
          loading={actionLoading}
        />
        <PlayerList matchId={match.id} requiredPlayers={match.required_players} />
        <Chat matchId={match.id} />
      </div>
    </div>
  );
};

