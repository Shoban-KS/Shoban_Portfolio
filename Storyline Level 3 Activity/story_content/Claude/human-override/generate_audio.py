#!/usr/bin/env python3
"""Generate every Human Override narration line as an MP3 with ElevenLabs.

Run it from the human-override project folder:

  Windows PowerShell:   $env:ELEVENLABS_API_KEY = "your-key"
  Windows cmd:          set ELEVENLABS_API_KEY=your-key   (no quotes, no spaces around =)
  macOS / Linux:        export ELEVENLABS_API_KEY="your-key"

  python generate_audio.py --dry-run          preview what will be generated (no API calls)
  python generate_audio.py --only N001 R001   generate just those lines first, as a test
  python generate_audio.py                    generate all 38 lines
  python generate_audio.py --force            regenerate lines that already exist

Reads NARRATION_SCRIPT.md and saves assets/audio/N001.mp3, R001.mp3 and so on.
Lines whose MP3 already exists are skipped, so you can re-run safely.
If the environment variable is not set, the script simply asks you to paste the key when it runs.
Needs Python 3 only. Never type your API key into this file or share it.
"""
import argparse, getpass, json, os, re, sys, time, urllib.error, urllib.request

VOICES = {
    "Narrator": "wyWA56cQNU2KqUW4eCsI",  # Clyde
    "Juno": "DODLEQrClDo8wCz460ld",      # Lauren B - Friendly & Comforting
}
ROW = re.compile(r"\|\s*\d+\s*\|\s*`assets/audio/([NR]\d+)\.mp3`\s*\|\s*(Narrator|Juno)\s*\|[^|]*\|\s*(.+?)\s*\|\s*$")


def parse(path):
    rows = []
    with open(path, encoding="utf-8") as f:
        for line in f:
            m = ROW.match(line.strip())
            if m:
                rows.append((m.group(1), m.group(2), m.group(3)))
    return rows


def speak(key, voice, text, model, fmt):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format={fmt}"
    body = json.dumps({"text": text, "model_id": model,
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST", headers={
        "xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    for attempt in range(1, 5):
        try:
            return urllib.request.urlopen(req, timeout=120).read()
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:300]
            if e.code in (429, 500, 502, 503) and attempt < 4:
                time.sleep(2 * attempt)
                continue
            if e.code == 401:
                sys.exit("ElevenLabs rejected the API key (401). Check ELEVENLABS_API_KEY.")
            if e.code in (400, 404, 422):
                sys.exit(f"ElevenLabs error {e.code}: {detail}\n"
                         "If it mentions the voice or the model, add the voice to 'My Voices' in your "
                         "ElevenLabs account, or try --model eleven_multilingual_v2.")
            sys.exit(f"ElevenLabs error {e.code}: {detail}")
        except urllib.error.URLError as e:
            if attempt < 4:
                time.sleep(2 * attempt)
                continue
            sys.exit(f"Network error: {e.reason}")


def main():
    ap = argparse.ArgumentParser(description="Generate Human Override narration MP3s.")
    ap.add_argument("--only", nargs="*", help="only these IDs, e.g. N001 R001")
    ap.add_argument("--force", action="store_true", help="regenerate existing files")
    ap.add_argument("--dry-run", action="store_true", help="list lines without calling the API")
    ap.add_argument("--model", default="eleven_v4", help="ElevenLabs model id (default eleven_v4)")
    ap.add_argument("--format", default="mp3_44100_64", help="output format (default mp3_44100_64)")
    ap.add_argument("--script", default="NARRATION_SCRIPT.md")
    ap.add_argument("--out", default="assets/audio")
    a = ap.parse_args()

    rows = parse(a.script)
    if not rows:
        sys.exit(f"No lines found in {a.script}. Run this from the project folder.")
    if a.only:
        wanted = {x.upper() for x in a.only}
        rows = [r for r in rows if r[0] in wanted]
        if not rows:
            sys.exit("None of the IDs you gave were found in the script.")
    todo = [r for r in rows if a.force or not os.path.exists(os.path.join(a.out, r[0] + ".mp3"))]
    chars = sum(len(r[2]) for r in todo)
    print(f"{len(rows)} lines selected, {len(todo)} to generate, about {chars} characters.")
    if a.dry_run:
        for i, v, t in todo:
            print(f"  {i}  {v:<8} {t[:70]}{'...' if len(t) > 70 else ''}")
        return
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        key = getpass.getpass("Paste your ElevenLabs API key and press Enter (nothing shows as you type): ").strip()
    if not key:
        sys.exit("No API key given.")
    os.makedirs(a.out, exist_ok=True)
    for n, (i, who, text) in enumerate(todo, 1):
        audio = speak(key, VOICES[who], text, a.model, a.format)
        with open(os.path.join(a.out, i + ".mp3"), "wb") as f:
            f.write(audio)
        print(f"[{n}/{len(todo)}] {i}.mp3  ({who}, {len(audio) // 1024} KB)")
        time.sleep(0.4)
    print(f"Done. Files are in {a.out}. Reload the course; any line with an MP3 now plays it.")


if __name__ == "__main__":
    main()
