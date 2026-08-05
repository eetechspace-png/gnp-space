import { useState, useMemo, useCallback } from "react";
import { useGetRoadmap } from "@workspace/api-client-react";
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap,
  MarkerType,
  Node,
  Edge,
  Panel,
  useNodesState,
  useEdgesState
} from "reactflow";
import "reactflow/dist/style.css";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, Map, Info, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function RoadmapPage() {
  const { data: roadmap, isLoading } = useGetRoadmap();
  const [selectedNodeData, setSelectedNodeData] = useState<any | null>(null);

  const getStyleForCategory = (category: string) => {
    // We use standard React Flow styling directly
    const baseStyle = { 
      padding: '12px 16px', 
      borderRadius: '8px',
      fontWeight: 'bold',
      fontSize: '14px',
      width: 180,
      textAlign: 'center' as const,
      color: '#fff',
      border: 'none',
      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
    };

    switch (category.toLowerCase()) {
      case '10th':
      case 'school':
        return { ...baseStyle, backgroundColor: '#1E293B' }; // Slate
      case '12th':
      case 'stream':
        return { ...baseStyle, backgroundColor: '#0284C7' }; // Blue
      case 'degree':
      case 'course':
        return { ...baseStyle, backgroundColor: '#059669' }; // Emerald
      case 'career':
      case 'profession':
        return { ...baseStyle, backgroundColor: '#D97706', color: '#fff' }; // Amber
      default:
        return { ...baseStyle, backgroundColor: '#475569' }; // Slate
    }
  };

  const initialNodes: Node[] = useMemo(() => {
    if (!roadmap?.nodes) return [];
    return roadmap.nodes.map(n => ({
      id: n.id,
      position: { x: n.x, y: n.y },
      data: { 
        label: n.label,
        category: n.category,
        description: n.description
      },
      style: getStyleForCategory(n.category),
      sourcePosition: 'bottom',
      targetPosition: 'top'
    }));
  }, [roadmap]);

  const initialEdges: Edge[] = useMemo(() => {
    if (!roadmap?.edges) return [];
    return roadmap.edges.map(e => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label || undefined,
      animated: true,
      style: { stroke: '#94A3B8', strokeWidth: 2 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#94A3B8',
      },
    }));
  }, [roadmap]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeData(node.data);
  }, []);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/20">
        <div className="animate-pulse flex flex-col items-center">
          <Map className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
          <h2 className="text-xl font-serif text-muted-foreground">Loading Career Roadmap...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col relative h-[calc(100vh-64px)]">
      {/* Header Overlay */}
      <div className="absolute top-4 left-4 z-10 max-w-sm pointer-events-none">
        <Card className="shadow-lg border-primary/10 bg-white/95 backdrop-blur">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Map className="h-5 w-5 text-secondary" />
              Career Pathways
            </CardTitle>
            <CardDescription className="text-xs">
              Interactive roadmap from 10th grade to professional careers. Click any node to view details.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline" className="bg-[#1E293B] text-white text-[10px] border-none">10th Grade</Badge>
              <Badge variant="outline" className="bg-[#0284C7] text-white text-[10px] border-none">12th Stream</Badge>
              <Badge variant="outline" className="bg-[#059669] text-white text-[10px] border-none">Degree</Badge>
              <Badge variant="outline" className="bg-[#D97706] text-white text-[10px] border-none">Career</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* React Flow Canvas */}
      <div className="flex-1 w-full h-full bg-slate-50">
        <ReactFlow
          nodes={initialNodes}
          edges={initialEdges}
          onNodeClick={onNodeClick}
          fitView
          minZoom={0.2}
          maxZoom={2}
          attributionPosition="bottom-right"
        >
          <Background color="#ccc" gap={16} size={1} />
          <Controls className="bg-white shadow-md border-none" />
          <MiniMap 
            nodeColor={(n) => {
              const cat = n.data?.category?.toLowerCase();
              if (cat === '10th' || cat === 'school') return '#1E293B';
              if (cat === '12th' || cat === 'stream') return '#0284C7';
              if (cat === 'degree' || cat === 'course') return '#059669';
              if (cat === 'career' || cat === 'profession') return '#D97706';
              return '#475569';
            }} 
            maskColor="rgba(0,0,0,0.1)"
            className="rounded-lg shadow-md border border-slate-200"
          />
        </ReactFlow>
      </div>

      {/* Detail Slide-over Panel */}
      {selectedNodeData && (
        <div className="absolute top-0 right-0 h-full w-full max-w-md bg-background shadow-2xl border-l border-border transform transition-transform duration-300 z-20 flex flex-col animate-in slide-in-from-right">
          <div className="p-6 border-b flex justify-between items-start bg-primary text-primary-foreground">
            <div>
              <Badge className="mb-2 bg-secondary text-secondary-foreground border-none">
                {selectedNodeData.category?.toUpperCase() || 'INFO'}
              </Badge>
              <h2 className="text-2xl font-serif font-bold">{selectedNodeData.label}</h2>
            </div>
            <button 
              onClick={() => setSelectedNodeData(null)}
              className="p-1 rounded-md hover:bg-white/20 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="p-6 flex-1 overflow-y-auto space-y-6">
            <div className="space-y-3">
              <h3 className="font-medium text-lg flex items-center gap-2 text-foreground">
                <Info className="h-5 w-5 text-muted-foreground" />
                Description
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {selectedNodeData.description || "No detailed description available for this pathway."}
              </p>
            </div>

            {selectedNodeData.category?.toLowerCase() === 'degree' && (
              <div className="bg-muted p-4 rounded-xl space-y-3">
                <h4 className="font-medium flex items-center gap-2 text-sm text-foreground">
                  <BookOpen className="h-4 w-4" />
                  Next Steps
                </h4>
                <p className="text-sm text-muted-foreground">
                  Interested in this path? Head over to the <a href="/courses" className="text-secondary font-medium hover:underline">Courses section</a> to see which universities offer programs in this area and view their specific syllabi.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}