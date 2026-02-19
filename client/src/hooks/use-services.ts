import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateServiceRequest, type UpdateServiceRequest, type CreateEdgeRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useServices(environment?: string) {
  return useQuery({
    queryKey: [api.services.list.path, environment],
    queryFn: async () => {
      const url = environment 
        ? `${api.services.list.path}?environment=${environment}` 
        : api.services.list.path;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch services");
      return api.services.list.responses[200].parse(await res.json());
    },
  });
}

export function useEdges() {
  return useQuery({
    queryKey: [api.edges.list.path],
    queryFn: async () => {
      const res = await fetch(api.edges.list.path);
      if (!res.ok) throw new Error("Failed to fetch edges");
      return api.edges.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateServiceRequest) => {
      const res = await fetch(api.services.create.path, {
        method: api.services.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create service");
      }
      return api.services.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.services.list.path] });
      toast({ title: "Service created", description: "New service added to the architecture." });
    },
    onError: (error) => {
      toast({ variant: "destructive", title: "Error", description: error.message });
    }
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, silent, ...updates }: { id: number; silent?: boolean } & UpdateServiceRequest) => {
      const url = buildUrl(api.services.update.path, { id });
      const res = await fetch(url, {
        method: api.services.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update service");
      return { data: api.services.update.responses[200].parse(await res.json()), silent };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: [api.services.list.path] });
      if (!result.silent) {
        toast({ title: "Service updated", description: "Changes saved successfully." });
      }
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.services.delete.path, { id });
      const res = await fetch(url, { method: api.services.delete.method });
      if (!res.ok) throw new Error("Failed to delete service");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.services.list.path] });
      toast({ title: "Service deleted", description: "Service removed from architecture." });
    },
  });
}

export function useCreateEdge() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CreateEdgeRequest) => {
      const res = await fetch(api.edges.create.path, {
        method: api.edges.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create edge");
      return api.edges.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.edges.list.path] });
    },
  });
}

export function useDeleteEdge() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.edges.delete.path, { id });
      const res = await fetch(url, { method: api.edges.delete.method });
      if (!res.ok) throw new Error("Failed to delete edge");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.edges.list.path] });
    },
  });
}
