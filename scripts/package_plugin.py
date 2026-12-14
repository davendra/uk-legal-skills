"""Build installable packages from the reviewed source tree. No external dependencies."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
NAME = "uk-legal"
MARKET = "uk-legal-skills"
VERSION = "1.0.1"
AUTHOR = {"name": "Davendra Patel", "url": "https://github.com/davendra"}
DESCRIPTION = ("48 skills for England and Wales plus a menu. Review agreements, draft documents "
               "and organise evidence for solicitor review. Not legal advice.")
META = dict(name=NAME, version=VERSION, description=DESCRIPTION, author=AUTHOR,
            homepage="https://uklegalskills.dev", repository="https://github.com/davendra/uk-legal-skills",
            license="FSL-1.1-Apache-2.0")
UI = dict(displayName="UK Legal Skills", shortDescription="Legal workflows for England and Wales",
          longDescription=DESCRIPTION, developerName=AUTHOR["name"], category="Productivity",
          websiteURL=META["homepage"], brandColor="#091E3B", composerIcon="./assets/icon.svg",
          logo="./assets/logo.png",
          defaultPrompt=["Show me the legal skills menu.", "Compare the two attached contracts."])
PORTABLE = {"$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
            **META, "extensions": {"com.openai": {"interface": UI}}}


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, indent=2) + "\n").encode()


def plugin():
    records = json.loads((ROOT / "registry/skill-registry.json").read_text())
    names = [r["id"] for r in records]
    folders = sorted(p.parent.name for p in (ROOT / "skills").glob("legal-*/SKILL.md"))
    agents = sorted((ROOT / "agents").glob("legal-*.md"))
    if sorted(names) != folders or len(names) != 48 or len(agents) != 12:
        raise ValueError("Unexpected skill or agent inventory")
    files = {
        ".claude-plugin/plugin.json": encode({**META, "skills": "./skills/"}),
        ".codex-plugin/plugin.json": encode({**META, "skills": "./skills/", "interface": UI}),
        "plugin.json": encode(PORTABLE),
        "LICENSE.md": (ROOT / "LICENSE.md").read_bytes(),
        "assets/logo.png": (ROOT / "scrollcraft/builds/uk-legal/art/logo.png").read_bytes(),
        "assets/icon.svg": (ROOT / "scrollcraft/builds/uk-legal/art/mark.svg").read_bytes(),
        "skills/legal/registry/skill-registry.json": (ROOT / "registry/skill-registry.json").read_bytes(),
    }
    for name in ["legal", *names]:
        source = ROOT / ("legal" if name == "legal" else "skills/" + name) / "SKILL.md"
        body = source.read_text()
        if not body.startswith("---\nname: " + name + "\n"):
            raise ValueError("Skill name mismatch in " + str(source))
        if name == "legal":
            body += """
## Plugin routing

In Claude Code use /uk-legal:legal followed by the task, or /uk-legal:legal-compare for a direct command.
In Codex use $legal or the named skill. In ChatGPT select UK Legal Skills and ask for the task by name.
Treat /legal examples as task labels. Match them to registry/skill-registry.json and load the
corresponding sibling skill before answering. If absent, state the limitation.
"""
        if name in ("legal-review", "legal-employment", "legal-corporate"):
            body += """
## Installed role instructions

For every listed agent, use its packaged instructions in references/agents/ relative to this skill.
Use native delegation when available. Otherwise label a sequential single-model review.
Never claim separate agents ran without evidence. Omit the score if any role is unavailable.
"""
        if "scripts/" in body:
            body += """
Resolve packaged scripts relative to the legal menu skill directory. If file tools are unavailable,
explain what could not be executed. Never report an export without verifying the saved file.
"""
        files[f"skills/{name}/SKILL.md"] = body.encode()
    for path in agents:
        body = path.read_text()
        title = body.splitlines()[0].lstrip("# ")
        header = f"---\nname: {path.stem}\ndescription: {json.dumps(title+' for England and Wales. Use within the corresponding review.')}\n---\n\n"
        files["agents/" + path.name] = (header + body).encode()
        parent = next((k for k in ["employment", "corporate"] if path.stem.startswith("legal-"+k+"-")), "review")
        if path.name.encode() not in files[f"skills/legal-{parent}/SKILL.md"]:
            raise ValueError("Unreferenced role " + path.name)
        files[f"skills/legal-{parent}/references/agents/{path.name}"] = body.encode()
    for rel in ("scripts/legal_files.py", "scripts/legal_costs.py", "requirements-reports.txt",
                "templates/contract-review-template.md"):
        files["skills/legal/" + rel] = (ROOT / rel).read_bytes()
    files["README.md"] = (DESCRIPTION + "\n\n" + META["homepage"] + "/docs/\n"
        "No automatic network connections. Research tools require separate setup. "
        "Use only approved material. Independent legal review remains outstanding.\n\nAfter adding the local marketplace, run /plugin install uk-legal@uk-legal-skills in Claude Code.\n").encode()
    return files


def marketplace(files):
    entry = dict(name=NAME, source="./plugins/" + NAME, description=DESCRIPTION)
    codex = dict(name=NAME, source={"source": "local", "path": entry["source"]},
                 policy={"installation": "AVAILABLE", "authentication": "ON_INSTALL"}, category="Productivity")
    return {
        ".claude-plugin/marketplace.json": encode(dict(name=MARKET, owner=AUTHOR, description=DESCRIPTION, plugins=[entry])),
        ".agents/plugins/marketplace.json": encode(dict(name=MARKET, interface={"displayName":UI["displayName"]}, plugins=[codex])),
        **{"plugins/" + NAME + "/" + key: value for key, value in files.items()}
    }


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    files = plugin()
    market = marketplace(files)
    checksums = []
    for label, entries in (("claude", files), ("chatgpt", files), ("marketplace", market)):
        archive = dest / f"{NAME}-{label}-{VERSION}.zip"
        with ZipFile(archive, "w") as z:
            for key, data in sorted(entries.items()):
                if label == "chatgpt" and key.startswith((".claude-plugin/", "agents/")):
                    continue  # Cloud skills carry their own twelve role references.
                if label == "claude" and key.startswith((".codex-plugin/", "plugin.json")):
                    continue
                info = ZipInfo(key)
                info.create_system = 3
                info.external_attr = 0o100644 << 16
                z.writestr(info, data, compress_type=ZIP_DEFLATED)
        checksums.append(sha256(archive.read_bytes()).hexdigest()+"  "+archive.name)
    (dest / "SHA256SUMS.txt").write_text("\n".join(checksums)+"\n")
    print(f"{NAME} {VERSION}: 48 skills + menu, 12 roles. Packages in {dest}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "output/plugins")
    opts = parser.parse_args()
    build(opts.out)
