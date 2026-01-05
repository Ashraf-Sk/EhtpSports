import React from 'react';
import { Match } from '../../types';
import { format } from 'date-fns';
import './MatchDetail.css';

interface MatchDetailProps {
  match: Match;
  isOrganizer: boolean;
  isJoined: boolean;
  onJoin: () => void;
  onLeave: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export const MatchDetail: React.FC<MatchDetailProps> = ({
  match,
  isOrganizer,
  isJoined,
  onJoin,
  onLeave,
  onCancel,
  loading,
}) => {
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
    <div className="match-detail">
      <div className="match-detail-header">
        <div className={`sport-badge ${sportTypeClass}`}>
          {sportEmoji} {match.sport_type.charAt(0).toUpperCase() + match.sport_type.slice(1)}
        </div>
        {match.is_cancelled && <span className="cancelled-badge">Cancelled</span>}
        {match.skill_level_required && (
          <span className="skill-level">{match.skill_level_required}</span>
        )}
      </div>

      <div className="match-detail-body">
        <h2>{format(new Date(match.date), 'EEEE, MMMM d, yyyy')}</h2>
        <p className="match-time">
          <strong>Time:</strong> {match.start_time} - {match.end_time}
        </p>
          <p className="match-location">
            <strong>Location:</strong> {match.field_location || match.field_name}
          </p>
          {match.sport_type === 'running' && match.kilometers && (
            <p className="match-distance">
              <strong>Distance:</strong> {match.kilometers} km
            </p>
          )}
          <p className="match-players">
            <strong>Required Players:</strong> {match.required_players}
          </p>

          {match.description && (
          <div className="match-description">
            <strong>Description:</strong>
            <p>{match.description}</p>
          </div>
        )}

        {match.is_cancelled && match.cancellation_reason && (
          <div className="cancellation-reason">
            <strong>Cancellation Reason:</strong>
            <p>{match.cancellation_reason}</p>
          </div>
        )}
      </div>

      {!match.is_cancelled && (
        <div className="match-detail-actions">
          {isOrganizer ? (
            <button onClick={onCancel} className="btn-cancel" disabled={loading}>
              Cancel Match
            </button>
          ) : (
            <>
              {isJoined ? (
                <button onClick={onLeave} className="btn-leave" disabled={loading}>
                  Leave Match
                </button>
              ) : (
                <button onClick={onJoin} className="btn-join" disabled={loading}>
                  Join Match
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

