import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useLatestAnalysis(environment?: string) {
  return useQuery({
    queryKey: [api.analysis.latest.path, environment],
    queryFn: async () => {
      const url = environment 
        ? `${api.analysis.latest.path}?environment=${environment}` 
        : api.analysis.latest.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch analysis");
      return api.analysis.latest.responses[200].parse(await res.json());
    },
    // Don't refetch automatically to avoid overwriting while reading
    staleTime: 1000 * 60 * 5, 
  });
}

export function useRunAnalysis() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (environment: string) => {
      const res = await fetch(api.analysis.run.path, {
        method: api.analysis.run.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ environment }),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Analysis failed");
      }
      return api.analysis.run.responses[200].parse(await res.json());
    },
    onSuccess: (_, environment) => {
      queryClient.invalidateQueries({ queryKey: [api.analysis.latest.path, environment] });
      toast({ title: "Analysis Complete", description: "AI has finished analyzing your architecture." });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Analysis Failed", description: error.message });
    }
  });
}
