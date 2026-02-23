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
      <DialogContent className="sm:max-w-[425px] bg-black border-white/10 rounded-none">
        <DialogHeader>
          <DialogTitle className="text-white uppercase tracking-widest font-bold">Edit Service</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label className="text-[10px] uppercase tracking-wider text-zinc-500">Service Name</Label>
            <Input 
              placeholder="e.g. User Service" 
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="bg-transparent border-white/10 rounded-none focus-visible:ring-white"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-zinc-500">Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(v) => setFormData({...formData, type: v})}
              >
                <SelectTrigger className="bg-transparent border-white/10 rounded-none focus:ring-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black border-white/10 rounded-none">
                  <SelectItem value="API" className="rounded-none">API</SelectItem>
                  <SelectItem value="DB" className="rounded-none">Database</SelectItem>
                  <SelectItem value="Worker" className="rounded-none">Worker</SelectItem>
                  <SelectItem value="Cache" className="rounded-none">Cache</SelectItem>
                  <SelectItem value="Queue" className="rounded-none">Queue</SelectItem>
                  <SelectItem value="External" className="rounded-none">External</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-zinc-500">Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(v) => setFormData({...formData, status: v})}
              >
                <SelectTrigger className="bg-transparent border-white/10 rounded-none focus:ring-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black border-white/10 rounded-none">
                  <SelectItem value="online" className="rounded-none">Online</SelectItem>
                  <SelectItem value="degraded" className="rounded-none">Degraded</SelectItem>
                  <SelectItem value="offline" className="rounded-none">Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-zinc-500">RPS (est)</Label>
              <Input 
                type="number"
                placeholder="1000" 
                value={formData.rps}
                onChange={(e) => setFormData({...formData, rps: e.target.value})}
                className="bg-transparent border-white/10 rounded-none focus-visible:ring-white"
              />
            </div>
             <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-wider text-zinc-500">Latency (ms)</Label>
              <Input 
                type="number"
                placeholder="45" 
                value={formData.latency}
                onChange={(e) => setFormData({...formData, latency: e.target.value})}
                className="bg-transparent border-white/10 rounded-none focus-visible:ring-white"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={updateService.isPending} className="rounded-none bg-white text-black hover:bg-zinc-200">
              {updateService.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
