# Full Postmortem: Git Private Branch Management System - Complete Implementation

## Header Information
- **Date**: 2026-01-20
- **Source Control IDs**:
  - `fd7eced` - Initial commit (with leaked data)
  - `71b69b6` - Branch management system added
  - `8011466` - Stash-based approach implemented
  - `a0cbeee` - Shell wrapper added (private)
  - `e71b25f` - Shell wrapper added (main, on GitHub)
- **Type**: Full Implementation & Security Remediation
- **Methodology**: DEV WORKFLOW PROCESS
- **Priority**: High
- **Project**: PUVM Graph (obsidian-mindmap)
- **Location**: `C:\code\obsidian-mindmap\local\`

---

## User's Verbatim Message Context

**Initial Bug Report & Request (from earlier session):**
```
The bugs that need to be fixed:
- Node hover causes the node to jump on a diagonal from top left to it's location
- There is no way to click on the canvas and add a node
- When editing the type and zone in property panel the changes aren't working
- Need a button for "Load Test Data"
```

**Branch Management Requirement:**
```
We want to make sure when we create the github project using gh that we create a
separate branch that does NOT include any private information like our personal
projects like git-repokit / etc. So we'll need to segregate out what's
personal/private between branches (normally we use a naming structure for our
branches of main/dev/private). The 'main/dev' branch are public-facing and never
have any private details.
```

**Data Sensitivity Clarification:**
```
The leaked-data IS sensitive from the "testData.ts", but we should make a duplicate
of the OLD testData.ts that we use locally as perhaps "testData-private.ts" and the
generic one that we release on Github. We want to commit our "testData-private.ts"
in the private branch but it should never touch the main/dev branches.
```

**Shell Wrapper Request:**
```
Is there a way to override "git switch" so we don't use that by mistake when we
really mean "git-private-switch"? Perhaps as an alias or something else?
```

**Final Session Notes:**
```
Great job. Let's document what we've done and how we did it. After that, now does
our private version still use our private dataset or is it using the public dataset?
We want to make it possible to load our private for our private testing. Also we
should setup playwright so you can see what the render of the interface looks like
without me having to share screenshots...
```

---

## Problem Statement

### Original Goal
Build a PUVM (Philosophy-Utility-Value-Marketing) cognitive graph visualization PWA, with proper branch management to separate private data (personal project names, development notes) from public releases.

### The Security Issue
The initial commit (`fd7eced`) was pushed to GitHub with private data:
- `src/data/testData.ts` contained personal project names: TodoAI, SPCR, PUVM, 5225, DazzleProj, git-repokit, etc.
- This was pushed to both `main` and `private` branches on the public GitHub repo
- The data was considered sensitive by the user

### Success Criteria
1. ✅ Private data never appears in public branch history
2. ✅ Private files exist locally for development on all branches
3. ✅ Branch switching preserves local edits to private files
4. ✅ Pre-commit hooks block accidental commits of private files to public branches
5. ✅ Clean GitHub history with no leaked data
6. ✅ `git switch` automatically uses safe switching when `.gitprivate` exists

---

## Root Cause Analysis

### Why the Leak Happened
1. **Premature push**: Code was pushed before establishing proper branch structure
2. **No pre-commit protection**: Hooks weren't in place to block private content
3. **Single branch workflow**: Both branches pointed to same commit with private data

### Why Standard Git Doesn't Solve This
1. `.gitignore` only affects untracked files - doesn't help with files tracked in one branch but not another
2. `git stash` has timing issues with post-checkout hooks
3. Branch switching deletes files that are tracked in source but not destination

---

## Solution Journey

### Phase 1: Initial Approach - Temp Copy (Failed)
**Approach**: Copy private files to temp directory, switch branches, copy back.

**Problem Discovered**: This blindly overwrites files, losing any upstream changes that might have been made to the private branch. No conflict detection.

**User's Insight**:
> "During the 'git stash pop' there SHOULD potentially be a conflict if there are
> differences. Which is EXACTLY what we want to detect... git is powerful."

### Phase 2: Stash-Based Approach (Success)
**Approach**:
- Use `git stash` for tracked files (enables proper merge conflict detection)
- Use temp copy only for untracked files (git stash can't handle these)

**Key Discovery**: When switching from `private` (file tracked) to `main` (file untracked):
1. Git stash saves our changes
2. Git switch runs, post-checkout hook may restore file
3. Git stash pop creates "modify/delete" conflict (expected!)
4. Script auto-resolves expected conflicts, surfaces real ones

### Phase 3: Shell Wrapper (Enhancement)
**Problem**: User might accidentally use `git switch` instead of `git-private-switch`

**Solution**: Shell function that intercepts `git switch` and `git checkout`, routing through our script when `.gitprivate` exists.

**Testing**: Created mock `.bashrc`, verified:
- Original content preserved
- Wrapper appended correctly
- Idempotent (won't duplicate on re-run)

---

## Implementation Details

### Files Created/Modified

| File | Purpose | Branch |
|------|---------|--------|
| `.gitprivate` | Define private file patterns | Both |
| `scripts/git-private-switch` | Safe branch switching | Both |
| `scripts/hooks/post-checkout` | Restore files on public branches | Both |
| `scripts/hooks/pre-commit` | Block private commits | Both |
| `scripts/install-hooks.sh` | Hook + wrapper installation | Both |
| `src/data/testData-private.ts` | Personal project data | Private only |
| `src/data/testData.ts` | Sanitized generic data | Both |
| `private/claude/*.md` | Development documentation | Private only |

### .gitprivate Content
```gitignore
# .gitprivate - Files that should only be tracked on private branch
CLAUDE.md
private/
src/data/testData-private.ts
```

### git-private-switch Key Logic (Stash-Based)
```bash
# For TRACKED files with modifications - use git stash
if [ ${#MODIFIED_TRACKED[@]} -gt 0 ]; then
    git stash push -m "git-private-switch: $CURRENT_BRANCH -> $TARGET_BRANCH" -- "${MODIFIED_TRACKED[@]}"
    STASH_CREATED=true
fi

# For UNTRACKED files - use temp copy (stash can't handle these)
if [ ${#UNTRACKED_FILES[@]} -gt 0 ]; then
    TEMP_DIR=$(mktemp -d)
    for f in "${UNTRACKED_FILES[@]}"; do
        cp "$REPO_ROOT/$f" "$TEMP_DIR/$f"
        rm -rf "$REPO_ROOT/$f"
    done
fi

# Switch branches
git switch "$TARGET_BRANCH"

# Restore untracked from temp
# Apply stash - handle expected modify/delete conflicts
if git stash pop; then
    echo "Stash applied cleanly"
else
    # Auto-resolve expected conflicts (tracked->untracked)
    # Surface real conflicts for manual resolution
fi
```

### Shell Wrapper Function
```bash
git() {
    if [[ "$1" == "switch" || "$1" == "checkout" ]]; then
        if [[ -f ".gitprivate" ]]; then
            local script="" repo_root=$(command git rev-parse --show-toplevel 2>/dev/null)
            for loc in "./git-private-switch" "./scripts/git-private-switch" \
                       "$repo_root/git-private-switch" "$repo_root/scripts/git-private-switch"; do
                [[ -f "$loc" ]] && script="$loc" && break
            done
            [[ -n "$script" ]] && { shift; bash "$script" "$@"; return; }
        fi
    fi
    command git "$@"
}
```

---

## Testing & Validation

### Test Repository: `C:\code\git-priv-pub-test`

| Test Case | Expected | Actual | Status |
|-----------|----------|--------|--------|
| Edit private file on `private` branch | File modified | ✅ | Pass |
| Switch to `main` with uncommitted edits | Edits preserved via stash | ✅ | Pass |
| Switch back to `private` | Edits still there | ✅ | Pass |
| Try to commit private file on `main` | BLOCKED by pre-commit | ✅ | Pass |
| File always exists locally | Yes | ✅ | Pass |
| Shell wrapper intercepts `git switch` | Uses git-private-switch | ✅ | Pass |
| Install wrapper twice | No duplicate in bashrc | ✅ | Pass |
| Upstream changes + local edits | Conflict detected | ✅ | Pass |

### Commands Used for Testing
```bash
# Test stash-based switching
cd C:/code/git-priv-pub-test
echo "LOCAL EDIT" >> private-data.txt
./git-private-switch main
cat private-data.txt  # Verify edit preserved

# Test shell wrapper
source /tmp/git-wrapper.sh
git switch private    # Should use git-private-switch automatically

# Test idempotency
grep -c "git-private-switch wrapper" /tmp/test-bashrc  # Should be 1
./install-wrapper.sh
grep -c "git-private-switch wrapper" /tmp/test-bashrc  # Still 1
```

---

## Lessons Learned

### What Went Well
1. **Test repo approach**: Creating `git-priv-pub-test` allowed safe experimentation
2. **User's insight on stash**: Recognized that blind copy loses conflict detection
3. **Thorough testing**: Caught idempotency issue before production
4. **Self-documenting code**: Added comprehensive header comments

### What Could Be Improved
1. **Should have established branch structure BEFORE first push**
2. **Initial stash timing concern was misunderstood** - stash DOES work, just needed proper handling
3. **Should have considered shell wrapper earlier** - prevents accidental misuse

### Key Technical Insights
1. Git has no `pre-checkout` hook (only `post-checkout`)
2. `git stash pop` with modify/delete conflict preserves stashed content
3. Idempotency check via marker comment prevents bashrc pollution
4. `command git` bypasses shell function to call real git

### Knowledge Gaps Filled
- `git ls-files --error-unmatch` tests if file is tracked
- `git status --porcelain` gives machine-readable status
- `^DU\|^UD` pattern matches modify/delete conflicts
- Shell functions can intercept commands transparently

---

## Time Analysis

| Phase | Description | Notes |
|-------|-------------|-------|
| Initial branch management research | Explored hooks, existing patterns | |
| Temp-copy approach (later revised) | Initial implementation | |
| User feedback: use git stash | Key insight about conflict detection | |
| Stash-based rewrite | Proper merge handling | |
| Test repo experiments | Validated all scenarios | |
| Shell wrapper implementation | Auto-intercept git switch | |
| Wrapper testing (idempotency) | Verified safe bashrc modification | |
| Documentation | Postmortems, code comments | |

---

## Current State

### Completed
- [x] All new files created and tested
- [x] Clean main branch on GitHub (no private data)
- [x] Private branch local only (not on GitHub)
- [x] Shell wrapper available for transparent usage
- [x] install-hooks.sh offers wrapper installation
- [x] Comprehensive documentation in code headers

### GitHub Repository State
```
GitHub (https://github.com/djdarcy/puvm-graph.git):
├── main branch → e71b25f (clean, public-ready)
└── private branch → DELETED (was leaking data)

Local:
├── main branch → e71b25f
└── private branch → a0cbeee (full content, stays local)
```

---

## Outstanding Issues (for GitHub Issues)

Based on user's final message, these need to be tracked:

1. **Private dataset loading** - App currently uses sanitized testData.ts, need toggle for testData-private.ts
2. **Playwright setup** - Enable automated visual testing without screenshots
3. **README update** - Reflect generic node-based visualization purpose
4. **Node connection UI** - No easy way to attach nodes despite internal support
5. **Node spacing** - Nodes overlap each other
6. **Line update bug** - Connecting lines don't update during drag

---

## PUVM Analysis

| P (Philosophy) | U (Utility) | V (Value) | M (Marketing) |
|----------------|-------------|-----------|---------------|
| Private data belongs in private branches; public repos should be clean | Git hooks + stash + wrapper automate safe branch management | Prevents data leaks while preserving git's conflict detection | Transparent `git switch` interception - just works |

**Intention**: Create a reusable, self-documenting system for managing private vs public content in git repositories. Key innovation: using git's native stash/merge machinery instead of blind file copying, preserving conflict detection while automating the common case.

---

## Files Reference

### Key Files Modified This Session
- `C:\code\obsidian-mindmap\local\scripts\git-private-switch` (lines 1-220)
- `C:\code\obsidian-mindmap\local\scripts\install-hooks.sh` (lines 206-255 added)
- `C:\code\obsidian-mindmap\local\.gitprivate`
- `C:\code\obsidian-mindmap\local\src\data\testData-private.ts`

### Test Files Created
- `C:\code\git-priv-pub-test\git-private-switch`
- `/tmp/test-bashrc` (mock for wrapper testing)
- `/tmp/git-wrapper.sh` (for shell testing)

---

## Commands Reference

```bash
# Create clean orphan branch
git checkout --orphan main-clean
git add .
git reset HEAD -- src/data/testData-private.ts
git commit -m "Initial public commit"
git branch -m main-clean main

# Force push to fix GitHub
git push -f origin main
git push origin --delete private

# Test shell wrapper
source ~/.bashrc
type git  # Should show "git is a function"
git switch main  # Uses git-private-switch automatically

# Install hooks + wrapper
./scripts/install-hooks.sh --with-shell-wrapper
```
