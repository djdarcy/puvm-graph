# DEV WORKFLOW PROCESS: Project Scaffold & Technology Selection

**Date**: 2026-01-17
**Type**: Implementation Planning
**Methodology**: DEV WORKFLOW PROCESS
**Priority**: High
**Project Location**: `C:\code\obsidian-mindmap\local`
**Related Documents**:
- `C:\code\obsidian-mindmap\private\claude\2026-01-17__14-45-33__puvm-cognitive-graph-refined-design.md`
- `C:\code\obsidian-mindmap\private\claude\2026-01-14__07-44-14__obsidian-mindmap-plugin-implementation-plan.md`

---

## User's Verbatim Message Context

```
Yes let's talk about how we would setup the project scaffold. We should do all our work in `C:\code\obsidian-mindmap\local` are we making our software tool in TypeScript, JS, Python, Dart/Flutter, something else and is our configuration in `C:\code\obsidian-mindmap\local` sufficient for the initial code? Note we should start placing our actual work on the project in `C:\code\obsidian-mindmap\local\private\claude`. IT would be nice if our tool worked on mobile platforms too, but if we can do this in a browser I suppose that's sufficient so long as the system is performant.
```

---

## 1. Problem Analysis & Implementation Planning (SPCR: Story)

### Current State

The project directory `C:\code\obsidian-mindmap\local` exists with a basic repokit structure:
```
C:\code\obsidian-mindmap\local\
├── .git/           # Git repository initialized
├── config/         # Empty
├── docs/           # Empty
├── scripts/        # Empty
├── tests/          # Empty
├── private/        # For claude dev docs
└── README.md       # Template placeholder
```

### Requirements Summary

1. **Platform targets**: Desktop (Windows, macOS, Linux) + Mobile (iOS, Android) or Browser
2. **Core functionality**: PUVM-structured graph visualization with custom rendering
3. **Performance**: Must handle 100+ nodes smoothly
4. **Offline capability**: Should work without internet
5. **Integration path**: Future connection to Obsidian vault and Todoist

### Key Decision: Obsidian Plugin vs. Standalone App

The previous design assumed an Obsidian plugin. However, the user's question opens up a broader consideration:

| Approach | Mobile Support | Obsidian Required | Development Complexity |
|----------|---------------|-------------------|------------------------|
| Obsidian Plugin | Via Obsidian mobile app | Yes | Medium |
| Standalone Web App (PWA) | Browser on any device | No | Medium |
| Tauri Desktop + Mobile | Native apps | No | Higher |
| Electron App | Desktop only | No | Medium |
| Flutter/Dart | Native mobile + desktop | No | Higher |

---

## 2. Considerations Analysis (SPCR: Puzzle)

### Technology Options Evaluated

#### Option A: Obsidian Plugin (TypeScript)

**What it is**: TypeScript plugin running inside Obsidian's Electron shell.

**Pros**:
- Direct access to Obsidian vault (files, folders, links)
- Existing mobile app (iOS/Android) supports plugins
- Plugin ecosystem and community
- Canvas JSON format compatibility
- No separate app to maintain

**Cons**:
- Requires Obsidian installation
- Plugin API partially undocumented
- Canvas API limitations (edge styles, custom nodes)
- Constrained to Obsidian's rendering pipeline
- Mobile plugin support can be buggy

**Edge Cases**:
- Obsidian mobile has performance constraints
- Plugin updates require Obsidian restart
- Canvas API may change between versions

**Files Affected**:
```
local/
├── src/
│   ├── main.ts              # Plugin entry
│   ├── views/               # Custom views
│   └── ...
├── manifest.json            # Obsidian plugin manifest
├── package.json
├── tsconfig.json
└── styles.css
```

#### Option B: Standalone PWA (TypeScript + React + D3.js)

**What it is**: Progressive Web App that runs in any modern browser, installable on desktop/mobile.

**Pros**:
- Works on ANY device with a browser
- No app store approval needed
- Offline capable via Service Worker
- Full control over rendering (D3.js)
- Can still integrate with Obsidian via file system (desktop) or API
- Easier to develop and iterate
- Single codebase for all platforms

**Cons**:
- No native file system access on mobile (must export/import)
- PWA support varies by browser/OS
- iOS Safari has PWA limitations
- Separate from Obsidian (manual integration)

**Edge Cases**:
- iOS limits PWA storage to ~50MB
- Some mobile browsers don't support Service Workers well
- File system access API is desktop-only

**Files Affected**:
```
local/
├── src/
│   ├── index.tsx            # React entry
│   ├── App.tsx              # Main component
│   ├── components/
│   │   ├── GraphView.tsx    # D3 graph
│   │   └── ...
│   ├── stores/              # State management
│   └── workers/             # Service worker
├── public/
│   ├── manifest.json        # PWA manifest
│   └── sw.js                # Service worker
├── package.json
├── tsconfig.json
├── vite.config.ts           # Or similar bundler
└── index.html
```

#### Option C: Tauri App (TypeScript + Rust)

**What it is**: Native desktop/mobile app using web frontend with Rust backend.

**Pros**:
- Tiny bundle size (~2-10MB vs Electron's ~85MB)
- Native performance
- True cross-platform: Windows, macOS, Linux, iOS, Android (Tauri 2.0)
- Full file system access
- Better security than Electron
- Can embed as Obsidian-like experience

**Cons**:
- Requires Rust knowledge for native features
- Smaller ecosystem than Electron
- WebView inconsistencies across platforms
- More complex build pipeline
- Tauri 2.0 mobile is newer, less battle-tested

**Edge Cases**:
- Different WebView engines per platform (Safari on macOS/iOS, WebView2 on Windows)
- Mobile support requires Xcode/Android Studio setup

**Files Affected**:
```
local/
├── src/                     # TypeScript frontend
│   ├── main.tsx
│   └── ...
├── src-tauri/               # Rust backend
│   ├── src/
│   │   └── main.rs
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

#### Option D: Flutter/Dart

**What it is**: Google's cross-platform UI framework.

**Pros**:
- True native performance on mobile
- Single codebase for iOS, Android, Web, Desktop
- Rich widget library
- Hot reload for fast development

**Cons**:
- Different language (Dart) - learning curve
- Less ecosystem for graph visualization
- Would need to port any existing JS/TS code
- Obsidian integration would be complex

**Edge Cases**:
- Web support is "stable" but less mature than native
- Large bundle sizes for web

**Verdict**: Not recommended - Dart is a departure from existing skills and ecosystem.

#### Option E: Electron App

**What it is**: Desktop app using Chromium + Node.js.

**Pros**:
- Mature, well-documented
- VS Code, Slack, Discord prove it works
- Full Node.js access
- Same stack as Obsidian itself

**Cons**:
- No mobile support
- Large bundle size (~85-150MB)
- High memory usage
- Security concerns with Node.js access

**Verdict**: Not recommended - no mobile support, large footprint.

### Platform Comparison Matrix

| Criterion | Obsidian Plugin | PWA | Tauri | Flutter | Electron |
|-----------|-----------------|-----|-------|---------|----------|
| **Desktop** | ✅ (via Obsidian) | ✅ | ✅ | ✅ | ✅ |
| **Mobile** | ⚠️ (limited) | ✅ (browser) | ✅ (Tauri 2.0) | ✅ | ❌ |
| **Offline** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Bundle Size** | N/A | ~1-5MB | ~2-10MB | ~15-30MB | ~85-150MB |
| **Performance** | Good | Good | Excellent | Excellent | Good |
| **Development Speed** | Fast | Fast | Medium | Medium | Fast |
| **TypeScript** | ✅ | ✅ | ✅ | ❌ (Dart) | ✅ |
| **D3.js Support** | ✅ | ✅ | ✅ | ⚠️ | ✅ |
| **File System Access** | ✅ | ⚠️ (desktop only) | ✅ | ✅ | ✅ |
| **Obsidian Integration** | Native | Manual | Manual | Manual | Manual |
| **Learning Curve** | Low | Low | Medium (Rust) | High (Dart) | Low |

### Known Unknowns

1. **Obsidian mobile plugin stability** - How well do custom view plugins work on iOS/Android?
2. **Tauri 2.0 mobile maturity** - Is it production-ready for complex UIs?
3. **PWA iOS limitations** - Will Safari restrictions impact functionality?
4. **Graph performance at scale** - How do each handle 500+ nodes with complex edges?

### Possible Unknown Unknowns

1. App store policies if distributing native apps
2. WebView differences affecting D3.js rendering
3. Touch gesture handling differences across platforms
4. Sync/conflict resolution if data stored locally on multiple devices

---

## 3. Solutions Evaluation (SPCR: Content)

### Solution A: Obsidian Plugin First

**Strategy**: Build as Obsidian plugin, leverage existing ecosystem.

**Implementation**:
- TypeScript plugin with custom view
- D3.js for graph rendering
- Canvas JSON for storage (compatibility)
- Mobile via Obsidian mobile app

**Strengths**:
- Fastest path to Obsidian integration
- Existing mobile distribution
- Familiar to Obsidian users

**Weaknesses**:
- Locked to Obsidian
- Mobile plugin performance concerns
- Canvas API constraints

**Future Considerations**:
- If Obsidian mobile plugins prove problematic, would need rewrite
- Canvas API changes could break functionality

**Adjacent Systems Impact**:
- Direct integration with Obsidian vault
- Can leverage existing Obsidian-Todoist plugins

### Solution B: PWA First, Obsidian Integration Later (Recommended)

**Strategy**: Build standalone PWA, add Obsidian integration as optional feature.

**Implementation**:
- React + TypeScript + D3.js
- IndexedDB for local storage
- Service Worker for offline
- File System Access API for desktop file operations
- Export/import for mobile data portability
- Optional Obsidian vault folder integration (desktop)

**Strengths**:
- Platform independent
- Full control over rendering
- Works immediately in any browser
- Can be "installed" on desktop/mobile as PWA
- Easier to develop and test
- Can still integrate with Obsidian folder structure

**Weaknesses**:
- No native mobile file system access
- PWA on iOS has storage limits
- Obsidian integration is separate step

**Future Considerations**:
- Can always wrap in Tauri later for native features
- Can create Obsidian plugin as thin wrapper that launches PWA
- Clear upgrade path without rewrite

**Adjacent Systems Impact**:
- Obsidian integration via reading/writing .canvas files to vault folder
- Todoist integration via TodoAI-Todoist MCP (REST calls from PWA)

### Solution C: Tauri Native App

**Strategy**: Build native cross-platform app with Tauri 2.0.

**Implementation**:
- React + TypeScript + D3.js frontend
- Rust backend for file system, performance-critical ops
- Native installers for all platforms

**Strengths**:
- Best performance
- Smallest bundle
- True native on all platforms including mobile
- Full file system access everywhere

**Weaknesses**:
- Rust learning curve
- More complex build/release pipeline
- Tauri mobile is newer
- Longer initial development time

**Future Considerations**:
- Most "future-proof" option
- Can always start with PWA and migrate to Tauri
- Tauri 2.0 will mature over time

**Adjacent Systems Impact**:
- Can directly read/write Obsidian vault
- Can integrate with system services

### Hybrid Strategy: PWA → Tauri Migration Path

**Best of both worlds**:

1. **Phase 1**: Build as PWA (fast iteration, immediate usability)
2. **Phase 2**: Wrap PWA in Tauri for native features (file system, better mobile)
3. **Phase 3**: Optionally create thin Obsidian plugin that embeds or links to app

This approach:
- Minimizes risk (PWA works everywhere immediately)
- Allows learning Tauri/Rust incrementally
- Keeps options open for Obsidian integration
- Frontend code is reusable across all approaches

---

## 4. Synthesis & Recommendation (SPCR: Result + PUVM)

### Recommended Path: PWA First (Solution B) with Tauri Migration Path

**Rationale**:
1. **Fastest to MVP**: PWA runs immediately in browser, no compilation
2. **Full visual control**: D3.js works perfectly in browser
3. **Mobile "good enough"**: Browser-based works on all mobile devices
4. **TypeScript throughout**: No new language to learn
5. **Clear upgrade path**: Can wrap in Tauri later without rewriting
6. **Obsidian optional**: Can integrate with Obsidian vault as folder, not dependency

### Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Language** | TypeScript | Type safety, familiar, excellent tooling |
| **UI Framework** | React 18+ | Component-based, hooks, large ecosystem |
| **Graph Rendering** | D3.js (d3-force) | Flexible, performant, well-documented |
| **State Management** | Zustand or Jotai | Lightweight, TypeScript-friendly |
| **Storage** | IndexedDB (Dexie.js) | Structured local storage, good capacity |
| **Offline** | Service Worker (Workbox) | PWA offline capability |
| **Styling** | Tailwind CSS | Rapid development, consistent |
| **Build** | Vite | Fast, modern, excellent DX |
| **Testing** | Vitest + Playwright | Unit + E2E testing |

### Project Structure

```
C:\code\obsidian-mindmap\local\
├── private/
│   └── claude/                    # Dev workflow docs (this file)
├── src/
│   ├── main.tsx                   # React entry point
│   ├── App.tsx                    # Root component
│   ├── components/
│   │   ├── graph/
│   │   │   ├── GraphView.tsx      # Main graph canvas
│   │   │   ├── NodeRenderer.tsx   # Node components
│   │   │   ├── EdgeRenderer.tsx   # Edge components (styled)
│   │   │   └── ZoneRenderer.tsx   # Concept zone boundaries
│   │   ├── ui/
│   │   │   ├── Toolbar.tsx        # Commands toolbar
│   │   │   ├── ViewSwitcher.tsx   # Layout view management
│   │   │   └── PropertyPanel.tsx  # Node/edge properties
│   │   └── modals/
│   │       ├── NodeEditor.tsx     # Edit node details
│   │       └── EdgeTypeSelector.tsx
│   ├── stores/
│   │   ├── graphStore.ts          # Graph data state
│   │   ├── viewStore.ts           # Current view/layout state
│   │   └── settingsStore.ts       # User preferences
│   ├── models/
│   │   ├── Node.ts                # Node data types
│   │   ├── Edge.ts                # Edge data types
│   │   ├── View.ts                # Layout snapshot types
│   │   └── Canvas.ts              # Canvas-compatible format
│   ├── services/
│   │   ├── storage.ts             # IndexedDB operations
│   │   ├── fileExport.ts          # Export to .canvas JSON
│   │   ├── fileImport.ts          # Import from .canvas JSON
│   │   └── obsidianSync.ts        # Optional vault folder sync
│   ├── utils/
│   │   ├── geometry.ts            # Position calculations
│   │   ├── layout.ts              # Auto-layout algorithms
│   │   └── puvm.ts                # PUVM-specific helpers
│   └── workers/
│       └── sw.ts                  # Service worker
├── public/
│   ├── manifest.json              # PWA manifest
│   ├── icons/                     # App icons
│   └── index.html
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/                          # User documentation
├── scripts/                       # Build/dev scripts
├── config/                        # Environment configs
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

### Configuration Files Needed

**package.json** (key dependencies):
```json
{
  "name": "puvm-graph",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "d3": "^7.9.0",
    "d3-force": "^3.0.0",
    "zustand": "^4.5.0",
    "dexie": "^4.0.0",
    "dexie-react-hooks": "^1.1.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/d3": "^7.4.0",
    "typescript": "^5.4.0",
    "vite": "^5.4.0",
    "vite-plugin-pwa": "^0.20.0",
    "@vitejs/plugin-react": "^4.3.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "vitest": "^2.0.0",
    "playwright": "^1.45.0"
  }
}
```

**tsconfig.json**:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules"]
}
```

**vite.config.ts**:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'PUVM Graph',
        short_name: 'PUVMGraph',
        theme_color: '#1a1a2e',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  }
});
```

### PUVM Summary

| Philosophy | Utility | Value | Marketing |
|------------|---------|-------|-----------|
| PWA-first: platform-agnostic, web standards, progressive enhancement | Enables PUVM cognitive mapping on any device; integrates with existing tools via open formats | Central goal: visualize life's work architecture with minimal friction | Instantly accessible via URL; shareable; no install required |

---

## 5. Implementation Plan

### Phase 0: Scaffold (This Session, Pending Approval)

1. Initialize npm project with dependencies
2. Configure Vite, TypeScript, Tailwind
3. Create directory structure
4. Basic React app shell
5. PWA manifest and service worker setup

### Phase 1: Core Graph (MVP-0)

1. D3.js force-directed graph rendering
2. Node CRUD operations
3. Edge creation with type selection
4. Manual drag positioning
5. IndexedDB persistence

### Phase 2: PUVM Features (MVP-1)

1. Concept zone boundaries
2. Zone-aware coloring (P/U/V/M)
3. Multiple edge visual styles
4. Collapse/expand for hierarchies

### Phase 3: View Management (MVP-2)

1. Layout snapshots
2. View switching
3. Auto-layout (PUVM-aware)
4. Priority view toggle

### Phase 4: Integration (MVP-3)

1. Export/import .canvas JSON
2. Obsidian vault folder sync (desktop)
3. Todoist API integration

---

## 6. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| D3.js learning curve | Use react-d3-graph or similar wrapper initially |
| PWA iOS limitations | Test early on iOS Safari; design for graceful degradation |
| Performance with many nodes | Use canvas rendering (not SVG) for 100+ nodes |
| IndexedDB capacity | Implement data export/backup from day one |
| Scope creep | Strict MVP phases; defer Obsidian/Todoist integration |

---

## 7. Next Steps (Pending Approval)

1. **Approve technology stack**: TypeScript + React + D3.js + PWA
2. **Approve project structure**: As outlined above
3. **Execute Phase 0**: Create scaffold with all config files
4. **Begin Phase 1**: Basic graph rendering

---

## 8. References

- [D3.js Getting Started](https://d3js.org/getting-started)
- [react-d3-graph](https://github.com/danielcaldas/react-d3-graph)
- [Vite PWA Plugin](https://vite-plugin-pwa.netlify.app/)
- [Tauri vs Electron Comparison](https://www.gethopp.app/blog/tauri-vs-electron)
- [Obsidian Plugin Developer Documentation](https://docs.obsidian.md/Reference/TypeScript+API/Plugin)
- [Dexie.js (IndexedDB)](https://dexie.org/)

---

**Status**: Awaiting approval to proceed with Phase 0 scaffold creation.
