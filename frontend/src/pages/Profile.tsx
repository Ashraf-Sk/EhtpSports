import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usersAPI, ratingsAPI } from '../services/api';
import { User } from '../types';
import { RatingStars } from '../components/Rating/RatingStars';
import { RatingList } from '../components/Rating/RatingList';
import './Profile.css';

// Helper function to compress image
const compressImage = (file: File, maxWidth: number = 800, quality: number = 0.8): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxWidth) {
            width = (width * maxWidth) / height;
            height = maxWidth;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

export const Profile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser, updateUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    skill_level_football: 'beginner',
    skill_level_basketball: 'beginner',
    skill_level_volleyball: 'beginner',
    skill_level_running: 'beginner',
    skill_level_chess: 'beginner',
    skill_level_poker: 'beginner',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [averageRating, setAverageRating] = useState<number>(0);
  const [ratingCount, setRatingCount] = useState<number>(0);
  const [ratings, setRatings] = useState<any[]>([]);
  const [ratingsLoading, setRatingsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isOwnProfile = currentUser?.id === id;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await usersAPI.getById(id!);
        setUser(response.data.user);
        setFormData({
          name: response.data.user.name,
          bio: response.data.user.bio || '',
          skill_level_football: response.data.user.skill_level_football || 'beginner',
          skill_level_basketball: response.data.user.skill_level_basketball || 'beginner',
          skill_level_volleyball: response.data.user.skill_level_volleyball || 'beginner',
          skill_level_running: response.data.user.skill_level_running || 'beginner',
          skill_level_chess: response.data.user.skill_level_chess || 'beginner',
          skill_level_poker: response.data.user.skill_level_poker || 'beginner',
        });
      } catch (error) {
        console.error('Failed to fetch user:', error);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    const fetchRatings = async () => {
      if (!id) return;
      setRatingsLoading(true);
      try {
        const [ratingsResponse, averageResponse] = await Promise.all([
          ratingsAPI.getByUserId(id),
          ratingsAPI.getAverageByUserId(id),
        ]);
        setRatings(ratingsResponse.data.ratings);
        setAverageRating(averageResponse.data.average_rating);
        setRatingCount(averageResponse.data.rating_count);
      } catch (error) {
        console.error('Failed to fetch ratings:', error);
      } finally {
        setRatingsLoading(false);
      }
    };

    if (id) {
      fetchUser();
      fetchRatings();
    }
  }, [id]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 10MB before compression)
    if (file.size > 10 * 1024 * 1024) {
      setError('Image size must be less than 10MB');
      return;
    }

    try {
      setSaving(true);
      setError('');
      
      // Compress image before uploading
      const compressedImage = await compressImage(file, 800, 0.8);
      
      const response = await usersAPI.updateProfile({
        profile_photo: compressedImage,
      });
      
      const updatedUser = response.data.user;
      setUser(updatedUser);
      
      // Update current user if it's the same user
      if (currentUser?.id === updatedUser.id) {
        updateUser(updatedUser);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update photo');
    } finally {
      setSaving(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = async () => {
    if (!isOwnProfile) return;

    setSaving(true);
    setError('');
    try {
      const response = await usersAPI.update(id!, formData);
      setUser(response.data.user);
      updateUser(response.data.user);
      setEditing(false);
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      setError(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page-container">
        <div className="error">User not found</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="profile-page">
        <div className="profile-header">
          <div className="profile-avatar-container">
            <div className="profile-avatar">
              {user.profile_photo ? (
                <img src={user.profile_photo} alt={user.name} />
              ) : (
                <div className="avatar-placeholder">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            {isOwnProfile && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="change-photo-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                >
                  {saving ? 'Uploading...' : 'Change Photo'}
                </button>
              </>
            )}
          </div>
          <div className="profile-info">
            {editing ? (
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="edit-input"
              />
            ) : (
              <h1>{user.name}</h1>
            )}
            <p className="profile-email">{user.email}</p>
            {isOwnProfile && (
              <button
                onClick={() => (editing ? handleSave() : setEditing(true))}
                className="edit-btn"
                disabled={saving}
              >
                {editing ? (saving ? 'Saving...' : 'Save') : 'Edit Profile'}
              </button>
            )}
          </div>
        </div>

        {error && !editing && (
          <div className="error-message">{error}</div>
        )}

        <div className="profile-section">
          <h2>Bio</h2>
          {editing ? (
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="edit-textarea"
              rows={4}
            />
          ) : (
            <p>{user.bio || 'No bio yet.'}</p>
          )}
        </div>

        <div className="profile-section">
          <h2>Skill Levels</h2>
          <div className="skill-levels">
            <div className="skill-item">
              <label>Football</label>
              {editing ? (
                <select
                  value={formData.skill_level_football}
                  onChange={(e) =>
                    setFormData({ ...formData, skill_level_football: e.target.value })
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <span className="skill-badge">{user.skill_level_football || 'beginner'}</span>
              )}
            </div>
            <div className="skill-item">
              <label>Basketball</label>
              {editing ? (
                <select
                  value={formData.skill_level_basketball}
                  onChange={(e) =>
                    setFormData({ ...formData, skill_level_basketball: e.target.value })
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <span className="skill-badge">{user.skill_level_basketball || 'beginner'}</span>
              )}
            </div>
            <div className="skill-item">
              <label>Volleyball</label>
              {editing ? (
                <select
                  value={formData.skill_level_volleyball}
                  onChange={(e) =>
                    setFormData({ ...formData, skill_level_volleyball: e.target.value })
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <span className="skill-badge">{user.skill_level_volleyball || 'beginner'}</span>
              )}
            </div>
            <div className="skill-item">
              <label>Running</label>
              {editing ? (
                <select
                  value={formData.skill_level_running}
                  onChange={(e) =>
                    setFormData({ ...formData, skill_level_running: e.target.value })
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <span className="skill-badge">{user.skill_level_running || 'beginner'}</span>
              )}
            </div>
            <div className="skill-item">
              <label>Chess</label>
              {editing ? (
                <select
                  value={formData.skill_level_chess}
                  onChange={(e) =>
                    setFormData({ ...formData, skill_level_chess: e.target.value })
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <span className="skill-badge">{user.skill_level_chess || 'beginner'}</span>
              )}
            </div>
            <div className="skill-item">
              <label>Poker</label>
              {editing ? (
                <select
                  value={formData.skill_level_poker}
                  onChange={(e) =>
                    setFormData({ ...formData, skill_level_poker: e.target.value })
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              ) : (
                <span className="skill-badge">{user.skill_level_poker || 'beginner'}</span>
              )}
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Statistics</h2>
          <div className="stats">
            <div className="stat-item">
              <div className="stat-label">Matches Played</div>
              <div className="stat-value">{user.total_matches_played}</div>
            </div>
            <div className="stat-item">
              <div className="stat-label">Average Rating</div>
              <div className="stat-value-rating">
                {ratingCount > 0 ? (
                  <>
                    <RatingStars rating={averageRating} size="medium" />
                    <span className="rating-number">
                      {averageRating.toFixed(1)} ({ratingCount})
                    </span>
                  </>
                ) : (
                  <span className="no-rating">No ratings yet</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="profile-section">
          <h2>Ratings & Reviews</h2>
          {ratingsLoading ? (
            <div className="loading">Loading ratings...</div>
          ) : (
            <RatingList
              ratings={ratings}
              currentUserId={currentUser?.id}
            />
          )}
        </div>
      </div>
    </div>
  );
};
