import { useState, useCallback } from 'react';
import GraphView from './components/graph/GraphView';
import Toolbar from './components/ui/Toolbar';
import PropertyPanel from './components/ui/PropertyPanel';
import { useGraphStore } from './stores/graphStore';
import { VERSION_DISPLAY } from './version';

function App() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const { nodes, edges } = useGraphStore();

  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    setSelectedEdgeId(null);
  }, []);

  const handleEdgeSelect = useCallback((edgeId: string | null) => {
    setSelectedEdgeId(edgeId);
    setSelectedNodeId(null);
  }, []);

  const handleCanvasClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  const selectedNode = selectedNodeId
    ? nodes.find(n => n.id === selectedNodeId)
    : null;
  const selectedEdge = selectedEdgeId
    ? edges.find(e => e.id === selectedEdgeId)
    : null;

  return (
    <div className="h-full w-full flex flex-col bg-canvas-bg">
      {/* Toolbar */}
      <Toolbar />

      {/* Main Graph Canvas */}
      <div className="flex-1 relative">
        <GraphView
          onNodeSelect={handleNodeSelect}
          onEdgeSelect={handleEdgeSelect}
          onCanvasClick={handleCanvasClick}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
        />
      </div>

      {/* Property Panel (right side) */}
      {(selectedNode || selectedEdge) && (
        <PropertyPanel
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onClose={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
          }}
        />
      )}

      {/* Status Bar */}
      <div className="h-8 bg-canvas-surface border-t border-canvas-border flex items-center px-4 text-xs text-gray-400">
        <span>Nodes: {nodes.length}</span>
        <span className="mx-2">|</span>
        <span>Edges: {edges.length}</span>
        <span className="mx-2">|</span>
        <span>
          {selectedNode ? `Selected: ${selectedNode.label}` :
           selectedEdge ? `Selected edge` :
           'Click to select'}
        </span>
        <div className="flex-1" />
        <span>BigThink MindMap {VERSION_DISPLAY}</span>
      </div>
    </div>
  );
}

export default App;
