# DEV WORKFLOW PROCESS: GitHub Repo Cleanup Strategy

## Header Information
- **Date**: 2026-01-18
- **Type**: Decision Analysis
- **Methodology**: DEV WORKFLOW PROCESS
- **Priority**: High
- **Project**: PUVM Graph (obsidian-mindmap)
- **Location**: `C:\code\obsidian-mindmap\local\`

---

## User's Verbatim Message Context

```
Phase 1 seems reasonable, but we should make sure the main branch is simply a copy
of the private branch. Once we are confident the two branches are identical (and we
haven't lost all our hook changes) we can simply remove the main branch and then use
the cascade-merge-process with our hooks to copy over the files from the private
branch to the new fresh main branch. Then we can recreate the github repo. Though
honestly do we really need to "nuke" the github repo? We could just do a force git
push to overwrite everything on the remote once we make the fixes and wouldn't that
resolve the issue? Then we wouldn't need to recreate the remote perse as just update
everything.
```

---

## 1. Problem Analysis (The Story)

### Background
The PUVM Graph project has a GitHub repository (`djdarcy/puvm-graph`) that was accidentally pushed with private data:
- Original `testData.ts` contained personal project names (TodoAI, SPCR, 5225, DazzleProj, etc.)
- Both `main` and `private` branches currently point to commit `fd7eced` which contains this leaked data
- The sanitized version of `testData.ts` exists in working directory but wasn't committed

### Current State
```
Local Repository:
├── main branch → fd7eced (has leaked data in testData.ts)
├── private branch → fd7eced (same commit)
├── Working directory has:
│   ├── Sanitized testData.ts (uncommitted)
│   ├── New .gitprivate file (uncommitted)
│   ├── New scripts/hooks/* (uncommitted)
│   └── New scripts/git-private-switch (uncommitted)

Remote (GitHub):
├── origin/main → fd7eced (leaked data in history)
└── origin/private → fd7eced (leaked data in history)
```

### Goals
1. Remove leaked private data from public GitHub history
2. Preserve all new work (hooks, scripts, .gitprivate)
3. Establish correct branch structure:
   - `private` branch: tracks everything including personal testData.ts
   - `main` branch: sanitized version, no private content in history
4. Minimize complexity and risk of data loss

---

## 2. Considerations Analysis (The Puzzle)

### Files Affected

| File | Current State | Desired State (private) | Desired State (main) |
|------|---------------|------------------------|---------------------|
| `src/data/testData.ts` | Leaked in fd7eced, sanitized in working dir | Original (personal projects) | Sanitized (generic) |
| `.gitprivate` | New, uncommitted | Tracked | Tracked |
| `scripts/git-private-switch` | New, uncommitted | Tracked | Tracked |
| `scripts/hooks/*` | New, uncommitted | Tracked | Tracked |
| `scripts/install-hooks.sh` | Copied, uncommitted | Tracked | Tracked |
| `CLAUDE.md` | Unknown | Tracked (private only) | Not tracked |
| `private/` | New folder | Tracked (private only) | Not tracked |

### Key Questions

1. **Can force push truly erase history?**
   - Force push replaces refs but doesn't garbage collect
   - Old commits may remain accessible via SHA for ~90 days
   - GitHub may cache/mirror commits

2. **Is the leaked data actually sensitive?**
   - Personal project names (TodoAI, SPCR, etc.)
   - Not credentials or API keys
   - Low security risk, more of a privacy/preference issue

3. **What about GitHub's reflog/caching?**
   - GitHub doesn't expose reflog publicly
   - Force push does remove from normal browsing
   - Determined attacker could potentially find old SHAs

4. **Do we have all changes locally?**
   - Need to verify working directory has all new files
   - Ensure nothing was lost in branch switching tests

### Pros/Cons Analysis

#### Option A: Nuke and Recreate GitHub Repo

**Pros:**
- Guaranteed clean slate - no possibility of leaked data access
- Fresh repo with clean history from day one
- No ambiguity about what exists remotely

**Cons:**
- Loses any GitHub metadata (issues, stars, forks - though likely none yet)
- More steps involved
- URL changes if repo name changes (though can keep same name)

**Neutral:**
- Same amount of local work either way

**Edge Cases:**
- If repo was forked, forks retain original history
- If anyone cloned, their copy has old data

#### Option B: Force Push to Overwrite Remote

**Pros:**
- Simpler - fewer steps
- Keeps existing repo URL and any metadata
- Standard git workflow

**Cons:**
- Old commits technically exist for ~90 days (GitHub GC)
- Doesn't truly "erase" - just makes inaccessible via refs
- If repo was ever forked, forks keep old data

**Neutral:**
- Effectively the same end result for practical purposes

**Edge Cases:**
- GitHub support can purge commits if needed (for truly sensitive data)
- Bots/crawlers may have indexed old commits

### Known Unknowns
- Has anyone forked or cloned the repo?
- Has any crawler indexed the commits?
- How long has the repo been public with this data?

### Unknown Unknowns
- Future GitHub policy changes on commit retention
- Whether any GitHub features cache commit content

---

## 3. Solutions Evaluation (The Content)

### Solution 1: Force Push with History Rewrite

**Approach:**
1. Ensure private branch has all new changes committed
2. Create fresh main branch from private, excluding private-only files
3. Force push both branches to overwrite remote
4. Optionally request GitHub support purge old refs

**Steps:**
```bash
# 1. On private branch, commit all new work
git checkout private
git add .gitprivate scripts/ private/
git commit -m "Add git-private branch management system"

# 2. Create clean main from private
git branch -D main  # Delete old main
git checkout -b main
# Remove private-only files from main
git rm --cached src/data/testData.ts  # Will be restored by hooks
# Add sanitized version
# Commit

# 3. Force push
git push -f origin main
git push -f origin private
```

**Strengths:**
- Simple, standard git operations
- Preserves repo URL and any metadata
- Works well for this low-sensitivity case

**Weaknesses:**
- Doesn't guarantee complete erasure
- Requires trust in GitHub's eventual GC

**Impact on Adjacent Systems:**
- None - this is a standalone repo
- No CI/CD pipelines affected
- No dependent projects

**Future Considerations:**
- If data were truly sensitive, would need more thorough approach
- Sets precedent for how to handle similar situations

### Solution 2: Nuke and Recreate

**Approach:**
1. Delete GitHub repo entirely
2. Commit all changes locally with proper structure
3. Create new GitHub repo with same name
4. Push clean history

**Steps:**
```bash
# 1. Delete remote
gh repo delete djdarcy/puvm-graph --yes
git remote remove origin

# 2. Restructure local
# (same as Solution 1 local work)

# 3. Create new remote
gh repo create djdarcy/puvm-graph --public
git remote add origin https://github.com/djdarcy/puvm-graph.git
git push -u origin main
git push -u origin private
```

**Strengths:**
- Absolute guarantee of clean history
- No ambiguity about commit accessibility

**Weaknesses:**
- More steps
- Loses any repo metadata (likely minimal)
- Overkill for non-sensitive data

**Impact on Adjacent Systems:**
- Same as Solution 1 - none

**Future Considerations:**
- May be preferred for truly sensitive leaks
- Good to know as an option

### Solution 3: Hybrid - Force Push + Contact GitHub Support

**Approach:**
- Force push to fix immediately
- Contact GitHub support to purge old commits if concerned

**Strengths:**
- Best of both worlds
- Professional handling of the situation

**Weaknesses:**
- GitHub support may not prioritize non-sensitive data
- Adds external dependency

---

## 4. Synthesis & Recommendation (The Result)

### Recommended Approach: Solution 1 (Force Push)

**Rationale:**
1. The leaked data is **not sensitive** (project names, not credentials)
2. The repo is **new** (likely no forks, minimal exposure)
3. Force push is **simpler** and achieves practical goals
4. Nuking is **overkill** for this situation

### Implementation Plan

**Phase 1: Verify Local State**
```bash
cd C:/code/obsidian-mindmap/local
git status
git branch -v
# Ensure all new files are present in working directory
ls -la scripts/hooks/
ls -la .gitprivate
```

**Phase 2: Commit to Private Branch**
```bash
git checkout private
# Stage all new work
git add .gitprivate
git add scripts/
git add private/
# Keep original testData.ts (already tracked)
git commit -m "Add git-private branch management system

- .gitprivate: Define private file patterns (gitignore syntax)
- scripts/git-private-switch: Safe branch switching with file preservation
- scripts/hooks/: pre-commit, post-checkout, post-commit, pre-push
- scripts/install-hooks.sh: Hook installation script
- private/claude/: Development documentation"
```

**Phase 3: Create Clean Main Branch**
```bash
# Delete old main
git branch -D main

# Create new main from private
git checkout -b main

# The private files (testData.ts with personal data) are tracked
# We need to:
# 1. Replace with sanitized version
# 2. Commit that change
# Then the hooks will handle restoration on local machines

# Replace testData.ts with sanitized version
# (This is already in working directory from earlier)
git add src/data/testData.ts
git commit -m "Sanitize testData.ts for public branch

Replace personal project names with generic examples.
Original data preserved on private branch."
```

**Phase 4: Force Push (Requires User Approval)**
```bash
git push -f origin main
git push -f origin private
```

### Success Criteria
- [ ] Private branch has all new files committed
- [ ] Main branch has sanitized testData.ts
- [ ] Force push succeeds
- [ ] GitHub shows clean history
- [ ] Local `git-private-switch` workflow works

### Risk Mitigation
- Create local backup before any operations: `git bundle create backup.bundle --all`
- Verify all files exist before committing
- Test hook workflow after push

---

## PUVM Summary

| P (Philosophy) | U (Utility) | V (Value) | M (Marketing) |
|----------------|-------------|-----------|---------------|
| Simple solutions preferred when security risk is low | Force push is standard git workflow, well-understood | Achieves goal of removing leaked data from public access | Clean public repo history for professional presentation |

**Intention**: Use the simplest effective solution (force push) rather than nuclear option (delete repo) since the leaked data is non-sensitive and the repo is new with minimal exposure. Reserve repo deletion for truly sensitive leaks.

---

## Awaiting Approval

**Do you approve this plan?** Specifically:
1. Commit new files to private branch
2. Create clean main branch with sanitized testData.ts
3. Force push both branches to GitHub

No commits or pushes will be made without your explicit approval.
