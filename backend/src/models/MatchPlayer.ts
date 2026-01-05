import pool from '../config/database';
import { MatchPlayer } from '../types';

export class MatchPlayerModel {
  static async addPlayer(matchId: string, userId: string, isWaitingList: boolean = false): Promise<MatchPlayer> {
    const result = await pool.query(
      `INSERT INTO match_players (match_id, user_id, is_waiting_list)
       VALUES ($1, $2, $3)
       ON CONFLICT (match_id, user_id) DO UPDATE SET is_waiting_list = $3
       RETURNING *`,
      [matchId, userId, isWaitingList]
    );
    return result.rows[0];
  }

  static async removePlayer(matchId: string, userId: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM match_players WHERE match_id = $1 AND user_id = $2',
      [matchId, userId]
    );
    return result.rowCount > 0;
  }

  static async findByMatchIdAndUserId(matchId: string, userId: string): Promise<MatchPlayer | null> {
    const result = await pool.query(
      `SELECT * FROM match_players WHERE match_id = $1 AND user_id = $2`,
      [matchId, userId]
    );
    return result.rows[0] || null;
  }

  static async findByMatchId(matchId: string): Promise<MatchPlayer[]> {
    const result = await pool.query(
      `SELECT mp.*, u.name, u.email, u.profile_photo
       FROM match_players mp
       JOIN users u ON mp.user_id = u.id
       WHERE mp.match_id = $1
       ORDER BY mp.is_waiting_list, mp.joined_at`,
      [matchId]
    );
    return result.rows;
  }

  static async countByMatchId(matchId: string, includeWaitingList: boolean = false): Promise<number> {
    let query = 'SELECT COUNT(*) as count FROM match_players WHERE match_id = $1';
    const params: any[] = [matchId];

    if (!includeWaitingList) {
      query += ' AND is_waiting_list = false';
    }

    const result = await pool.query(query, params);
    return parseInt(result.rows[0].count);
  }

  static async isPlayerInMatch(matchId: string, userId: string): Promise<boolean> {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM match_players WHERE match_id = $1 AND user_id = $2',
      [matchId, userId]
    );
    return parseInt(result.rows[0].count) > 0;
  }

  static async promoteFromWaitingList(matchId: string): Promise<MatchPlayer | null> {
    const result = await pool.query(
      `UPDATE match_players
       SET is_waiting_list = false
       WHERE match_id = $1 AND is_waiting_list = true
       ORDER BY joined_at
       LIMIT 1
       RETURNING *`,
      [matchId]
    );
    return result.rows[0] || null;
  }
}

