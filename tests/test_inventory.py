import csv
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts/legal_inventory.py'


class ReviewInventory(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for folder in ('legal', 'registry', 'agents'):
            (self.root / folder).mkdir()
        self.ledger = self.root / 'registry/legal-reviews.json'
        self.router = self.root / 'legal/SKILL.md'
        self.router.write_text('A deadline applies.\nA charge of £50.\n')
        (self.root / 'agents/legal-test.md').write_text('A charge of £50.\n')

    def inventory(self, *args, ok=True):
        result = subprocess.run([sys.executable, SCRIPT, *args], cwd=self.root, capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stderr)

    def test_repetition_keeps_context_and_does_not_transfer_signoff(self):
        self.inventory()
        with (self.root / 'output/legal-review-queue.csv').open() as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0]['occurrences'], '2')
        self.assertEqual(rows[0]['locations'], 'legal/SKILL.md:2 | agents/legal-test.md:1')
        self.inventory('--require-reviewed', ok=False)
        data = json.loads(self.ledger.read_text())
        for row in data.values():
            row.update(reviewer='Test fixture', reviewedOn='2020-01-02', evidence='note.md')
        self.ledger.write_text(json.dumps(data))
        (self.root / 'note.md').write_text('  ')
        self.inventory('--require-reviewed', ok=False)
        (self.root / 'note.md').write_text('Fixture for file validation only.')
        self.inventory('--require-reviewed')
        self.router.write_text('A charge of £50.\n')
        self.inventory('--check', ok=False)
        self.inventory()
        after = json.loads(self.ledger.read_text())
        self.assertIsNone(after['legal/SKILL.md']['reviewer'])
        self.assertEqual(after['agents/legal-test.md']['reviewer'], 'Test fixture')
        self.inventory('--require-reviewed', ok=False)
