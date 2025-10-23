import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useLoadToolLibrary() {
  return useQuery({
    queryKey: ['tools'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('load-tool-library');
      if (error) throw error;
      return data as any[];
    },
  });
}

export function useCreateTool() {
  return useMutation({
    mutationFn: async (payload: {
      tool_name: string;
      tool_description: string;
      tool_code: string;
      test_input: Record<string, unknown>;
    }) => {
      const { data, error } = await supabase.functions.invoke('create-tool', {
        body: payload,
      });
      if (error) throw error;
      return data;
    },
  });
}
