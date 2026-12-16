#!/usr/bin/env python3
"""Refuses real keys and personal details in this repository, which is PUBLIC.

Runs before every commit (.githooks/pre-commit) and on every push (.github/workflows/check-secrets.yml).
Usage: python3 scripts/check_secrets.py [--staged]

Saved Postman answers come from a live install, so they bring its keys along. Put a placeholder
in their place, for example <NVIDIA_API_KEY>. The Docker Hub pull token in the install commands
is there on purpose and is the one exception. A match is reported by place and kind, never printed.
"""
import re
import subprocess
import sys

KINDS = {
    "NVIDIA key": r"nvapi-[A-Za-z0-9_-]{20,}",
    "AI provider key": r"\bsk-(?!your|xxx)[A-Za-z0-9_-]{24,}",
    "Google API key": r"AIza[A-Za-z0-9_-]{30,}",
    "Groq key": r"gsk_[A-Za-z0-9]{30,}",
    "GitHub token": r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})",
    "AWS key": r"\bAKIA[0-9A-Z]{16}\b",
    "Slack or Telegram token": r"xox[abp]-[A-Za-z0-9-]{20,}|\b\d{9,10}:AA[A-Za-z0-9_-]{32,}",
    "sign-in token": r"eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}",
    "private key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "password hash": r"\$2[aby]\$\d\d\$[./A-Za-z0-9]{20,}",
    "license key": r"\bOLY-(?!XXXX)[A-Z0-9]{4,}-[A-Z0-9-]{8,}",
    "app client key": r'clientKey\\?"\s*:\s*\\?"(?!REDACTED)[A-Za-z0-9_-]{20,}',
    "private email or development address": r"deepakpandey(?:gonda)?(?:@|\.in\b)",
}


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, check=True).stdout


def main():
    staged = "--staged" in sys.argv
    names = git("diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z") if staged else git("ls-files", "-z")
    problems = []
    for name in filter(None, names.decode().split("\0")):
        if name == "scripts/check_secrets.py":
            continue
        raw = git("show", f":{name}") if staged else open(name, "rb").read()
        if b"\0" in raw[:8000]:
            continue
        for number, line in enumerate(raw.decode("utf-8", "replace").splitlines(), 1):
            problems += [f"{name}:{number}: {kind}" for kind, pattern in KINDS.items() if re.search(pattern, line)]
    if problems:
        print("This repository is public. Replace these with placeholders:\n- " + "\n- ".join(problems), file=sys.stderr)
        return 1
    print("No keys or personal details found.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
