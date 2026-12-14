import base64
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
import wave
from pathlib import Path

import requests
from dotenv import load_dotenv

BASE = Path(__file__).parent
load_dotenv(BASE / ".env")
API_KEY = os.getenv("CARTESIA_API_KEY", "").strip()
MODEL = os.getenv("CARTESIA_MODEL") or "sonic-3.6"
RATE = 44100
GAP = 0.25  # duita line er majhe biroti (sec)

# script er naam = id, voice type
CHARACTERS = """
ন্যারেটর=narrator,NARRATOR
মিতু=mitu,GIRL
দাদু=dadu,OLD_MAN
ছোট মন্টু=montu,BOY
রফিক স্যার=rafiq,MAN
বল্টু=boltu,BOY
রহিমা বু=rahima,WOMAN
পাহারাদার=guard,MAN
মাঝি=majhi,OLD_MAN
গেদু চাচা=gedu,MAN
টুনি=tuni,GIRL
ফেলু=felu,BOY
টুনির মা=tuni_ma,WOMAN
রাজু=raju,BOY
দাদি=jorina,OLD_WOMAN
সোহেল=sohel,MAN
অচেনা কণ্ঠ=unknown,MAN
কালু মাঝি=kalu,OLD_MAN
ময়না=moyna,GIRL
আমেনা=amena,WOMAN
পটল=potol,MAN
জামিল=jamil,MAN
রনি=roni,MAN
কালু চাচা=kalu_old,OLD_MAN
সালমা=salma,WOMAN
তরুণ কালু=kalu_young,MAN
মা=mother_1971,WOMAN
নাবিল=nabil,BOY
ফরিদা=farida,OLD_WOMAN
আসাদ=asad,MAN
রাশেদ=rashed,MAN
কোচ=coach,OLD_MAN
গোলু=golu,BOY
সিয়াম=siam,BOY
তরুণ বাদল=badal_young,BOY
হারু=haru,MAN
লাড্ডু=laddu,BOY
রাবেয়া=rabeya,WOMAN
বাবুল=babul,MAN
"""
OFFSCREEN = {"narrator", "unknown", "asad"}

# audio tag -> Cartesia emotion (prothom match ta use hobe)
EMOTIONS = {
    "sobbing": "sad", "crying": "sad", "tearful": "sad",
    "voice breaking": "hurt", "sad": "sad", "emotional": "wistful",
    "solemn": "melancholic", "nostalgic": "nostalgic",
    "guilty": "guilty", "ashamed": "apologetic", "embarrassed": "apologetic",
    "angry": "angry", "annoyed": "frustrated", "irritated": "frustrated",
    "frustrated": "frustrated", "bitter": "frustrated", "stern": "angry",
    "disgusted": "disgusted", "sarcastic": "sarcastic", "mocking": "sarcastic",
    "screaming": "panicked", "panicking": "panicked", "alarmed": "alarmed",
    "scared": "scared", "frightened": "scared", "nervous": "anxious",
    "worried": "anxious", "trembling": "anxious", "urgent": "alarmed",
    "hesitant": "hesitant", "confused": "confused", "suspicious": "skeptical",
    "excited": "excited", "joyful": "elated", "shouting": "excited",
    "cheerful": "happy", "happy": "happy", "playful": "happy",
    "amused": "content", "smiling": "content", "relieved": "content",
    "surprised": "surprised", "shocked": "amazed", "gasps": "surprised",
    "stunned": "amazed", "curious": "curious", "thoughtful": "contemplative",
    "mysterious": "mysterious", "proud": "proud", "confident": "confident",
    "determined": "determined", "brave": "determined", "firm": "determined",
    "inspiring": "triumphant", "warmly": "affectionate",
    "affectionate": "affectionate", "gently": "sympathetic",
    "tender": "affectionate", "sincere": "sympathetic", "tired": "tired",
    "exhausted": "tired", "weak": "tired", "sleepy": "tired",
    "bored": "bored", "calm": "calm", "softly": "calm",
}


def nfc(text):
    return unicodedata.normalize("NFC", text)


CAST = {}
for row in nfc(CHARACTERS).strip().splitlines():
    name, value = row.split("=")
    CAST[name] = value.split(",")


def parse(md):
    md = nfc(re.sub(r"\\([\[\]!.*_#()\-])", r"\1", md))
    reels, current, unknown = {}, None, set()
    for line in md.splitlines():
        head = re.match(nfc(r"##\s*\*\*রিল\s+(\d+):\s*(.+?)\*\*"), line)
        if head:
            current = (int(head[1]), head[2].strip())
            continue
        item = re.match(r"\s*\d+\.\s*\*\*(.+?):\*\*\s*(.+)", line)
        if not (item and current):
            continue
        name, raw = item[1].strip(), item[2].strip()
        if name not in CAST:
            unknown.add(name)
            continue
        cid, vtype = CAST[name]
        reel = reels.setdefault(current[0], {"title": current[1], "lines": []})
        reel["lines"].append({
            "speaker": name, "id": cid, "voice": vtype,
            "onscreen": cid not in OFFSCREEN,
            "emotions": re.findall(r"\[(.*?)\]", raw),
            "text": " ".join(re.sub(r"\[.*?\]", " ", raw).split()),
        })
    if unknown:
        raise SystemExit(f"CHARACTERS-e nei: {', '.join(unknown)}")
    return reels


def payload_for(line):
    voice = (os.getenv(f"VOICE_{line['id'].upper()}", "").strip()
             or os.getenv(f"VOICE_{line['voice']}", "").strip())
    if not voice:
        raise SystemExit(f".env-e VOICE_{line['voice']} dao")

    tags = [t.lower() for t in line["emotions"]]
    text, config = line["text"], {}
    for tag in tags:
        if tag in EMOTIONS:
            config["emotion"] = EMOTIONS[tag]
            break
    if {"laughs", "giggles", "chuckles"} & set(tags):
        text = "[laughter] " + text
    if {"whispering", "muttering", "quietly", "distant"} & set(tags):
        config["volume"] = 0.7
    if {"shouting", "screaming", "loud"} & set(tags):
        config["volume"] = 1.4
    if {"slow", "long pause", "after a long pause"} & set(tags):
        config["speed"] = 0.85
    if {"quickly", "panicking", "energetic"} & set(tags):
        config["speed"] = 1.15

    payload = {
        "model_id": MODEL, "transcript": text, "voice": {"id": voice},
        "language": "bn", "add_timestamps": True,
        "output_format": {"container": "raw", "encoding": "pcm_s16le",
                          "sample_rate": RATE},
    }
    if config:
        payload["generation_config"] = config
    return payload


def request_tts(payload):
    for attempt in range(5):
        r = requests.post(
            "https://api.cartesia.ai/tts/sse",
            headers={"Authorization": f"Bearer {API_KEY}",
                     "Cartesia-Version": "2026-08-14"},
            json=payload, stream=True, timeout=300,
        )
        if r.status_code != 429 and r.status_code < 500:
            break
        time.sleep(5 * (attempt + 1))
    if not r.ok:
        raise RuntimeError(f"Cartesia {r.status_code}: {r.text[:300]}")

    audio, words = bytearray(), []
    for raw in r.iter_lines():
        if not raw.startswith(b"data:"):
            continue
        event = json.loads(raw[5:])
        if event["type"] == "chunk":
            audio.extend(base64.b64decode(event["data"]))
        elif event["type"] == "timestamps":
            t = event["word_timestamps"]
            words += [{"text": w, "start": s, "end": e}
                      for w, s, e in zip(t["words"], t["start"], t["end"])
                      if "laughter" not in w]
        elif event["type"] == "error":
            raise RuntimeError(event.get("message", "Cartesia error"))
    if not audio or not words:
        raise RuntimeError("Audio ba word timing pawa jay nai")
    return bytes(audio), words


def write_wav(path, pcm):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(pcm)


def make_line(payload, path):
    key = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    digest = hashlib.sha256(key.encode("utf-8")).hexdigest()
    cache = path.with_suffix(".json")
    if path.exists() and cache.exists():
        old = json.loads(cache.read_text(encoding="utf-8"))
        if old["hash"] == digest:
            with wave.open(str(path), "rb") as w:
                return w.readframes(w.getnframes()), old["words"]

    pcm, words = request_tts(payload)
    write_wav(path, pcm)
    cache.write_text(json.dumps({"hash": digest, "words": words},
                                ensure_ascii=False), encoding="utf-8")
    return pcm, words


def srt_time(sec):
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def build(number, reel):
    out = BASE / "assets" / f"reel_{number:02}"
    (out / "lines").mkdir(parents=True, exist_ok=True)
    full, srt = bytearray(), []
    silence = bytes(int(RATE * GAP) * 2)

    for i, line in enumerate(reel["lines"], 1):
        print(f"  [{i}/{len(reel['lines'])}] {line['speaker']}")
        path = out / "lines" / f"{i:03}_{line['id']}.wav"
        pcm, words = make_line(payload_for(line), path)
        start = len(full) / 2 / RATE
        line.update(audio=f"lines/{path.name}", start=start,
                    duration=len(pcm) / 2 / RATE, words=words)
        for j in range(0, len(words), 4):
            group = words[j:j + 4]
            srt.append(
                f"{len(srt) + 1}\n{srt_time(start + group[0]['start'])} --> "
                f"{srt_time(start + group[-1]['end'])}\n"
                f"{' '.join(w['text'] for w in group)}\n")
        full += pcm + silence

    total = len(full) / 2 / RATE
    reel.update(number=number, total=total)
    write_wav(out / "voice.wav", bytes(full))
    (out / "voice.srt").write_text("\n".join(srt), encoding="utf-8")
    (out / "lines.json").write_text(
        json.dumps(reel, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Reel {number}: {total:.0f} sec")


if __name__ == "__main__":
    if not API_KEY:
        raise SystemExit(".env-e CARTESIA_API_KEY dao")
    reels = parse((BASE / "script.md").read_text(encoding="utf-8-sig"))
    if len(reels) != 12:
        raise SystemExit(f"12 ta reel dorkar, pawa gese {len(reels)} ta")
    failed = []
    for number in [int(a) for a in sys.argv[1:]] or sorted(reels):
        try:
            build(number, reels[number])
        except Exception as e:
            print(f"Reel {number} FAILED: {e}")
            failed.append(number)
    if failed:
        raise SystemExit(f"Fail: {failed}. Abar run koro, baki gula skip hobe.")