import pool from '../config/database';
import { Match, CreateMatchInput, UpdateMatchInput, MatchFilters } from '../types';

export class MatchModel {
  static async create(matchData: CreateMatchInput & { organizer_id: string }): Promise<Match> {
    const result = await pool.query(
      `INSERT INTO matches (organizer_id, sport_type, date, start_time, end_time, field_id, required_players, skill_level_required, description, kilometers)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        matchData.organizer_id,
        matchData.sport_type,
        matchData.date,
        matchData.start_time,
        matchData.end_time,
        matchData.field_id,
        matchData.required_players,
        matchData.skill_level_required || null,
        matchData.description || null,
        matchData.kilometers || null,
      ]
    );
    
    return result.rows[0];
  }

  static async findAll(filters?: MatchFilters): Promise<Match[]> {
    let query = `
      SELECT m.*, f.name as field_name, f.location as field_location, f.sport_types as field_sport_types
      FROM matches m
      JOIN fields f ON m.field_id = f.id
      WHERE m.is_cancelled = false
    `;
    const params: any[] = [];
    let paramCount = 1;

    if (filters?.sport) {
      query += ` AND m.sport_type = $${paramCount++}`;
      params.push(filters.sport);
    }

    if (filters?.date) {
      query += ` AND m.date = $${paramCount++}`;
      params.push(filters.date);
    }

    if (filters?.location) {
      query += ` AND f.location ILIKE $${paramCount++}`;
      params.push(`%${filters.location}%`);
    }

    if (filters?.skill_level) {
      query += ` AND (m.skill_level_required = $${paramCount++} OR m.skill_level_required IS NULL)`;
      params.push(filters.skill_level);
    }

    query += ' ORDER BY m.date, m.start_time';

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async findById(id: string): Promise<Match | null> {
    const result = await pool.query(
      `SELECT m.*, f.name as field_name, f.location as field_location, f.sport_types as field_sport_types
       FROM matches m
       JOIN fields f ON m.field_id = f.id
       WHERE m.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async update(id: string, updates: UpdateMatchInput): Promise<Match | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      return this.findById(id);
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE matches SET ${fields.join(', ')} WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async cancel(id: string, reason?: string): Promise<Match | null> {
    const result = await pool.query(
      `UPDATE matches 
       SET is_cancelled = true, cancellation_reason = $1, status = 'cancelled', updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [reason || null, id]
    );
    return result.rows[0] || null;
  }

  static async findByUserId(userId: string): Promise<Match[]> {
    const result = await pool.query(
      `SELECT DISTINCT m.*, f.name as field_name, f.location as field_location, f.sport_types as field_sport_types
       FROM matches m
       JOIN fields f ON m.field_id = f.id
       LEFT JOIN match_players mp ON m.id = mp.match_id
       WHERE (m.organizer_id = $1 OR mp.user_id = $1)
       ORDER BY m.date, m.start_time`,
      [userId]
    );
    return result.rows;
  }
}

