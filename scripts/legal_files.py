"""Local, explicit-source legal reports, Word revisions and matter history."""
import argparse
import difflib
import hashlib
import io
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape


def source(path):
    if path.suffix.lower() not in {'.md', '.txt'}:
        raise ValueError('Supply UTF-8 Markdown or plain text')
    text = path.read_text(encoding='utf-8-sig')
    if not text.strip():
        raise ValueError('Empty source')
    return text


def write_new(path, data):
    with path.open('xb') as stream:
        stream.write(data)


def matter(command, key, input_path):
    if not re.fullmatch('[a-z0-9][a-z0-9_-]{0,79}', key):
        raise ValueError('Use a lower-case matter ID with letters, digits, underscores or hyphens')
    root = Path('.legal-matters')
    folder = root / key
    for directory in (root, folder):
        if directory.is_symlink():
            raise ValueError('Refusing linked matter directory')
        if command == 'save':
            directory.mkdir(mode=0o700, exist_ok=True)
    if command == 'save':
        source(input_path)
        data = input_path.read_bytes()
        stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
        target = folder / f'{stamp}-{hashlib.sha256(data).hexdigest()}.md'
        write_new(target, data)
        print(target)
    else:
        for path in sorted(folder.glob('*.md')):
            if path.is_symlink():
                raise ValueError('Refusing linked version')
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
            print(json.dumps(dict(version=str(path), intact=path.stem.endswith('-' + digest))))


def blocks(text):
    lines = iter(text.splitlines())
    table = []
    for line in [*lines, '']:
        if line.strip().startswith('|') and line.strip().endswith('|') and line.count('|') >= 2:
            cells = [c.strip() for c in line.strip()[1:-1].split('|')]
            if not all(re.fullmatch(':?-{2,}:?', c) for c in cells):
                table.append(cells)
            continue
        if table:
            yield 'table', table
            table = []
        if line.strip():
            heading = re.match(r'^(#{1,6})\s+(.+)', line)
            yield ('heading', heading[2]) if heading else ('body', line)


def word(text, old=None):
    from docx import Document
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    from docx.shared import Mm
    doc = Document()
    section = doc.sections[0]
    section.page_width, section.page_height = Mm(210), Mm(297)
    section.header.paragraphs[0].text = 'PRIVATE   /   DRAFT FOR REVIEW'
    footer = section.footer.paragraphs[0]
    footer.add_run('Page ')
    field = OxmlElement('w:fldSimple')
    field.set(qn('w:instr'), 'PAGE')
    footer._p.append(field)
    if old is None:
        for kind, value in blocks(text):
            if kind == 'table':
                table = doc.add_table(rows=len(value), cols=max(map(len, value)))
                table.style = 'Light Shading Accent 1'
                for i, row in enumerate(value):
                    for j, cell in enumerate(row):
                        table.cell(i, j).text = cell
            elif kind == 'heading':
                doc.add_heading(value, level=1)
            else:
                doc.add_paragraph(value)
    else:
        # One text stream preserves line breaks as revisions even across moved clauses.
        doc.settings.element.append(OxmlElement('w:trackRevisions'))
        paragraph = doc.add_paragraph()
        before, after = [re.findall(r'\S+|\s+', s) for s in (old, text)]
        stamp = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        def revision(tag, tokens, number):
            node = OxmlElement('w:' + tag)
            for key, value in [('id', str(number)), ('author', 'Legal comparison'), ('date', stamp)]:
                node.set(qn('w:' + key), value)
            run = paragraph.add_run(''.join(tokens))
            if tag == 'del':
                for part in run._r.findall(qn('w:t')):
                    part.tag = qn('w:delText')
            node.append(run._r)
            paragraph._p.append(node)
        matcher = difflib.SequenceMatcher(None, before, after, autojunk=False)
        for n, (op, i, j, k, l) in enumerate(matcher.get_opcodes()):
            if op == 'equal':
                paragraph.add_run(''.join(before[i:j]))
            if op in ('delete', 'replace'):
                revision('del', before[i:j], 2*n)
            if op in ('insert', 'replace'):
                revision('ins', after[k:l], 2*n+1)
    output = io.BytesIO()
    doc.save(output)
    return output.getvalue()


def pdf(text):
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle
    for name, file in [('Body', 'Vera.ttf'), ('Title', 'VeraBd.ttf')]:
        pdfmetrics.registerFont(TTFont(name, file))
    navy = colors.HexColor('#133253')
    style = ParagraphStyle('body', fontName='Body', fontSize=10, leading=15, spaceAfter=6)
    heading = ParagraphStyle('heading', fontName='Title', fontSize=14, leading=19,
                             textColor=navy, spaceBefore=9, spaceAfter=7, keepWithNext=True)
    def para(line, fmt=style):
        for icon, label in [('🔴','[HIGH]'),('🟡','[MEDIUM]'),('🟢','[LOW]'),('⚠️','[WARNING]'),
                            ('✅','[YES]'),('❌','[NO]'),('≥','>='),('≤','<=')]:
            line = line.replace(icon, label)
        missing = {c for c in line if not c.isspace() and ord(c) not in pdfmetrics.getFont(fmt.fontName).face.charWidths}
        if missing:
            raise ValueError(f'Unsupported PDF glyphs {sorted(missing)}. Export Word instead.')
        return Paragraph(escape(line), fmt)
    def frame(canvas, doc):
        canvas.setFillColor(navy)
        canvas.setFont('Title', 9)
        canvas.drawString(54, A4[1]-40, 'PRIVATE   /   DRAFT FOR REVIEW')
        canvas.drawRightString(A4[0]-54, 32, f'Page {doc.page}')
    output = io.BytesIO()
    doc = SimpleDocTemplate(output, pagesize=A4, leftMargin=54, rightMargin=54)
    story = []
    for kind, value in blocks(text):
        if kind == 'table':
            cols = max(map(len, value))
            table = Table([[para(c) for c in row] for row in value],
                          colWidths=[(doc.width-12)/cols]*cols, repeatRows=1, splitInRow=1)
            table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#dcebf6')),
                                       ('VALIGN',(0,0),(-1,-1),'TOP'),
                                       ('GRID',(0,0),(-1,-1),0.3,colors.lightgrey)]))
            story.append(table)
        else:
            story.append(para(value, heading if kind == 'heading' else style))
    doc.build(story, onFirstPage=frame, onLaterPages=frame)
    return output.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    for name in ['export', 'redline', 'save', 'history']:
        sub = commands.add_parser(name)
        if name in ('save', 'history'):
            sub.add_argument('matter')
        if name == 'redline':
            sub.add_argument('old', type=Path)
        if name != 'history':
            sub.add_argument('input', type=Path)
        if name in ('export', 'redline'):
            sub.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.command in ('save', 'history'):
        return matter(args.command, args.matter, getattr(args, 'input', None))
    text = source(args.input)
    if args.output.suffix.lower() == '.docx':
        data = word(text, source(args.old) if args.command == 'redline' else None)
    elif args.command == 'export' and args.output.suffix.lower() == '.pdf':
        data = pdf(text)
    else:
        parser.error('Use .docx for redlines or .docx/.pdf for exports')
    write_new(args.output, data)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, ImportError) as error:
        raise SystemExit(str(error))
