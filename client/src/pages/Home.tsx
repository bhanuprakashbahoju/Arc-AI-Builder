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
import { useServices, useEdges, useCreateEdge, useUpdateService, useDeleteEdge } from "@/hooks/use-services";
import { CreateServiceDialog } from "@/components/CreateServiceDialog";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sidebar, SidebarContent, SidebarHeader, SidebarFooter } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Sparkles, Search, Command, Layers, Settings, LogOut, Loader2, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const nodeTypes = {
  service: ServiceNode,
};

export default function Home() {
  const [environment, setEnvironment] = useState("prod");
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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

  // Filter for sidebar list
  const filteredServices = servicesData?.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (servicesLoading || edgesLoading) {
    return (
      <div className="h-screen w-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          <p className="text-muted-foreground animate-pulse">Loading Architecture...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-white/5 bg-black/40 backdrop-blur-xl flex flex-col z-10">
        <div className="p-4 border-b border-white/5">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold tracking-tight text-lg">ArchMind</span>
          </div>
          
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search services..." 
              className="pl-8 bg-secondary/50 border-white/5 h-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Services ({filteredServices.length})
              </div>
              {filteredServices.map(service => (
                <div 
                  key={service.id} 
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-white/5 cursor-pointer group transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full ${
                    service.status === 'online' ? 'bg-green-500' : 
                    service.status === 'degraded' ? 'bg-amber-500' : 'bg-red-500'
                  }`} />
                  <span className="text-sm font-medium">{service.name}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground bg-white/5 px-1.5 rounded border border-white/5">
                    {service.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-white/5 space-y-2">
          <CreateServiceDialog environment={environment} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Bar */}
        <div className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <Tabs value={environment} onValueChange={setEnvironment} className="w-[400px]">
            <TabsList className="bg-secondary/50 border border-white/5">
              <TabsTrigger value="dev">Development</TabsTrigger>
              <TabsTrigger value="staging">Staging</TabsTrigger>
              <TabsTrigger value="prod">Production</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-3">
            <Button 
              variant={isAnalysisOpen ? "secondary" : "default"}
              onClick={() => setIsAnalysisOpen(!isAnalysisOpen)}
              className={isAnalysisOpen ? "" : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20"}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {isAnalysisOpen ? "Close Analysis" : "Analyze Architecture"}
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Settings className="w-5 h-5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Command className="mr-2 h-4 w-4" /> Command Menu
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-500">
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
            nodeTypes={nodeTypes}
            fitView
            className="bg-black"
            minZoom={0.5}
            maxZoom={2}
          >
            <Background 
              variant={BackgroundVariant.Dots} 
              gap={24} 
              size={1} 
              color="#333" 
            />
            <Controls className="bg-black/50 border border-white/10 !fill-white" />
          </ReactFlow>

          {/* Overlay Gradient */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/20 via-transparent to-black/20" />
        </div>
      </div>

      {/* Right Panel (Analysis) */}
      <AnalysisPanel 
        isOpen={isAnalysisOpen} 
        onClose={() => setIsAnalysisOpen(false)} 
        environment={environment}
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
