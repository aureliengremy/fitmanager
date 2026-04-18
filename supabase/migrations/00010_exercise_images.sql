-- Migration: Add exercise_db_id for linking to free-exercise-db images
-- Images are served from GitHub: exercises/{id}/0.jpg and exercises/{id}/1.jpg
-- Alternating between the two creates a flip-book animation of the movement

BEGIN;

ALTER TABLE exercises
  ADD COLUMN exercise_db_id TEXT;

COMMENT ON COLUMN exercises.exercise_db_id IS 'ID from free-exercise-db (yuhonas/free-exercise-db). Used to construct image URLs for exercise demonstrations.';

-- Map exercises to their free-exercise-db IDs
UPDATE exercises SET exercise_db_id = 'Pushups' WHERE name_en = 'Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push-Up_Wide' WHERE name_en = 'Wide Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Decline_Push-Up' WHERE name_en = 'Decline Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Incline_Push-Up' WHERE name_en = 'Incline Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Clock_Push-Up' WHERE name_en = 'Clock Push-Up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Single-Arm_Push-Up' WHERE name_en = 'Single-Arm Push-Up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push_Up_to_Side_Plank' WHERE name_en = 'Push-Up to Side Plank' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Pullups' WHERE name_en = 'Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Chin-Up' WHERE name_en = 'Chin-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Wide-Grip_Rear_Pull-Up' WHERE name_en = 'Wide Grip Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Scapular_Pull-Up' WHERE name_en = 'Scapular Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'V-Bar_Pullup' WHERE name_en = 'V-Bar Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Superman' WHERE name_en = 'Superman' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Hyperextensions_Back_Extensions' WHERE name_en = 'Hyperextension' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Handstand_Push-Ups' WHERE name_en = 'Handstand Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Arm_Circles' WHERE name_en = 'Arm Circles' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Dips_-_Triceps_Version' WHERE name_en = 'Dips' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bench_Dips' WHERE name_en = 'Bench Dips' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push-Ups_-_Close_Triceps_Position' WHERE name_en = 'Close Grip Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Ring_Dips' WHERE name_en = 'Ring Dips' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Body_Tricep_Press' WHERE name_en = 'Body Tricep Press' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Body-Up' WHERE name_en = 'Body-Up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Plank' WHERE name_en = 'Plank' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Dead_Bug' WHERE name_en = 'Dead Bug' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Sit-Up' WHERE name_en = 'Sit-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Hanging_Leg_Raise' WHERE name_en = 'Hanging Leg Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Mountain_Climbers' WHERE name_en = 'Mountain Climber' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Crunches' WHERE name_en = 'Crunches' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Reverse_Crunch' WHERE name_en = 'Reverse Crunch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Russian_Twist' WHERE name_en = 'Russian Twist' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Oblique_Crunches' WHERE name_en = 'Oblique Crunches' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Cross-Body_Crunch' WHERE name_en = 'Cross-Body Crunch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Hanging_Pike' WHERE name_en = 'Hanging Pike' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Tuck_Crunch' WHERE name_en = 'Tuck Crunch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Leg_Pull-In' WHERE name_en = 'Leg Pull-In' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Spider_Crawl' WHERE name_en = 'Spider Crawl' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bent-Knee_Hip_Raise' WHERE name_en = 'Bent-Knee Hip Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bodyweight_Squat' WHERE name_en = 'Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Freehand_Jump_Squat' WHERE name_en = 'Jump Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Butt_Lift_Bridge' WHERE name_en = 'Glute Bridge' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Single_Leg_Glute_Bridge' WHERE name_en = 'Single Leg Glute Bridge' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Flutter_Kicks' WHERE name_en = 'Flutter Kicks' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Glute_Kickback' WHERE name_en = 'Glute Kickback' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Natural_Glute_Ham_Raise' WHERE name_en = 'Natural Glute Ham Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Knee_Tuck_Jump' WHERE name_en = 'Knee Tuck Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Split_Jump' WHERE name_en = 'Split Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bench_Jump' WHERE name_en = 'Bench Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Standing_Long_Jump' WHERE name_en = 'Standing Long Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Star_Jump' WHERE name_en = 'Star Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Lateral_Bound' WHERE name_en = 'Lateral Bound' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Inchworm' WHERE name_en = 'Inchworm' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'One-Arm_Kettlebell_Swings' WHERE name_en = 'Kettlebell Swing' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Goblet_Squat' WHERE name_en = 'Goblet Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Turkish_Get-Up_Lunge_style' WHERE name_en = 'Turkish Get-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Double_Kettlebell_Snatch' WHERE name_en = 'Kettlebell Snatch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Windmill' WHERE name_en = 'Kettlebell Windmill' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Figure_8' WHERE name_en = 'Kettlebell Figure 8' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Thruster' WHERE name_en = 'Kettlebell Thruster' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Alternating_Kettlebell_Row' WHERE name_en = 'Kettlebell Row' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Face_Pull' WHERE name_en = 'Band Face Pull' AND coach_id IS NULL;

COMMIT;
