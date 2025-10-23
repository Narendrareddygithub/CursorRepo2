import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';

export function useCreateSandbox() {
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke('create-sandbox', {
        body: {},
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useExecuteTask() {
  return useMutation({
    mutationFn: async (payload: { sandboxId: string; description: string }) => {
      const { data, error } = await supabase.functions.invoke('execute-task', {
        body: payload,
      });
      if (error) throw error;
      return data;
    },
  });
}
