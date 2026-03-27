import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Transaction, TransactionInput, AggregatedData, UserInsights } from '../backend';
import { toast } from 'sonner';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profil berhasil disimpan');
    },
    onError: (error: Error) => {
      toast.error(`Gagal menyimpan profil: ${error.message}`);
    },
  });
}

export function useGetTransactions() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TransactionInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addTransaction(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['aggregatedData'] });
      queryClient.invalidateQueries({ queryKey: ['userInsights'] });
      toast.success('Transaksi berhasil ditambahkan');
    },
    onError: (error: Error) => {
      toast.error(`Gagal menambahkan transaksi: ${error.message}`);
    },
  });
}

export function useDeleteTransaction() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteTransaction(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['aggregatedData'] });
      queryClient.invalidateQueries({ queryKey: ['userInsights'] });
      toast.success('Transaksi berhasil dihapus');
    },
    onError: (error: Error) => {
      toast.error(`Gagal menghapus transaksi: ${error.message}`);
    },
  });
}

export function useGetAggregatedData() {
  const { actor, isFetching } = useActor();

  return useQuery<AggregatedData>({
    queryKey: ['aggregatedData'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAggregatedDataForMonth(null, null);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserInsights() {
  const { actor, isFetching } = useActor();

  return useQuery<UserInsights>({
    queryKey: ['userInsights'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getUserInsights();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useClearAllData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.clearAllData();
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success('Semua data berhasil dihapus');
    },
    onError: (error: Error) => {
      toast.error(`Gagal menghapus data: ${error.message}`);
    },
  });
}
