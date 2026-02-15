// Program Editor Page
// Story 3.2: Add Sessions to Program
// Story 3.8: Edit Existing Program
// Manages program sessions

import { useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useProgram, useUpdateProgram } from '@/hooks/use-programs';
import { useSessions, useCreateSession, useDeleteSession } from '@/hooks/use-sessions';
import { NewSessionDialog, SessionCard } from '@/components/features/session';
import { COACH_ROUTES } from '@/router/routes';

export default function ProgramEditor() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { program, isLoading: programLoading, error: programError } = useProgram(id);
  const { sessions, isLoading: sessionsLoading, error: sessionsError } = useSessions(id);
  const createSession = useCreateSession(id ?? '');
  const deleteSession = useDeleteSession(id ?? '');
  const updateProgram = useUpdateProgram(id ?? '');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Editable name/description state
  const [editingName, setEditingName] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [localName, setLocalName] = useState('');
  const [localDescription, setLocalDescription] = useState('');
  const [showSaved, setShowSaved] = useState(false);
  const savedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showSavedIndicator = useCallback(() => {
    setShowSaved(true);
    if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
    savedTimeoutRef.current = setTimeout(() => setShowSaved(false), 2000);
  }, []);

  const handleNameFocus = useCallback(() => {
    setEditingName(true);
    setLocalName(program?.name ?? '');
  }, [program?.name]);

  const handleNameBlur = useCallback(async () => {
    setEditingName(false);
    if (!program || localName === program.name || !localName.trim()) return;

    try {
      await updateProgram.mutateAsync({ name: localName.trim() });
      showSavedIndicator();
    } catch {
      toast.error(t('errors.generic'));
    }
  }, [localName, program, updateProgram, t, showSavedIndicator]);

  const handleDescriptionFocus = useCallback(() => {
    setEditingDescription(true);
    setLocalDescription(program?.description ?? '');
  }, [program?.description]);

  const handleDescriptionBlur = useCallback(async () => {
    setEditingDescription(false);
    if (!program || localDescription === (program.description ?? '')) return;

    try {
      await updateProgram.mutateAsync({ description: localDescription.trim() || null });
      showSavedIndicator();
    } catch {
      toast.error(t('errors.generic'));
    }
  }, [localDescription, program, updateProgram, t, showSavedIndicator]);

  const handleCreateSession = useCallback(
    async (data: { name: string }) => {
      try {
        await createSession.mutateAsync(data);
        setIsDialogOpen(false);
        toast.success(t('sessions.created'));
      } catch {
        toast.error(t('sessions.errors.createFailed'));
      }
    },
    [createSession, t]
  );

  const handleDeleteSession = useCallback(
    async (sessionId: string) => {
      try {
        await deleteSession.mutateAsync(sessionId);
        toast.success(t('sessions.deleted'));
      } catch {
        toast.error(t('sessions.errors.deleteFailed'));
      }
    },
    [deleteSession, t]
  );

  const isLoading = programLoading || sessionsLoading;
  const error = programError || sessionsError;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="space-y-6">
        <Link to={COACH_ROUTES.PROGRAMS}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('actions.back')}
          </Button>
        </Link>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-destructive">{t('programs.errors.notFound')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to={COACH_ROUTES.PROGRAMS}>
          <Button variant="ghost" size="icon" aria-label={t('actions.back')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {editingName ? (
              <Input
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                onBlur={handleNameBlur}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                className="text-2xl font-bold h-auto py-1"
                autoFocus
                aria-label={t('programs.name')}
              />
            ) : (
              <h1
                className="text-2xl font-bold cursor-pointer hover:bg-muted/50 px-2 py-1 -mx-2 rounded"
                onClick={handleNameFocus}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleNameFocus()}
              >
                {program.name}
              </h1>
            )}
            {updateProgram.isPending && (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            )}
            {showSaved && !updateProgram.isPending && (
              <span className="flex items-center text-sm text-green-600">
                <Check className="h-4 w-4 mr-1" />
                {t('programs.saved')}
              </span>
            )}
          </div>
          {editingDescription ? (
            <Textarea
              value={localDescription}
              onChange={(e) => setLocalDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              placeholder={t('programs.descriptionPlaceholder')}
              className="mt-1 text-sm text-muted-foreground min-h-[60px]"
              autoFocus
              aria-label={t('programs.description')}
            />
          ) : (
            <p
              className="text-muted-foreground cursor-pointer hover:bg-muted/50 px-2 py-1 -mx-2 rounded text-sm"
              onClick={handleDescriptionFocus}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleDescriptionFocus()}
            >
              {program.description || t('programs.addDescription')}
            </p>
          )}
        </div>
      </div>

      {/* Sessions Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle>{t('sessions.title')}</CardTitle>
            <CardDescription>{t('sessions.description')}</CardDescription>
          </div>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t('sessions.addSession')}
          </Button>
        </CardHeader>
        <CardContent>
          {sessions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  id={session.id}
                  name={session.name}
                  onDelete={() => handleDeleteSession(session.id)}
                  isDeleting={deleteSession.isPending}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm text-muted-foreground mb-4">
                {t('sessions.empty')}
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                {t('sessions.addSession')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Session Dialog */}
      <NewSessionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleCreateSession}
        isLoading={createSession.isPending}
      />
    </div>
  );
}
