import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Service } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Save } from "lucide-react";

interface ServiceConfigPanelProps {
  service: Service | null;
  onClose: () => void;
}

export function ServiceConfigPanel({ service, onClose }: ServiceConfigPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [name, setName] = useState("");
  const [dockerImage, setDockerImage] = useState("");
  const [ports, setPorts] = useState("");
  const [envVars, setEnvVars] = useState("");

  // Sync state when selected service changes
  useEffect(() => {
    if (service) {
      setName(service.name || "");
      setDockerImage(service.metadata?.dockerImage || "");
      setPorts((service.metadata?.ports || []).join(", "));
      
      const envObj = service.metadata?.envVars || {};
      const envStr = Object.entries(envObj)
        .map(([k, v]) => `${k}=${v}`)
        .join("\n");
      setEnvVars(envStr);
    }
  }, [service]);

  const updateMutation = useMutation({
    mutationFn: async (updatedService: Partial<Service>) => {
      if (!service) return;
      await apiRequest("PATCH", `/api/services/${service.id}`, updatedService);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({
        title: "Configuration Saved",
        description: `Updated settings for ${name}`,
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Failed to save",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!service) return;

    // Parse ports
    const parsedPorts = ports
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    // Parse env vars
    const parsedEnvVars: Record<string, string> = {};
    envVars.split("\n").forEach((line) => {
      const parts = line.split("=");
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join("=").trim(); // handle values that contain '='
        if (key) parsedEnvVars[key] = value;
      }
    });

    const updatedMetadata = {
      ...service.metadata,
      dockerImage: dockerImage || undefined,
      ports: parsedPorts.length > 0 ? parsedPorts : undefined,
      envVars: Object.keys(parsedEnvVars).length > 0 ? parsedEnvVars : undefined,
    };

    updateMutation.mutate({
      name,
      metadata: updatedMetadata,
    });
  };

  return (
    <Sheet open={!!service} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Configure Service</SheetTitle>
          <SheetDescription>
            Set the deployment properties for this node.
          </SheetDescription>
        </SheetHeader>

        {service && (
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <Label htmlFor="name">Service Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. User API"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Docker Image</Label>
              <Input
                id="image"
                value={dockerImage}
                onChange={(e) => setDockerImage(e.target.value)}
                placeholder="e.g. postgres:15"
              />
              <p className="text-xs text-muted-foreground">
                Leave blank for auto-build from source (future).
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ports">Exposed Ports</Label>
              <Input
                id="ports"
                value={ports}
                onChange={(e) => setPorts(e.target.value)}
                placeholder="e.g. 8080:80, 5432:5432"
              />
              <p className="text-xs text-muted-foreground">
                Comma separated. Format: host:container
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="env">Environment Variables (one per line)</Label>
              <Textarea
                id="env"
                value={envVars}
                onChange={(e) => setEnvVars(e.target.value)}
                placeholder="DATABASE_URL=postgres://...\nNODE_ENV=production"
                className="h-32 font-mono text-xs"
              />
            </div>

            <Button
              className="w-full"
              onClick={handleSave}
              disabled={updateMutation.isPending}
            >
              <Save className="w-4 h-4 mr-2" />
              {updateMutation.isPending ? "Saving..." : "Save Configuration"}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
