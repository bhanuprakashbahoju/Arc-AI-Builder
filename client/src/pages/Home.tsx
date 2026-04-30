import { useCallback, useState, useEffect } from "react";
import { 
  ReactFlow, 
  Background, 
  Controls, 
  useNodesState, 
  useEdgesState,
  addEdge,
  Connection,
  Edge as FlowEdge,
  Node as FlowNode,
  BackgroundVariant
} from "@xyflow/react";
import ServiceNode from "@/components/ServiceNode";
import { ServiceConfigPanel } from "@/components/ServiceConfigPanel";
import { useServices, useEdges, useCreateEdge, useUpdateService, useDeleteEdge } from "@/hooks/use-services";
import { CreateServiceDialog } from "@/components/CreateServiceDialog";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Sparkles, Search, Command, Layers, Settings, LogOut, Loader2, Download } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clsx } from 'clsx';

const nodeTypes = {
  service: ServiceNode,
};

export default function Home() {
  const [environment, setEnvironment] = useState("prod");
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);

  const { data: servicesData, isLoading: servicesLoading } = useServices(environment);
  const { data: edgesData, isLoading: edgesLoading } = useEdges();
  
  const createEdgeMutation = useCreateEdge();
  const updateServiceMutation = useUpdateService();
  const deleteEdgeMutation = useDeleteEdge();

  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<FlowEdge>([]);

  // Sync data with React Flow state
  useEffect(() => {
    if (servicesData) {
      const flowNodes: FlowNode[] = servicesData.map((s) => ({
        id: s.id.toString(),
        type: 'service',
        position: { x: s.x, y: s.y },
        data: { 
          label: s.name,
          type: s.type,
          status: s.status,
          metadata: s.metadata 
        },
      }));
      setNodes(flowNodes);
    }
  }, [servicesData, setNodes]);

  useEffect(() => {
    if (edgesData) {
      const flowEdges: FlowEdge[] = edgesData.map((e) => ({
        id: e.id.toString(),
        source: e.sourceId.toString(),
        target: e.targetId.toString(),
        animated: true,
        style: { stroke: '#52525b' },
      }));
      setEdges(flowEdges);
    }
  }, [edgesData, setEdges]);

  // Handle Connections
  const onConnect = useCallback(
    (params: Connection) => {
      if (!params.source || !params.target) return;
      
      createEdgeMutation.mutate({
        sourceId: parseInt(params.source),
        targetId: parseInt(params.target),
        type: "default",
        metadata: {}
      });
    },
    [createEdgeMutation]
  );

  // Handle Drag Stop (Save Position)
  const onNodeDragStop = useCallback(
    (_: React.MouseEvent, node: FlowNode) => {
      updateServiceMutation.mutate({
        id: parseInt(node.id),
        x: node.position.x,
        y: node.position.y,
        silent: true,
      });
    },
    [updateServiceMutation]
  );

  // Handle Node Double Click
  const onNodeDoubleClick = useCallback(
    (_: React.MouseEvent, node: FlowNode) => {
      setSelectedServiceId(parseInt(node.id));
    },
    []
  );

  // Filter for sidebar list
  const filteredServices = servicesData?.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (servicesLoading || edgesLoading) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
          <p className="text-white uppercase tracking-widest text-xs animate-pulse">Initializing Monochrome System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-black text-white font-mono overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-white/10 bg-black flex flex-col z-10">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-none border border-white flex items-center justify-center">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold tracking-tighter text-xl uppercase italic">ArchMind</span>
          </div>
          
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-zinc-500" />
            <Input 
              placeholder="FILTER SERVICES..." 
              className="pl-8 bg-transparent border-white/10 h-9 rounded-none text-[10px] uppercase tracking-wider"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4">
                Active Nodes [{filteredServices.length}]
              </div>
              {filteredServices.map(service => (
                <div 
                  key={service.id} 
                  className="flex items-center gap-3 p-2 border border-transparent hover:border-white/20 cursor-pointer group transition-all"
                >
                  <div className={`w-1.5 h-1.5 rounded-none ${
                    service.status === 'online' ? 'bg-white' : 
                    service.status === 'degraded' ? 'bg-zinc-500' : 'bg-zinc-800'
                  }`} />
                  <span className="text-[11px] uppercase tracking-wide font-medium">{service.name}</span>
                  <span className="ml-auto text-[9px] text-zinc-500 border border-zinc-800 px-1.5 uppercase">
                    {service.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-white/10 space-y-2">
          <CreateServiceDialog environment={environment} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Bar */}
        <div className="h-16 border-b border-white/10 bg-black flex items-center justify-between px-6 z-10">
          <Tabs value={environment} onValueChange={setEnvironment} className="w-[400px]">
            <TabsList className="bg-transparent border border-white/10 rounded-none p-1">
              <TabsTrigger value="dev" className="rounded-none data-[state=active]:bg-white data-[state=active]:text-black text-[10px] uppercase tracking-widest">Dev</TabsTrigger>
              <TabsTrigger value="staging" className="rounded-none data-[state=active]:bg-white data-[state=active]:text-black text-[10px] uppercase tracking-widest">Staging</TabsTrigger>
              <TabsTrigger value="prod" className="rounded-none data-[state=active]:bg-white data-[state=active]:text-black text-[10px] uppercase tracking-widest">Prod</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-3">
            <Button 
              variant="outline"
              onClick={() => {
                window.open(`/api/deploy/compose?environment=${environment}`, '_blank');
              }}
              className="rounded-none border-white/20 bg-transparent hover:bg-white/10 text-white uppercase tracking-widest text-[10px] font-bold h-9 px-4 transition-all"
            >
              <Download className="w-3 h-3 mr-2" />
              Export Compose
            </Button>

            <Button 
              variant={isAnalysisOpen ? "secondary" : "outline"}
              onClick={() => setIsAnalysisOpen(!isAnalysisOpen)}
              className={clsx(
                "rounded-none border-white uppercase tracking-widest text-[10px] font-bold h-9 px-4 transition-all",
                !isAnalysisOpen && "bg-white text-black hover:bg-zinc-200"
              )}
            >
              <Sparkles className="w-3 h-3 mr-2" />
              {isAnalysisOpen ? "Exit Analysis" : "Run AI Analysis"}
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-none">
                  <Settings className="w-5 h-5 text-zinc-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-black border-white/10 rounded-none">
                <DropdownMenuItem className="text-[10px] uppercase tracking-widest rounded-none">
                  <Command className="mr-2 h-4 w-4" /> Command Menu
                </DropdownMenuItem>
                <DropdownMenuItem className="text-zinc-500 text-[10px] uppercase tracking-widest rounded-none">
                  <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative bg-black">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeDragStop={onNodeDragStop}
            onNodeDoubleClick={onNodeDoubleClick}
            nodeTypes={nodeTypes}
            fitView
            className="bg-black"
            minZoom={0.5}
            maxZoom={2}
          >
            <Background 
              variant={BackgroundVariant.Lines} 
              gap={40} 
              size={1} 
              color="#111" 
            />
            <Controls className="bg-black border border-white/10 !fill-white rounded-none" />
          </ReactFlow>

          {/* Overlay Border */}
          <div className="absolute inset-4 pointer-events-none border border-white/5" />
        </div>
      </div>

      {/* Right Panel (Analysis) */}
      <AnalysisPanel 
        isOpen={isAnalysisOpen} 
        onClose={() => setIsAnalysisOpen(false)} 
        environment={environment}
      />

      {/* Slide-out Config Panel */}
      <ServiceConfigPanel
        service={servicesData?.find(s => s.id === selectedServiceId) || null}
        onClose={() => setSelectedServiceId(null)}
      />
    </div>
  );
}

// Helper for ScrollArea because I didn't want to import the whole component file just for one div wrapper
function ScrollArea({ children, className }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`overflow-auto ${className}`}>
      {children}
    </div>
  );
}
