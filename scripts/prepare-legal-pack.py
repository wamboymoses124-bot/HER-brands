"""Turn the owner's legal pack into public page text.

Section A and the sources list stay out of the site. They are planning notes.
Note for owner and Attorney check boxes are removed. Placeholders stay.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path("/cursor/stores/bot/her-brands/her-brands-legal-pack.md")
OUT = ROOT / "src" / "content" / "legal-pack.json"

PAGES = [
    ("B1.", "company", "Company and website information"),
    ("B2.", "terms", "Terms and conditions"),
    ("B3.", "privacy", "Privacy policy"),
    ("B4.", "cookies", "Cookie and marketing consent"),
    ("B5.", "returns", "Returns and refunds"),
    ("B6.", "shipping", "Delivery and shipping"),
    ("B7.", "personalised", "Personalised products"),
    ("B8.", "downloads", "Digital downloads"),
    ("B9.", "loyalty", "Membership and rewards"),
    ("B10.", "safety", "Product safety"),
    ("B11.", "limited-editions", "Limited editions"),
]


def strip_notes(text: str) -> str:
    lines = text.splitlines()
    kept: list[str] = []
    index = 0
    while index < len(lines):
        line = lines[index]
        if line.startswith(">"):
            block = [line]
            index += 1
            while index < len(lines) and (lines[index].startswith(">") or (lines[index].strip() == "" and index + 1 < len(lines) and lines[index + 1].startswith(">"))):
                block.append(lines[index])
                index += 1
            blob = "\n".join(block)
            if "Attorney check" in blob or "Note for owner" in blob:
                continue
            kept.extend(block)
            continue
        stripped = line.strip()
        if stripped.lower().startswith("**note") and "owner" in stripped.lower()[:40] or stripped.lower().startswith("note for owner") or stripped.lower().startswith("notes for owner"):
            index += 1
            while index < len(lines) and not lines[index].startswith("#") and lines[index].strip() != "---":
                index += 1
            continue
        line = line.replace(" [Attorney check]", "").replace("[Attorney check]", "")
        kept.append(line)
        index += 1
    cleaned = "\n".join(kept)
    while "\n\n\n" in cleaned:
        cleaned = cleaned.replace("\n\n\n", "\n\n")
    return cleaned.strip()


def main() -> None:
    raw = SOURCE.read_text(encoding="utf-8")
    docs = []
    for marker, slug, title in PAGES:
        heading = f"# {marker}"
        start = raw.find(heading)
        if start < 0:
            raise SystemExit(f"Missing {heading}")
        rest = raw[start + len(heading) :]
        nxt = rest.find("\n# ")
        body = rest if nxt < 0 else rest[:nxt]
        body = strip_notes(body)
        body = body.replace("---", "").strip()
        if "Note for owner" in body or "Attorney check" in body:
            raise SystemExit(f"{slug} still has an internal note")
        docs.append({"slug": slug, "title": title, "markdown": body})
    OUT.write_text(json.dumps(docs, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(docs)} legal pages")


if __name__ == "__main__":
    main()
