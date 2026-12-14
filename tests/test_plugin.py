import hashlib
import json
import tempfile
import unittest
import zipfile
from pathlib import Path

from scripts.package_plugin import ROOT, VERSION, build


class ReleaseTest(unittest.TestCase):
    def test_packages(self):
        names = {'legal'} | {s['id'] for s in json.loads((ROOT/'registry/skill-registry.json').read_text())}
        roles = {p.name: p.read_bytes() for p in (ROOT/'agents').glob('legal-*.md')}
        self.assertEqual((len(names), len(roles)), (49, 12))
        with tempfile.TemporaryDirectory() as directory:
            dest = Path(directory)
            build(dest)
            first = (dest/'SHA256SUMS.txt').read_bytes()
            build(dest)
            self.assertEqual(first, (dest/'SHA256SUMS.txt').read_bytes())
            for host in ('claude', 'chatgpt', 'marketplace'):
                archive = dest / f'uk-legal-{host}-{VERSION}.zip'
                self.assertIn(hashlib.sha256(archive.read_bytes()).hexdigest()+'  '+archive.name, first.decode())
                prefix = 'plugins/uk-legal/' if host == 'marketplace' else ''
                with self.subTest(host=host), zipfile.ZipFile(archive) as z:
                    self.assertIsNone(z.testzip())
                    self.assertEqual(len(z.namelist()), len(set(z.namelist())))
                    for key in z.namelist():
                        self.assertFalse(key.startswith('/') or '..' in key.split('/'))
                        self.assertNotIn(Path(key).name, ('.env.local', '.mcp.json', 'hooks.json'))
                    if prefix:
                        self.assertEqual(json.loads(z.read('.agents/plugins/marketplace.json'))['plugins'][0]['source']['path'], './plugins/uk-legal')
                        self.assertEqual(json.loads(z.read('.claude-plugin/marketplace.json'))['plugins'][0]['source'], './plugins/uk-legal')
                    manifest = '.claude-plugin/plugin.json' if host == 'claude' else 'plugin.json'
                    meta = json.loads(z.read(prefix+manifest))
                    if host != 'claude':
                        ui = meta['extensions']['com.openai']['interface']
                        logo = z.read(prefix+ui['logo'].removeprefix('./'))
                        self.assertTrue(logo.startswith(b'\x89PNG\r\n\x1a\n'))
                        self.assertEqual(logo, (ROOT/'assets/plugin/logo.png').read_bytes())
                        icon = z.read(prefix+ui['composerIcon'].removeprefix('./'))
                        self.assertEqual(icon, (ROOT/'assets/plugin/mark.svg').read_bytes())
                    self.assertEqual((meta['name'],meta['version']), ('uk-legal', VERSION))
                    self.assertEqual({Path(f).parent.name for f in z.namelist() if f.endswith('/SKILL.md')}, names)
                    for name in names:
                        src = ROOT / ('legal' if name == 'legal' else 'skills/'+name) / 'SKILL.md'
                        self.assertTrue(z.read(prefix+'skills/'+name+'/SKILL.md').startswith(src.read_bytes()))
                    references = {Path(f).name:z.read(f) for f in z.namelist() if '/references/agents/' in f}
                    self.assertEqual(references, roles)
                    if host != 'chatgpt':
                        for file, source in roles.items():
                            self.assertTrue(z.read(prefix+'agents/'+file).endswith(source))
                    for helper in ('legal_files.py','legal_costs.py'):
                        self.assertEqual(z.read(prefix+'skills/legal/scripts/'+helper),(ROOT/'scripts'/helper).read_bytes())
