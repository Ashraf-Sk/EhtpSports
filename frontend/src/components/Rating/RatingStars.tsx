import React from 'react';
import './RatingStars.css';

interface RatingStarsProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  editable?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  onRatingChange,
  editable = false,
  size = 'medium',
}) => {
  const handleClick = (value: number) => {
    if (editable && onRatingChange) {
      onRatingChange(value);
    }
  };

  const handleMouseEnter = (value: number) => {
    // Could add hover effect here
  };

  return (
    <div className={`rating-stars ${size}`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          className={`star ${value <= rating ? 'filled' : ''} ${editable ? 'editable' : ''}`}
          onClick={() => handleClick(value)}
          onMouseEnter={() => handleMouseEnter(value)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

