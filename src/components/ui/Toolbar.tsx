import { useState } from 'react';
import { useGraphStore } from '@/stores/graphStore';
import { PUVMZone, NodeType } from '@/models/types';
import { getTestData, isPrivateDataAvailable } from '@/data';

export default function Toolbar() {
  const { addNode, saveView, clearAll, nodes } = useGraphStore();
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [usePrivateData, setUsePrivateData] = useState(false);

  const handleAddNode = (zone?: PUVMZone, type: NodeType = 'item') => {
    // Add node at center of viewport (we'll improve this later)
    const viewportCenter = {
      x: window.innerWidth / 2 - 75,
      y: window.innerHeight / 2 - 25
    };

    addNode({
      label: `New ${type === 'project' ? 'Project' : 'Item'}`,
      type,
      zone,
      x: viewportCenter.x + Math.random() * 100 - 50,
      y: viewportCenter.y + Math.random() * 100 - 50
    });

    setShowAddMenu(false);
  };

  const handleSaveView = () => {
    const name = prompt('View name:', `View ${new Date().toLocaleString()}`);
    if (name) {
      saveView(name);
    }
  };

  const handleExport = () => {
    const canvas = useGraphStore.getState().canvas;
    const json = JSON.stringify(canvas, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${canvas.name || 'bigthink-mindmap'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.canvas';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        // Check if it's a PUVM canvas or Obsidian canvas
        if (data.version && data.nodes && data.edges) {
          // PUVM format
          useGraphStore.getState().setCanvas(data);
        } else if (data.nodes && Array.isArray(data.nodes)) {
          // Obsidian canvas format - convert
          // TODO: Implement conversion
          alert('Obsidian canvas import coming soon!');
        }
      } catch (err) {
        alert('Failed to import file: ' + (err as Error).message);
      }
    };
    input.click();
  };

  const handleClear = () => {
    if (confirm('Clear all nodes and edges? This cannot be undone.')) {
      clearAll();
    }
  };

  const handleLoadTestData = () => {
    if (nodes.length > 0) {
      if (!confirm('This will replace your current graph with test data. Continue?')) {
        return;
      }
    }
    const testData = getTestData(usePrivateData);
    useGraphStore.getState().setCanvas(testData);
  };

  const handleToggleDataSource = () => {
    setUsePrivateData(!usePrivateData);
  };

  return (
    <div className="toolbar" data-testid="toolbar">
      {/* Add Node */}
      <div className="relative">
        <button
          className="toolbar-btn toolbar-btn-primary"
          onClick={() => setShowAddMenu(!showAddMenu)}
          data-testid="add-node-btn"
        >
          + Add Node
        </button>

        {showAddMenu && (
          <div className="absolute top-full left-0 mt-1 bg-canvas-surface border border-canvas-border rounded-lg shadow-lg py-1 min-w-[160px] z-50">
            <div className="px-3 py-1 text-xs text-gray-500 uppercase">Zone</div>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              onClick={() => handleAddNode('philosophy')}
            >
              <span className="w-3 h-3 rounded-full bg-puvm-philosophy" />
              Philosophy
            </button>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              onClick={() => handleAddNode('utility')}
            >
              <span className="w-3 h-3 rounded-full bg-puvm-utility" />
              Utility
            </button>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              onClick={() => handleAddNode('value')}
            >
              <span className="w-3 h-3 rounded-full bg-puvm-value" />
              Value
            </button>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              onClick={() => handleAddNode('marketing')}
            >
              <span className="w-3 h-3 rounded-full bg-puvm-marketing" />
              Marketing
            </button>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              onClick={() => handleAddNode('personal')}
            >
              <span className="w-3 h-3 rounded-full bg-puvm-personal" />
              Personal
            </button>
            <div className="border-t border-canvas-border my-1" />
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700"
              onClick={() => handleAddNode(undefined)}
            >
              No Zone (Unassigned)
            </button>
            <div className="border-t border-canvas-border my-1" />
            <div className="px-3 py-1 text-xs text-gray-500 uppercase">Type</div>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700"
              onClick={() => handleAddNode(undefined, 'project')}
            >
              Project (Container)
            </button>
            <button
              className="w-full px-3 py-2 text-left hover:bg-gray-700"
              onClick={() => handleAddNode(undefined, 'concept-zone')}
            >
              Concept Zone
            </button>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="w-px h-6 bg-canvas-border mx-1" />

      {/* View Management */}
      <button className="toolbar-btn" onClick={handleSaveView} data-testid="save-view-btn">
        Save View
      </button>

      {/* Divider */}
      <div className="w-px h-6 bg-canvas-border mx-1" />

      {/* File Operations */}
      <button className="toolbar-btn" onClick={handleExport} data-testid="export-btn">
        Export
      </button>
      <button className="toolbar-btn" onClick={handleImport} data-testid="import-btn">
        Import
      </button>
      <button
        className="toolbar-btn text-yellow-400 hover:text-yellow-300"
        onClick={handleLoadTestData}
        data-testid="load-test-data-btn"
      >
        Load Test Data
      </button>
      {/* Private data toggle - dev mode only */}
      {import.meta.env.DEV && isPrivateDataAvailable() && (
        <button
          className={`toolbar-btn text-xs ${
            usePrivateData
              ? 'text-purple-400 hover:text-purple-300'
              : 'text-gray-500 hover:text-gray-400'
          }`}
          onClick={handleToggleDataSource}
          title={usePrivateData ? 'Using private test data' : 'Using public test data'}
          data-testid="data-toggle-btn"
        >
          {usePrivateData ? '[Private]' : '[Public]'}
        </button>
      )}

      {/* Divider */}
      <div className="w-px h-6 bg-canvas-border mx-1" />

      {/* Clear */}
      <button
        className="toolbar-btn text-red-400 hover:text-red-300"
        onClick={handleClear}
        data-testid="clear-btn"
      >
        Clear
      </button>

      {/* Click outside to close menu */}
      {showAddMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowAddMenu(false)}
        />
      )}
    </div>
  );
}
