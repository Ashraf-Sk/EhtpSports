import pool from '../config/database';
import { Message } from '../types';

export class MessageModel {
  static async create(messageData: {
    match_id: string;
    user_id: string;
    message: string;
  }): Promise<Message> {
    const result = await pool.query(
      `INSERT INTO messages (match_id, user_id, message)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [messageData.match_id, messageData.user_id, messageData.message]
    );
    
    return result.rows[0];
  }

  static async findByMatchId(matchId: string, limit: number = 100): Promise<Message[]> {
    const result = await pool.query(
      `SELECT m.*, u.name, u.email, u.profile_photo
       FROM messages m
       JOIN users u ON m.user_id = u.id
       WHERE m.match_id = $1
       ORDER BY m.created_at ASC
       LIMIT $2`,
      [matchId, limit]
    );
    return result.rows;
  }

  static async findById(id: string): Promise<Message | null> {
    const result = await pool.query(
      'SELECT * FROM messages WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }
}

