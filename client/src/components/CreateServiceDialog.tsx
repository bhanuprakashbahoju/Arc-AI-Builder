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
      x: Math.round(Math.random() * 500),
      y: Math.round(Math.random() * 500),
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
      <DialogContent className="sm:max-w-[425px] bg-black border-white/10 rounded-none">
        <DialogHeader>
          <DialogTitle className="text-white uppercase tracking-widest font-bold">Add New Service</DialogTitle>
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
            <Button type="submit" disabled={createService.isPending} className="rounded-none bg-white text-black hover:bg-zinc-200">
              {createService.isPending ? "Creating..." : "Create Service"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
