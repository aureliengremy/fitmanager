// Client Session Preview
// Story 6.4: View Exercise Details During Workout
// Read-only session preview with exercise details

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Dumbbell, Clock, Target, FileText, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useClientSession } from '@/hooks/use-client-session';
import { cn } from '@/lib/utils';

export default function SessionPreview() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { data: session, isLoading, error } = useClientSession(sessionId);

  const handleBack = () => navigate(-1);

  // Track expanded notes
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  const toggleNotes = (exerciseId: string) => {
    setExpandedNotes(prev => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div>
            <Skeleton className="h-7 w-48 mb-2" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">{t('sessionPreview.title')}</h1>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <p className="text-destructive">{t('sessionPreview.errors.loadFailed')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{session.name}</h1>
          <p className="text-sm text-muted-foreground">
            {t('sessionPreview.exerciseCount', { count: session.exercises.length })}
          </p>
        </div>
      </div>

      {/* Preview indicator */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
        <Dumbbell className="h-4 w-4" />
        <span>{t('sessionPreview.previewMode')}</span>
      </div>

      {/* Exercise List */}
      {session.exercises.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t('sessionPreview.noExercises')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {session.exercises.map((ex, index) => {
            const isExpanded = expandedNotes.has(ex.id);
            const hasLongNotes = ex.notes && ex.notes.length > 100;

            return (
              <Card key={ex.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-start gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-medium shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg">
                        {i18n.language === 'fr' ? ex.exercise.name_fr : ex.exercise.name_en}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {t(`exercises.muscleGroups.${ex.exercise.muscle_group}`)}
                        </Badge>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Exercise Parameters */}
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-1.5">
                      <Target className="h-4 w-4 text-primary" />
                      <span className="font-medium">
                        {t('sessionPreview.setsReps', { sets: ex.sets, reps: ex.target_reps })}
                      </span>
                    </div>
                    {ex.rest_seconds > 0 && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{t('sessionPreview.restTime', { seconds: ex.rest_seconds })}</span>
                      </div>
                    )}
                  </div>

                  {/* Coach Notes */}
                  {ex.notes && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">
                          {t('sessionPreview.coachNotes')}
                        </span>
                      </div>
                      <p
                        className={cn(
                          "text-sm bg-muted/50 rounded-md p-3",
                          !isExpanded && hasLongNotes && "line-clamp-2"
                        )}
                      >
                        {ex.notes}
                      </p>
                      {hasLongNotes && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-1 h-7 text-xs"
                          onClick={() => toggleNotes(ex.id)}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="h-3 w-3 mr-1" />
                              {t('sessionPreview.showLess')}
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3 w-3 mr-1" />
                              {t('sessionPreview.showMore')}
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
