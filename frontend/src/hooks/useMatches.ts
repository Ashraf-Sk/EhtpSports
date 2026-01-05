import { useState, useEffect } from 'react';
import { Match } from '../types';
import { matchesAPI } from '../services/api';

export const useMatches = (filters?: { sport?: string; date?: string; location?: string; skill_level?: string }) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const response = await matchesAPI.getAll(filters);
        setMatches(response.data.matches);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch matches');
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [filters?.sport, filters?.date, filters?.location, filters?.skill_level]);

  return { matches, loading, error, refetch: () => {
    const fetchMatches = async () => {
      try {
        setLoading(true);
        const response = await matchesAPI.getAll(filters);
        setMatches(response.data.matches);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch matches');
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  } };
};

