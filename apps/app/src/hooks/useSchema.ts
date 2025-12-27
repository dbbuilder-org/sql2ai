import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schema, SchemaTable } from '@/lib/api';

export interface SchemaData {
  tables: SchemaTable[];
}

export function useSchema(connectionId?: string) {
  return useQuery({
    queryKey: ['schema', connectionId],
    queryFn: () => schema.get(connectionId!),
    enabled: !!connectionId,
  });
}

export function useExtractSchema() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (connectionId: string) => schema.extract(connectionId),
    onSuccess: (_, connectionId) => {
      queryClient.invalidateQueries({ queryKey: ['schema', connectionId] });
    },
  });
}
