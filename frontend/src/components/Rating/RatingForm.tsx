import React, { useState } from 'react';
import { RatingStars } from './RatingStars';
import './RatingForm.css';

interface RatingFormProps {
  onSubmit: (rating: number, comment: string) => Promise<void>;
  initialRating?: number;
  initialComment?: string;
  onCancel?: () => void;
  loading?: boolean;
}

export const RatingForm: React.FC<RatingFormProps> = ({
  onSubmit,
  initialRating = 0,
  initialComment = '',
  onCancel,
  loading = false,
}) => {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      return;
    }
    await onSubmit(rating, comment);
  };

  return (
    <form onSubmit={handleSubmit} className="rating-form">
      <div className="rating-form-stars">
        <label>Rating *</label>
        <RatingStars
          rating={rating}
          onRatingChange={setRating}
          editable={!loading}
          size="large"
        />
      </div>

      <div className="rating-form-comment">
        <label htmlFor="rating-comment">Comment (optional)</label>
        <textarea
          id="rating-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience..."
          rows={4}
          disabled={loading}
          maxLength={500}
        />
        <div className="rating-form-comment-length">
          {comment.length}/500
        </div>
      </div>

      <div className="rating-form-actions">
        {onCancel && (
          <button
            type="button"
            className="rating-form-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="rating-form-submit"
          disabled={loading || rating === 0}
        >
          {loading ? 'Submitting...' : 'Submit Rating'}
        </button>
      </div>
    </form>
  );
};

