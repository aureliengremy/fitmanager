// ExerciseAnimation Component
// Displays a flip-book style animation using 2 images from free-exercise-db
// Alternates between start position (0.jpg) and end position (1.jpg)

import { useState, useEffect, useMemo } from 'react';
import { Dumbbell } from 'lucide-react';

const BASE_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

interface ExerciseAnimationProps {
  exerciseDbId: string | null;
  exerciseName: string;
}

const ANIMATION_INTERVAL_MS = 1200;

export function ExerciseAnimation({ exerciseDbId, exerciseName }: ExerciseAnimationProps) {
  const [frame, setFrame] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const prefersReducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // Alternate between frames (respects reduced motion)
  useEffect(() => {
    if (!exerciseDbId || !imagesLoaded || prefersReducedMotion) return;
    const interval = setInterval(() => {
      setFrame((prev) => (prev === 0 ? 1 : 0));
    }, ANIMATION_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [exerciseDbId, imagesLoaded, prefersReducedMotion]);

  // Preload images
  useEffect(() => {
    if (!exerciseDbId) return;
    setImagesLoaded(false);
    setHasError(false);

    let mounted = true;
    const img0 = new Image();
    const img1 = new Image();
    let loaded = 0;

    const onLoad = () => {
      loaded++;
      if (loaded === 2 && mounted) setImagesLoaded(true);
    };
    const onError = () => {
      if (mounted) setHasError(true);
    };

    img0.onload = onLoad;
    img1.onload = onLoad;
    img0.onerror = onError;
    img1.onerror = onError;
    img0.src = `${BASE_URL}/${exerciseDbId}/0.jpg`;
    img1.src = `${BASE_URL}/${exerciseDbId}/1.jpg`;

    return () => {
      mounted = false;
      img0.src = '';
      img1.src = '';
    };
  }, [exerciseDbId]);

  if (!exerciseDbId || hasError) {
    return (
      <div className="aspect-[4/3] w-full rounded-lg bg-muted flex items-center justify-center">
        <Dumbbell className="h-12 w-12 text-muted-foreground/30" />
      </div>
    );
  }

  const url0 = `${BASE_URL}/${exerciseDbId}/0.jpg`;
  const url1 = `${BASE_URL}/${exerciseDbId}/1.jpg`;

  return (
    <div role="img" aria-label={exerciseName} className="relative aspect-[4/3] w-full rounded-lg bg-muted overflow-hidden">
      {!imagesLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      )}
      <img
        src={url0}
        alt={`${exerciseName} - start`}
        className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300"
        style={{ opacity: imagesLoaded && frame === 0 ? 1 : 0 }}
      />
      <img
        src={url1}
        alt={`${exerciseName} - end`}
        className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300"
        style={{ opacity: imagesLoaded && frame === 1 ? 1 : 0 }}
      />
    </div>
  );
}
