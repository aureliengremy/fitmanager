// ProgramCard Component
// Story 3.1: Create New Program
// Story 3.7: Duplicate Program
// Story 3.9: Delete Program
// Displays a program in the list with name, description, and session count

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Calendar, Copy, Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { COACH_ROUTES } from '@/router/routes';
import { useDuplicateProgram, useDeleteProgram } from '@/hooks/use-programs';

interface ProgramCardProps {
  id: string;
  name: string;
  description: string | null;
  sessionCount: number;
}

export function ProgramCard({
  id,
  name,
  description,
  sessionCount,
}: ProgramCardProps) {
  const { t } = useTranslation();
  const duplicateProgram = useDuplicateProgram();
  const deleteProgram = useDeleteProgram();

  const handleDuplicate = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation from Link
    e.stopPropagation();

    try {
      await duplicateProgram.mutateAsync({
        programId: id,
        copySuffix: t('programs.copySuffix'),
      });
      toast.success(t('programs.duplicated'));
    } catch {
      toast.error(t('programs.errors.duplicateFailed'));
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm(t('programs.confirmDelete'))) {
      return;
    }

    try {
      await deleteProgram.mutateAsync(id);
      toast.success(t('programs.deleted'));
    } catch {
      toast.error(t('programs.errors.deleteFailed'));
    }
  };

  return (
    <Link to={`${COACH_ROUTES.PROGRAMS}/${id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg line-clamp-1">{name}</CardTitle>
              {description && (
                <CardDescription className="line-clamp-2">
                  {description}
                </CardDescription>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 min-h-[44px] min-w-[44px] shrink-0"
                onClick={handleDuplicate}
                disabled={duplicateProgram.isPending || deleteProgram.isPending}
                aria-label={t('programs.duplicate')}
              >
                {duplicateProgram.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 text-muted-foreground hover:text-destructive"
                onClick={handleDelete}
                disabled={duplicateProgram.isPending || deleteProgram.isPending}
                aria-label={t('programs.deleteProgram')}
              >
                {deleteProgram.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 mr-1" />
            {t('programs.sessionCount', { count: sessionCount })}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
