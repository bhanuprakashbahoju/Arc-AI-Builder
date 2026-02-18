import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useCreateService } from "@/hooks/use-services";

export function CreateServiceDialog({ environment }: { environment: string }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "API",
    status: "online",
    rps: "",
    latency: "",
  });

  const createService = useCreateService();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createService.mutate({
      name: formData.name,
      type: formData.type,
      status: formData.status,
      environment,
      x: Math.random() * 500, // Random position initially
      y: Math.random() * 500,
      metadata: {
        rps: formData.rps ? parseInt(formData.rps) : undefined,
        latency: formData.latency ? parseInt(formData.latency) : undefined,
      }
    }, {
      onSuccess: () => {
        setOpen(false);
        setFormData({ name: "", type: "API", status: "online", rps: "", latency: "" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full justify-start" variant="outline">
          <Plus className="mr-2 h-4 w-4" /> Add Service
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-card border-white/10">
        <DialogHeader>
          <DialogTitle>Add New Service</DialogTitle>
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
            <Button type="submit" disabled={createService.isPending}>
              {createService.isPending ? "Creating..." : "Create Service"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
