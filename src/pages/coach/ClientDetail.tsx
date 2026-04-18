// Client Detail Page
// Story 4.6: View Client Details
// Story 4.7: Remove Client from Roster
// Story 5.1: Assign Program to Client
// Story 7.3: Coach View Client Workout History
// Displays individual client information

import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Mail, Calendar, Clock, AlertCircle, Package, UserMinus, Loader2, RefreshCw, X, History, Target, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useClient, useRemoveClient, useAssignProgram } from '@/hooks/use-clients';
import { useProgram } from '@/hooks/use-programs';
import { useClientWorkoutHistory } from '@/hooks/use-workout-history';
import { useCoachProfile } from '@/hooks/use-coach-profile';
import { toDisplayWeight } from '@/lib/weight-converter';
import { ProgramPicker } from '@/components/features/program/ProgramPicker';
import { COACH_ROUTES, buildRoute } from '@/router';
import type { PreferredUnit } from '@/types/database';

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: client, isLoading, error } = useClient(id);
  const { profile: coachProfile } = useCoachProfile();
  const unit: PreferredUnit = (coachProfile?.preferred_unit as PreferredUnit) ?? 'kg';
  const { program: assignedProgram, isLoading: programLoading } = useProgram(client?.program_id ?? undefined);
  const removeClient = useRemoveClient();
  const assignProgram = useAssignProgram();
  const { data: workoutHistory, isLoading: historyLoading } = useClientWorkoutHistory(id);
  const [showRemoveDialog, setShowRemoveDialog] = useState(false);
  const [showProgramPicker, setShowProgramPicker] = useState(false);
  const [showRemoveProgramDialog, setShowRemoveProgramDialog] = useState(false);

  const getStatusBadge = () => {
    if (!client) return null;

    switch (client.status) {
      case 'pending':
        return <Badge variant="secondary">{t('clients.status.pending')}</Badge>;
      case 'active':
        return <Badge variant="default" className="bg-green-600">{t('clients.status.active')}</Badge>;
      case 'inactive':
        return <Badge variant="outline">{t('clients.status.inactive')}</Badge>;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatLastActivity = () => {
    if (!client?.last_activity_at) {
      return t('clients.noActivity');
    }

    const lastActivity = new Date(client.last_activity_at);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return t('clients.activeToday');
    } else if (diffDays === 1) {
      return t('clients.activeDaysAgo', { count: 1 });
    } else {
      return t('clients.activeDaysAgo', { count: diffDays });
    }
  };

  const handleRemoveClient = async () => {
    if (!id) return;

    try {
      await removeClient.mutateAsync(id);
      toast.success(t('clients.removed'));
      navigate(COACH_ROUTES.CLIENTS);
    } catch {
      toast.error(t('clients.errors.removeFailed'));
    }
  };

  const handleAssignProgram = async (programId: string, startDate: Date) => {
    if (!id) return;

    try {
      await assignProgram.mutateAsync({ clientId: id, programId, startDate });
      toast.success(t('programAssignment.assigned'));
    } catch {
      toast.error(t('programAssignment.errors.assignFailed'));
    }
  };

  const handleRemoveProgram = async () => {
    if (!id) return;

    try {
      await assignProgram.mutateAsync({ clientId: id, programId: null });
      toast.success(t('programAssignment.removed'));
      setShowRemoveProgramDialog(false);
    } catch {
      toast.error(t('programAssignment.errors.assignFailed'));
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate(COACH_ROUTES.CLIENTS)}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('actions.back')}
        </Button>
        <Card>
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
            <p className="text-destructive">{t('clients.errors.notFound')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(COACH_ROUTES.CLIENTS)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{client.name}</h1>
            {getStatusBadge()}
          </div>
          <p className="text-muted-foreground">{t('clients.detail.subtitle')}</p>
        </div>
      </div>

      {/* Client Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t('clients.detail.info')}</CardTitle>
          <CardDescription>{t('clients.detail.infoDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">{t('clients.email')}</p>
                <p className="font-medium">{client.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">{t('clients.detail.joinDate')}</p>
                <p className="font-medium">{formatDate(client.created_at)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">{t('clients.detail.lastActivity')}</p>
                <p className="font-medium">{formatLastActivity()}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Program Card */}
      <Card>
        <CardHeader>
          <CardTitle>{t('clients.detail.program')}</CardTitle>
          <CardDescription>{t('clients.detail.programDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          {programLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          ) : client.program_id && assignedProgram ? (
            // Has assigned program
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <Link
                  to={buildRoute.programDetail(assignedProgram.id)}
                  className="text-lg font-medium hover:underline"
                >
                  {assignedProgram.name}
                </Link>
                {assignedProgram.description && (
                  <p className="text-sm text-muted-foreground mt-1">{assignedProgram.description}</p>
                )}
                {client.program_started_at && (
                  <p className="text-xs text-muted-foreground mt-2">
                    {t('clients.detail.startedOn', { date: formatDate(client.program_started_at) })}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowProgramPicker(true)}
                  className="h-11 min-h-[44px]"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  {t('programAssignment.changeProgram')}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowRemoveProgramDialog(true)}
                  className="h-11 min-h-[44px]"
                >
                  <X className="h-4 w-4 mr-2" />
                  {t('programAssignment.removeProgram')}
                </Button>
              </div>
            </div>
          ) : (
            // No program assigned
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('clients.detail.noProgram')}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t('clients.detail.noProgramDescription')}
              </p>
              <Button onClick={() => setShowProgramPicker(true)} className="h-11 min-h-[44px]">
                {t('clients.detail.assignProgram')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Workout History Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                {t('clients.detail.workoutHistory')}
              </CardTitle>
              <CardDescription>{t('clients.detail.workoutHistoryDescription')}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : !workoutHistory || workoutHistory.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <History className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p>{t('clients.detail.noWorkoutHistory')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {workoutHistory.slice(0, 5).map((entry, index) => (
                <div
                  key={`${entry.date}-${entry.sessionId}-${index}`}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                >
                  {/* Date */}
                  <div className="flex flex-col items-center justify-center min-w-[50px] text-center">
                    <span className="text-xs text-muted-foreground">
                      {new Date(entry.date + 'T12:00:00').toLocaleDateString(undefined, { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold">
                      {new Date(entry.date + 'T12:00:00').getDate()}
                    </span>
                  </div>

                  {/* Session info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{entry.sessionName}</p>
                      {entry.isComplete && (
                        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Target className="h-3 w-3" />
                      <span>
                        {entry.exercisesCompleted}/{entry.totalExercises} {t('clients.detail.exercises')}
                      </span>
                      <span>•</span>
                      <span>{entry.setsLogged} {t('clients.detail.sets')}</span>
                      {entry.totalVolumeKg > 0 && (
                        <>
                          <span>•</span>
                          <span>{Math.round(toDisplayWeight(entry.totalVolumeKg, unit) ?? 0).toLocaleString()} {t(`units.${unit}`)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Completion badge */}
                  <Badge
                    variant={entry.isComplete ? 'default' : 'secondary'}
                    className={entry.isComplete ? 'bg-green-500' : ''}
                  >
                    {Math.round((entry.exercisesCompleted / entry.totalExercises) * 100)}%
                  </Badge>
                </div>
              ))}
              {workoutHistory.length > 5 && (
                <p className="text-center text-sm text-muted-foreground pt-2">
                  {t('clients.detail.moreWorkouts', { count: workoutHistory.length - 5 })}
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone Card */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">{t('clients.detail.dangerZone')}</CardTitle>
          <CardDescription>{t('clients.detail.dangerZoneDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="destructive"
            onClick={() => setShowRemoveDialog(true)}
            className="h-11 min-h-[44px]"
          >
            <UserMinus className="h-4 w-4 mr-2" />
            {t('clients.removeClient')}
          </Button>
        </CardContent>
      </Card>

      {/* Program Picker Dialog */}
      <ProgramPicker
        open={showProgramPicker}
        onOpenChange={setShowProgramPicker}
        onSelect={handleAssignProgram}
        currentProgramId={client.program_id}
        isLoading={assignProgram.isPending}
      />

      {/* Remove Program Confirmation Dialog */}
      <Dialog open={showRemoveProgramDialog} onOpenChange={setShowRemoveProgramDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('programAssignment.removeProgram')}</DialogTitle>
            <DialogDescription>
              {t('clients.detail.confirmRemoveProgram', { name: client.name })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRemoveProgramDialog(false)}
              disabled={assignProgram.isPending}
            >
              {t('actions.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveProgram}
              disabled={assignProgram.isPending}
            >
              {assignProgram.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('programAssignment.removing')}
                </>
              ) : (
                t('programAssignment.removeProgram')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Client Confirmation Dialog */}
      <Dialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('clients.removeClient')}</DialogTitle>
            <DialogDescription>
              {t('clients.confirmRemove', { name: client.name })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRemoveDialog(false)}
              disabled={removeClient.isPending}
            >
              {t('actions.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleRemoveClient}
              disabled={removeClient.isPending}
            >
              {removeClient.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('clients.removing')}
                </>
              ) : (
                t('clients.removeClient')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
