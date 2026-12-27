#!/usr/bin/env python3
"""
Voice-over with Sarvam AI (Bulbul v4 Flash, ~Rs 20 per 10,000 characters).

  python3 voice/sarvam.py scripts/my_reel.txt                    # default voice
  python3 voice/sarvam.py scripts/my_reel.txt --speaker sunny_hi_reels
  python3 voice/sarvam.py scripts/my_reel.txt --pace 1.15 --temp 0.8
  python3 voice/sarvam.py scripts/my_reel.txt --try-voices        # first line in several voices, to pick one

Script: Hindi words in Hindi letters, English words in English letters
(e.g. "Reliance का Campa Sure आया"). Roman Hinglish ("aaya", "paani") sounds worse.
Key: put SARVAM_API_KEY=... in .env
Output: scripts/<name>_<speaker>.mp3, loudness-normalised to -14 LUFS for Reels/Shorts.
"""
import argparse
import base64
import json
import os
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ENV = os.path.join(HERE, "..", ".env")
URL = "https://api.sarvam.ai/text-to-speech"
MODEL = "bulbul:v4-flash"
DEFAULT_SPEAKER = "shubh_enhi_ads"
PRICE_PER_10K = 20  # rupees, Bulbul v4 Flash list price (Nov 2026)
PRICES = {"bulbul:v4-flash": 20, "bulbul:v3": 30}  # rupees per 10,000 characters, sarvam.ai/api-pricing, checked 27 Dec 2026
# Young / casual / Hinglish-leaning picks for --try-voices
TRY = ["shubh_enhi_ads", "sunny_hi_reels", "sunny_enhi_customer", "rehan_hi_social",
       "vaibhav_hi_social", "chirag_hi_social", "ritu_hi_reels", "simran_hi_social_energetic"]


def api_key() -> str:
    key = os.environ.get("SARVAM_API_KEY")
    if not key and os.path.exists(ENV):
        for line in open(ENV, encoding="utf-8"):
            name, eq, value = line.strip().partition("=")
            if eq and name.strip() == "SARVAM_API_KEY":
                key = value.strip().strip('"').strip("'")
    if not key:
        sys.exit("No Sarvam key. Add a line SARVAM_API_KEY=your_key to .env")
    return key


def tts(text, speaker, lang, pace, temp, key, model=MODEL) -> bytes:
    body = {"text": text, "language_code": lang, "model": model, "speaker": speaker,
            "pace": pace, "temperature": temp, "speech_sample_rate": 48000,
            "output_audio_codec": "wav", "enable_preprocessing": True}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), method="POST",
                                 headers={"api-subscription-key": key,
                                          "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            j = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"Sarvam error {e.code}: {e.read().decode(errors='replace')}")
    return b"".join(base64.b64decode(a) for a in j["audios"])


def save_mp3(wav: bytes, out: str):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        f.write(wav)
        tmp = f.name
    try:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp,
                        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
                        "-b:a", "192k", out], check=True)
    finally:
        os.remove(tmp)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", help="text file; lines are joined into one take")
    ap.add_argument("--speaker", default=DEFAULT_SPEAKER, help=f"Bulbul v4 voice (default {DEFAULT_SPEAKER})")
    ap.add_argument("--lang", default="hi-IN", help="hi-IN (default) or en-IN")
    ap.add_argument("--pace", type=float, default=1.1, help="0.5-2.0; 1.1 suits ~160 wpm reels")
    ap.add_argument("--temp", type=float, default=0.6, help="0.01-1.0; higher = more expressive")
    ap.add_argument("--try-voices", action="store_true", help="say the first line in several voices")
    ap.add_argument("--out", help="output .mp3")
    a = ap.parse_args()

    lines = [l.strip() for l in open(a.script, encoding="utf-8") if l.strip()]
    if not lines:
        sys.exit("script is empty")
    key = api_key()
    base = os.path.splitext(a.script)[0]

    if a.try_voices:
        os.makedirs(base + "_voices", exist_ok=True)
        chars = len(lines[0]) * len(TRY)
        for sp in TRY:
            out = os.path.join(base + "_voices", f"{sp}.mp3")
            save_mp3(tts(lines[0], sp, a.lang, a.pace, a.temp, key), out)
            print(f"  {sp:28s} -> {out}")
    else:
        text = " ".join(lines)
        if len(text) > 2500:
            sys.exit(f"script is {len(text)} characters; Sarvam's limit is 2500 per take")
        chars = len(text)
        out = a.out or f"{base}_{a.speaker}.mp3"
        save_mp3(tts(text, a.speaker, a.lang, a.pace, a.temp, key), out)
        print(f"Done -> {out}")
    print(f"{chars} characters, about Rs {chars * PRICE_PER_10K / 10000:.2f}")


if __name__ == "__main__":
    main()
