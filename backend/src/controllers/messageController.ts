import { Request, Response, NextFunction } from 'express';
import { MessageModel } from '../models/Message';
import { MessageService } from '../services/messageService';
import { z } from 'zod';

const createMessageSchema = z.object({
  message: z.string().min(1).max(1000),
});

export const getMessages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const messages = await MessageModel.findByMatchId(req.params.id, limit);
    res.json({ messages });
  } catch (error) {
    next(error);
  }
};

export const createMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const validated = createMessageSchema.parse(req.body);
    const message = await MessageModel.create({
      match_id: req.params.id,
      user_id: req.user.userId,
      message: validated.message,
    });

    // Fetch all messages to get the newly created one with user details
    const messages = await MessageModel.findByMatchId(req.params.id, 100);
    const fullMessage = messages.find(m => m.id === message.id) || message;
    
    // Broadcast message via Socket.io for real-time updates
    MessageService.broadcastMessage(req.params.id, fullMessage);
    
    res.status(201).json({ message: fullMessage });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.errors });
      return;
    }
    next(error);
  }
};
