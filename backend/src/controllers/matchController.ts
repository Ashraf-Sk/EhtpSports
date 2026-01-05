import { Request, Response, NextFunction } from 'express';
import { MatchModel } from '../models/Match';
import { MatchPlayerModel } from '../models/MatchPlayer';
import { MatchService } from '../services/matchService';
import { z } from 'zod';

const createMatchSchema = z.object({
  sport_type: z.enum(['football', 'basketball', 'volleyball', 'running', 'uno', 'chess', 'poker']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
  field_id: z.string().uuid(),
  required_players: z.number().int().min(2),
  skill_level_required: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  description: z.string().optional(),
  kilometers: z.number().positive().optional(),
}).refine((data) => {
  // If sport_type is running, kilometers is required
  if (data.sport_type === 'running') {
    return data.kilometers !== undefined && data.kilometers > 0;
  }
  return true;
}, {
  message: 'Kilometers is required for running matches',
  path: ['kilometers'],
});

export const getMatches = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const filters = {
      sport: req.query.sport as string | undefined,
      date: req.query.date as string | undefined,
      location: req.query.location as string | undefined,
      skill_level: req.query.skill_level as string | undefined,
    };

    const matches = await MatchModel.findAll(filters);
    res.json({ matches });
  } catch (error) {
    next(error);
  }
};

export const getMatchById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const match = await MatchModel.findById(req.params.id);
    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    res.json({ match });
  } catch (error) {
    next(error);
  }
};

export const createMatch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const validated = createMatchSchema.parse(req.body);
    const match = await MatchService.createMatch(req.user.userId, validated);

    res.status(201).json({ match });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const updateMatch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const match = await MatchService.updateMatch(req.params.id, req.user.userId, req.body);
    if (!match) {
      res.status(404).json({ error: 'Match not found' });
      return;
    }

    res.json({ match });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const cancelMatch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const match = await MatchService.cancelMatch(
      req.params.id,
      req.user.userId,
      req.body.reason
    );

    res.json({ match });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const joinMatch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const result = await MatchService.joinMatch(req.params.id, req.user.userId);
    res.json(result);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const leaveMatch = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    await MatchService.leaveMatch(req.params.id, req.user.userId);
    res.json({ message: 'Left match successfully' });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const getMatchPlayers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const players = await MatchPlayerModel.findByMatchId(req.params.id);
    res.json({ players });
  } catch (error) {
    next(error);
  }
};

