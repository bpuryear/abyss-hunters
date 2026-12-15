"""Export tracked source and recent review media from a clean release checkout."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile


def git(*args):
    return subprocess.check_output(["git", *args])


def export(directory):
    if git("status", "--porcelain"):
        raise SystemExit("Commit the release before exporting its source.")
    version = json.loads(Path("package.json").read_text())["version"]
    current = "docs/evidence/core" + version.split(".")[1] + "/"
    names = git("ls-files", "-z").decode().rstrip("\0").split("\0")
    media = (".png", ".jpg", ".wav", ".mp4", ".webm")
    names = [
        name for name in names
        if not (name.startswith("docs/evidence/") and name.endswith(media)
                and not name.startswith(current))
    ]
    prefix = "abyss-hunters/"
    target = directory / f"Abyss-{version}-source.zip"
    with TemporaryDirectory(dir=directory) as work:
        archive = Path(work) / target.name
        git("archive", "--format=zip", "--prefix=" + prefix,
            "-o", str(archive), "HEAD", "--", *names)
        with ZipFile(archive) as zipped:
            for name in names:
                if zipped.read(prefix + name) != Path(name).read_bytes():
                    raise SystemExit("Source differs from archive in " + name)
        digest = sha256(archive.read_bytes()).hexdigest()
        if target.exists() and sha256(target.read_bytes()).hexdigest() != digest:
            raise SystemExit(f"Refusing to replace a different archive at {target}")
        archive.replace(target)
    print(f"Verified {len(names)} files in {target}  SHA256 {digest}")


if __name__ == "__main__":
    export(Path(sys.argv[1] if len(sys.argv) > 1 else "..").resolve())
