import React from 'react';
import { Link } from 'react-router-dom';
import { Match } from '../../types';
import { format } from 'date-fns';
import './MatchCard.css';

interface MatchCardProps {
  match: Match;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match }) => {
  const sportEmojis: { [key: string]: string } = {
    football: '⚽',
    basketball: '🏀',
    volleyball: '🏐',
    running: '🏃',
    uno: '🃏',
    chess: '♟️',
    poker: '🃑',
  };

  const sportEmoji = sportEmojis[match.sport_type] || '🏆';
  const sportTypeClass = match.sport_type.toLowerCase();

  return (
    <Link to={`/matches/${match.id}`} className="match-card-link">
      <div className="match-card">
        <div className="match-card-header">
          <div className={`sport-badge ${sportTypeClass}`}>
            {sportEmoji} {match.sport_type.charAt(0).toUpperCase() + match.sport_type.slice(1)}
          </div>
          {match.skill_level_required && (
            <span className="skill-level">{match.skill_level_required}</span>
          )}
        </div>
        
        <div className="match-card-body">
          <h3 className="match-date">
            {format(new Date(match.date), 'EEEE, MMMM d, yyyy')}
          </h3>
          <p className="match-time">
            {match.start_time} - {match.end_time}
          </p>
            <p className="match-location">📍 {match.field_location || match.field_name}</p>
            {match.sport_type === 'running' && match.kilometers && (
              <p className="match-distance">🏃 {match.kilometers} km</p>
            )}
            {match.description && (
              <p className="match-description">{match.description}</p>
            )}
        </div>

        <div className="match-card-footer">
          <span className="players-info">
            Players: {match.required_players || 0} required
          </span>
          {match.is_cancelled && (
            <span className="cancelled-badge">Cancelled</span>
          )}
        </div>
      </div>
    </Link>
  );
};

