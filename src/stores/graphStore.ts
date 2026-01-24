import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  PUVMNode,
  PUVMEdge,
  PUVMCanvas,
  LayoutSnapshot,
  createNode,
  createEdge,
  createCanvas,
  EdgeRelation,
  PUVMZone
} from '@/models/types';

// =============================================================================
// Store State Interface
// =============================================================================

interface GraphState {
  // Current canvas
  canvas: PUVMCanvas;
  nodes: PUVMNode[];
  edges: PUVMEdge[];

  // Version tracking for GraphAlgorithmAPI sync
  _version: number;

  // Actions - Canvas
  setCanvas: (canvas: PUVMCanvas) => void;
  newCanvas: (name: string) => void;

  // Actions - Nodes
  addNode: (node: Partial<PUVMNode> & { label: string }) => PUVMNode;
  updateNode: (id: string, updates: Partial<PUVMNode>) => void;
  deleteNode: (id: string) => void;
  moveNode: (id: string, x: number, y: number) => void;
  toggleNodeCollapse: (id: string) => void;

  // Actions - Edges
  addEdge: (fromNode: string, toNode: string, relation?: EdgeRelation) => PUVMEdge;
  updateEdge: (id: string, updates: Partial<PUVMEdge>) => void;
  deleteEdge: (id: string) => void;

  // Actions - Views
  saveView: (name: string, description?: string) => LayoutSnapshot;
  loadView: (viewId: string) => void;
  deleteView: (viewId: string) => void;

  // Actions - Bulk operations
  importNodes: (nodes: PUVMNode[]) => void;
  clearAll: () => void;
  batchUpdatePositions: (updates: Array<{ id: string; x: number; y: number }>) => void;
}

// =============================================================================
// Store Implementation
// =============================================================================

export const useGraphStore = create<GraphState>()(
  persist(
    (set, get) => ({
      // Initial state
      canvas: createCanvas('Untitled'),
      nodes: [],
      edges: [],
      _version: 0,

      // Canvas actions
      setCanvas: (canvas) => set((state) => ({
        canvas,
        nodes: canvas.nodes,
        edges: canvas.edges,
        _version: state._version + 1
      })),

      newCanvas: (name) => {
        const canvas = createCanvas(name);
        set((state) => ({ canvas, nodes: [], edges: [], _version: state._version + 1 }));
      },

      // Node actions
      addNode: (partial) => {
        const node = createNode(partial);
        set((state) => ({
          nodes: [...state.nodes, node],
          canvas: {
            ...state.canvas,
            nodes: [...state.canvas.nodes, node],
            updatedAt: Date.now()
          },
          _version: state._version + 1
        }));
        return node;
      },

      updateNode: (id, updates) => set((state) => {
        const updateFn = (nodes: PUVMNode[]) =>
          nodes.map((n) =>
            n.id === id
              ? { ...n, ...updates, updatedAt: Date.now() }
              : n
          );
        return {
          nodes: updateFn(state.nodes),
          canvas: {
            ...state.canvas,
            nodes: updateFn(state.canvas.nodes),
            updatedAt: Date.now()
          },
          _version: state._version + 1
        };
      }),

      deleteNode: (id) => set((state) => {
        // Also delete edges connected to this node
        const edgeFilter = (e: PUVMEdge) =>
          e.fromNode !== id && e.toNode !== id;

        return {
          nodes: state.nodes.filter((n) => n.id !== id),
          edges: state.edges.filter(edgeFilter),
          canvas: {
            ...state.canvas,
            nodes: state.canvas.nodes.filter((n) => n.id !== id),
            edges: state.canvas.edges.filter(edgeFilter),
            updatedAt: Date.now()
          },
          _version: state._version + 1
        };
      }),

      moveNode: (id, x, y) => set((state) => {
        const updateFn = (nodes: PUVMNode[]) =>
          nodes.map((n) =>
            n.id === id
              ? { ...n, x, y, updatedAt: Date.now() }
              : n
          );
        return {
          nodes: updateFn(state.nodes),
          canvas: {
            ...state.canvas,
            nodes: updateFn(state.canvas.nodes),
            updatedAt: Date.now()
          },
          _version: state._version + 1
        };
      }),

      toggleNodeCollapse: (id) => set((state) => {
        const updateFn = (nodes: PUVMNode[]) =>
          nodes.map((n) =>
            n.id === id
              ? { ...n, collapsed: !n.collapsed, updatedAt: Date.now() }
              : n
          );
        return {
          nodes: updateFn(state.nodes),
          canvas: {
            ...state.canvas,
            nodes: updateFn(state.canvas.nodes),
            updatedAt: Date.now()
          },
          _version: state._version + 1
        };
      }),

      // Edge actions
      addEdge: (fromNode, toNode, relation = 'parent-child') => {
        const edge = createEdge(fromNode, toNode, relation);
        set((state) => ({
          edges: [...state.edges, edge],
          canvas: {
            ...state.canvas,
            edges: [...state.canvas.edges, edge],
            updatedAt: Date.now()
          },
          _version: state._version + 1
        }));
        return edge;
      },

      updateEdge: (id, updates) => set((state) => {
        const updateFn = (edges: PUVMEdge[]) =>
          edges.map((e) =>
            e.id === id
              ? { ...e, ...updates, updatedAt: Date.now() }
              : e
          );
        return {
          edges: updateFn(state.edges),
          canvas: {
            ...state.canvas,
            edges: updateFn(state.canvas.edges),
            updatedAt: Date.now()
          },
          _version: state._version + 1
        };
      }),

      deleteEdge: (id) => set((state) => ({
        edges: state.edges.filter((e) => e.id !== id),
        canvas: {
          ...state.canvas,
          edges: state.canvas.edges.filter((e) => e.id !== id),
          updatedAt: Date.now()
        },
        _version: state._version + 1
      })),

      // View actions
      saveView: (name, description) => {
        const currentState = get();
        const view: LayoutSnapshot = {
          id: crypto.randomUUID(),
          name,
          description,
          positions: currentState.nodes.map((n) => ({
            id: n.id,
            x: n.x,
            y: n.y
          })),
          collapsedNodes: currentState.nodes
            .filter((n) => n.collapsed)
            .map((n) => n.id),
          createdAt: Date.now(),
          updatedAt: Date.now()
        };

        set((state) => ({
          canvas: {
            ...state.canvas,
            views: [...state.canvas.views, view],
            updatedAt: Date.now()
          },
          _version: state._version + 1
        }));

        return view;
      },

      loadView: (viewId) => {
        const currentState = get();
        const view = currentState.canvas.views.find((v) => v.id === viewId);
        if (!view) return;

        // Apply positions from the view
        const positionMap = new Map(
          view.positions.map((p) => [p.id, { x: p.x, y: p.y }])
        );
        const collapsedSet = new Set(view.collapsedNodes);

        const updatedNodes = currentState.nodes.map((n) => {
          const pos = positionMap.get(n.id);
          return {
            ...n,
            x: pos?.x ?? n.x,
            y: pos?.y ?? n.y,
            collapsed: collapsedSet.has(n.id)
          };
        });

        set((state) => ({
          nodes: updatedNodes,
          canvas: {
            ...currentState.canvas,
            nodes: updatedNodes,
            activeViewId: viewId,
            updatedAt: Date.now()
          },
          _version: state._version + 1
        }));
      },

      deleteView: (viewId) => set((state) => ({
        canvas: {
          ...state.canvas,
          views: state.canvas.views.filter((v) => v.id !== viewId),
          activeViewId:
            state.canvas.activeViewId === viewId
              ? undefined
              : state.canvas.activeViewId,
          updatedAt: Date.now()
        },
        _version: state._version + 1
      })),

      // Bulk operations
      importNodes: (newNodes) => set((state) => ({
        nodes: [...state.nodes, ...newNodes],
        canvas: {
          ...state.canvas,
          nodes: [...state.canvas.nodes, ...newNodes],
          updatedAt: Date.now()
        },
        _version: state._version + 1
      })),

      clearAll: () => {
        const canvas = createCanvas('Untitled');
        set((state) => ({ canvas, nodes: [], edges: [], _version: state._version + 1 }));
      },

      batchUpdatePositions: (updates) => set((state) => {
        // Create a map for O(1) lookup
        const updateMap = new Map(updates.map((u) => [u.id, { x: u.x, y: u.y }]));

        const updateFn = (nodes: PUVMNode[]) =>
          nodes.map((n) => {
            const pos = updateMap.get(n.id);
            return pos
              ? { ...n, x: pos.x, y: pos.y, updatedAt: Date.now() }
              : n;
          });

        return {
          nodes: updateFn(state.nodes),
          canvas: {
            ...state.canvas,
            nodes: updateFn(state.canvas.nodes),
            updatedAt: Date.now()
          },
          _version: state._version + 1
        };
      })
    }),
    {
      name: 'bigthink-mindmap-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        canvas: state.canvas,
        nodes: state.nodes,
        edges: state.edges
      })
    }
  )
);

// =============================================================================
// Selector Hooks
// =============================================================================

export const useNodes = () => useGraphStore((state) => state.nodes);
export const useEdges = () => useGraphStore((state) => state.edges);
export const useCanvas = () => useGraphStore((state) => state.canvas);

export const useNodesByZone = (zone: PUVMZone) =>
  useGraphStore((state) => state.nodes.filter((n) => n.zone === zone));

export const useChildNodes = (parentId: string) =>
  useGraphStore((state) => {
    const childEdges = state.edges.filter(
      (e) => e.fromNode === parentId && e.relation === 'parent-child'
    );
    const childIds = new Set(childEdges.map((e) => e.toNode));
    return state.nodes.filter((n) => childIds.has(n.id));
  });

export const useConnectedNodes = (nodeId: string) =>
  useGraphStore((state) => {
    const connectedEdges = state.edges.filter(
      (e) => e.fromNode === nodeId || e.toNode === nodeId
    );
    const connectedIds = new Set(
      connectedEdges.flatMap((e) => [e.fromNode, e.toNode])
    );
    connectedIds.delete(nodeId);
    return state.nodes.filter((n) => connectedIds.has(n.id));
  });
