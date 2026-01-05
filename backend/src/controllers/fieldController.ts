import { Request, Response, NextFunction } from 'express';
import { FieldModel } from '../models/Field';
import { FieldService } from '../services/fieldService';

export const getFields = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sportType = req.query.sport as string | undefined;
    
    const fields = sportType
      ? await FieldModel.findBySportType(sportType)
      : await FieldModel.findAll();

    res.json({ fields });
  } catch (error) {
    next(error);
  }
};

export const getFieldAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { date, time } = req.query;

    if (!date || !time) {
      res.status(400).json({ error: 'Date and time are required' });
      return;
    }

    const availability = await FieldService.checkAvailability(
      req.params.id,
      date as string,
      time as string
    );

    res.json(availability);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
};

export const checkConflicts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { date, time } = req.params;

    if (!date || !time) {
      res.status(400).json({ error: 'Date and time are required' });
      return;
    }

    const conflicts = await FieldService.checkConflicts(date, time);
    res.json({ conflicts });
  } catch (error) {
    next(error);
  }
};

