"""Run with: python3 -m unittest discover -s integrations/codex/tests -v"""
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

PROJECT = Path(__file__).resolve().parents[3]
SCRIPT = PROJECT / 'integrations' / 'codex' / 'agent_context_hook.py'
spec = importlib.util.spec_from_file_location('acf_hook', SCRIPT)
acf = importlib.util.module_from_spec(spec)
spec.loader.exec_module(acf)

class HookTests(unittest.TestCase):
    def setUp(self):
        workspace = PROJECT / '.agent-temp'
        workspace.mkdir(exist_ok=True)
        self.fixture = tempfile.TemporaryDirectory(prefix='acf-hook-test-', dir=workspace)
        self.root = Path(self.fixture.name)
        (self.root / 'Agent').mkdir()
        (self.root / 'Agent' / 'INDEX.md').write_text('# Index\n', encoding='utf-8')
        (self.root / 'AGENTS.md').write_text('# Repo rules\n', encoding='utf-8')
        subprocess.run(['git', 'init', '-q'], cwd=self.root, check=True)
        subprocess.run(['git', 'add', 'AGENTS.md', 'Agent/INDEX.md'], cwd=self.root, check=True)
        subprocess.run(['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'initial'], cwd=self.root, check=True)
        self.event = {'cwd': str(self.root), 'session_id': 'session-1', 'turn_id': 'turn-1', 'permission_mode': 'default'}

    def tearDown(self):
        self.fixture.cleanup()  # Git objects can be read-only on Windows.
        try:
            self.root.parent.rmdir()
        except OSError:
            pass

    def invoke(self, event, **kw):
        return acf.run({**self.event, 'hook_event_name': event, **kw})

    def test_operation_routing_survives_handoff(self):
        for event in ('SessionStart', 'SubagentStart', 'UserPromptSubmit'):
            with self.subTest(event=event):
                message = self.invoke(event)['hookSpecificOutput']['additionalContext']
                self.assertIn('including writes and handoffs', message)
                self.assertIn('without automatically loading engineering', message)
                self.assertIn('only when authorized', message)
                self.assertEqual((self.root / '.agent-temp').exists(), event == 'UserPromptSubmit')

    def test_start_injects_project_routes_without_writing(self):
        value = self.invoke('SessionStart')
        self.assertIn('Agent/error-memory/', value['hookSpecificOutput']['additionalContext'])
        self.assertFalse((self.root / '.agent-temp').exists())

    def test_pending_folder_reminder_and_legacy_pointer(self):
        memory = self.root / 'Agent' / 'error-memory'
        memory.mkdir()
        (memory / 'PENDING.md').write_text('# Legacy pointer\n', encoding='utf-8')
        legacy = self.invoke('SessionStart')['hookSpecificOutput']['additionalContext']
        self.assertIn('Legacy pending ledger/pointer exists', legacy)
        self.assertNotIn('append', legacy)
        (memory / 'pending').mkdir()
        (memory / 'pending' / 'INDEX.md').write_text('# Pending\n', encoding='utf-8')
        current = self.invoke('SessionStart')['hookSpecificOutput']['additionalContext']
        self.assertIn('Agent/error-memory/pending/INDEX.md', current)
        self.assertIn('real owning issue', current)
        self.assertNotIn('Legacy pending ledger', current)
        self.assertFalse((self.root / '.agent-temp').exists())

    def test_correction_prompt_is_not_stored(self):
        secret = 'do-not-store-private-prompt'
        self.invoke('UserPromptSubmit', prompt=secret)
        marker = acf.marker_path(self.root, self.event)
        self.assertTrue(marker.is_file())
        self.assertNotIn(secret, marker.read_text())

    def test_git_edit_triggers_once_then_allows_stop(self):
        self.invoke('UserPromptSubmit')
        (self.root / 'AGENTS.md').write_text('new rule\n', encoding='utf-8')
        first = self.invoke('Stop')
        self.assertEqual(first['decision'], 'block')
        self.assertIn('regression checks', first['reason'])
        self.assertEqual(self.invoke('Stop'), {})
        self.assertFalse(acf.marker_path(self.root, self.event).exists())

    def test_git_commit_triggers_closeout(self):
        self.invoke('UserPromptSubmit')
        (self.root / 'AGENTS.md').write_text('committed new rule\n', encoding='utf-8')
        subprocess.run(['git', 'add', 'AGENTS.md'], cwd=self.root, check=True)
        subprocess.run(['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'new'], cwd=self.root, check=True)
        self.assertEqual(self.invoke('Stop')['decision'], 'block')

    def test_stop_hook_active_never_loops(self):
        self.invoke('UserPromptSubmit')
        (self.root / 'AGENTS.md').write_text('change\n', encoding='utf-8')
        self.assertEqual(self.invoke('Stop', stop_hook_active=True), {})

    def test_no_change_does_not_block(self):
        self.invoke('UserPromptSubmit')
        self.assertEqual(self.invoke('Stop'), {})

    def test_plan_mode_has_no_marker_and_no_stop_gate(self):
        self.invoke('UserPromptSubmit', permission_mode='plan')
        self.assertFalse((self.root / '.agent-temp').exists())
        self.assertEqual(self.invoke('Stop', permission_mode='plan'), {})

    def test_not_a_project_is_ignored(self):
        shutil.rmtree(self.root / 'Agent')
        self.assertEqual(self.invoke('SessionStart'), {})

    def test_unknown_events_are_ignored(self):
        self.assertEqual(self.invoke('PreToolUse'), {})

    def test_nested_working_directory_finds_root(self):
        nested = self.root / 'src' / 'lib'
        nested.mkdir(parents=True)
        value = self.invoke('SubagentStart', cwd=str(nested))
        self.assertEqual(value['hookSpecificOutput']['hookEventName'], 'SubagentStart')

    def test_dirty_to_dirty_tracked_edit(self):
        path = self.root / 'AGENTS.md'
        path.write_text('first dirty value', encoding='utf-8')
        self.invoke('UserPromptSubmit')
        path.write_text('second dirty value', encoding='utf-8')
        self.assertEqual(self.invoke('Stop')['decision'], 'block')

    def test_dirty_to_dirty_untracked_edit(self):
        path = self.root / 'untracked.txt'
        path.write_text('first', encoding='utf-8')
        self.invoke('UserPromptSubmit')
        path.write_text('second longer', encoding='utf-8')
        self.assertEqual(self.invoke('Stop')['decision'], 'block')

    def test_staged_to_staged_edit(self):
        path = self.root / 'AGENTS.md'
        path.write_text('first staged', encoding='utf-8')
        subprocess.run(['git', 'add', 'AGENTS.md'], cwd=self.root, check=True)
        self.invoke('UserPromptSubmit')
        path.write_text('second staged', encoding='utf-8')
        subprocess.run(['git', 'add', 'AGENTS.md'], cwd=self.root, check=True)
        self.assertEqual(self.invoke('Stop')['decision'], 'block')

    def test_ignored_private_changes_do_not_trigger(self):
        (self.root / '.gitignore').write_text('private/\n', encoding='utf-8')
        private = self.root / 'private'
        private.mkdir()
        self.invoke('UserPromptSubmit')
        (private / 'secret.txt').write_text('private text', encoding='utf-8')
        self.assertEqual(self.invoke('Stop'), {})

    def test_read_only_domain_guidance_is_conditional(self):
        context = self.invoke('SessionStart')['hookSpecificOutput']['additionalContext']
        self.assertIn('only when authorized', context)
        self.assertIn('Never read or write excluded shared memory', context)
        self.invoke('UserPromptSubmit')
        (self.root / 'AGENTS.md').write_text('change', encoding='utf-8')
        reason = self.invoke('Stop')['reason']
        self.assertIn('applicable authorized memory lifecycle, if any', reason)
        self.assertIn('Never read or write excluded shared memory', reason)

    def test_malformed_markers_are_consumed(self):
        for value in ('[]', 'null', '{"git_state": []}', 'not json', 'x' * 300):
            with self.subTest(value=value[:20]):
                self.invoke('UserPromptSubmit')
                marker = acf.marker_path(self.root, self.event)
                marker.write_text(value, encoding='utf-8')
                self.assertEqual(self.invoke('Stop'), {})
                self.assertFalse(marker.exists())

    def test_repeated_prompt_preserves_baseline(self):
        self.invoke('UserPromptSubmit')
        (self.root / 'AGENTS.md').write_text('change', encoding='utf-8')
        self.invoke('UserPromptSubmit')
        self.assertEqual(self.invoke('Stop')['decision'], 'block')

    def test_symlink_workspace_not_used(self):
        destination = self.root / 'other'
        destination.mkdir()
        try:
            (self.root / '.agent-temp').symlink_to(destination, target_is_directory=True)
        except (OSError, NotImplementedError):
            self.skipTest('directory symlinks unavailable')
        self.invoke('UserPromptSubmit')
        self.assertEqual(list(destination.iterdir()), [])
        self.assertEqual(self.invoke('Stop'), {})

    def test_symlink_marker_not_read_or_overwritten(self):
        marker = acf.marker_path(self.root, self.event)
        marker.parent.mkdir(parents=True)
        target = self.root / 'target.txt'
        target.write_text('unchanged', encoding='utf-8')
        try:
            marker.symlink_to(target)
        except (OSError, NotImplementedError):
            self.skipTest('file symlinks unavailable')
        self.invoke('UserPromptSubmit')
        self.assertEqual(self.invoke('Stop'), {})
        self.assertEqual(target.read_text(encoding='utf-8'), 'unchanged')
        self.assertTrue(marker.is_symlink())

    def test_nested_project_does_not_snapshot_parent_git(self):
        nested = self.root / 'nested'
        (nested / 'Agent').mkdir(parents=True)
        (nested / 'AGENTS.md').write_text('nested rules', encoding='utf-8')
        (nested / 'Agent' / 'INDEX.md').write_text('nested router', encoding='utf-8')
        self.assertIsNone(acf.repo_state(nested))
        self.invoke('UserPromptSubmit', cwd=str(nested))
        self.assertFalse((nested / '.agent-temp').exists())

    def test_same_size_dirty_edit(self):
        path = self.root / 'AGENTS.md'
        path.write_text('first', encoding='utf-8')
        self.invoke('UserPromptSubmit')
        before = path.stat()
        path.write_text('other', encoding='utf-8')
        os.utime(path, ns=(before.st_atime_ns, before.st_mtime_ns + 1_000_000_000))
        self.assertEqual(self.invoke('Stop')['decision'], 'block')

    def test_hardlinked_marker_not_read_or_overwritten(self):
        marker = acf.marker_path(self.root, self.event)
        marker.parent.mkdir(parents=True)
        target = self.root / 'target.txt'
        target.write_text('unchanged', encoding='utf-8')
        try:
            os.link(target, marker)
        except (OSError, NotImplementedError):
            self.skipTest('hardlinks unavailable')
        self.invoke('UserPromptSubmit')
        self.assertEqual(self.invoke('Stop'), {})
        self.assertEqual(target.read_text(encoding='utf-8'), 'unchanged')
        self.assertTrue(marker.exists())

    def test_snapshot_budget_is_advisory(self):
        (self.root / 'AGENTS.md').write_text('dirty', encoding='utf-8')
        with patch.object(acf, 'MAX_DIRTY_PATHS', 0):
            self.assertIsNone(acf.repo_state(self.root))
            self.invoke('UserPromptSubmit')
            self.assertFalse((self.root / '.agent-temp').exists())

    def test_invalid_event_type_is_ignored(self):
        self.assertEqual(self.invoke([]), {})

    def test_config_is_valid_and_contains_supported_events(self):
        config = json.loads((PROJECT / 'integrations' / 'codex' / 'hooks.json.example').read_text(encoding='utf-8'))
        self.assertEqual(set(config['hooks']), {'SessionStart', 'UserPromptSubmit', 'SubagentStart', 'Stop'})
        for groups in config['hooks'].values():
            for group in groups:
                for hook in group['hooks']:
                    self.assertIn('commandWindows', hook)
                    self.assertNotIn('async', hook)

if __name__ == '__main__':
    unittest.main()
