import pool from '../config/database';
import { Notification } from '../types';

export class NotificationModel {
  static async create(notificationData: {
    user_id: string;
    match_id?: string;
    type: string;
    message: string;
  }): Promise<Notification> {
    const result = await pool.query(
      `INSERT INTO notifications (user_id, match_id, type, message)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        notificationData.user_id,
        notificationData.match_id || null,
        notificationData.type,
        notificationData.message,
      ]
    );
    
    return result.rows[0];
  }

  static async findByUserId(userId: string): Promise<Notification[]> {
    const result = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  }

  static async findUnreadByUserId(userId: string): Promise<Notification[]> {
    const result = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 AND read_status = false ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  }

  static async markAsRead(id: string, userId: string): Promise<Notification | null> {
    const result = await pool.query(
      'UPDATE notifications SET read_status = true WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );
    return result.rows[0] || null;
  }

  static async delete(id: string, userId: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rowCount > 0;
  }

  static async createMultiple(notifications: Array<{
    user_id: string;
    match_id?: string;
    type: string;
    message: string;
  }>): Promise<Notification[]> {
    if (notifications.length === 0) return [];

    const values = notifications.map((_, index) => {
      const base = index * 4;
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    }).join(', ');

    const params = notifications.flatMap(n => [
      n.user_id,
      n.match_id || null,
      n.type,
      n.message,
    ]);

    const result = await pool.query(
      `INSERT INTO notifications (user_id, match_id, type, message)
       VALUES ${values}
       RETURNING *`,
      params
    );

    return result.rows;
  }
}

