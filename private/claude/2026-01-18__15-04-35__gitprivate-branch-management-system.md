# Git Private Branch Management System

## Header Information
- **Date**: 2026-01-18
- **Type**: Design & Implementation
- **Priority**: High
- **Project**: PUVM Graph (obsidian-mindmap) / git-repokit
- **Location**: `C:\code\obsidian-mindmap\local\`

---

## Problem Statement

### Original Issue
When using a branch structure with `private` and `main/dev` (public) branches, private files (like `testData.ts` containing personal project names) need to:
1. Be tracked in git history on the `private` branch
2. **NOT** be tracked in git history on public branches
3. **ALWAYS** exist locally on disk for development, regardless of current branch
4. Preserve local edits when switching between branches

### The Challenge
Git's default behavior causes problems:
- When switching from `private` (where file is tracked) to `main` (where it's not), git **deletes** the file from disk
- Using `.gitignore` doesn't help - if file is tracked on one branch, switching still causes deletion
- Standard `git stash` doesn't work well with files that don't exist in the target branch

---

## Solution: `.gitprivate` + `git-private-switch`

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    .gitprivate                                  │
│  (Configuration file - exists on ALL branches)                  │
│  Uses same syntax as .gitignore                                 │
│  Lists files that should only be tracked on private branch      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                 git-private-switch <branch>                     │
│                                                                 │
│  1. Read .gitprivate patterns                                   │
│  2. Use git's native pattern matching (--exclude-from)          │
│  3. COPY matching files to temp directory                       │
│  4. DELETE files to avoid git switch conflict                   │
│  5. Execute git switch                                          │
│  6. COPY files back from temp (overwrites post-checkout)        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    post-checkout hook                           │
│                                                                 │
│  Triggered by git switch, runs BEFORE git-private-switch        │
│  completes its restore step.                                    │
│                                                                 │
│  - Only runs on public branches (main, dev, etc.)               │
│  - Restores files from private branch using git show            │
│  - ONLY restores if file doesn't already exist                  │
│    (git-private-switch puts file there first)                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     pre-commit hook                             │
│                                                                 │
│  Prevents accidental commits of private files:                  │
│  - Reads .gitprivate patterns                                   │
│  - Checks staged files against patterns                         │
│  - BLOCKS commit if private files are staged on public branch   │
│  - Allows all commits on private/local branches                 │
└─────────────────────────────────────────────────────────────────┘
```

### Files Created

| File | Purpose | Location |
|------|---------|----------|
| `.gitprivate` | List of private file patterns | Repo root (all branches) |
| `git-private-switch` | Safe branch switching script | `scripts/` |
| `post-checkout` | Restore files on public branches | `scripts/hooks/` |
| `pre-commit` | Block private commits on public | `scripts/hooks/` |
| `install-hooks.sh` | Install hooks to .git/hooks/ | `scripts/` |

---

## Implementation Details

### .gitprivate Format

Uses **identical syntax to .gitignore**:
- `CLAUDE.md` - Exact file match
- `private/` - Directory and all contents
- `src/data/testData.ts` - Specific file path
- `*.secret` - Glob pattern
- `**/debug.log` - Match anywhere in tree
- `!important.txt` - Negation (keep this public)

Example:
```gitignore
# .gitprivate - Files only tracked on private branch
CLAUDE.md
private/
src/data/testData.ts
```

### Why Copy Instead of Stash

**Stash approach failed because:**
1. `git stash` happens before switch
2. `git switch` triggers `post-checkout` hook
3. `post-checkout` restores file from private branch
4. `git stash pop` tries to apply, creates conflict
5. File ends up with wrong content (post-checkout version)

**Copy approach works because:**
1. Copy file to temp (preserving edits)
2. Delete file (no git conflict)
3. `git switch` runs (post-checkout may restore)
4. Copy from temp OVERWRITES post-checkout version
5. File has correct content (our edits)

### Pattern Matching

Uses git's native pattern matching via:
```bash
git ls-files -o --ignored --exclude-from=.gitprivate
git ls-files --cached --ignored --exclude-from=.gitprivate
```

This ensures `.gitprivate` patterns work **identically** to `.gitignore`.

---

## Usage

### Switching Branches
```bash
# Instead of: git switch main
./scripts/git-private-switch main

# Instead of: git checkout private
./scripts/git-private-switch private
```

### Installing Hooks
```bash
./scripts/install-hooks.sh
```

### Testing Patterns
```bash
# See which files match .gitprivate patterns
git ls-files -o --ignored --exclude-from=.gitprivate
```

---

## Testing Results

| Scenario | Expected | Actual |
|----------|----------|--------|
| Edit file on private, switch to main | Edit preserved | ✅ |
| Switch back to private | Edit still there | ✅ |
| Try `git add -f` + commit on main | BLOCKED | ✅ |
| File always exists locally | Yes | ✅ |

---

## Integration with git-repokit

This system should be incorporated into git-repokit as a standard feature:

1. **Template .gitprivate** with common patterns
2. **Hooks** in `scripts/hooks/` directory
3. **install-hooks.sh** that installs all hooks
4. **Documentation** in README about branch management

### Future Enhancements
- [ ] Git alias for `git private-switch` (cleaner than script path)
- [ ] Pre-push hook to double-check no private content leaked
- [ ] Support for `.gitprivate.local` (machine-specific patterns)
- [ ] Integration tests in CI

---

## PUVM Analysis

| P (Philosophy) | U (Utility) | V (Value) | M (Marketing) |
|----------------|-------------|-----------|---------------|
| Private data should never leak to public repos, but developers need local access | Scripts automate safe branch switching with file preservation | Prevents embarrassing data leaks while maintaining development workflow | Simple `.gitprivate` file using familiar gitignore syntax |

**Intention**: Enable safe multi-branch workflows where private data (personal project names, API keys, development notes) stays truly private while remaining accessible for local development.
