-- Migration: 00009_exercise_videos
-- Description: Add video and thumbnail URL columns to exercises table
-- Videos will be stored in Supabase Storage or an external CDN

BEGIN;

-- ============================================
-- Add video columns to exercises
-- ============================================
-- video_url: URL to the exercise demonstration video (MP4 H.264 recommended)
-- thumbnail_url: URL to a preview thumbnail image for the video

ALTER TABLE exercises
  ADD COLUMN video_url TEXT,
  ADD COLUMN thumbnail_url TEXT;

COMMENT ON COLUMN exercises.video_url IS 'URL to demonstration video (Supabase Storage or external CDN)';
COMMENT ON COLUMN exercises.thumbnail_url IS 'URL to video thumbnail image';

COMMIT;
