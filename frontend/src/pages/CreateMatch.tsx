import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MatchForm } from '../components/Match/MatchForm';
import { CreateMatchInput } from '../types';
import { matchesAPI } from '../services/api';

export const CreateMatch: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (data: CreateMatchInput) => {
    setLoading(true);
    try {
      const response = await matchesAPI.create(data);
      navigate(`/matches/${response.data.match.id}`);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Create New Match</h1>
      </div>
      <MatchForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
};

