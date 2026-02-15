// useClients Hook
// Story 4.1: Add Client Manually
// Story 4.2: Generate Client Invitation Link
// Story 4.7: Remove Client from Roster
// Story 5.1: Assign Program to Client
// Fetches and manages coach's clients

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';
import type { Client } from '@/types/database';
import type { AddClientInput } from '@/lib/validators/client';

async function fetchClients(coachId: string): Promise<Client[]> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('coach_id', coachId)
    .neq('status', 'removed')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export function useClients() {
  const { user } = useAuth();

  const {
    data: clients,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.clients.list(user?.id ?? ''),
    queryFn: () => fetchClients(user!.id),
    enabled: !!user?.id,
  });

  return {
    clients: clients ?? [],
    isLoading,
    error,
    refetch,
  };
}

export function useAddClient() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: AddClientInput) => {
      // Check for duplicate email
      const { data: existing, error: checkError } = await supabase
        .from('clients')
        .select('id')
        .eq('coach_id', user!.id)
        .eq('email', data.email.trim().toLowerCase())
        .maybeSingle();

      if (checkError) throw checkError;
      if (existing) {
        throw new Error('CLIENT_EXISTS');
      }

      // Insert new client
      const { data: client, error } = await supabase
        .from('clients')
        .insert({
          coach_id: user!.id,
          name: data.name,
          email: data.email.trim().toLowerCase(),
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return client;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.list(user!.id) });
    },
  });
}

export function useClient(clientId: string | undefined) {
  const { user } = useAuth();

  return useQuery({
    queryKey: queryKeys.clients.detail(clientId ?? ''),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', clientId!)
        .eq('coach_id', user!.id)
        .neq('status', 'removed')
        .single();

      if (error) throw error;
      return data as Client;
    },
    enabled: !!clientId && !!user?.id,
  });
}

export function useGenerateInvitation() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (clientId: string) => {
      // Generate secure random token
      const token = crypto.randomUUID();

      // Set expiration to 7 days from now
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      // Update client with invitation token
      const { data: client, error } = await supabase
        .from('clients')
        .update({
          invitation_token: token,
          invitation_expires_at: expiresAt.toISOString(),
        })
        .eq('id', clientId)
        .eq('coach_id', user!.id)
        .select()
        .single();

      if (error) throw error;

      // Build invitation URL
      const invitationUrl = `${window.location.origin}/invite/${token}`;

      return { client, invitationUrl };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.list(user!.id) });
    },
  });
}

export function useRemoveClient() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (clientId: string) => {
      // Soft delete by setting status to 'removed'
      // This preserves the client record and their performance history
      const { error } = await supabase
        .from('clients')
        .update({
          status: 'removed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', clientId)
        .eq('coach_id', user!.id);

      if (error) throw error;
      return clientId;
    },
    onSuccess: (clientId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.list(user!.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) });
    },
  });
}

export interface AssignProgramInput {
  clientId: string;
  programId: string | null;
  startDate?: Date;
}

export function useAssignProgram() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ clientId, programId, startDate }: AssignProgramInput) => {
      const { data, error } = await supabase
        .from('clients')
        .update({
          program_id: programId,
          program_started_at: programId ? (startDate ?? new Date()).toISOString() : null,
        })
        .eq('id', clientId)
        .eq('coach_id', user!.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, { clientId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.list(user!.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.clients.detail(clientId) });
    },
  });
}
