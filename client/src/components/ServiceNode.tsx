import { memo, useState } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Server, Database, Cloud, Box, Network, Globe, AlertTriangle, CheckCircle2, XCircle, Pencil, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteService } from "@/hooks/use-services";
import { EditServiceDialog } from "./EditServiceDialog";

const typeIcons = {
  API: Globe,
  DB: Database,
  Worker: Box,
  Cache: Server,
  Queue: Network,
  External: Cloud
};

const typeColors = {
  API: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  DB: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  Worker: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  Cache: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
  Queue: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
  External: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
};

const statusColors = {
  online: 'text-green-500',
  degraded: 'text-amber-500',
  offline: 'text-red-500',
};

const StatusIcon = ({ status }: { status: string }) => {
  if (status === 'online') return <CheckCircle2 className="w-3 h-3 text-green-500" />;
  if (status === 'degraded') return <AlertTriangle className="w-3 h-3 text-amber-500" />;
  return <XCircle className="w-3 h-3 text-red-500" />;
};

interface ServiceNodeData {
  label: string;
  type: string;
  status: string;
  metadata?: {
    rps?: number;
    latency?: number;
  };
}

const ServiceNode = ({ id, data, selected }: NodeProps) => {
  const nodeData = data as unknown as ServiceNodeData;
  const Icon = typeIcons[nodeData.type as keyof typeof typeIcons] || Server;
  const colorClass = typeColors[nodeData.type as keyof typeof typeColors] || typeColors.External;
  const deleteService = useDeleteService();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={clsx(
              "min-w-[220px] rounded-none border bg-black transition-all duration-300 shadow-none cursor-context-menu",
              selected ? "border-white ring-1 ring-white" : "border-white/10 hover:border-white/40"
            )}
          >
            <div className="p-4">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className={clsx("p-2 rounded-none border", colorClass)}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-1.5 bg-zinc-900 px-2 py-1 rounded-none border border-white/10">
                  <StatusIcon status={nodeData.status} />
                  <span className="text-[10px] font-medium uppercase tracking-wider text-white">
                    {nodeData.status}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="space-y-1">
                <h3 className="font-bold text-[13px] uppercase tracking-wide text-white">{nodeData.label}</h3>
                <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">{nodeData.type}</p>
              </div>

              {/* Metrics */}
              {(nodeData.metadata?.rps || nodeData.metadata?.latency) && (
                <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
                  {nodeData.metadata.rps && (
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">RPS</p>
                      <p className="text-[11px] font-mono font-medium text-white">{nodeData.metadata.rps}</p>
                    </div>
                  )}
                  {nodeData.metadata.latency && (
                    <div>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-widest font-bold">Latency</p>
                      <p className="text-[11px] font-mono font-medium text-white">{nodeData.metadata.latency}ms</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Handle type="target" position={Position.Top} className="!bg-white !w-1 !h-1 !border-none rounded-none" />
            <Handle type="source" position={Position.Bottom} className="!bg-white !w-1 !h-1 !border-none rounded-none" />
          </motion.div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48 bg-black border-white/10 rounded-none">
          <DropdownMenuItem 
            className="gap-2 cursor-pointer rounded-none uppercase text-[10px] tracking-widest font-bold"
            onClick={() => setIsEditDialogOpen(true)}
          >
            <Pencil className="w-3 h-3" />
            <span>Edit Node</span>
          </DropdownMenuItem>
          <DropdownMenuItem 
            className="gap-2 text-white bg-zinc-900 focus:bg-white focus:text-black cursor-pointer rounded-none uppercase text-[10px] tracking-widest font-bold"
            onClick={() => deleteService.mutate(parseInt(id))}
          >
            <Trash2 className="w-3 h-3" />
            <span>Purge Node</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditServiceDialog 
        open={isEditDialogOpen} 
        onOpenChange={setIsEditDialogOpen}
        service={{
          id: parseInt(id),
          name: nodeData.label,
          type: nodeData.type,
          status: nodeData.status,
          metadata: nodeData.metadata as any
        }}
      />
    </>
  );
};

export default memo(ServiceNode);
