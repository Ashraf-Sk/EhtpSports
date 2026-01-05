import pool from '../config/database';
import { Field } from '../types';

export class FieldModel {
  static async findAll(): Promise<Field[]> {
    const result = await pool.query(
      'SELECT * FROM fields ORDER BY name'
    );
    return result.rows;
  }

  static async findById(id: string): Promise<Field | null> {
    const result = await pool.query(
      'SELECT * FROM fields WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  static async findBySportType(sportType: string): Promise<Field[]> {
    const result = await pool.query(
      'SELECT * FROM fields WHERE $1 = ANY(sport_types) ORDER BY name',
      [sportType]
    );
    return result.rows;
  }

  static async checkAvailability(
    fieldId: string,
    date: string,
    startTime: string,
    endTime: string,
    excludeMatchId?: string
  ): Promise<boolean> {
    let query = `
      SELECT COUNT(*) as count
      FROM matches
      WHERE field_id = $1
        AND date = $2
        AND is_cancelled = false
        AND (
          (start_time <= $3 AND end_time > $3)
          OR (start_time < $4 AND end_time >= $4)
          OR (start_time >= $3 AND end_time <= $4)
        )
    `;
    
    const params: any[] = [fieldId, date, startTime, endTime];
    
    if (excludeMatchId) {
      query += ' AND id != $5';
      params.push(excludeMatchId);
    }

    const result = await pool.query(query, params);
    return parseInt(result.rows[0].count) === 0;
  }
}

