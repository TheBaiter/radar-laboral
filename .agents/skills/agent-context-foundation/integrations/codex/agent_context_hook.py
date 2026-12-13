#!/usr/bin/env python3
"""Optional Codex lifecycle adapter for Agent Context Foundation.

Use only after reviewing and trusting the project hooks. No prompts, transcripts,
secrets or remote requests are written. Turn snapshots are disposable and local.
"""

from __future__ import annotations

import hashlib
import json
import os
import stat
from pathlib import Path
import subprocess
import sys

MAX_INPUT_BYTES = 65_536
MAX_CONTEXT_CHARS = 1_000
MAX_STATUS_BYTES = 256 * 1024
MAX_DIRTY_PATHS = 256
MAX_MARKER_BYTES = 256


def project_root(cwd: object) -> Path | None:
    if not isinstance(cwd, str) or not cwd:
        return None
    current = Path(cwd).resolve()
    if not current.is_dir():
        return None
    for candidate in (current, *current.parents):
        if (candidate / "AGENTS.md").is_file() and (candidate / "Agent" / "INDEX.md").is_file():
            return candidate
        if (candidate / ".git").exists():  # Do not inherit a parent repository.
            break
    return None


def repo_state(root: Path) -> str | None:
    """Bounded advisory fingerprint; never persist file paths or read file contents."""
    try:
        def git(*args: str) -> bytes:
            return subprocess.run(
                ["git", *args], cwd=root, capture_output=True, timeout=2, check=True,
            ).stdout

        if git("rev-parse", "--show-prefix").rstrip(b"\r\n"):
            return None  # Git paths are relative to its actual root.
        head = git("rev-parse", "HEAD").strip()
        scope = (".", ":(exclude).agent-temp", ":(exclude).agent-temp/**")
        status = git("status", "--porcelain=v1", "-z", "--untracked-files=all",
                     "--no-renames", "--", *scope)
        staged = git("diff", "--cached", "--raw", "--no-renames", "-z",
                     "HEAD", "--", *scope)
        if len(status) + len(staged) > MAX_STATUS_BYTES:
            return None
        entries = status.split(b"\x00")[:-1]
        if len(entries) > MAX_DIRTY_PATHS:
            return None
        digest = hashlib.sha256(head + b"\x00" + status + b"\x00" + staged)
        for entry in entries:
            if len(entry) < 4 or entry[2:3] != b" ":
                return None
            path = root / os.fsdecode(entry[3:])
            # Never follow a symlinked parent or inspect outside this project.
            if root not in path.parents or path.parent.resolve() != path.parent:
                continue
            try:
                info = path.lstat()
            except FileNotFoundError:
                digest.update(b"missing")
                continue
            # Metadata catches ordinary repeated edits without collecting contents.
            # Staged object IDs also detect same-status index changes.
            digest.update(repr((info.st_mode, info.st_size, info.st_mtime_ns,
                                info.st_ctime_ns, info.st_ino)).encode("ascii"))
            digest.update(b"\x00")
        return digest.hexdigest()
    except (OSError, RuntimeError, ValueError, subprocess.SubprocessError):
        return None


def marker_path(root: Path, data: dict) -> Path | None:
    session, turn = data.get("session_id"), data.get("turn_id")
    if not isinstance(session, str) or not isinstance(turn, str) or not session or not turn:
        return None
    token = hashlib.sha256((session + "\x00" + turn).encode("utf-8")).hexdigest()[:32]
    path = root / ".agent-temp" / "agent-context-foundation" / (token + ".json")
    try:
        # Reject existing symlinks/junctions and non-regular or shared marker files.
        if any(item.is_symlink() or item.resolve() != item
               for item in (path.parent.parent, path.parent, path)):
            return None
        if path.exists():
            info = path.lstat()
            if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
                return None
    except (OSError, RuntimeError, ValueError):
        return None
    return path


def context(root: Path) -> str:
    base = (
        "Agent Context Foundation (Codex lifecycle hook): Read the project's "
        "AGENTS.md and its router (Agent/README.md + Agent/INDEX.md or equivalents). "
        "Choose by action. Routine tool use, including writes and handoffs, follows "
        "its domain without automatically loading engineering guidance. "
        "Read matching required owners before actions; re-route and re-read changed "
        "instructions before affected actions. Skip only unrelated routes. "
        "Use Agent/error-memory/ or its domain equivalent and pending/INDEX.md only "
        "when authorized by the applicable project memory lifecycle. In that case "
        "record meaningful errors, including corrections, with a real owning issue "
        "and verify/consolidate at closeout. Never read or write excluded shared "
        "memory in read-only operational domains. Do not claim SKILL.md was loaded "
        "unless it actually was."
    )
    pending = root / "Agent" / "error-memory" / "pending" / "INDEX.md"
    legacy = root / "Agent" / "error-memory" / "PENDING.md"
    if pending.is_file():
        base += " If applicable: Agent/error-memory/pending/INDEX.md; follow project routing."
    elif legacy.is_file():
        base += " Legacy pending ledger/pointer exists; use only if applicable; follow project routing and migration guidance."
    return base[:MAX_CONTEXT_CHARS]


def run(data: dict) -> dict:
    event = data.get("hook_event_name")
    if not isinstance(event, str) or event not in {"SessionStart", "UserPromptSubmit", "SubagentStart", "Stop"}:
        return {}
    root = project_root(data.get("cwd"))
    if root is None:
        return {}
    if event in {"SessionStart", "UserPromptSubmit", "SubagentStart"}:
        if event == "UserPromptSubmit" and data.get("permission_mode") != "plan":
            marker = marker_path(root, data)
            state = repo_state(root) if marker else None
            if marker and state is not None:
                try:
                    marker.parent.mkdir(parents=True, exist_ok=True)
                    # Re-check after directory creation; exclusive create avoids overwrites.
                    if marker_path(root, data) == marker:
                        with marker.open("x", encoding="utf-8") as output:
                            output.write(json.dumps({"git_state": state}) + "\n")
                except OSError:
                    pass  # Never block the user's prompt due to optional bookkeeping.
        return {"hookSpecificOutput": {"hookEventName": event, "additionalContext": context(root)}}
    if data.get("permission_mode") == "plan" or data.get("stop_hook_active") is True:
        return {}
    marker = marker_path(root, data)
    if marker is None or not marker.is_file():
        return {}
    try:
        with marker.open("rb") as source:
            raw = source.read(MAX_MARKER_BYTES + 1)
        marker.unlink()  # Consume even malformed markers; at most one continuation.
        if len(raw) > MAX_MARKER_BYTES:
            return {}
        record = json.loads(raw)
        if not isinstance(record, dict):
            return {}
        baseline = record.get("git_state")
        if (not isinstance(baseline, str) or len(baseline) != 64
                or any(char not in "0123456789abcdef" for char in baseline)):
            return {}
    except (OSError, ValueError, TypeError):
        return {}
    now = repo_state(root)
    if baseline and now and baseline != now:
        return {
            "decision": "block",
            "reason": (
                "Agent Context Foundation closeout gate: repository Git state changed "
                "during this turn. Before finalizing, re-read the diff and task "
                "requirements, run feasible regression checks and follow the "
                "applicable authorized memory lifecycle, if any. Never read or write "
                "excluded shared memory in read-only operational domains. Report "
                "exact tests and remaining blockers. If already "
                "done, briefly confirm the real evidence and finish."
            ),
        }
    return {}


def main() -> None:
    try:
        raw = sys.stdin.buffer.read(MAX_INPUT_BYTES + 1)
        if len(raw) > MAX_INPUT_BYTES:
            raise ValueError("oversize hook input")
        data = json.loads(raw)
        output = run(data) if isinstance(data, dict) else {}
    except (ValueError, OSError, RuntimeError, UnicodeError):
        output = {}  # Fail open; never replace ordinary user work with a hook crash.
    sys.stdout.write(json.dumps(output, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
