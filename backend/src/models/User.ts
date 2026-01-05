import pool from '../config/database';
import { User } from '../types';
import bcrypt from 'bcrypt';

export class UserModel {
  static async create(userData: {
    email: string;
    password: string;
    name: string;
    profile_photo?: string;
    bio?: string;
  }): Promise<User> {
    const password_hash = await bcrypt.hash(userData.password, 10);
    
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, name, profile_photo, bio)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, password_hash, name, profile_photo, bio,
                 skill_level_football, skill_level_basketball, skill_level_volleyball,
                 skill_level_running, skill_level_chess, skill_level_poker,
                 total_matches_played, created_at, updated_at`,
      [
        userData.email,
        password_hash,
        userData.name,
        userData.profile_photo || null,
        userData.bio || null,
      ]
    );
    
    return result.rows[0];
  }

  static async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    
    return result.rows[0] || null;
  }

  static async findById(id: string): Promise<User | null> {
    const result = await pool.query(
      'SELECT id, email, name, profile_photo, bio, skill_level_football, skill_level_basketball, skill_level_volleyball, skill_level_running, skill_level_chess, skill_level_poker, total_matches_played, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    
    return result.rows[0] || null;
  }

  static async update(id: string, updates: {
    name?: string;
    profile_photo?: string;
    bio?: string;
    skill_level_football?: string;
    skill_level_basketball?: string;
    skill_level_volleyball?: string;
    skill_level_running?: string;
    skill_level_chess?: string;
    skill_level_poker?: string;
  }): Promise<User | null> {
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
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount}
       RETURNING id, email, name, profile_photo, bio, skill_level_football, skill_level_basketball, skill_level_volleyball, skill_level_running, skill_level_chess, skill_level_poker, total_matches_played, created_at, updated_at`,
      values
    );

    return result.rows[0] || null;
  }

  static async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password_hash);
  }
}

