// ExerciseCard Component
// Story 2.2: Browse Exercise Library
// Displays exercise details in a card format

import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Exercise } from '@/types/database';

// Valid muscle groups from database schema
const VALID_MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body'] as const;
const VALID_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

interface ExerciseCardProps {
  exercise: Exercise;
  onClick?: () => void;
}

export function ExerciseCard({ exercise, onClick }: ExerciseCardProps) {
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

  const muscleGroupKey = `exercises.muscleGroups.${muscleGroup}`;
  const difficultyKey = `exercises.difficulties.${difficulty}`;

  return (
    <Card
      className={`hover:shadow-md transition-shadow${onClick ? ' cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <h3 className="font-medium text-sm leading-tight mb-2">{name}</h3>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-xs">
            {t(muscleGroupKey)}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {t(difficultyKey)}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
