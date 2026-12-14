import json
import os
import urllib.error
import urllib.request
from pathlib import Path

env = Path(__file__).with_name(".env")
if env.exists():
    for line in env.read_text(encoding="utf-8-sig").splitlines():
        name, sep, value = line.partition("=")
        if sep and not name.lstrip().startswith("#"):
            os.environ.setdefault(name.strip(), value.strip())

key = os.environ.get("CARTESIA_API_KEY")
if not key:
    raise SystemExit("CARTESIA_API_KEY is missing from .env")

body = {
    "model_id": "sonic-3.6",
    "transcript": "Hi, thanks for calling Cartesia. How can I help you today?",
    "voice": "db6b0ed5-d5d3-463d-ae85-518a07d3c2b4",
    "output_format": {"container": "wav", "encoding": "pcm_s16le", "sample_rate": 44100},
    "generation_config": {"speed": 1, "volume": 1},
}
request = urllib.request.Request(
    "https://api.cartesia.ai/tts/bytes",
    data=json.dumps(body).encode("utf-8"),
    headers={
        "Content-Type": "application/json",
        "X-API-Key": key,
        "Cartesia-Version": "2026-08-14",
    },
    method="POST",
)
try:
    with urllib.request.urlopen(request, timeout=120) as response:
        audio = response.read()
except urllib.error.HTTPError as e:
    raise SystemExit(f"Cartesia {e.code}: {e.read().decode(errors='replace')[:500]}")

Path("output.wav").write_bytes(audio)
print(f"Saved output.wav ({len(audio)} bytes)")