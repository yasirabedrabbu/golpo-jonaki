import os
from pathlib import Path

import requests
from dotenv import load_dotenv, set_key

BASE = Path(__file__).parent
ENV = BASE / ".env"
load_dotenv(ENV)
KEY = os.getenv("CARTESIA_API_KEY", "").strip()
if not KEY:
    raise SystemExit(".env-e CARTESIA_API_KEY dao")
HEADERS = {"Authorization": f"Bearer {KEY}", "Cartesia-Version": "2026-08-14"}

SLOTS = {
    "masculine": ["NARRATOR", "MAN", "OLD_MAN", "BOY"],
    "feminine": ["WOMAN", "OLD_WOMAN", "GIRL"],
}


def bengali_voices():
    voices, params = [], {"language": "bn", "limit": 100,
                          "expand[]": "preview_file_url"}
    while True:
        r = requests.get("https://api.cartesia.ai/voices",
                         headers=HEADERS, params=params, timeout=60)
        if not r.ok:
            raise SystemExit(f"Cartesia {r.status_code}: {r.text[:300]}")
        page = r.json()
        voices += page["data"]
        if not page.get("has_more") or not page["data"]:
            return voices
        params["starting_after"] = page["data"][-1]["id"]


def save_preview(voice, path):
    url = voice.get("preview_file_url")
    if not url:
        return
    headers = HEADERS if url.startswith("https://api.cartesia.ai/") else {}
    try:
        r = requests.get(url, headers=headers, timeout=60)
        r.raise_for_status()
        path.write_bytes(r.content)
    except requests.RequestException as e:
        print(f"  preview pawa jay nai: {e}")


voices = bengali_voices()
if not voices:
    raise SystemExit("Kono Bengali voice pawa jay nai")

previews = BASE / "voice_previews"
previews.mkdir(exist_ok=True)
print(f"{len(voices)} ta Bengali voice:\n")
for v in voices:
    print(f"{v.get('gender')} | {v['name']} | {v['id']}")
    save_preview(v, previews / f"{v.get('gender')}_{v['id']}.wav")

print("\n.env-e boshano hocche:")
for gender, slots in SLOTS.items():
    pool = [v for v in voices if v.get("gender") == gender]
    if not pool:
        print(f"{gender} voice nai, nije boshao: {', '.join(slots)}")
        continue
    for i, slot in enumerate(slots):
        name = f"VOICE_{slot}"
        if os.getenv(name, "").strip():
            print(f"{name}: age thekei ache")
            continue
        v = pool[i % len(pool)]
        set_key(str(ENV), name, v["id"], quote_mode="never")
        print(f"{name} = {v['name']}")