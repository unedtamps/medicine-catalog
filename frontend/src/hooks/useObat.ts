import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { obatApi } from '../lib/api';
import type {
  AdjustStokPayload,
  ObatFormPayload,
  ObatListParams,
} from '../types/obat';

export const obatKeys = {
  all: ['obat'] as const,
  lists: () => [...obatKeys.all, 'list'] as const,
  list: (params: ObatListParams) => [...obatKeys.lists(), params] as const,
  summary: () => [...obatKeys.all, 'summary'] as const,
  options: () => [...obatKeys.all, 'options'] as const,
  details: () => [...obatKeys.all, 'detail'] as const,
  detail: (id: number) => [...obatKeys.details(), id] as const,
  riwayat: (params: { page?: number; limit?: number; tipe?: string; obat_id?: number }) =>
    [...obatKeys.all, 'riwayat', params] as const,
};

export function useObatList(params: ObatListParams) {
  return useQuery({
    queryKey: obatKeys.list(params),
    queryFn: () => obatApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useObatSummary() {
  return useQuery({
    queryKey: obatKeys.summary(),
    queryFn: () => obatApi.summary(),
  });
}

export function useObatOptions() {
  return useQuery({
    queryKey: obatKeys.options(),
    queryFn: () => obatApi.options(),
    staleTime: 60_000,
  });
}

export function useObatDetail(id: number | null) {
  return useQuery({
    queryKey: obatKeys.detail(id ?? 0),
    queryFn: () => obatApi.detail(id as number),
    enabled: id !== null && id > 0,
  });
}

export function useRiwayatStok(params: {
  page?: number;
  limit?: number;
  tipe?: string;
  obat_id?: number;
}) {
  return useQuery({
    queryKey: obatKeys.riwayat(params),
    queryFn: () => obatApi.listRiwayat(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateObat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ObatFormPayload) => obatApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: obatKeys.all });
    },
  });
}

export function useUpdateObat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ObatFormPayload> }) =>
      obatApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: obatKeys.all });
    },
  });
}

export function useDeleteObat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => obatApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: obatKeys.all });
    },
  });
}

export function useAdjustStok() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AdjustStokPayload }) =>
      obatApi.adjustStok(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: obatKeys.all });
    },
  });
}

export function useUpdateBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      obatId,
      batchId,
      payload,
    }: {
      obatId: number;
      batchId: number;
      payload: { stok?: number; tanggal_kedaluwarsa?: string | null };
    }) => obatApi.updateBatch(obatId, batchId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: obatKeys.all });
    },
  });
}

export function useDeleteBatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ obatId, batchId }: { obatId: number; batchId: number }) =>
      obatApi.deleteBatch(obatId, batchId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: obatKeys.all });
    },
  });
}
