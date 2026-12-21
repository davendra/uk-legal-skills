"""Publish the three tested plugin archives from main. Run only in the release job."""
import hashlib
import json
import re
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile

PACKAGER = Path("scripts/package_plugin.py")
HOSTS = ("claude", "chatgpt", "marketplace")


def run(*args):
    return subprocess.check_output(args, text=True).strip()


def version(value):
    if not re.fullmatch(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)", value):
        raise ValueError("Expected a numeric major.minor.patch version")
    return tuple(map(int, value.split(".")))


def contents(archive):
    # Different zlib versions can encode the same files differently.
    with ZipFile(archive) as z:
        if len(z.namelist()) != len(set(z.namelist())):
            raise ValueError("Duplicate archive entry")
        return {name: z.read(name) for name in z.namelist()}


def build(dest, current):
    run("python3", str(PACKAGER), "--out", str(dest))
    checksums = []
    for host in HOSTS:
        file = dest / f"uk-legal-{host}.zip"
        (dest / f"uk-legal-{host}-{current}.zip").replace(file)
        checksums.append(hashlib.sha256(file.read_bytes()).hexdigest() + "  " + file.name)
    (dest / "SHA256SUMS.txt").write_text("\n".join(checksums) + "\n")
    subprocess.run(["sha256sum", "-c", "SHA256SUMS.txt"], cwd=dest, check=True)


def publish(tmp):
    source = PACKAGER.read_text()
    current = re.search(r'^VERSION = "([^"]+)"$', source, re.M)[1]
    major, minor, patch = version(current)
    releases = json.loads(run("gh", "release", "list", "--limit", "100",
                              "--json", "tagName,isDraft,isLatest"))
    latest = next((r["tagName"] for r in releases if r["isLatest"]), None)
    if releases and not latest and not all(r["isDraft"] for r in releases):
        raise RuntimeError("No latest stable release found")
    if latest and version(current) < version(latest.removeprefix("v")):
        raise RuntimeError("Refusing a version rollback")

    dest = tmp / "release"
    build(dest, current)
    bump = latest == "v" + current
    if bump:
        previous = tmp / "previous"
        run("gh", "release", "download", latest, "--dir", str(previous))
        if all(contents(previous / f.name) == contents(f) for f in dest.glob("*.zip")):
            print("Plugin contents unchanged. Skipping publication.")
            return
        new = f"{major}.{minor}.{patch + 1}"
        PACKAGER.write_text(source.replace(f'VERSION = "{current}"', f'VERSION = "{new}"', 1))
        current = new
        build(dest, current)

    tag = "v" + current
    subprocess.run(["python3", "-m", "unittest", "discover", "-s", "tests",
                    "-p", "test_plugin.py"], check=True)
    if run("git", "ls-remote", "origin", "refs/heads/main").split()[0] != run("git", "rev-parse", "HEAD"):
        print("A newer push superseded this run.")
        return
    if bump:
        run("git", "commit", "-m", f"Release UK Legal Skills {tag}", "--", str(PACKAGER))
        run("git", "push", "origin", "HEAD:main")

    sha = run("git", "rev-parse", "HEAD")
    notes = ("Claude Code and Codex use uk-legal-marketplace.zip. Keep the extracted folder in place. "
             "For ChatGPT upload uk-legal-chatgpt.zip intact. The standalone Claude archive is "
             "uk-legal-claude.zip.\n\n[Installation guide](https://uklegalskills.dev/docs/) · "
             f"[Source commit](https://github.com/davendra/uk-legal-skills/commit/{sha})")
    if any(r["tagName"] == tag and r["isDraft"] for r in releases):
        draft = json.loads(run("gh", "release", "view", tag, "--json", "targetCommitish,isDraft"))
        if not draft["isDraft"] or draft["targetCommitish"] != sha:
            raise RuntimeError("Conflicting draft. Check it before retrying.")
    else:
        run("gh", "release", "create", tag, "--draft", "--target", sha, "--title",
            "UK Legal Skills " + tag, "--notes", notes)
    run("gh", "release", "upload", tag, *map(str, dest.iterdir()), "--clobber")
    verify = tmp / "verify"
    run("gh", "release", "download", tag, "--dir", str(verify))
    if {p.name: p.read_bytes() for p in dest.iterdir()} != {p.name: p.read_bytes() for p in verify.iterdir()}:
        raise RuntimeError("Draft assets differ from the tested files")
    print(run("gh", "release", "edit", tag, "--draft=false", "--latest"))


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as directory:
        publish(Path(directory))
