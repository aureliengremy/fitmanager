// ClientCard Component
// Story 4.1: Add Client Manually
// Story 4.2: Generate Client Invitation Link
// Story 4.8: View Client Last Activity
// Story 7.5: Identify Inactive Clients
// Story 7.7: Dashboard Shows Active Programs
// Displays a client in the list with name, email, status, activity, program, and invitation action

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Mail, Clock, Link, Loader2, Check, AlertTriangle, Dumbbell } from 'lucide-react';
import { buildRoute } from '@/router';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useGenerateInvitation } from '@/hooks/use-clients';
import { cn } from '@/lib/utils';
import type { Client } from '@/types/database';

// Extended client with optional program name for dashboard display
interface ClientWithProgram extends Client {
  programName?: string | null;
}

interface ClientCardProps {
  client: ClientWithProgram;
}

export function ClientCard({ client }: ClientCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const generateInvitation = useGenerateInvitation();
  const [justCopied, setJustCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const getStatusBadge = () => {
    switch (client.status) {
      case 'pending':
        return (
          <Badge variant="secondary">
            {t('clients.status.pending')}
          </Badge>
        );
      case 'active':
        return (
          <Badge variant="default" className="bg-green-600">
            {t('clients.status.active')}
          </Badge>
        );
      case 'inactive':
        return (
          <Badge variant="outline">
            {t('clients.status.inactive')}
          </Badge>
        );
      default:
        return null;
    }
  };

  // Calculate activity days once and reuse
  const activityDays = (() => {
    if (!client.last_activity_at) return null;
    const lastActivity = new Date(client.last_activity_at);
    const now = new Date();
    return Math.floor((now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
  })();

  const formatLastActivity = () => {
    if (activityDays === null) {
      return t('clients.noActivity');
    }

    if (activityDays === 0) {
      return t('clients.activeToday');
    } else if (activityDays === 1) {
      return t('clients.activeDaysAgo', { count: 1 });
    } else {
      return t('clients.activeDaysAgo', { count: activityDays });
    }
  };

  // Get activity status: 'active' | 'recent' | 'warning' | 'alert' | 'never'
  const getActivityStatus = () => {
    if (activityDays === null) return 'never';
    if (activityDays === 0) return 'active';
    if (activityDays < 3) return 'recent';
    if (activityDays < 7) return 'warning';
    return 'alert';
  };

  const activityStatus = getActivityStatus();

  const getActivityColor = () => {
    switch (activityStatus) {
      case 'active': return 'text-green-600';
      case 'recent': return 'text-muted-foreground';
      case 'warning': return 'text-orange-500';
      case 'alert': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getCardBorderClass = () => {
    if (client.status === 'pending') return '';
    switch (activityStatus) {
      case 'warning': return 'border-orange-300 dark:border-orange-700';
      case 'alert': return 'border-red-300 dark:border-red-700';
      default: return '';
    }
  };

  const showInactiveWarning = activityStatus === 'warning' || activityStatus === 'alert';

  // Only show activity section for non-pending clients
  const showActivitySection = client.status !== 'pending';

  const copyToClipboard = async (text: string): Promise<boolean> => {
    // Try modern clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to fallback
      }
    }

    // Fallback for older browsers or non-secure contexts
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      return success;
    } catch {
      return false;
    }
  };

  const handleGenerateInvitation = async () => {
    try {
      const result = await generateInvitation.mutateAsync(client.id);

      // Copy to clipboard with fallback
      const copied = await copyToClipboard(result.invitationUrl);

      if (copied) {
        setJustCopied(true);
        toast.success(t('clients.invitation.linkCopied'));

        // Reset the copied state after 2 seconds (with cleanup)
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => setJustCopied(false), 2000);
      } else {
        toast.error(t('clients.invitation.copyFailed'));
      }
    } catch {
      toast.error(t('clients.invitation.generateFailed'));
    }
  };

  const hasExistingInvitation = client.invitation_token && client.invitation_expires_at;
  const isInvitationExpired = hasExistingInvitation && new Date(client.invitation_expires_at!) < new Date();
  const showInvitationButton = client.status === 'pending' || client.status === 'inactive';

  const handleCardClick = () => {
    navigate(buildRoute.clientDetail(client.id));
  };

  const handleInvitationClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card navigation
    handleGenerateInvitation();
  };

  return (
    <Card
      className={cn(
        "hover:shadow-md transition-shadow cursor-pointer",
        getCardBorderClass()
      )}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-medium truncate">{client.name}</h3>
              {showInactiveWarning && (
                <AlertTriangle className={cn(
                  "h-4 w-4 shrink-0",
                  activityStatus === 'alert' ? 'text-red-500' : 'text-orange-500'
                )} />
              )}
            </div>
            <div className="flex items-center text-sm text-muted-foreground mt-1">
              <Mail className="h-3 w-3 mr-1 shrink-0" />
              <span className="truncate">{client.email}</span>
            </div>
            {client.programName && (
              <div className="flex items-center text-xs text-muted-foreground mt-1">
                <Dumbbell className="h-3 w-3 mr-1 shrink-0" />
                <span className="truncate">{client.programName}</span>
              </div>
            )}
            {showActivitySection && (
              <div className={`flex items-center text-xs mt-2 ${getActivityColor()}`}>
                <Clock className="h-3 w-3 mr-1" />
                {formatLastActivity()}
              </div>
            )}
          </div>
          <div className="shrink-0 flex flex-col items-end gap-2">
            {getStatusBadge()}
            {showInvitationButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleInvitationClick}
                disabled={generateInvitation.isPending}
                className="h-11 min-h-[44px] min-w-[44px]"
                aria-label={
                  hasExistingInvitation && !isInvitationExpired
                    ? t('clients.invitation.resend')
                    : t('clients.invitation.send')
                }
              >
                {generateInvitation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : justCopied ? (
                  <>
                    <Check className="h-4 w-4 mr-1" />
                    {t('clients.invitation.copied')}
                  </>
                ) : (
                  <>
                    <Link className="h-4 w-4 mr-1" />
                    {hasExistingInvitation && !isInvitationExpired
                      ? t('clients.invitation.resend')
                      : t('clients.invitation.send')}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
