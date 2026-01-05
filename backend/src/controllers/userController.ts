import { Request, Response, NextFunction } from 'express';
import { UserModel } from '../models/User';
import { MatchModel } from '../models/Match';
import { MatchPlayerModel } from '../models/MatchPlayer';
import { z } from 'zod';

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  profile_photo: z.string().optional(), // Accepts URLs or base64 data URIs
  bio: z.string().optional(),
  skill_level_football: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  skill_level_basketball: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  skill_level_volleyball: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  skill_level_running: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  skill_level_chess: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  skill_level_poker: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});

export const getUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (req.user.userId !== req.params.id) {
      res.status(403).json({ error: 'Can only update your own profile' });
      return;
    }

    const validated = updateUserSchema.parse(req.body);
    const user = await UserModel.update(req.params.id, validated);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    next(error);
  }
};

export const getUserMatches = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const matches = await MatchModel.findByUserId(req.params.id);
    
    const now = new Date();
    const upcoming = matches.filter(m => {
      const matchDate = new Date(m.date);
      matchDate.setHours(parseInt(m.start_time.split(':')[0]));
      matchDate.setMinutes(parseInt(m.start_time.split(':')[1]));
      return matchDate >= now && !m.is_cancelled;
    });

    const past = matches.filter(m => {
      const matchDate = new Date(m.date);
      matchDate.setHours(parseInt(m.start_time.split(':')[0]));
      matchDate.setMinutes(parseInt(m.start_time.split(':')[1]));
      return matchDate < now || m.is_cancelled;
    });

    res.json({ upcoming, past });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await UserModel.findById(req.params.id);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const allMatches = await MatchModel.findByUserId(req.params.id);
    const organizedMatches = allMatches.filter(m => m.organizer_id === req.params.id);

    // Get player count for organized matches
    const organizedWithPlayers = await Promise.all(
      organizedMatches.map(async (match) => {
        const playerCount = await MatchPlayerModel.countByMatchId(match.id, false);
        return { ...match, playerCount };
      })
    );

    res.json({
      total_matches_played: user.total_matches_played,
      matches_organized: organizedMatches.length,
      matches_joined: allMatches.length - organizedMatches.length,
      skill_levels: {
        football: user.skill_level_football,
        basketball: user.skill_level_basketball,
        volleyball: user.skill_level_volleyball,
      },
    });
  } catch (error) {
    next(error);
  }
};

