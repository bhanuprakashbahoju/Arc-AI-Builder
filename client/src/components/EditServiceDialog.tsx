import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useUpdateService } from "@/hooks/use-services";

interface EditServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: {
    id: number;
    name: string;
    type: string;
    status: string;
    metadata: any;
  };
}

export function EditServiceDialog({ open, onOpenChange, service }: EditServiceDialogProps) {
  const [formData, setFormData] = useState({
    name: service.name,
    type: service.type,
    status: service.status,
    rps: service.metadata?.rps?.toString() || "",
    latency: service.metadata?.latency?.toString() || "",
  });

  useEffect(() => {
    if (open) {
      setFormData({
        name: service.name,
        type: service.type,
        status: service.status,
        rps: service.metadata?.rps?.toString() || "",
        latency: service.metadata?.latency?.toString() || "",
      });
    }
  }, [open, service]);

  const updateService = useUpdateService();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateService.mutate({
      id: service.id,
      name: formData.name,
      type: formData.type,
      status: formData.status,
      metadata: {
        ...service.metadata,
        rps: formData.rps ? parseInt(formData.rps) : undefined,
        latency: formData.latency ? parseInt(formData.latency) : undefined,
      }
    }, {
      onSuccess: () => {
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
        <DialogHeader>
          <DialogTitle>Edit Service</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Service Name</Label>
            <Input 
              placeholder="e.g. User Service" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="bg-secondary/50 border-white/10"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(v) => setFormData({...formData, type: v})}
              >
                <SelectTrigger className="bg-secondary/50 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="API">API</SelectItem>
                  <SelectItem value="DB">Database</SelectItem>
                  <SelectItem value="Worker">Worker</SelectItem>
                  <SelectItem value="Cache">Cache</SelectItem>
                  <SelectItem value="Queue">Queue</SelectItem>
                  <SelectItem value="External">External</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(v) => setFormData({...formData, status: v})}
              >
                <SelectTrigger className="bg-secondary/50 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="degraded">Degraded</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <Label>RPS (est)</Label>
              <Input 
                type="number"
                placeholder="1000" 
                value={formData.rps}
                onChange={(e) => setFormData({...formData, rps: e.target.value})}
                className="bg-secondary/50 border-white/10"
              />
            </div>
             <div className="space-y-2">
              <Label>Latency (ms)</Label>
              <Input 
                type="number"
                placeholder="45" 
                value={formData.latency}
                onChange={(e) => setFormData({...formData, latency: e.target.value})}
                className="bg-secondary/50 border-white/10"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={updateService.isPending}>
              {updateService.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
