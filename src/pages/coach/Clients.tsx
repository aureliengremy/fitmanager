// Coach Clients List
// Story 4.1: Add Client Manually
// Displays coach's client roster with add functionality

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useClients, useAddClient } from '@/hooks/use-clients';
import { AddClientDialog, ClientCard } from '@/components/features/client';
import type { AddClientInput } from '@/lib/validators/client';

export default function CoachClients() {
  const { t } = useTranslation();
  const { clients, isLoading, error } = useClients();
  const addClient = useAddClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAddClient = useCallback(
    async (data: AddClientInput) => {
      try {
        await addClient.mutateAsync(data);
        setIsDialogOpen(false);
        toast.success(t('clients.added'));
      } catch (err) {
        if (err instanceof Error && err.message === 'CLIENT_EXISTS') {
          toast.error(t('clients.errors.alreadyExists'));
        } else {
          toast.error(t('clients.errors.addFailed'));
        }
      }
    },
    [addClient, t]
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-9 w-32 mb-2" />
            <Skeleton className="h-5 w-48" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-24 mb-2" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{t('clients.title')}</h1>
            <p className="text-muted-foreground">{t('clients.subtitle')}</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-destructive">{t('clients.errors.loadFailed')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('clients.title')}</h1>
          <p className="text-muted-foreground">{t('clients.subtitle')}</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <UserPlus className="h-4 w-4 mr-2" />
          {t('clients.addClient')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('clients.listTitle')}</CardTitle>
          <CardDescription>
            {clients.length > 0
              ? t('clients.count', { count: clients.length })
              : t('clients.noClients')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clients.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {clients.map((client) => (
                <ClientCard key={client.id} client={client} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('clients.empty')}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t('clients.emptyDescription')}
              </p>
              <Button onClick={() => setIsDialogOpen(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                {t('clients.addClient')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AddClientDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSubmit={handleAddClient}
        isLoading={addClient.isPending}
      />
    </div>
  );
}
