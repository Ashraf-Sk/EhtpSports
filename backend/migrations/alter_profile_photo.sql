-- Migration: Change profile_photo from VARCHAR(500) to TEXT
-- Run this SQL script on your PostgreSQL database

ALTER TABLE users ALTER COLUMN profile_photo TYPE TEXT;

