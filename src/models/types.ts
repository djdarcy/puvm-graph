/**
 * PUVM Graph Data Models
 *
 * These types are designed to be compatible with Obsidian Canvas JSON format
 * while extending it with PUVM-specific semantics.
 */

// =============================================================================
// PUVM Zone Types
// =============================================================================

export type PUVMZone =
  | 'philosophy'  // Red - foundational ideas, frameworks
  | 'utility'     // Green - tools, infrastructure, enabling systems
  | 'value'       // Gray/Black - central goals, crossover points
  | 'marketing'   // Blue - sharing, approachability, public-facing
  | 'personal';   // Purple - personal life, separate PUVM space

// =============================================================================
// Node Types
// =============================================================================

export type NodeType =
  | 'project'      // Container that can have children (folder-like)
  | 'item'         // Leaf node, simple entity (file-like)
  | 'concept-zone' // Semantic grouping boundary (PUVM zones)
  | 'text';        // Free-form text note

export interface Position {
  x: number;
  y: number;
}

export interface Dimensions {
  width: number;
  height: number;
}

export interface PUVMNode {
  id: string;
  type: NodeType;
  label: string;

  // Position and size
  x: number;
  y: number;
  width: number;
  height: number;

  // PUVM semantics
  zone?: PUVMZone;
  priority?: number;  // For sibling ordering (higher = more important)

  // State
  collapsed?: boolean;

  // Optional content
  description?: string;
  color?: string;  // Custom override color

  // External integrations (future)
  obsidianPath?: string;      // Path to linked Obsidian note
  todoistProjectId?: string;  // Linked Todoist project

  // Metadata
  createdAt: number;
  updatedAt: number;
}

// =============================================================================
// Edge Types
// =============================================================================

export type EdgeRelation =
  | 'parent-child'     // Hierarchical ownership, children collapse with parent
  | 'cosubstantial'    // Peer relationship, independent projects
  | 'weak'             // Loose association, related but not dependent
  | 'dependency';      // A requires B, dotted arrow

export type EdgeSide = 'top' | 'right' | 'bottom' | 'left';

export interface PUVMEdge {
  id: string;
  relation: EdgeRelation;

  // Connection points
  fromNode: string;
  toNode: string;
  fromSide?: EdgeSide;
  toSide?: EdgeSide;

  // Visual customization
  color?: string;
  label?: string;

  // Metadata
  createdAt: number;
  updatedAt: number;
}

// =============================================================================
// View / Layout Snapshot
// =============================================================================

export interface NodePosition {
  id: string;
  x: number;
  y: number;
}

export interface LayoutSnapshot {
  id: string;
  name: string;
  description?: string;
  positions: NodePosition[];
  collapsedNodes: string[];  // IDs of collapsed nodes
  createdAt: number;
  updatedAt: number;
}

// =============================================================================
// Canvas Document (full graph state)
// =============================================================================

export interface PUVMCanvas {
  // Metadata
  id: string;
  name: string;
  version: string;  // Format version for migration

  // Graph data
  nodes: PUVMNode[];
  edges: PUVMEdge[];

  // View management
  views: LayoutSnapshot[];
  activeViewId?: string;

  // PUVM-specific metadata
  metadata: {
    valueCenterId?: string;  // Node ID of central value/crossover point
    zones?: {
      [key in PUVMZone]?: {
        // Bounding box for zone (if explicitly defined)
        x: number;
        y: number;
        width: number;
        height: number;
      };
    };
  };

  // Timestamps
  createdAt: number;
  updatedAt: number;
}

// =============================================================================
// Obsidian Canvas Compatibility Types
// =============================================================================

/**
 * Types for reading/writing Obsidian .canvas files
 * These match the official Obsidian Canvas JSON format
 */

export type ObsidianNodeType = 'file' | 'text' | 'link' | 'group';

export interface ObsidianCanvasNode {
  id: string;
  type: ObsidianNodeType;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;

  // Type-specific fields
  file?: string;    // For 'file' type
  text?: string;    // For 'text' type
  url?: string;     // For 'link' type
  label?: string;   // For 'group' type
}

export interface ObsidianCanvasEdge {
  id: string;
  fromNode: string;
  toNode: string;
  fromSide?: EdgeSide;
  toSide?: EdgeSide;
  fromEnd?: 'none' | 'arrow';
  toEnd?: 'none' | 'arrow';
  color?: string;
  label?: string;
}

export interface ObsidianCanvas {
  nodes: ObsidianCanvasNode[];
  edges: ObsidianCanvasEdge[];
}

// =============================================================================
// Helper Functions for Type Conversion
// =============================================================================

export function createNode(
  partial: Partial<PUVMNode> & { label: string }
): PUVMNode {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    type: 'item',
    x: 0,
    y: 0,
    width: 150,
    height: 50,
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

export function createEdge(
  fromNode: string,
  toNode: string,
  relation: EdgeRelation = 'parent-child'
): PUVMEdge {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    relation,
    fromNode,
    toNode,
    createdAt: now,
    updatedAt: now,
  };
}

export function createCanvas(name: string): PUVMCanvas {
  const now = Date.now();
  return {
    id: crypto.randomUUID(),
    name,
    version: '1.0.0',
    nodes: [],
    edges: [],
    views: [],
    metadata: {},
    createdAt: now,
    updatedAt: now,
  };
}

// =============================================================================
// Zone Color Mapping
// =============================================================================

export const ZONE_COLORS: Record<PUVMZone, { primary: string; border: string; bg: string }> = {
  philosophy: {
    primary: '#dc2626',
    border: '#ef4444',
    bg: '#991b1b'
  },
  utility: {
    primary: '#16a34a',
    border: '#22c55e',
    bg: '#166534'
  },
  value: {
    primary: '#374151',
    border: '#6b7280',
    bg: '#1f2937'
  },
  marketing: {
    primary: '#2563eb',
    border: '#3b82f6',
    bg: '#1d4ed8'
  },
  personal: {
    primary: '#9333ea',
    border: '#a855f7',
    bg: '#7e22ce'
  }
};

export const EDGE_STYLES: Record<EdgeRelation, { stroke: string; strokeWidth: number; dashArray?: string }> = {
  'parent-child': {
    stroke: '#374151',
    strokeWidth: 2
  },
  'cosubstantial': {
    stroke: '#6366f1',
    strokeWidth: 3
  },
  'weak': {
    stroke: '#9ca3af',
    strokeWidth: 1.5,
    dashArray: '5,5'
  },
  'dependency': {
    stroke: '#f59e0b',
    strokeWidth: 2,
    dashArray: '2,4'
  }
};
