-- Migration: Add skill levels for running, chess, and poker
-- Run this SQL script on your PostgreSQL database

ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS skill_level_running VARCHAR(50) DEFAULT 'beginner',
  ADD COLUMN IF NOT EXISTS skill_level_chess VARCHAR(50) DEFAULT 'beginner',
  ADD COLUMN IF NOT EXISTS skill_level_poker VARCHAR(50) DEFAULT 'beginner';

