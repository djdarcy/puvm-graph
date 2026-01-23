#!/usr/bin/env python3
"""
git-private-merge - Merge branches while automatically unstaging private files

PROBLEM THIS SOLVES:
  When merging from a private branch to a public branch, commits may include
  private files (tracked on private, not wanted on public). These get staged
  as part of the merge. This script automatically unstages them using .gitprivate.

HOW IT WORKS:
  1. Performs merge with --no-ff --no-commit (and optionally --allow-unrelated-histories)
  2. Reads .gitprivate to find private file patterns
  3. Unstages any staged files matching those patterns
  4. Reports what was unstaged
  5. Leaves you ready to review and commit

Usage:
  python git-private-merge.py <source-branch>
  python git-private-merge.py private                    # Merge private into current branch
  python git-private-merge.py private --allow-unrelated  # Also allow unrelated histories

The merge is left uncommitted so you can review before finalizing.
"""

import subprocess
import sys
import os
from pathlib import Path

# Colors for terminal output
class Colors:
    RED = '\033[0;31m'
    GREEN = '\033[0;32m'
    YELLOW = '\033[1;33m'
    BLUE = '\033[0;34m'
    NC = '\033[0m'  # No Color

def log_info(msg): print(f"{Colors.BLUE}{msg}{Colors.NC}")
def log_warn(msg): print(f"{Colors.YELLOW}{msg}{Colors.NC}")
def log_ok(msg): print(f"{Colors.GREEN}{msg}{Colors.NC}")
def log_err(msg): print(f"{Colors.RED}{msg}{Colors.NC}")

def run_cmd(cmd, check=True, capture=True):
    """Run a command and return (returncode, stdout, stderr)"""
    try:
        result = subprocess.run(
            cmd,
            shell=True,
            capture_output=capture,
            text=True
        )
        return result.returncode, result.stdout.strip() if result.stdout else "", result.stderr.strip() if result.stderr else ""
    except Exception as e:
        return 1, "", str(e)

def get_repo_root():
    """Get the git repository root directory"""
    code, stdout, _ = run_cmd("git rev-parse --show-toplevel")
    return Path(stdout) if code == 0 and stdout else None

def get_current_branch():
    """Get the current branch name"""
    code, stdout, _ = run_cmd("git branch --show-current")
    return stdout if code == 0 else None

def get_private_patterns(gitprivate_file):
    """Read patterns from .gitprivate file"""
    patterns = []
    if gitprivate_file.exists():
        with open(gitprivate_file, 'r') as f:
            for line in f:
                line = line.strip()
                # Skip comments and empty lines
                if line and not line.startswith('#'):
                    patterns.append(line)
    return patterns

def get_staged_private_files(repo_root, gitprivate_file):
    """Get list of staged files that match .gitprivate patterns"""
    if not gitprivate_file.exists():
        return []

    cmd = f'git ls-files --cached --ignored --exclude-from="{gitprivate_file}"'
    code, stdout, _ = run_cmd(cmd)

    if code == 0 and stdout:
        return [f for f in stdout.split('\n') if f.strip()]
    return []

def get_conflict_files():
    """Get list of files with merge conflicts"""
    code, stdout, _ = run_cmd("git diff --name-only --diff-filter=U")
    if code == 0 and stdout:
        return [f for f in stdout.split('\n') if f.strip()]
    return []

def main():
    # Parse arguments
    source_branch = None
    allow_unrelated = False

    args = sys.argv[1:]
    for arg in args:
        if arg in ('--allow-unrelated', '--allow-unrelated-histories'):
            allow_unrelated = True
        elif arg.startswith('-'):
            log_err(f"Error: Unknown option: {arg}")
            sys.exit(1)
        else:
            if source_branch is None:
                source_branch = arg
            else:
                log_err("Error: Too many arguments")
                sys.exit(1)

    if not source_branch:
        log_err("Error: Please specify a source branch to merge from")
        print("Usage: python git-private-merge.py <source-branch> [--allow-unrelated]")
        sys.exit(1)

    # Find repo root
    repo_root = get_repo_root()
    if not repo_root:
        log_err("Error: Not in a git repository")
        sys.exit(1)

    os.chdir(repo_root)

    gitprivate_file = repo_root / '.gitprivate'
    current_branch = get_current_branch()

    log_info(f"git-private-merge: {source_branch} -> {current_branch}")

    if not gitprivate_file.exists():
        log_warn("Warning: No .gitprivate file found")
        print("Proceeding with standard merge (no automatic unstaging)")

    # Build merge command
    merge_cmd = f"git merge refs/heads/{source_branch} --no-ff --no-commit"
    if allow_unrelated:
        merge_cmd += " --allow-unrelated-histories"
        log_warn("Note: Allowing unrelated histories")

    log_info(f"Running: {merge_cmd}")

    # Run merge (don't capture output so user sees it)
    merge_result = subprocess.run(merge_cmd, shell=True)

    # Handle conflicts if any
    if merge_result.returncode != 0:
        conflict_files = get_conflict_files()

        if conflict_files:
            log_warn(f"Merge conflicts detected - auto-resolving by taking {source_branch} versions...")

            for file in conflict_files:
                # Take theirs (source branch) version
                run_cmd(f'git checkout --theirs "{file}"', check=False)
                run_cmd(f'git add "{file}"', check=False)
                print(f"  Resolved: {file}")

            log_ok("Conflicts auto-resolved")
        else:
            log_err(f"Merge failed with exit code {merge_result.returncode}")
            sys.exit(merge_result.returncode)

    # Unstage private files
    if gitprivate_file.exists():
        log_info("Checking for private files to unstage...")

        private_staged = get_staged_private_files(repo_root, gitprivate_file)

        if private_staged:
            log_warn("Unstaging private files:")
            for file in private_staged:
                run_cmd(f'git reset HEAD -- "{file}"', check=False)
                print(f"  - {file}")
            log_ok("Private files unstaged")
        else:
            log_ok("No private files found in staged changes")

    # Show final status
    print()
    log_ok("Merge prepared (not committed)")
    log_info("Staged changes:")

    code, stdout, _ = run_cmd("git diff --cached --stat")
    if stdout:
        # Show last 10 lines
        lines = stdout.split('\n')
        for line in lines[-10:]:
            print(line)

    print()
    print("Review changes, then commit with:")
    log_warn(f'  git commit -m "Merge {source_branch} into {current_branch}"')
    print()
    print("Or abort with:")
    log_warn("  git merge --abort")

if __name__ == "__main__":
    main()
