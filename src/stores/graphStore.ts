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

      // Canvas actions
      setCanvas: (canvas) => set({
        canvas,
        nodes: canvas.nodes,
        edges: canvas.edges
      }),

      newCanvas: (name) => {
        const canvas = createCanvas(name);
        set({ canvas, nodes: [], edges: [] });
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
          }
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
          }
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
          }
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
          }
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
          }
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
          }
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
          }
        };
      }),

      deleteEdge: (id) => set((state) => ({
        edges: state.edges.filter((e) => e.id !== id),
        canvas: {
          ...state.canvas,
          edges: state.canvas.edges.filter((e) => e.id !== id),
          updatedAt: Date.now()
        }
      })),

      // View actions
      saveView: (name, description) => {
        const state = get();
        const view: LayoutSnapshot = {
          id: crypto.randomUUID(),
          name,
          description,
          positions: state.nodes.map((n) => ({
            id: n.id,
            x: n.x,
            y: n.y
          })),
          collapsedNodes: state.nodes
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
          }
        }));

        return view;
      },

      loadView: (viewId) => {
        const state = get();
        const view = state.canvas.views.find((v) => v.id === viewId);
        if (!view) return;

        // Apply positions from the view
        const positionMap = new Map(
          view.positions.map((p) => [p.id, { x: p.x, y: p.y }])
        );
        const collapsedSet = new Set(view.collapsedNodes);

        const updatedNodes = state.nodes.map((n) => {
          const pos = positionMap.get(n.id);
          return {
            ...n,
            x: pos?.x ?? n.x,
            y: pos?.y ?? n.y,
            collapsed: collapsedSet.has(n.id)
          };
        });

        set({
          nodes: updatedNodes,
          canvas: {
            ...state.canvas,
            nodes: updatedNodes,
            activeViewId: viewId,
            updatedAt: Date.now()
          }
        });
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
        }
      })),

      // Bulk operations
      importNodes: (newNodes) => set((state) => ({
        nodes: [...state.nodes, ...newNodes],
        canvas: {
          ...state.canvas,
          nodes: [...state.canvas.nodes, ...newNodes],
          updatedAt: Date.now()
        }
      })),

      clearAll: () => {
        const canvas = createCanvas('Untitled');
        set({ canvas, nodes: [], edges: [] });
      }
    }),
    {
      name: 'puvm-graph-storage',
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
