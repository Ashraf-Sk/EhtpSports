import { Request, Response, NextFunction } from 'express';
import { RatingModel } from '../models/Rating';
import { MatchPlayerModel } from '../models/MatchPlayer';
import pool from '../config/database';
import { z } from 'zod';

const createRatingSchema = z.object({
  rated_id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});

const updateRatingSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
});

export const createRating = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const matchId = req.params.matchId;
    const validated = createRatingSchema.parse(req.body);

    // Check if user can rate (both users must have played in the match)
    const raterInMatch = await MatchPlayerModel.findByMatchIdAndUserId(matchId, req.user.userId);
    const ratedInMatch = await MatchPlayerModel.findByMatchIdAndUserId(matchId, validated.rated_id);

    if (!raterInMatch || !ratedInMatch) {
      res.status(403).json({ error: 'Both users must have participated in the match' });
      return;
    }

    // Check if rating already exists
    const existingRating = await RatingModel.findByRaterAndRatedAndMatch(
      req.user.userId,
      validated.rated_id,
      matchId
    );

    if (existingRating) {
      res.status(400).json({ error: 'You have already rated this user for this match' });
      return;
    }

    // Check if user is trying to rate themselves
    if (req.user.userId === validated.rated_id) {
      res.status(400).json({ error: 'You cannot rate yourself' });
      return;
    }

    const rating = await RatingModel.create({
      rater_id: req.user.userId,
      rated_id: validated.rated_id,
      match_id: matchId,
      rating: validated.rating,
      comment: validated.comment,
    });

    // Fetch with user details
    const ratings = await RatingModel.findByRatedId(validated.rated_id);
    const fullRating = ratings.find(r => r.id === rating.id) || rating;

    res.status(201).json({ rating: fullRating });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    next(error);
  }
};

export const getRatingsByUserId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.params.userId;
    const ratings = await RatingModel.findByRatedId(userId);
    res.json({ ratings });
  } catch (error) {
    next(error);
  }
};

export const getRatingsByMatchId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const matchId = req.params.matchId;
    const ratings = await RatingModel.findByMatchId(matchId);
    res.json({ ratings });
  } catch (error) {
    next(error);
  }
};

export const updateRating = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const ratingId = req.params.id;
    const rating = await RatingModel.findById(ratingId);

    if (!rating) {
      res.status(404).json({ error: 'Rating not found' });
      return;
    }

    if (rating.rater_id !== req.user.userId) {
      res.status(403).json({ error: 'You can only update your own ratings' });
      return;
    }

    const validated = updateRatingSchema.parse(req.body);
    const updatedRating = await RatingModel.update(ratingId, validated);

    if (!updatedRating) {
      res.status(404).json({ error: 'Rating not found' });
      return;
    }

    // Fetch with user details
    const ratings = await RatingModel.findByRatedId(updatedRating.rated_id);
    const fullRating = ratings.find(r => r.id === updatedRating.id) || updatedRating;

    res.json({ rating: fullRating });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    next(error);
  }
};

export const deleteRating = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const ratingId = req.params.id;
    const rating = await RatingModel.findById(ratingId);

    if (!rating) {
      res.status(404).json({ error: 'Rating not found' });
      return;
    }

    if (rating.rater_id !== req.user.userId) {
      res.status(403).json({ error: 'You can only delete your own ratings' });
      return;
    }

    await pool.query('DELETE FROM ratings WHERE id = $1', [ratingId]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getUserAverageRating = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.params.userId;
    const averageRating = await RatingModel.getAverageRating(userId);
    const ratingCount = await RatingModel.getRatingCount(userId);
    
    res.json({ 
      average_rating: averageRating,
      rating_count: ratingCount 
    });
  } catch (error) {
    next(error);
  }
};

