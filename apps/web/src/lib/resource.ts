import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { Paginated } from '@conjuntos/shared';
import { api } from './api';

export interface ListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  [key: string]: unknown;
}

/**
 * Hooks CRUD genéricos contra un endpoint REST estándar.
 * Reutilizable por todos los módulos (superadmin y administrador).
 */
export function useList<T>(resource: string, params: ListParams = {}) {
  return useQuery({
    queryKey: [resource, params],
    queryFn: async () => {
      const { data } = await api.get<Paginated<T>>(`/${resource}`, {
        params,
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCreate<T>(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<T>) => {
      const { data } = await api.post<T>(`/${resource}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  });
}

export function useUpdate<T>(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<T>;
    }) => {
      const { data } = await api.patch<T>(`/${resource}/${id}`, payload);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  });
}

export function useRemove(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/${resource}/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  });
}

/** Acción puntual (PATCH a sub-ruta: aprobar, bloquear, estado, etc.). */
export function useAction(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      action,
      payload,
    }: {
      id: string;
      action: string;
      payload?: Record<string, unknown>;
    }) => {
      const { data } = await api.patch(
        `/${resource}/${id}/${action}`,
        payload ?? {},
      );
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  });
}
