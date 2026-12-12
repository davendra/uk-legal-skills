"""Stage portable skills into an explicit host skill directory without replacing files."""
import argparse
from pathlib import Path
from shutil import copy2

base = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("destination", type=Path)
dest = parser.parse_args().destination
folders = [base / "legal", *sorted((base / "skills").glob("legal-*"))]
for folder in folders:
    target = dest / folder.name
    if target.exists() or target.is_symlink():
        raise SystemExit(f"Already present: {target}. Choose a clean destination.")
for folder in folders:
    target = dest / folder.name
    target.mkdir(parents=True)
    copy2(folder / "SKILL.md", target)
for name, pattern in [("agents", "legal-*.md"), ("scripts", "*.py"), ("templates", "*")]:
    target = dest / "legal" / name
    target.mkdir()
    for file in (base / name).glob(pattern):
        if file.is_file():
            copy2(file, target)
copy2(base / "requirements-reports.txt", dest / "legal")
print(f"Prepared {len(folders)-1} commands and router in {dest}")
