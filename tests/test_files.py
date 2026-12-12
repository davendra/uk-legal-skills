from pathlib import Path
from tempfile import TemporaryDirectory
from unittest import TestCase
from zipfile import ZipFile
import json
import subprocess
import sys
import xml.etree.ElementTree as ET
from docx import Document
from pypdf import PdfReader
import yaml

BASE = Path(__file__).resolve().parents[1]


class Files(TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.a = self.root / 'client A.md'
        self.b = self.root / 'client B.md'
        self.a.write_text('# Review\nAlpha Ltd & Co\n|Cap|Date|\n|---|---|\n|£400|April|\nFirst end.')
        self.b.write_text('# Review\nBeta Ltd\nClause 5\nLast line.')

    def invoke(self, *args, ok=True, script='legal_files.py'):
        result = subprocess.run([sys.executable, BASE/'scripts'/script, *args],
                                cwd=self.root, capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stderr)
        return result.stdout

    def render_branded(self, data):
        source = self.root / 'review.json'
        source.write_text(json.dumps(data))
        self.invoke(source, script='generate_branded_pdf.py')
        return ' '.join(' '.join(page.extract_text().split())
                        for page in PdfReader(source.with_suffix('.pdf')).pages)

    def test_branded_pdf_evidence(self):
        render = self.render_branded
        report = render({'type': 'ir35', 'ir35Score': 73, 'score': 91,
                         'status': 'unresolved', 'escalationTriggers': ['HMRC enquiry'],
                         'summary': 'A & B <example>',
                         'factors': [{'name': 'Control', 'score': 999, 'evidence': 'Client instructions'}]})
        self.assertLess(report.index('ESCALATE'), report.index('AI-Generated Legal Analysis'))
        self.assertLess(report.index('HMRC enquiry'), report.index('IR35 Assessment'))
        self.assertEqual(report.count('does not constitute legal advice'), 1)
        for text in ['unresolved', 'Client instructions', 'A & B <example>']:
            self.assertIn(text, report)
        for text in ['Grade ', '999', 'Score', 'Borderline']:
            self.assertNotIn(text, report)
        self.assertNotIn('Borderline', render({'type': 'ir35'}))
        unscored = render({'clauses': [{'title': 'Unknown risk'}, {'riskScore': None}]})
        self.assertIn('2 unassessed', unscored)
        self.assertNotIn('Grade ', unscored)
        self.assertNotIn('Grade ', render({'score': True}))
        self.assertIn('Grade F', render({'score': 0, 'grade': 'F'}))

    def test_clause_score_direction(self):
        data = {'score': 84, 'grade': 'A', 'clauses': [
            {'title': 'Clause ' + str(score), 'riskScore': score}
            for score in (0, 30, 31, 60, 61, 80, 81, 100)]}
        ambiguous = self.render_branded(data)
        self.assertIn('direction unspecified', ambiguous)
        self.assertIn('8 unassessed', ambiguous)
        self.assertIn('Unassessed (30)', ambiguous)
        self.assertNotIn('Grade A', ambiguous)
        risky = self.render_branded(dict(data, riskScoreDirection='higher-is-riskier'))
        safer = self.render_branded(dict(data, riskScoreDirection='higher-is-safer'))
        for report in (risky, safer):
            self.assertIn('Grade A', report)
            self.assertIn('Medium (31)', report)
            self.assertIn('Medium (60)', report)
        for label in ('Low (30)', 'High (61)', 'High (80)', 'Critical (81)'):
            self.assertIn(label, risky)
        for label in ('High (30)', 'Acceptable (61)', 'Acceptable (80)', 'Strong (81)'):
            self.assertIn(label, safer)
        self.assertLess(risky.index('Critical (100)'), risky.index('Low (0)'))
        self.assertLess(safer.index('High (0)'), safer.index('Strong (100)'))

    def test_untested_compliance_does_not_receive_credit(self):
        framework = {'name': 'PECR', 'status': 'pass', 'score': 97, 'maxScore': 100, 'weight': 15}
        item = {'framework': 'PECR', 'check': 'Refusal tested', 'status': 'untested'}
        data = {'type': 'compliance', 'grade': 'A', 'score': 97, 'frameworks': [framework]}
        separate = self.render_branded(dict(data, checkItems=[item]))
        framework['checks'] = [item]
        nested = self.render_branded(data)
        for report in (separate, nested):
            self.assertNotIn('Grade A', report)
            self.assertNotIn('97', report)
            self.assertIn('Untested', report)
        item['status'] = 'pass'
        self.assertIn('Grade A', self.render_branded(data))

    def test_estimated_costs(self):
        def estimate(*args, ok=True):
            return self.invoke(*args, script='legal_costs.py', ok=ok)
        result = json.loads(estimate('--net', '12000', '20', '--gross', '900'))
        self.assertEqual(result['estimatedSpend'], '15300.00')
        self.assertEqual(result['lines'][0]['tax'], '2400.00')
        self.assertEqual(result['lines'][1], {'gross': '900.00'})
        result = json.loads(estimate('--net', '0.05', '10', '--gross', '0.01', '--gross', '0.02'))
        self.assertEqual(result['estimatedSpend'], '0.09')
        for args in [[], ['--net', '10', '101'], ['--gross', '1.002'], ['--gross', 'NaN']]:
            estimate(*args, ok=False)

    def test_exports(self):
        for suffix in ['pdf','docx']:
            out = self.root / ('report.'+suffix)
            self.invoke('export',self.a,out)
            original = out.read_bytes()
            self.invoke('export',self.b,out,ok=False)
            self.assertEqual(out.read_bytes(),original)
            if suffix == 'pdf':
                text = ''.join(page.extract_text() for page in PdfReader(out).pages)
            else:
                doc = Document(out)
                text = '\n'.join(p.text for p in doc.paragraphs) + doc.tables[0].cell(1,0).text
            for piece in ['Alpha Ltd & Co','£400','First end.']:
                self.assertIn(piece,text)
            self.assertNotIn('Beta',text)

    def test_revisions(self):
        self.invoke('redline', self.a, self.b, 'changes.docx')
        with ZipFile(self.root/'changes.docx') as doc:
            tree = ET.fromstring(doc.read('word/document.xml'))
            self.assertIn(b'trackRevisions', doc.read('word/settings.xml'))
        def project(node, skip):
            tag = node.tag.split('}')[-1]
            if tag == skip:
                return ''
            if tag in ['t','delText']:
                return node.text
            if tag == 'br':
                return '\n'
            return ''.join(project(child,skip) for child in node)
        self.assertEqual(project(tree,'ins'),self.a.read_text())
        self.assertEqual(project(tree,'del'),self.b.read_text())

    def test_history(self):
        for key, doc in [('alpha',self.a), ('alpha',self.a), ('beta',self.b)]:
            self.invoke('save',key,doc)
        history = self.invoke('history','alpha')
        self.assertEqual(history.count('"intact": true'),2)
        self.assertNotIn('beta',history)
        self.invoke('save','../beta',self.a,ok=False)
        first = next((self.root/'.legal-matters/alpha').glob('*.md'))
        first.write_text('changed')
        self.assertIn('"intact": false',self.invoke('history','alpha'))

    def test_packaging(self):
        dest = self.root/'skills'
        self.invoke(dest,script='prepare_skills.py')
        self.invoke(dest,script='prepare_skills.py',ok=False)
        files = list(dest.glob('*/SKILL.md'))
        self.assertEqual(len(files),49)
        registry = json.loads((BASE / 'registry' / 'skill-registry.json').read_text())
        catalogue = {item['id']: item['description'] for item in registry}
        self.assertEqual({file.parent.name for file in files}, set(catalogue) | {'legal'})
        for file in files:
            data = yaml.safe_load(file.read_text().split('---',2)[1])
            self.assertEqual(file.parent.name, data['name'])
            self.assertTrue(data['description'])
            if data['name'] != 'legal':
                self.assertEqual(data['description'], catalogue[data['name']])
                self.assertEqual(file.read_bytes(), (BASE/'skills'/data['name']/'SKILL.md').read_bytes())
        self.assertEqual(len(list((dest/'legal/agents').glob('*.md'))),12)
