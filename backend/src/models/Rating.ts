import pool from '../config/database';
import { Rating } from '../types';

export class RatingModel {
  static async create(ratingData: {
    rater_id: string;
    rated_id: string;
    match_id: string;
    rating: number;
    comment?: string;
  }): Promise<Rating> {
    const result = await pool.query(
      `INSERT INTO ratings (rater_id, rated_id, match_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        ratingData.rater_id,
        ratingData.rated_id,
        ratingData.match_id,
        ratingData.rating,
        ratingData.comment || null,
      ]
    );
    
    return result.rows[0];
  }

  static async findByRatedId(ratedId: string): Promise<Rating[]> {
    const result = await pool.query(
      `SELECT r.*, u.name as rater_name, u.profile_photo as rater_profile_photo
       FROM ratings r
       JOIN users u ON r.rater_id = u.id
       WHERE r.rated_id = $1
       ORDER BY r.created_at DESC`,
      [ratedId]
    );
    return result.rows;
  }

  static async findByMatchId(matchId: string): Promise<Rating[]> {
    const result = await pool.query(
      `SELECT r.*, u.name as rater_name, u.profile_photo as rater_profile_photo
       FROM ratings r
       JOIN users u ON r.rater_id = u.id
       WHERE r.match_id = $1
       ORDER BY r.created_at DESC`,
      [matchId]
    );
    return result.rows;
  }

  static async findByRaterAndMatch(raterId: string, matchId: string): Promise<Rating[]> {
    const result = await pool.query(
      `SELECT * FROM ratings WHERE rater_id = $1 AND match_id = $2`,
      [raterId, matchId]
    );
    return result.rows;
  }

  static async findById(id: string): Promise<Rating | null> {
    const result = await pool.query(
      'SELECT * FROM ratings WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findByRaterAndRatedAndMatch(
    raterId: string,
    ratedId: string,
    matchId: string
  ): Promise<Rating | null> {
    const result = await pool.query(
      `SELECT * FROM ratings WHERE rater_id = $1 AND rated_id = $2 AND match_id = $3`,
      [raterId, ratedId, matchId]
    );
    return result.rows[0] || null;
  }

  static async update(id: string, updates: {
    rating?: number;
    comment?: string;
  }): Promise<Rating | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updates.rating !== undefined) {
      fields.push(`rating = $${paramCount++}`);
      values.push(updates.rating);
    }
    if (updates.comment !== undefined) {
      fields.push(`comment = $${paramCount++}`);
      values.push(updates.comment);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE ratings SET ${fields.join(', ')} WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async getAverageRating(ratedId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COALESCE(AVG(rating), 0) as avg_rating
       FROM ratings
       WHERE rated_id = $1`,
      [ratedId]
    );
    return parseFloat(result.rows[0].avg_rating) || 0;
  }

  static async getRatingCount(ratedId: string): Promise<number> {
    const result = await pool.query(
      `SELECT COUNT(*) as count
       FROM ratings
       WHERE rated_id = $1`,
      [ratedId]
    );
    return parseInt(result.rows[0].count) || 0;
  }
}

