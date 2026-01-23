import { useState, useEffect } from 'react';
import { useGraphStore } from '@/stores/graphStore';
import { PUVMNode, PUVMEdge, PUVMZone, NodeType, EdgeRelation } from '@/models/types';

interface PropertyPanelProps {
  selectedNode?: PUVMNode | null;
  selectedEdge?: PUVMEdge | null;
  onClose: () => void;
}

const ZONE_OPTIONS: { value: PUVMZone | ''; label: string; color: string }[] = [
  { value: '', label: 'None', color: '#6b7280' },
  { value: 'philosophy', label: 'Philosophy', color: '#dc2626' },
  { value: 'utility', label: 'Utility', color: '#16a34a' },
  { value: 'value', label: 'Value', color: '#374151' },
  { value: 'marketing', label: 'Marketing', color: '#2563eb' },
  { value: 'personal', label: 'Personal', color: '#9333ea' },
];

const TYPE_OPTIONS: { value: NodeType; label: string }[] = [
  { value: 'item', label: 'Item' },
  { value: 'project', label: 'Project' },
  { value: 'concept-zone', label: 'Concept Zone' },
  { value: 'text', label: 'Text' },
];

const RELATION_OPTIONS: { value: EdgeRelation; label: string }[] = [
  { value: 'parent-child', label: 'Parent → Child' },
  { value: 'cosubstantial', label: 'Cosubstantial' },
  { value: 'weak', label: 'Weak / Related' },
  { value: 'dependency', label: 'Dependency' },
];

export default function PropertyPanel({
  selectedNode,
  selectedEdge,
  onClose,
}: PropertyPanelProps) {
  const { updateNode, deleteNode, updateEdge, deleteEdge, nodes } = useGraphStore();

  // Local state for editing
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [zone, setZone] = useState<PUVMZone | ''>('');
  const [nodeType, setNodeType] = useState<NodeType>('item');
  const [priority, setPriority] = useState<number>(0);
  const [relation, setRelation] = useState<EdgeRelation>('parent-child');
  const [edgeLabel, setEdgeLabel] = useState('');

  // Sync local state with selected item
  useEffect(() => {
    if (selectedNode) {
      setLabel(selectedNode.label);
      setDescription(selectedNode.description || '');
      setZone(selectedNode.zone || '');
      setNodeType(selectedNode.type);
      setPriority(selectedNode.priority || 0);
    }
  }, [selectedNode]);

  useEffect(() => {
    if (selectedEdge) {
      setRelation(selectedEdge.relation);
      setEdgeLabel(selectedEdge.label || '');
    }
  }, [selectedEdge]);

  // Save handlers
  const handleSaveNode = (overrides?: Partial<PUVMNode>) => {
    if (!selectedNode) return;
    updateNode(selectedNode.id, {
      label,
      description: description || undefined,
      zone: zone || undefined,
      type: nodeType,
      priority: priority || undefined,
      ...overrides,
    });
  };

  const handleSaveEdge = (overrides?: Partial<PUVMEdge>) => {
    if (!selectedEdge) return;
    updateEdge(selectedEdge.id, {
      relation,
      label: edgeLabel || undefined,
      ...overrides,
    });
  };

  const handleDeleteNode = () => {
    if (!selectedNode) return;
    if (confirm(`Delete node "${selectedNode.label}"?`)) {
      deleteNode(selectedNode.id);
      onClose();
    }
  };

  const handleDeleteEdge = () => {
    if (!selectedEdge) return;
    if (confirm('Delete this edge?')) {
      deleteEdge(selectedEdge.id);
      onClose();
    }
  };

  // Get node names for edge display
  const getNodeLabel = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    return node?.label || 'Unknown';
  };

  return (
    <div className="panel right-4 top-16 bottom-12 w-80 flex flex-col" data-testid="property-panel">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-canvas-border">
        <h3 className="font-semibold">
          {selectedNode ? 'Node Properties' : 'Edge Properties'}
        </h3>
        <button
          className="text-gray-400 hover:text-white"
          onClick={onClose}
          data-testid="close-panel-btn"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {selectedNode && (
          <>
            {/* Label */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Label</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onBlur={() => handleSaveNode()}
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none"
                data-testid="node-label-input"
              />
            </div>

            {/* Type */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Type</label>
              <select
                value={nodeType}
                onChange={(e) => {
                  const newType = e.target.value as NodeType;
                  setNodeType(newType);
                  handleSaveNode({ type: newType });
                }}
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none"
                data-testid="node-type-select"
              >
                {TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Zone */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">PUVM Zone</label>
              <select
                value={zone}
                onChange={(e) => {
                  const newZone = e.target.value as PUVMZone | '';
                  setZone(newZone);
                  handleSaveNode({ zone: newZone || undefined });
                }}
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none"
                data-testid="node-zone-select"
              >
                {ZONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="flex gap-1 mt-2">
                {ZONE_OPTIONS.filter((z) => z.value).map((z) => (
                  <button
                    key={z.value}
                    className={`w-6 h-6 rounded-full border-2 ${
                      zone === z.value ? 'ring-2 ring-white ring-offset-2 ring-offset-canvas-surface' : ''
                    }`}
                    style={{ backgroundColor: z.color }}
                    onClick={() => {
                      const newZone = z.value as PUVMZone;
                      setZone(newZone);
                      handleSaveNode({ zone: newZone });
                    }}
                    title={z.label}
                  />
                ))}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Priority (higher = more important)
              </label>
              <input
                type="number"
                value={priority}
                onChange={(e) => setPriority(parseInt(e.target.value) || 0)}
                onBlur={() => handleSaveNode()}
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => handleSaveNode()}
                rows={3}
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none resize-none"
              />
            </div>

            {/* Position (read-only) */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Position</label>
              <div className="text-sm text-gray-500">
                x: {Math.round(selectedNode.x)}, y: {Math.round(selectedNode.y)}
              </div>
            </div>

            {/* Delete */}
            <button
              className="w-full px-3 py-2 bg-red-900/50 hover:bg-red-900 text-red-300 rounded-md transition-colors"
              onClick={handleDeleteNode}
            >
              Delete Node
            </button>
          </>
        )}

        {selectedEdge && (
          <>
            {/* Connection */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Connection</label>
              <div className="text-sm">
                <span className="text-blue-400">{getNodeLabel(selectedEdge.fromNode)}</span>
                <span className="text-gray-500"> → </span>
                <span className="text-green-400">{getNodeLabel(selectedEdge.toNode)}</span>
              </div>
            </div>

            {/* Relation Type */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Relation Type</label>
              <select
                value={relation}
                onChange={(e) => {
                  const newRelation = e.target.value as EdgeRelation;
                  setRelation(newRelation);
                  handleSaveEdge({ relation: newRelation });
                }}
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none"
              >
                {RELATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Edge Label */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Label (optional)</label>
              <input
                type="text"
                value={edgeLabel}
                onChange={(e) => setEdgeLabel(e.target.value)}
                onBlur={() => handleSaveEdge()}
                placeholder="e.g., depends on, part of..."
                className="w-full px-3 py-2 bg-canvas-bg border border-canvas-border rounded-md focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Delete */}
            <button
              className="w-full px-3 py-2 bg-red-900/50 hover:bg-red-900 text-red-300 rounded-md transition-colors"
              onClick={handleDeleteEdge}
            >
              Delete Edge
            </button>
          </>
        )}
      </div>
    </div>
  );
}
