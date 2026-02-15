// Coach Programs List
// Story 3.1: Create New Program

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Plus, Dumbbell, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { NewProgramDialog, ProgramCard } from '@/components/features/program';
import { usePrograms, useCreateProgram } from '@/hooks/use-programs';
import { COACH_ROUTES } from '@/router/routes';

export default function CoachPrograms() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { programs, isLoading, error, refetch } = usePrograms();
  const createProgram = useCreateProgram();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateProgram = useCallback(
    async (data: { name: string; description?: string }) => {
      try {
        const program = await createProgram.mutateAsync(data);
        setIsDialogOpen(false);
        toast.success(t('programs.created'));
        navigate(`${COACH_ROUTES.PROGRAMS}/${program.id}`);
      } catch {
        toast.error(t('programs.errors.createFailed'));
      }
    },
    [createProgram, navigate, t]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('programs.title')}</h1>
          <p className="text-muted-foreground">{t('programs.subtitle')}</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          {t('programs.newProgram')}
        </Button>
      </div>

      {/* Error State */}
      {error && (
        <Card role="alert" aria-live="polite">
          <CardContent className="p-6 text-center">
            <p className="text-destructive mb-4">{t('programs.errors.loadFailed')}</p>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              {t('actions.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-4 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Programs Grid */}
      {!isLoading && !error && programs.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {programs.map((program) => (
            <ProgramCard
              key={program.id}
              id={program.id}
              name={program.name}
              description={program.description}
              sessionCount={program.session_count}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && programs.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">{t('programs.empty')}</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t('programs.emptyDescription')}
            </p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              {t('programs.newProgram')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* New Program Dialog */}
      <NewProgramDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleCreateProgram}
        isLoading={createProgram.isPending}
      />
    </div>
  );
}
