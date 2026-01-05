import React from 'react';
import { Rating } from '../../types';
import { RatingStars } from './RatingStars';
import { format } from 'date-fns';
import './RatingList.css';

interface RatingListProps {
  ratings: Rating[];
  currentUserId?: string;
  onEdit?: (rating: Rating) => void;
  onDelete?: (ratingId: string) => void;
}

export const RatingList: React.FC<RatingListProps> = ({
  ratings,
  currentUserId,
  onEdit,
  onDelete,
}) => {
  if (ratings.length === 0) {
    return (
      <div className="rating-list-empty">
        <p>No ratings yet.</p>
      </div>
    );
  }

  return (
    <div className="rating-list">
      {ratings.map((rating) => {
        const isOwnRating = rating.rater_id === currentUserId;
        return (
          <div key={rating.id} className="rating-item">
            <div className="rating-header">
              <div className="rating-user">
                {rating.rater_profile_photo ? (
                  <img
                    src={rating.rater_profile_photo}
                    alt={rating.rater_name}
                    className="rating-avatar"
                  />
                ) : (
                  <div className="rating-avatar-placeholder">
                    {rating.rater_name?.charAt(0).toUpperCase() || '?'}
                  </div>
                )}
                <div className="rating-user-info">
                  <div className="rating-user-name">{rating.rater_name}</div>
                  <div className="rating-date">
                    {format(new Date(rating.created_at), 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
              <div className="rating-actions">
                <RatingStars rating={rating.rating} size="small" />
                {isOwnRating && (
                  <div className="rating-buttons">
                    {onEdit && (
                      <button
                        className="rating-edit-btn"
                        onClick={() => onEdit(rating)}
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="rating-delete-btn"
                        onClick={() => onDelete(rating.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            {rating.comment && (
              <div className="rating-comment">{rating.comment}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

