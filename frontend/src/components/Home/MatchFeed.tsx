import React, { useState } from 'react';
import { MatchCard } from '../Match/MatchCard';
import { useMatches } from '../../hooks/useMatches';
import './MatchFeed.css';

export const MatchFeed: React.FC = () => {
  const [filters, setFilters] = useState<{
    sport?: string;
    date?: string;
    location?: string;
    skill_level?: string;
  }>({});

  const { matches, loading, error } = useMatches(filters);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  return (
    <div className="match-feed">
      <div className="match-feed-filters">
        <h2>Find Matches</h2>
        <div className="filters">
          <div className="filter-group">
            <label>Sport</label>
            <select
              value={filters.sport || ''}
              onChange={(e) => handleFilterChange('sport', e.target.value)}
            >
              <option value="">All Sports / Tous les sports</option>
              <option value="football">⚽ Football</option>
              <option value="basketball">🏀 Basketball</option>
              <option value="volleyball">🏐 Volleyball</option>
              <option value="running">🏃 Running / Courir</option>
              <option value="uno">🃏 Uno Card</option>
              <option value="chess">♟️ Chess / Échecs</option>
              <option value="poker">🃑 Poker</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Date</label>
            <input
              type="date"
              value={filters.date || ''}
              onChange={(e) => handleFilterChange('date', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="filter-group">
            <label>Location</label>
            <input
              type="text"
              placeholder="Search location..."
              value={filters.location || ''}
              onChange={(e) => handleFilterChange('location', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Skill Level</label>
            <select
              value={filters.skill_level || ''}
              onChange={(e) => handleFilterChange('skill_level', e.target.value)}
            >
              <option value="">Any Level</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <div className="loading">Loading matches...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && matches.length === 0 && (
        <div className="no-matches">
          <p>No matches found. Try adjusting your filters or create a new match!</p>
        </div>
      )}

      {!loading && !error && matches.length > 0 && (
        <div className="matches-list">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
};

