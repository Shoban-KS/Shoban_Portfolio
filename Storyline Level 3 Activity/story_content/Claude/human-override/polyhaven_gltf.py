#!/usr/bin/env python3
"""Download Poly Haven models as glTF (1K textures) by keyword.

Usage:
  python polyhaven_gltf.py --list                 preview matches only
  python polyhaven_gltf.py                        download with default keywords
  python polyhaven_gltf.py lamp barrier crate     download your own keywords
Options: --res 1k|2k  --max 40  --out assets/models

Models are CC0 (free for any use). Needs Python 3 only, no extra packages.
Run it from the human-override project folder.
"""
import json, os, sys, urllib.request

API = "https://api.polyhaven.com"
HEADERS = {"User-Agent": "human-override-course-downloader"}
DEFAULTS = ["lamp", "street", "traffic", "barrier", "cone", "bench", "bin", "dumpster",
            "crate", "barrel", "pallet", "fence", "sign", "hydrant", "pipe", "vent",
            "cable", "concrete", "brick", "pillar", "bollard", "trash", "chair",
            "desk", "monitor", "computer", "radio", "rubble", "debris", "wheel"]


def fetch(url):
    req = urllib.request.Request(url, headers=HEADERS)
    return urllib.request.urlopen(req, timeout=120).read()


def save(url, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(fetch(url))


def main():
    a = sys.argv[1:]
    opt = {"--res": "1k", "--max": "40", "--out": "assets/models"}
    only_list = False
    words = []
    i = 0
    while i < len(a):
        if a[i] == "--list":
            only_list = True
        elif a[i] in opt and i + 1 < len(a):
            opt[a[i]] = a[i + 1]
            i += 1
        else:
            words.append(a[i].lower())
        i += 1
    words = words or DEFAULTS
    limit, res, out = int(opt["--max"]), opt["--res"], opt["--out"]

    assets = json.loads(fetch(API + "/assets?t=models"))
    hits = []
    for aid, info in assets.items():
        text = " ".join([aid, info.get("name", "")] + info.get("categories", []) + info.get("tags", [])).lower()
        if any(w in text for w in words):
            hits.append((aid, info.get("name", aid)))
    print(f"{len(hits)} models match. Showing/downloading up to {limit}.")

    for aid, name in sorted(hits)[:limit]:
        if only_list:
            print(" -", aid, "|", name)
            continue
        folder = os.path.join(out, aid)
        if os.path.isdir(folder):
            print("skip (exists):", aid)
            continue
        try:
            files = json.loads(fetch(f"{API}/files/{aid}"))
            gl = files.get("gltf")
            if not gl:
                print("no glTF for", aid)
                continue
            r = res if res in gl else sorted(gl.keys())[0]
            entry = gl[r]["gltf"]
            save(entry["url"], os.path.join(folder, os.path.basename(entry["url"])))
            for rel, inc in entry.get("include", {}).items():
                save(inc["url"], os.path.join(folder, rel))
            print("ok:", aid, f"({r})")
        except Exception as e:
            print("FAILED:", aid, e)
    print("Done. Models are in", out)


if __name__ == "__main__":
    main()
