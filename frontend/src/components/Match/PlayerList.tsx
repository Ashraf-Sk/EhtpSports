import React, { useState, useEffect } from 'react';
import { MatchPlayer } from '../../types';
import { matchesAPI } from '../../services/api';
import './PlayerList.css';

interface PlayerListProps {
  matchId: string;
  requiredPlayers: number;
}

export const PlayerList: React.FC<PlayerListProps> = ({ matchId, requiredPlayers }) => {
  const [players, setPlayers] = useState<MatchPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlayers = async () => {
      try {
        const response = await matchesAPI.getPlayers(matchId);
        setPlayers(response.data.players);
      } catch (error) {
        console.error('Failed to fetch players:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlayers();
  }, [matchId]);

  const regularPlayers = players.filter((p) => !p.is_waiting_list);
  const waitingList = players.filter((p) => p.is_waiting_list);

  if (loading) {
    return <div className="player-list-loading">Loading players...</div>;
  }

  return (
    <div className="player-list">
      <h3>
        Players ({regularPlayers.length}/{requiredPlayers})
      </h3>
      
      {regularPlayers.length === 0 ? (
        <p className="no-players">No players yet</p>
      ) : (
        <div className="players-grid">
          {regularPlayers.map((player) => (
            <div key={player.id} className="player-item">
              <div className="player-avatar">
                {player.profile_photo ? (
                  <img src={player.profile_photo} alt={player.name} />
                ) : (
                  <div className="avatar-placeholder">
                    {player.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="player-name">{player.name}</div>
            </div>
          ))}
        </div>
      )}

      {waitingList.length > 0 && (
        <div className="waiting-list">
          <h4>Waiting List ({waitingList.length})</h4>
          <div className="players-grid">
            {waitingList.map((player) => (
              <div key={player.id} className="player-item waiting">
                <div className="player-avatar">
                  {player.profile_photo ? (
                    <img src={player.profile_photo} alt={player.name} />
                  ) : (
                    <div className="avatar-placeholder">
                      {player.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="player-name">{player.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

