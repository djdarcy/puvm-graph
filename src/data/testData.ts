/**
 * Test Data - PUVM Mind Map Structure
 *
 * This mirrors the structure from the user's ClickUp mind map:
 * - Philosophy (left, red) - SPCR, PUVM, ZeroAG, etc.
 * - Utility (top, green) - TodoAI, DazzleProj, Relinker, etc.
 * - Value (center) - Crossover, 5225
 * - Marketing (right, blue) - Books, Music, Games, etc.
 * - Personal (top, purple) - House, Kids, Education, etc.
 */

import { PUVMCanvas, PUVMNode, PUVMEdge } from '@/models/types';

// Helper to create nodes with positions
const node = (
  id: string,
  label: string,
  x: number,
  y: number,
  zone?: PUVMNode['zone'],
  type: PUVMNode['type'] = 'project',
  width = 150,
  height = 50
): PUVMNode => ({
  id,
  label,
  type,
  zone,
  x,
  y,
  width,
  height,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// Helper to create edges
const edge = (
  id: string,
  from: string,
  to: string,
  relation: PUVMEdge['relation'] = 'parent-child'
): PUVMEdge => ({
  id,
  fromNode: from,
  toNode: to,
  relation,
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

// =============================================================================
// NODES
// =============================================================================

const nodes: PUVMNode[] = [
  // === VALUE (Center) ===
  node('value-crossover', 'CrossOver', 500, 300, 'value', 'project', 120, 60),
  node('value-5225', '5225', 500, 400, 'value', 'project', 80, 40),
  node('value-jd', 'JD', 500, 220, 'value', 'item', 60, 40),

  // === PHILOSOPHY (Left - Red) ===
  node('phil-root', 'Philosophy', 100, 300, 'philosophy', 'concept-zone', 100, 40),
  node('phil-spcr', 'SPCR', 80, 380, 'philosophy'),
  node('phil-puvm', 'PUVM', 80, 440, 'philosophy'),
  node('phil-zeroag', 'ZeroAG', 150, 500, 'philosophy'),
  node('phil-grouping', 'Grouping/Ungrouping', 200, 560, 'philosophy', 'item', 180, 40),
  node('phil-sh', 'S.H.', 80, 620, 'philosophy'),
  node('phil-primes', '5/2, TriNums, Primes', 200, 680, 'philosophy', 'item', 180, 40),
  node('phil-prime-sum', 'PrimeSquareSum', 380, 680, 'philosophy', 'item'),
  node('phil-trilemma', 'Trilemma Evil Update', 80, 740, 'philosophy', 'item', 180, 40),
  node('phil-alchemist', "The Alchemist's Immolation", 200, 200, 'philosophy', 'item', 200, 40),
  node('phil-omni', 'Omni-Finality Necessity Proof', 200, 260, 'philosophy', 'item', 220, 40),
  node('phil-math-truth', 'The Mathematics of Truth Transitions', 200, 320, 'philosophy', 'item', 260, 40),

  // === UTILITY (Top - Green) ===
  node('util-root', 'Utility', 500, 50, 'utility', 'concept-zone', 80, 40),

  // TodoAI cluster
  node('util-todoai', 'TodoAI', 300, 100, 'utility'),
  node('util-todoist-mcp', 'Todoist-MCP', 200, 160, 'utility', 'item'),
  node('util-todoist-notepad', 'Todoist-Notepad', 300, 160, 'utility', 'item'),
  node('util-tai-os', 'TAI-OS', 400, 160, 'utility', 'item'),
  node('util-tai-protocol', 'TAI-Protocol', 350, 220, 'utility', 'item'),
  node('util-tai-runtime', 'TAI-Runtime', 450, 220, 'utility', 'item'),
  node('util-tai-agents', 'TAI-Agents', 350, 280, 'utility', 'item'),
  node('util-tai-sdk', 'TAI-SDK', 450, 280, 'utility', 'item'),

  // DazzleProj cluster
  node('util-dazzle', 'DazzleProj', 700, 100, 'utility'),
  node('util-dazzle-lib', 'DazzleLib', 620, 160, 'utility', 'item'),
  node('util-dazzle-nodes', 'DazzleNodes', 720, 160, 'utility', 'item'),
  node('util-dazzle-tools', 'DazzleTools', 820, 160, 'utility', 'item'),
  node('util-dazzle-ml', 'DazzleML', 720, 220, 'utility', 'item'),
  node('util-git-repokit', 'git-repokit', 920, 160, 'utility', 'item'),
  node('util-filekit', 'filekit', 620, 220, 'utility', 'item'),
  node('util-tree-lib', 'tree-lib', 720, 280, 'utility', 'item'),
  node('util-unctools', 'unctools', 820, 220, 'utility', 'item'),

  // Relinker cluster
  node('util-relinker', 'Relinker', 900, 350, 'utility'),
  node('util-tvs', 'TVS', 820, 410, 'utility', 'item'),
  node('util-blockchain', 'Blockchain/Data layer', 920, 410, 'utility', 'item'),

  // Abzaar cluster
  node('util-abzaar', 'Abzaar', 700, 350, 'utility'),
  node('util-xts-sb', "Xt's SB", 620, 410, 'utility', 'item'),
  node('util-strl', 'STRL', 700, 410, 'utility', 'item'),
  node('util-sigsno', 'SIGSNO', 700, 470, 'utility', 'item'),
  node('util-bittime', 'BitTime', 780, 470, 'utility', 'item'),

  // === MARKETING (Right - Blue) ===
  node('mkt-root', 'Marketing', 900, 300, 'marketing', 'concept-zone', 100, 40),

  // Books
  node('mkt-sh-books', 'SH Books', 950, 360, 'marketing'),
  node('mkt-uolp', 'Universe of Latent Possibility', 1050, 420, 'marketing', 'item', 220, 40),

  // Music
  node('mkt-music', 'Music Projects', 950, 500, 'marketing'),
  node('mkt-cozy-crime', 'CozyCrime', 1050, 540, 'marketing', 'item'),
  node('mkt-wos', 'WoS', 1050, 580, 'marketing', 'item'),
  node('mkt-beginning', 'In The Beginning...', 1150, 580, 'marketing', 'item', 160, 40),
  node('mkt-cold-within', 'Cold Within', 1150, 620, 'marketing', 'item'),

  // Games
  node('mkt-avernus', 'Avernus Cube (ck mod)', 950, 680, 'marketing', 'item', 180, 40),
  node('mkt-macydek', 'MacyDek', 950, 740, 'marketing', 'item'),
  node('mkt-videos', 'Online videos', 950, 800, 'marketing', 'item'),
  node('mkt-elite', 'Elite,NMS,SC org puzzles', 1100, 680, 'marketing', 'item', 200, 40),
  node('mkt-edapi', 'EDApiTool', 1200, 740, 'marketing', 'item'),
  node('mkt-mmo', 'Everything MMO', 1100, 800, 'marketing', 'item'),

  // === PERSONAL (Top/Above - Purple) ===
  node('pers-root', 'Personal', 500, -100, 'personal', 'concept-zone', 80, 40),
  node('pers-house', 'House', 400, -40, 'personal', 'item'),
  node('pers-gprojects', 'G-projects', 500, -40, 'personal'),
  node('pers-ireland', 'Ireland', 580, 0, 'personal', 'item'),
  node('pers-kids', 'Kids', 600, -40, 'personal', 'item'),
  node('pers-math', 'Math degree', 350, -160, 'personal'),
  node('pers-diffeq', 'diff-eq', 430, -200, 'personal', 'item'),
  node('pers-ai-edu', 'AI education', 350, -240, 'personal'),
  node('pers-online-course', 'online course', 280, -300, 'personal', 'item'),
  node('pers-papers', 'understand new papers', 450, -300, 'personal', 'item', 180, 40),

  // === ZeroMeld cluster (Value adjacent) ===
  node('zeromeld', 'ZeroMeld', 650, 350, 'value'),
  node('zm-sync', 'ZMSync (Reddit-Slack)', 700, 410, 'value', 'item', 180, 40),
  node('zm-view', 'ZMView (Reddit-Slack-Django)', 700, 470, 'value', 'item', 220, 40),
  node('zm-orch', 'ZMOrch', 700, 530, 'value', 'item'),
  node('validateme', 'ValidateMe', 650, 590, 'value', 'item'),

  // Invaryon
  node('invaryon', 'Invaryon', 750, 300, 'value', 'item'),
];

// =============================================================================
// EDGES
// =============================================================================

const edges: PUVMEdge[] = [
  // Value connections
  edge('e-jd-crossover', 'value-jd', 'value-crossover', 'parent-child'),
  edge('e-crossover-5225', 'value-crossover', 'value-5225', 'parent-child'),

  // Philosophy hierarchy
  edge('e-phil-spcr', 'phil-root', 'phil-spcr', 'parent-child'),
  edge('e-phil-puvm', 'phil-root', 'phil-puvm', 'parent-child'),
  edge('e-phil-zeroag', 'phil-root', 'phil-zeroag', 'parent-child'),
  edge('e-phil-sh', 'phil-root', 'phil-sh', 'parent-child'),
  edge('e-phil-trilemma', 'phil-root', 'phil-trilemma', 'parent-child'),
  edge('e-zeroag-grouping', 'phil-zeroag', 'phil-grouping', 'parent-child'),
  edge('e-phil-primes', 'phil-root', 'phil-primes', 'parent-child'),
  edge('e-primes-sum', 'phil-primes', 'phil-prime-sum', 'parent-child'),

  // Philosophy crossover connections
  edge('e-crossover-alchemist', 'value-crossover', 'phil-alchemist', 'weak'),
  edge('e-crossover-omni', 'value-crossover', 'phil-omni', 'weak'),
  edge('e-crossover-math', 'value-crossover', 'phil-math-truth', 'weak'),

  // TodoAI hierarchy
  edge('e-util-todoai', 'util-root', 'util-todoai', 'parent-child'),
  edge('e-todoai-mcp', 'util-todoai', 'util-todoist-mcp', 'parent-child'),
  edge('e-todoai-notepad', 'util-todoai', 'util-todoist-notepad', 'parent-child'),
  edge('e-todoai-taios', 'util-todoai', 'util-tai-os', 'parent-child'),
  edge('e-taios-protocol', 'util-tai-os', 'util-tai-protocol', 'parent-child'),
  edge('e-taios-runtime', 'util-tai-os', 'util-tai-runtime', 'parent-child'),
  edge('e-taios-agents', 'util-tai-os', 'util-tai-agents', 'parent-child'),
  edge('e-taios-sdk', 'util-tai-os', 'util-tai-sdk', 'parent-child'),

  // DazzleProj hierarchy
  edge('e-util-dazzle', 'util-root', 'util-dazzle', 'parent-child'),
  edge('e-dazzle-lib', 'util-dazzle', 'util-dazzle-lib', 'parent-child'),
  edge('e-dazzle-nodes', 'util-dazzle', 'util-dazzle-nodes', 'parent-child'),
  edge('e-dazzle-tools', 'util-dazzle', 'util-dazzle-tools', 'parent-child'),
  edge('e-dazzle-ml', 'util-dazzle', 'util-dazzle-ml', 'parent-child'),
  edge('e-tools-repokit', 'util-dazzle-tools', 'util-git-repokit', 'parent-child'),
  edge('e-lib-filekit', 'util-dazzle-lib', 'util-filekit', 'parent-child'),
  edge('e-lib-treelib', 'util-dazzle-lib', 'util-tree-lib', 'parent-child'),
  edge('e-nodes-unctools', 'util-dazzle-nodes', 'util-unctools', 'parent-child'),

  // Relinker
  edge('e-util-relinker', 'util-root', 'util-relinker', 'parent-child'),
  edge('e-relinker-tvs', 'util-relinker', 'util-tvs', 'cosubstantial'),
  edge('e-relinker-blockchain', 'util-relinker', 'util-blockchain', 'parent-child'),

  // Abzaar
  edge('e-util-abzaar', 'util-root', 'util-abzaar', 'parent-child'),
  edge('e-abzaar-xtsb', 'util-abzaar', 'util-xts-sb', 'parent-child'),
  edge('e-abzaar-strl', 'util-abzaar', 'util-strl', 'parent-child'),
  edge('e-abzaar-sigsno', 'util-abzaar', 'util-sigsno', 'parent-child'),
  edge('e-sigsno-bittime', 'util-sigsno', 'util-bittime', 'parent-child'),

  // Marketing hierarchy
  edge('e-mkt-books', 'mkt-root', 'mkt-sh-books', 'parent-child'),
  edge('e-books-uolp', 'mkt-sh-books', 'mkt-uolp', 'parent-child'),
  edge('e-mkt-music', 'mkt-root', 'mkt-music', 'parent-child'),
  edge('e-music-cozy', 'mkt-music', 'mkt-cozy-crime', 'parent-child'),
  edge('e-music-wos', 'mkt-music', 'mkt-wos', 'parent-child'),
  edge('e-wos-beginning', 'mkt-wos', 'mkt-beginning', 'parent-child'),
  edge('e-wos-cold', 'mkt-wos', 'mkt-cold-within', 'parent-child'),
  edge('e-mkt-avernus', 'mkt-root', 'mkt-avernus', 'parent-child'),
  edge('e-mkt-macydek', 'mkt-root', 'mkt-macydek', 'parent-child'),
  edge('e-mkt-videos', 'mkt-root', 'mkt-videos', 'parent-child'),
  edge('e-mkt-elite', 'mkt-root', 'mkt-elite', 'parent-child'),
  edge('e-elite-edapi', 'mkt-elite', 'mkt-edapi', 'parent-child'),
  edge('e-mkt-mmo', 'mkt-root', 'mkt-mmo', 'parent-child'),

  // Personal hierarchy
  edge('e-pers-house', 'pers-root', 'pers-house', 'parent-child'),
  edge('e-pers-gproj', 'pers-root', 'pers-gprojects', 'parent-child'),
  edge('e-gproj-ireland', 'pers-gprojects', 'pers-ireland', 'parent-child'),
  edge('e-pers-kids', 'pers-root', 'pers-kids', 'parent-child'),
  edge('e-pers-math', 'pers-root', 'pers-math', 'parent-child'),
  edge('e-math-diffeq', 'pers-math', 'pers-diffeq', 'parent-child'),
  edge('e-pers-ai', 'pers-root', 'pers-ai-edu', 'parent-child'),
  edge('e-ai-course', 'pers-ai-edu', 'pers-online-course', 'parent-child'),
  edge('e-ai-papers', 'pers-ai-edu', 'pers-papers', 'parent-child'),

  // ZeroMeld cluster
  edge('e-5225-zeromeld', 'value-5225', 'zeromeld', 'parent-child'),
  edge('e-zeromeld-sync', 'zeromeld', 'zm-sync', 'parent-child'),
  edge('e-zeromeld-view', 'zeromeld', 'zm-view', 'parent-child'),
  edge('e-zeromeld-orch', 'zeromeld', 'zm-orch', 'parent-child'),
  edge('e-zeromeld-validate', 'zeromeld', 'validateme', 'parent-child'),
  edge('e-5225-invaryon', 'value-5225', 'invaryon', 'parent-child'),

  // Cross-zone connections (cosubstantial/weak)
  edge('e-phil-value', 'phil-root', 'value-crossover', 'cosubstantial'),
  edge('e-util-value', 'util-root', 'value-crossover', 'cosubstantial'),
  edge('e-mkt-value', 'mkt-root', 'value-crossover', 'cosubstantial'),
  edge('e-pers-jd', 'pers-root', 'value-jd', 'cosubstantial'),
];

// =============================================================================
// EXPORT TEST CANVAS
// =============================================================================

export const testCanvas: PUVMCanvas = {
  id: 'test-puvm-canvas',
  name: 'PUVM Life Architecture',
  version: '1.0.0',
  nodes,
  edges,
  views: [],
  metadata: {
    valueCenterId: 'value-crossover',
    zones: {
      philosophy: { x: 0, y: 150, width: 400, height: 650 },
      utility: { x: 150, y: -50, width: 850, height: 400 },
      value: { x: 400, y: 200, width: 400, height: 450 },
      marketing: { x: 850, y: 250, width: 400, height: 600 },
      personal: { x: 250, y: -350, width: 450, height: 300 },
    },
  },
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export default testCanvas;
