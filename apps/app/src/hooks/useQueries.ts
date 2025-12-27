import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queries, ai, QueryHistoryResponse, QueryExecuteResponse } from '@/lib/api';

export interface ExecuteQueryParams {
  connectionId: string;
  sql: string;
}

export interface GenerateQueryParams {
  prompt: string;
  connectionId?: string;
  dialect?: string;
}

export interface OptimizeQueryParams {
  sql: string;
  connectionId?: string;
}

export function useQueryHistory(connectionId?: string) {
  return useQuery({
    queryKey: ['queryHistory', connectionId],
    queryFn: () => queries.history(connectionId),
  });
}

export function useSavedQueries() {
  return useQuery({
    queryKey: ['savedQueries'],
    queryFn: queries.list,
  });
}

export function useSavedQuery(id: string) {
  return useQuery({
    queryKey: ['savedQueries', id],
    queryFn: () => queries.get(id),
    enabled: !!id,
  });
}

export function useExecuteQuery() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ connectionId, sql }: ExecuteQueryParams) =>
      queries.execute(connectionId, sql),
    onSuccess: (_, { connectionId }) => {
      queryClient.invalidateQueries({ queryKey: ['queryHistory', connectionId] });
      queryClient.invalidateQueries({ queryKey: ['queryHistory', undefined] });
    },
  });
}

export function useSaveQuery() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof queries.create>[0]) => queries.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedQueries'] });
    },
  });
}

export function useGenerateQuery() {
  return useMutation({
    mutationFn: ({ prompt, connectionId, dialect }: GenerateQueryParams) =>
      ai.generate({ prompt, connection_id: connectionId, dialect }),
  });
}

export function useOptimizeQuery() {
  return useMutation({
    mutationFn: ({ sql, connectionId }: OptimizeQueryParams) =>
      ai.optimize(sql, connectionId),
  });
}

export function useExplainQuery() {
  return useMutation({
    mutationFn: (sql: string) => ai.explain(sql),
  });
}
