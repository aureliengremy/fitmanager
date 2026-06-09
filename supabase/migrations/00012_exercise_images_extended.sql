-- Migration: Extend exercise_db_id coverage with additional free-exercise-db mappings
-- Follow-up to 00010_exercise_images.sql. Only exercises whose free-exercise-db
-- entry genuinely depicts the same (or near-identical) movement are mapped here.
-- Exercises with no faithful match are intentionally left NULL — a wrong
-- illustration is worse than none, and the report feature covers edge cases.

BEGIN;

-- Chest
UPDATE exercises SET exercise_db_id = 'Plyo_Push-up' WHERE name_en = 'Clapping Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push-Ups_-_Close_Triceps_Position' WHERE name_en = 'Diamond Push-up' AND coach_id IS NULL;

-- Back
UPDATE exercises SET exercise_db_id = 'Muscle_Up' WHERE name_en = 'Muscle-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Inverted_Row' WHERE name_en = 'Australian Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Pullups' WHERE name_en = 'Negative Pull-up' AND coach_id IS NULL;

-- Arms
UPDATE exercises SET exercise_db_id = 'Chin-Up' WHERE name_en = 'Chin-up Hold' AND coach_id IS NULL;

-- Core
UPDATE exercises SET exercise_db_id = 'Side_Bridge' WHERE name_en = 'Side Plank' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Flat_Bench_Lying_Leg_Raise' WHERE name_en = 'Leg Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Air_Bike' WHERE name_en = 'Bicycle Crunch' AND coach_id IS NULL;

-- Legs
UPDATE exercises SET exercise_db_id = 'Bodyweight_Walking_Lunge' WHERE name_en = 'Walking Lunge' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Step-up_with_Knee_Raise' WHERE name_en = 'Step-up' AND coach_id IS NULL;

-- Kettlebell
UPDATE exercises SET exercise_db_id = 'One-Arm_Kettlebell_Floor_Press' WHERE name_en = 'Kettlebell Floor Press' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Farmers_Walk' WHERE name_en = 'Kettlebell Farmers Walk' AND coach_id IS NULL;

-- Pull-up bar
UPDATE exercises SET exercise_db_id = 'Hanging_Leg_Raise' WHERE name_en = 'Hanging Knee Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Muscle_Up' WHERE name_en = 'Bar Muscle-up' AND coach_id IS NULL;

-- Resistance band
UPDATE exercises SET exercise_db_id = 'Band_Pull_Apart' WHERE name_en = 'Band Pull-apart' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Squats_-_With_Bands' WHERE name_en = 'Banded Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Band_Assisted_Pull-Up' WHERE name_en = 'Band-Assisted Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Monster_Walk' WHERE name_en = 'Banded Lateral Walk' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Band_Good_Morning' WHERE name_en = 'Banded Good Morning' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Pallof_Press' WHERE name_en = 'Banded Pallof Press' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Triceps_Pushdown' WHERE name_en = 'Banded Tricep Pushdown' AND coach_id IS NULL;

COMMIT;
