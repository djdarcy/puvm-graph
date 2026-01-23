import { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { useGraphStore } from '@/stores/graphStore';
import { PUVMNode, PUVMEdge, ZONE_COLORS, EDGE_STYLES } from '@/models/types';

interface GraphViewProps {
  onNodeSelect: (nodeId: string | null) => void;
  onEdgeSelect: (edgeId: string | null) => void;
  onCanvasClick: () => void;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
}

export default function GraphView({
  onNodeSelect,
  onEdgeSelect,
  onCanvasClick,
  selectedNodeId,
  selectedEdgeId,
}: GraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { nodes, edges, moveNode, addNode } = useGraphStore();

  // D3 zoom behavior
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown>>();
  const transformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity);

  // Initialize D3
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create layers
    const mainGroup = svg.append('g').attr('class', 'main-group');
    mainGroup.append('g').attr('class', 'edges-layer');
    mainGroup.append('g').attr('class', 'nodes-layer');
    mainGroup.append('g').attr('class', 'temp-layer'); // For drawing edges

    // Setup zoom
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        transformRef.current = event.transform;
        mainGroup.attr('transform', event.transform.toString());
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    // Click on canvas background
    svg.on('click', (event) => {
      if (event.target === svgRef.current) {
        onCanvasClick();
      }
    });

    // Double-click on canvas to create node
    svg.on('dblclick', (event) => {
      if (event.target === svgRef.current) {
        event.preventDefault();
        // Get click position in world coordinates (accounting for zoom/pan)
        const transform = transformRef.current;
        const [mouseX, mouseY] = d3.pointer(event, svgRef.current);
        const worldX = (mouseX - transform.x) / transform.k;
        const worldY = (mouseY - transform.y) / transform.k;

        // Create node at click position (centered on cursor)
        addNode({
          label: 'New Node',
          type: 'item',
          x: worldX - 75, // Center the 150px wide node on cursor
          y: worldY - 25  // Center the 50px tall node on cursor
        });
      }
    });

    // Test hook: Expose node creation for E2E tests
    // This bypasses D3 event handling which doesn't work reliably with Playwright
    if (import.meta.env.DEV || import.meta.env.MODE === 'test') {
      (window as unknown as { __testCreateNodeAt?: (x: number, y: number) => void }).__testCreateNodeAt = (screenX: number, screenY: number) => {
        if (!svgRef.current) return;
        const rect = svgRef.current.getBoundingClientRect();
        const transform = transformRef.current;
        // Convert screen coordinates to SVG coordinates
        const mouseX = screenX - rect.left;
        const mouseY = screenY - rect.top;
        // Convert to world coordinates (accounting for zoom/pan)
        const worldX = (mouseX - transform.x) / transform.k;
        const worldY = (mouseY - transform.y) / transform.k;
        addNode({
          label: 'New Node',
          type: 'item',
          x: worldX - 75,
          y: worldY - 25
        });
      };
    }

  }, [onCanvasClick, addNode]);

  // Render nodes
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const nodesLayer = svg.select('.nodes-layer');

    // Bind data
    const nodeSelection = nodesLayer
      .selectAll<SVGGElement, PUVMNode>('.node')
      .data(nodes, (d) => d.id);

    // Enter
    const nodeEnter = nodeSelection.enter()
      .append('g')
      .attr('class', (d) => `node node-${d.zone || 'default'}`)
      .attr('data-testid', 'node')
      .attr('data-node-id', (d) => d.id)
      .attr('data-label', (d) => d.label)
      .attr('transform', (d) => `translate(${d.x}, ${d.y})`);

    // Node body (rounded rect)
    nodeEnter.append('rect')
      .attr('class', 'node-body')
      .attr('width', (d) => d.width)
      .attr('height', (d) => d.height)
      .attr('rx', 8)
      .attr('ry', 8)
      .attr('fill', (d) => d.zone ? ZONE_COLORS[d.zone].bg : '#1f2937')
      .attr('stroke', (d) => d.zone ? ZONE_COLORS[d.zone].border : '#4b5563')
      .attr('stroke-width', 2);

    // Node label
    nodeEnter.append('text')
      .attr('class', 'node-label')
      .attr('x', (d) => d.width / 2)
      .attr('y', (d) => d.height / 2)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .text((d) => d.label);

    // Zone indicator dot
    nodeEnter.filter((d) => !!d.zone)
      .append('circle')
      .attr('cx', 12)
      .attr('cy', 12)
      .attr('r', 6)
      .attr('fill', (d) => d.zone ? ZONE_COLORS[d.zone].primary : '#6b7280');

    // Update
    const nodeUpdate = nodeEnter.merge(nodeSelection);

    nodeUpdate
      .attr('transform', (d) => `translate(${d.x}, ${d.y})`)
      .attr('data-label', (d) => d.label)
      .classed('selected', (d) => d.id === selectedNodeId);

    nodeUpdate.select('.node-body')
      .attr('width', (d) => d.width)
      .attr('height', (d) => d.height)
      .attr('fill', (d) => d.zone ? ZONE_COLORS[d.zone].bg : '#1f2937')
      .attr('stroke', (d) => d.zone ? ZONE_COLORS[d.zone].border : '#4b5563')
      .attr('stroke-width', (d) => d.id === selectedNodeId ? 3 : 2);

    nodeUpdate.select('.node-label')
      .attr('x', (d) => d.width / 2)
      .attr('y', (d) => d.height / 2)
      .text((d) => d.label);

    // Exit
    nodeSelection.exit().remove();

    // Event handlers
    nodeUpdate
      .on('click', (event, d) => {
        event.stopPropagation();
        onNodeSelect(d.id);
      })
      .call(
        d3.drag<SVGGElement, PUVMNode>()
          .container(function() {
            // Use the main-group as the container so coordinates are in the transformed space
            return svg.select('.main-group').node() as SVGGElement;
          })
          .subject(function(_event, d) {
            // Return the current position as the drag subject
            // This prevents jumping - drag starts from where the node actually is
            return { x: d.x, y: d.y };
          })
          .on('start', function(_event, _d) {
            d3.select(this).raise();
          })
          .on('drag', function(event, _d) {
            // event.x and event.y are now properly calculated relative to the container
            d3.select(this).attr('transform', `translate(${event.x}, ${event.y})`);
          })
          .on('end', function(event, d) {
            // Save the final position
            moveNode(d.id, event.x, event.y);
          })
      );

  }, [nodes, selectedNodeId, onNodeSelect, moveNode]);

  // Render edges
  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const edgesLayer = svg.select('.edges-layer');

    // Create node position map
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    // Define arrow markers
    const defs = svg.select('defs').empty()
      ? svg.append('defs')
      : svg.select('defs');

    // Arrow marker for parent-child
    if (defs.select('#arrow-parent').empty()) {
      defs.append('marker')
        .attr('id', 'arrow-parent')
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 8)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', EDGE_STYLES['parent-child'].stroke);
    }

    // Bind data
    const edgeSelection = edgesLayer
      .selectAll<SVGPathElement, PUVMEdge>('.edge')
      .data(edges, (d) => d.id);

    // Enter
    const edgeEnter = edgeSelection.enter()
      .append('path')
      .attr('class', (d) => `edge edge-${d.relation}`)
      .attr('data-testid', 'edge')
      .attr('data-edge-id', (d) => d.id);

    // Update
    const edgeUpdate = edgeEnter.merge(edgeSelection);

    edgeUpdate
      .attr('d', (d) => {
        const fromNode = nodeMap.get(d.fromNode);
        const toNode = nodeMap.get(d.toNode);
        if (!fromNode || !toNode) return '';

        // Calculate edge endpoints (center of nodes for now)
        const x1 = fromNode.x + fromNode.width / 2;
        const y1 = fromNode.y + fromNode.height / 2;
        const x2 = toNode.x + toNode.width / 2;
        const y2 = toNode.y + toNode.height / 2;

        // Simple straight line (can add curves later)
        return `M${x1},${y1} L${x2},${y2}`;
      })
      .attr('stroke', (d) => d.color || EDGE_STYLES[d.relation].stroke)
      .attr('stroke-width', (d) => EDGE_STYLES[d.relation].strokeWidth)
      .attr('stroke-dasharray', (d) => EDGE_STYLES[d.relation].dashArray || null)
      .attr('marker-end', (d) =>
        d.relation === 'parent-child' || d.relation === 'dependency'
          ? 'url(#arrow-parent)'
          : null
      )
      .classed('selected', (d) => d.id === selectedEdgeId);

    // Exit
    edgeSelection.exit().remove();

    // Event handlers
    edgeUpdate
      .on('click', (event, d) => {
        event.stopPropagation();
        onEdgeSelect(d.id);
      });

  }, [nodes, edges, selectedEdgeId, onEdgeSelect]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCanvasClick();
      }
      // Add more shortcuts here
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCanvasClick]);

  return (
    <div ref={containerRef} className="graph-container" data-testid="graph-container">
      <svg ref={svgRef} className="graph-svg" data-testid="graph-canvas" />

      {/* Instructions overlay (shown when empty) */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-gray-500">
            <p className="text-lg mb-2">Your graph is empty</p>
            <p className="text-sm">Double-click anywhere to create a node</p>
            <p className="text-sm mt-1">Or click "+ Add Node" in the toolbar</p>
            <p className="text-sm mt-2">Or drag and drop a .json file to import</p>
          </div>
        </div>
      )}

      {/* Minimap placeholder */}
      <div className="absolute bottom-4 right-4 w-32 h-24 bg-canvas-surface border border-canvas-border rounded opacity-50">
        <div className="text-xs text-gray-500 p-1">Minimap (TODO)</div>
      </div>
    </div>
  );
}
