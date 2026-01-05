-- Migration: Add kilometers column to matches table for running matches
-- Run this SQL script on your PostgreSQL database

ALTER TABLE matches 
  ADD COLUMN IF NOT EXISTS kilometers DECIMAL(5,2);

