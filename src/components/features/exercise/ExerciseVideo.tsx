// ExerciseVideo Component
// Displays a responsive HTML5 video player for exercise demonstrations

import { useTranslation } from 'react-i18next';

interface ExerciseVideoProps {
  videoUrl: string | null;
  thumbnailUrl: string | null;
  exerciseName: string;
}

export function ExerciseVideo({
  videoUrl,
  thumbnailUrl,
  exerciseName,
}: ExerciseVideoProps) {
  const { t } = useTranslation();

  if (!videoUrl) {
    return (
      <div className="aspect-video w-full rounded-lg bg-muted flex items-center justify-center">
        <p className="text-sm text-muted-foreground">
          {t('exercises.noVideo')}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <video
        className="aspect-video w-full rounded-lg bg-black object-contain"
        controls
        preload="metadata"
        poster={thumbnailUrl ?? undefined}
        aria-label={`${t('exercises.video')} - ${exerciseName}`}
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
    </div>
  );
}
