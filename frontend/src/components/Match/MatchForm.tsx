import React, { useState, useEffect } from 'react';
import { CreateMatchInput, Field } from '../../types';
import { fieldsAPI } from '../../services/api';
import './MatchForm.css';

interface MatchFormProps {
  onSubmit: (data: CreateMatchInput) => Promise<void>;
  initialData?: Partial<CreateMatchInput>;
  loading?: boolean;
}

export const MatchForm: React.FC<MatchFormProps> = ({ onSubmit, initialData, loading }) => {
  const [formData, setFormData] = useState<CreateMatchInput>({
    sport_type: initialData?.sport_type || 'football',
    date: initialData?.date || '',
    start_time: initialData?.start_time || '',
    end_time: initialData?.end_time || '',
    field_id: initialData?.field_id || '',
    required_players: initialData?.required_players || 10,
    skill_level_required: initialData?.skill_level_required,
    description: initialData?.description || '',
    kilometers: initialData?.kilometers,
  });

  const [availableFields, setAvailableFields] = useState<Field[]>([]);
  const [error, setError] = useState('');
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  useEffect(() => {
    const fetchFields = async () => {
      try {
        const response = await fieldsAPI.getAll(formData.sport_type);
        setAvailableFields(response.data.fields);
      } catch (err) {
        console.error('Failed to fetch fields:', err);
      }
    };

    fetchFields();
  }, [formData.sport_type]);

  useEffect(() => {
    if (formData.date && formData.start_time && formData.field_id) {
      checkFieldAvailability();
    }
  }, [formData.date, formData.start_time, formData.field_id]);

  const checkFieldAvailability = async () => {
    if (!formData.date || !formData.start_time || !formData.field_id) return;

    setCheckingAvailability(true);
    try {
      const response = await fieldsAPI.getAvailability(
        formData.field_id,
        formData.date,
        formData.start_time
      );
      if (!response.data.available) {
        setError('Field is not available at this time');
      } else {
        setError('');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to check availability');
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'required_players'
          ? parseInt(value)
          : name === 'kilometers'
          ? value === ''
            ? undefined
            : parseFloat(value)
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.date || !formData.start_time || !formData.end_time || !formData.field_id) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create match');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="match-form">
      {error && <div className="error-message">{error}</div>}

      <div className="form-group">
        <label>Sport Type *</label>
        <select
          name="sport_type"
          value={formData.sport_type}
          onChange={handleChange}
          required
          disabled={loading}
        >
          <option value="football">⚽ Football</option>
          <option value="basketball">🏀 Basketball</option>
          <option value="volleyball">🏐 Volleyball</option>
          <option value="running">🏃 Running / Courir</option>
          <option value="uno">🃏 Uno Card</option>
          <option value="chess">♟️ Chess / Échecs</option>
          <option value="poker">🃑 Poker</option>
        </select>
      </div>

      <div className="form-group">
        <label>Date *</label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          min={new Date().toISOString().split('T')[0]}
          required
          disabled={loading}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Start Time *</label>
          <input
            type="time"
            name="start_time"
            value={formData.start_time}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>End Time *</label>
          <input
            type="time"
            name="end_time"
            value={formData.end_time}
            onChange={handleChange}
            required
            disabled={loading}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Field *</label>
        {checkingAvailability && <div className="checking-availability">Checking availability...</div>}
        <select
          name="field_id"
          value={formData.field_id}
          onChange={handleChange}
          required
          disabled={loading || checkingAvailability}
        >
          <option value="">Select a field</option>
          {availableFields.map((field) => (
            <option key={field.id} value={field.id}>
              {field.name} {field.location && `- ${field.location}`}
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Required Players *</label>
          <input
            type="number"
            name="required_players"
            value={formData.required_players}
            onChange={handleChange}
            min="2"
            max="50"
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Skill Level Required</label>
          <select
            name="skill_level_required"
            value={formData.skill_level_required || ''}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Any level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      {formData.sport_type === 'running' && (
        <div className="form-group">
          <label>Distance (Kilometers) *</label>
          <input
            type="number"
            name="kilometers"
            value={formData.kilometers || ''}
            onChange={handleChange}
            min="0.1"
            step="0.1"
            required
            disabled={loading}
            placeholder="e.g. 5.0"
          />
        </div>
      )}

      <div className="form-group">
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          disabled={loading}
        />
      </div>

      <button type="submit" className="submit-btn" disabled={loading || checkingAvailability}>
        {loading ? 'Creating...' : 'Create Match'}
      </button>
    </form>
  );
};

