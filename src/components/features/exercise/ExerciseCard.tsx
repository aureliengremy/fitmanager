// ExerciseCard Component
// Story 2.2: Browse Exercise Library
// Displays exercise details in a card format

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dumbbell } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Exercise } from '@/types/database';

const IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

// Valid muscle groups from database schema
const VALID_MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body'] as const;
const VALID_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
const VALID_EQUIPMENT = ['body_only', 'kettlebell', 'pull_up_bar', 'resistance_band', 'dumbbell', 'barbell', 'bench', 'rings', 'parallettes', 'jump_rope', 'medicine_ball', 'trx'] as const;

interface ExerciseCardProps {
  exercise: Exercise;
  onClick?: () => void;
}

export function ExerciseCard({ exercise, onClick }: ExerciseCardProps) {
  const [imgError, setImgError] = useState(false);
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'en';

  // Get name based on current language
  const name = language === 'fr' ? exercise.name_fr : exercise.name_en;

  // Validate muscle group with fallback
  const muscleGroup = VALID_MUSCLE_GROUPS.includes(exercise.muscle_group as typeof VALID_MUSCLE_GROUPS[number])
    ? exercise.muscle_group
    : 'full_body';

  // Validate difficulty with fallback
  const difficulty = VALID_DIFFICULTIES.includes(exercise.difficulty as typeof VALID_DIFFICULTIES[number])
    ? exercise.difficulty
    : 'beginner';

  // Validate equipment with fallback
  const equipment = VALID_EQUIPMENT.includes(exercise.equipment as typeof VALID_EQUIPMENT[number])
    ? exercise.equipment
    : 'body_only';

  const muscleGroupKey = `exercises.muscleGroups.${muscleGroup}`;
  const difficultyKey = `exercises.difficulties.${difficulty}`;
  const equipmentKey = `exercises.equipment.${equipment}`;

  return (
    <Card
      className={`hover:shadow-md transition-shadow overflow-hidden${onClick ? ' cursor-pointer' : ''}`}
      onClick={onClick}
    >
      {exercise.exercise_db_id && !imgError ? (
        <div className="aspect-[4/3] bg-muted overflow-hidden">
          <img
            src={`${IMG_BASE}/${exercise.exercise_db_id}/0.jpg`}
            alt={name}
            className="w-full h-full object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        </div>
      ) : (
        <div className="aspect-[4/3] bg-muted flex items-center justify-center">
          <Dumbbell className="h-10 w-10 text-muted-foreground/20" />
        </div>
      )}
      <CardContent className="p-4">
        <h3 className="font-medium text-sm leading-tight mb-2">{name}</h3>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-xs">
            {t(muscleGroupKey)}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {t(difficultyKey)}
          </Badge>
          {equipment !== 'body_only' && (
            <Badge variant="default" className="text-xs">
              {t(equipmentKey)}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
