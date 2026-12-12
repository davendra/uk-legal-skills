"""Produce a review queue. A match is a candidate, not a verified rule."""
import argparse
import csv
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
parser.add_argument('--require-reviewed', action='store_true')
args = parser.parse_args()
ledger = Path('registry/legal-reviews.json')
previous = json.loads(ledger.read_text()) if ledger.exists() else {}
current = {}
patterns = {
    'amount': r'£\s*\d|\bGBP\s*\d|\d\s*%',
    'time': r'\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve)[ -]+(?:working |business |calendar )?(?:hours?|days?|weeks?|months?|years?)\b|\b20\d\d\b|deadline|limitation|commencement',
    'authority': r'\b(?:act|regulations?|order|rules?|sections?|articles?|schedule|statutory|CPR|ERA|WTR|UK GDPR|GDPR|DPA|MLR|CA|CRA|HA|RRA|PECR|ICO|FCA|HMRC|Acas|ss?\.?\s*\d+|reg\.?\s*\d+)\b'
}
files = [Path('legal/SKILL.md'), *sorted(Path('skills').glob('*/SKILL.md')), *sorted(Path('agents').glob('legal-*.md'))]
pending = []
rows = []
groups = {}

for path in files:
    key = str(path)
    digest = sha256(path.read_bytes()).hexdigest()
    review = previous.get(key, {})
    if review.get('sha256') != digest:
        review = dict(sha256=digest, reviewedOn=None, reviewer=None, evidence=None)
    current[key] = review
    if any(not isinstance(review.get(field), str) or not review[field].strip()
           for field in ('reviewedOn', 'reviewer', 'evidence')):
        pending.append(key)
    else:
        when = date.fromisoformat(review['reviewedOn'])
        if when > date.today():
            raise SystemExit('Future review date for ' + key)
        note = Path(review['evidence'])
        if (note.is_absolute() or Path.cwd() not in note.resolve().parents or
                not note.is_file() or not note.read_bytes().strip()):
            raise SystemExit('Missing or invalid review evidence for ' + key)
    for n, line in enumerate(path.read_text().splitlines(), 1):
        kinds = [kind for kind, regex in patterns.items() if re.search(regex, line, re.I)]
        if kinds:
            candidate = line.strip()
            rows.append([key, n, ','.join(kinds), candidate])
            groups.setdefault(candidate, (kinds, []))[1].append(f'{key}:{n}')
if args.check or args.require_reviewed:
    if previous != current:
        raise SystemExit('Review inventory changed. Regenerate with python3 scripts/legal_inventory.py')
else:
    ledger.write_text(json.dumps(current, indent=2) + '\n')
    Path('output').mkdir(exist_ok=True)
    with open('output/legal-inventory.csv', 'w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['source', 'line', 'categories', 'candidate'])
        writer.writerows(rows)
    with open('output/legal-review-queue.csv', 'w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(['id', 'categories', 'occurrences', 'locations', 'candidate'])
        # Dates and amounts first, then repeated references within each group.
        ordered = sorted(groups.items(), key=lambda pair: (
            not set(pair[1][0]).intersection({'time', 'amount'}), -len(pair[1][1]), pair[0]))
        for text, (kinds, locations) in ordered:
            key = sha256(text.encode('utf-8')).hexdigest()[:16]
            writer.writerow([key, ','.join(kinds), len(locations), ' | '.join(locations), text])
print(f'{len(rows)} candidate lines ({len(groups)} distinct) across {len(files)} files. {len(pending)} pending independent legal review.')
if args.require_reviewed and pending:
    sys.exit('Release blocked until review evidence is recorded.')
