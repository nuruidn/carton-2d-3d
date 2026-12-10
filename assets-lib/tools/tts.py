# tools/tts.py — Generator Voice Over dwibahasa (id / en) mandiri via edge_tts + WordBoundary + RMS 30fps
import argparse
import asyncio
import json
import math
import os
import re
import shutil
import struct
import subprocess
import sys
import wave
import edge_tts

PRESETS = {
    "id": {
        "story":    ("id-ID-ArdiNeural", "+0%", "+0Hz"),
        "comedy":   ("id-ID-ArdiNeural", "+6%", "+2Hz"),
        "horror":   ("id-ID-ArdiNeural", "-6%", "-4Hz"),
        "thriller": ("id-ID-ArdiNeural", "-4%", "-2Hz"),
        "female":   ("id-ID-GadisNeural", "+0%", "+0Hz"),
    },
    "en": {
        "story":    ("en-US-BrianMultilingualNeural", "+0%", "+0Hz"),
        "comedy":   ("en-US-AndrewMultilingualNeural", "+6%", "+1Hz"),
        "horror":   ("en-US-BrianMultilingualNeural", "-8%", "-4Hz"),
        "thriller": ("en-US-BrianMultilingualNeural", "-4%", "-2Hz"),
        "gothic":   ("en-GB-RyanNeural", "-6%", "-3Hz"),
        "female":   ("en-US-AvaMultilingualNeural", "+0%", "+0Hz"),
        "whisper":  ("en-US-EmmaMultilingualNeural", "-10%", "-2Hz"),
    },
}

SPEAKER_STYLE = {
    "id": {
        "narrator":     ("id-ID-ArdiNeural", "-2%", "-3Hz", False),
        "narator":      ("id-ID-ArdiNeural", "-2%", "-3Hz", False),
        "raka":         ("id-ID-ArdiNeural", "+6%", "+6Hz", False),
        "andi":         ("id-ID-ArdiNeural", "+5%", "+5Hz", False),
        "ojol":         ("id-ID-ArdiNeural", "+6%", "+4Hz", False),
        "pria":         ("id-ID-ArdiNeural", "+4%", "+3Hz", False),
        "satpam":       ("id-ID-ArdiNeural", "-4%", "-9Hz", False),
        "hansip":       ("id-ID-ArdiNeural", "-3%", "-8Hz", False),
        "pak_rt":       ("id-ID-ArdiNeural", "-5%", "-10Hz", False),
        "tukang_bakso": ("id-ID-ArdiNeural", "-2%", "-6Hz", False),
        "mbah":         ("id-ID-ArdiNeural", "-6%", "-11Hz", False),
        "dukun":        ("id-ID-ArdiNeural", "-7%", "-12Hz", False),
        "detektif":     ("id-ID-ArdiNeural", "-3%", "-6Hz", False),
        "wanita":       ("id-ID-GadisNeural", "+2%", "+2Hz", False),
        "cewek":        ("id-ID-GadisNeural", "+4%", "+4Hz", False),
        "ibu":          ("id-ID-GadisNeural", "-3%", "-3Hz", False),
        "mbak":         ("id-ID-GadisNeural", "+3%", "+3Hz", False),
        "kuntilanak":   ("id-ID-GadisNeural", "-10%", "+3Hz", True),
        "suster":       ("id-ID-GadisNeural", "-9%", "+2Hz", True),
        "wewe_gombel":  ("id-ID-GadisNeural", "-11%", "-2Hz", True),
        "sundel_bolong":("id-ID-GadisNeural", "-10%", "+1Hz", True),
        "nenek_gayung": ("id-ID-GadisNeural", "-12%", "-4Hz", True),
        "hantu_nenek":  ("id-ID-GadisNeural", "-12%", "-4Hz", True),
        "hantu_cewek":  ("id-ID-GadisNeural", "-10%", "+2Hz", True),
        "hantu_wanita": ("id-ID-GadisNeural", "-10%", "+2Hz", True),
        "biarawati":    ("id-ID-GadisNeural", "-9%", "-1Hz", True),
        "pocong":       ("id-ID-ArdiNeural", "-12%", "-14Hz", True),
        "genderuwo":    ("id-ID-ArdiNeural", "-14%", "-16Hz", True),
        "hantu":        ("id-ID-ArdiNeural", "-12%", "-12Hz", True),
    },
    "en": {
        "narrator":     ("en-US-BrianMultilingualNeural", "-2%", "-2Hz", False),
        "man":          ("en-US-AndrewMultilingualNeural", "+4%", "+3Hz", False),
        "boy":          ("en-US-AndrewMultilingualNeural", "+7%", "+6Hz", False),
        "detective":    ("en-GB-RyanNeural", "-3%", "-4Hz", False),
        "sheriff":      ("en-US-AndrewMultilingualNeural", "-5%", "-7Hz", False),
        "ranger":       ("en-US-BrianMultilingualNeural", "+2%", "+1Hz", False),
        "park_ranger":  ("en-US-BrianMultilingualNeural", "+2%", "+1Hz", False),
        "agent":        ("en-GB-RyanNeural", "-1%", "-2Hz", False),
        "paramedic":    ("en-US-AndrewMultilingualNeural", "+5%", "+4Hz", False),
        "motel_clerk":  ("en-US-BrianMultilingualNeural", "+3%", "+4Hz", False),
        "priest":       ("en-GB-RyanNeural", "-6%", "-6Hz", False),
        "doctor":       ("en-GB-RyanNeural", "+0%", "-1Hz", False),
        "woman":        ("en-US-AvaMultilingualNeural", "+2%", "+1Hz", False),
        "girl":         ("en-US-EmmaMultilingualNeural", "+4%", "+3Hz", False),
        "operator_911": ("en-US-AvaMultilingualNeural", "+4%", "+2Hz", False),
        "witness":      ("en-US-EmmaMultilingualNeural", "+6%", "+4Hz", False),
        "journalist":   ("en-US-AvaMultilingualNeural", "+3%", "+1Hz", False),
        "ghost":        ("en-US-EmmaMultilingualNeural", "-10%", "-4Hz", True),
        "ghost_woman":  ("en-US-EmmaMultilingualNeural", "-11%", "-3Hz", True),
        "whisper":      ("en-US-EmmaMultilingualNeural", "-12%", "-2Hz", True),
        "ghost_man":    ("en-GB-RyanNeural", "-12%", "-10Hz", True),
        "shadow_man":   ("en-GB-RyanNeural", "-14%", "-14Hz", True),
        "entity":       ("en-US-BrianMultilingualNeural", "-13%", "-12Hz", True),
        "demon":        ("en-GB-RyanNeural", "-15%", "-16Hz", True),
        "clown":        ("en-US-AndrewMultilingualNeural", "-6%", "+5Hz", True),
        "vampire":      ("en-GB-RyanNeural", "-8%", "-8Hz", True),
        "wendigo":      ("en-US-BrianMultilingualNeural", "-14%", "-15Hz", True),
        "fbi_director": ("en-GB-RyanNeural", "-4%", "-6Hz", False),
        "camp_counselor":("en-US-EmmaMultilingualNeural", "+5%", "+4Hz", False),
        "counselor":    ("en-US-EmmaMultilingualNeural", "+5%", "+4Hz", False),
        "night_nurse":  ("en-US-AvaMultilingualNeural", "+2%", "+2Hz", False),
        "nurse":        ("en-US-AvaMultilingualNeural", "+2%", "+2Hz", False),
        "mothman":      ("en-GB-RyanNeural", "-15%", "-16Hz", True),
        "samurai":      ("en-GB-RyanNeural", "+2%", "-2Hz", False),
        "warlord":      ("en-GB-RyanNeural", "-6%", "-9Hz", False),
        "shogun":       ("en-GB-RyanNeural", "-6%", "-9Hz", False),
        "miner":        ("en-US-AndrewMultilingualNeural", "+3%", "+2Hz", False),
        "tycoon":       ("en-US-BrianMultilingualNeural", "-2%", "-4Hz", False),
        "prospector":   ("en-US-AndrewMultilingualNeural", "-4%", "-6Hz", False),
    },
}

FEMALE_KEYWORDS = (
    "kunti", "cewek", "wanita", "perempuan", "ibu", "bu_", "mbak", "tante", "nenek",
    "suster", "wewe", "sundel", "nyai", "nyi", "ratu", "biarawati", "penyihir",
    "pengantin", "gadis", "putri", "drakula_putri", "woman", "girl", "female",
    "lady", "mom", "mother", "sister", "nun", "witch", "bride", "queen", "ava", "emma",
    "nurse", "counselor",
)
GHOST_KEYWORDS = (
    "kunti", "pocong", "hantu", "ghost", "bisik", "setan", "iblis", "arwah",
    "genderuwo", "tuyul", "wewe", "suster", "sundel", "leak", "banaspati",
    "kuyang", "buto", "palasik", "jenglot", "nenek_gayung", "pengantin_gaib",
    "vampir", "zombie", "slender", "wendigo", "reaper", "biarawati", "drakula",
    "poltergeist", "anomali", "monster", "mothman",
)


def resolve_speaker_style(spk, lang, base_voice, base_rate, base_pitch, gender_hints, used_profiles):
    """Resolve distinct (voice, rate, pitch, is_ghost) per speaker without mixing up male/female."""
    sp_map = SPEAKER_STYLE[lang]
    hint = gender_hints.get(spk)
    is_ghost = any(k in spk for k in GHOST_KEYWORDS)
    is_female = (hint == "female") or (hint != "male" and any(k in spk for k in FEMALE_KEYWORDS))

    if spk in sp_map and hint is None:
        v, r, pt, g = sp_map[spk]
        return (v, r, pt, g or is_ghost)

    if lang == "id":
        v = "id-ID-GadisNeural" if is_female else "id-ID-ArdiNeural"
    else:
        if is_female:
            v = "en-US-EmmaMultilingualNeural" if is_ghost else "en-US-AvaMultilingualNeural"
        else:
            v = "en-GB-RyanNeural" if is_ghost else "en-US-AndrewMultilingualNeural"

    if is_ghost:
        slots = [("-10%", "+3Hz"), ("-12%", "-3Hz"), ("-8%", "+5Hz"), ("-14%", "-6Hz")] if is_female else [
            ("-12%", "-12Hz"), ("-14%", "-16Hz"), ("-10%", "-9Hz"), ("-15%", "-18Hz")
        ]
    else:
        slots = [("+2%", "+2Hz"), ("+5%", "+5Hz"), ("-3%", "-2Hz"), ("+0%", "+4Hz")] if is_female else [
            ("+4%", "+4Hz"), ("-4%", "-8Hz"), ("+6%", "+7Hz"), ("-6%", "-11Hz")
        ]

    idx = sum(1 for pv in used_profiles.values() if pv[0] == v) % len(slots)
    r, pt = slots[idx]
    return (v, r, pt, is_ghost)


def parse_dialogue(raw):
    turns = []
    gender_hints = {}
    for ln in raw.splitlines():
        s = ln.strip()
        if not s:
            continue
        gm = re.match(r"^#\s*gender\s*:\s*([a-zA-Z0-9_-]+)\s*=\s*(male|female|pria|wanita|laki|perempuan)\s*$", s, re.I)
        if gm:
            gval = gm.group(2).lower()
            gender_hints[gm.group(1).lower()] = "female" if gval in ("female", "wanita", "perempuan") else "male"
            continue
        if s.startswith("#"):
            continue
        m = re.match(r"^\[([a-zA-Z0-9_-]+)\]\s*(.+)$", s)
        spk = m.group(1).lower() if m else "narrator"
        txt = (m.group(2) if m else s).strip()
        if not txt:
            continue
        if turns and turns[-1]["speaker"] == spk:
            turns[-1]["text"] += " " + txt
        else:
            turns.append({"speaker": spk, "text": txt})
    return turns, gender_hints


async def synth(text, voice, rate, pitch, out_mp3):
    for attempt in range(1, 5):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
            words = []
            with open(out_mp3, "wb") as f:
                async for chunk in comm.stream():
                    t = chunk.get("type")
                    if t == "audio":
                        f.write(chunk["data"])
                    elif t == "WordBoundary":
                        start = chunk["offset"] / 10_000_000.0
                        dur = chunk["duration"] / 10_000_000.0
                        words.append({"word": chunk["text"], "start": round(start, 3), "end": round(start + dur, 3)})
            if words:
                return words
        except Exception as e:
            if attempt == 4:
                raise
            await asyncio.sleep(1.5 * attempt)
    return []


def compute_rms_30fps(wav_path, fps=30):
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        nframes = w.getnframes()
        raw = w.readframes(nframes)
    samples = struct.unpack(f"<{nframes * nch}h", raw)
    if nch > 1:
        samples = samples[::nch]
    dur = nframes / float(sr)
    step = sr / float(fps)
    total_f = int(math.ceil(dur * fps))
    rms = []
    peak = 1e-6
    for i in range(total_f):
        s0 = int(i * step)
        s1 = min(len(samples), int((i + 1) * step))
        if s1 <= s0:
            rms.append(0.0)
            continue
        acc = sum((samples[k] / 32768.0) ** 2 for k in range(s0, s1))
        val = math.sqrt(acc / (s1 - s0))
        rms.append(val)
        if val > peak:
            peak = val
    # normalisasi RMS ke 0..1 untuk visemeFromRms
    norm = [round(min(1.0, (v / peak) * 0.95), 3) for v in rms]
    return dur, norm


def chunk_captions(words, max_words=2, max_chars=15):
    cues, buf = [], []
    def flush():
        if not buf:
            return
        cues.append({
            "start": round(buf[0]["start"], 3),
            "end": round(buf[-1]["end"], 3),
            "text": " ".join(x["word"] for x in buf),
        })
        buf.clear()
    for w in words:
        nxt = " ".join(x["word"] for x in buf + [w])
        end_punc = any(w["word"].endswith(ch) for ch in (".", "!", "?", "…"))
        short_triple = len(buf) == 2 and len(nxt) <= 12 and len(w["word"]) <= 3
        spk_change = buf and buf[-1].get("speaker") != w.get("speaker")
        if buf and (spk_change or (len(buf) >= max_words and not short_triple) or len(nxt) > max_chars):
            flush()
        buf.append(w)
        if end_punc:
            flush()
    flush()
    return cues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", default="id", choices=["id", "en"])
    ap.add_argument("--preset", default="story")
    ap.add_argument("--voice", default="")
    ap.add_argument("--rate", default="")
    ap.add_argument("--pitch", default="")
    ap.add_argument("--tempo", type=float, default=1.0)
    ap.add_argument("--text", default="")
    ap.add_argument("--script", default="")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    text = args.text.strip()
    if args.script:
        with open(args.script, "r", encoding="utf-8") as f:
            text = f.read().strip()
    if not text:
        sys.exit("Teks narasi kosong (--text atau --script wajib diisi).")

    p_voice, p_rate, p_pitch = PRESETS[args.lang].get(args.preset, PRESETS[args.lang]["story"])
    voice = args.voice or p_voice
    rate = args.rate or p_rate
    pitch = args.pitch or p_pitch

    os.makedirs(args.out, exist_ok=True)
    out_wav = os.path.join(args.out, "vo.wav")
    out_json = os.path.join(args.out, "timeline.json")

    turns, gender_hints = parse_dialogue(text)
    is_multi = len(turns) > 1 or (turns and turns[0]["speaker"] != "narrator") or re.search(r"^\[[a-zA-Z0-9_-]+\]", text, re.M)

    if not is_multi:
        raw_mp3 = os.path.join(args.out, "vo_raw.mp3")
        plain = turns[0]["text"] if turns else text
        words = asyncio.run(synth(plain, voice, rate, pitch, raw_mp3))
        for w in words:
            w["speaker"] = "narrator"
        af = []
        if abs(args.tempo - 1.0) > 0.01:
            af.append(f"atempo={args.tempo:.3f}")
            for w in words:
                w["start"] = round(w["start"] / args.tempo, 3)
                w["end"] = round(w["end"] / args.tempo, 3)
        af.append("loudnorm=I=-14:TP=-1.5:LRA=11")
        subprocess.run(["ffmpeg", "-y", "-i", raw_mp3, "-af", ",".join(af), "-ar", "44100", "-ac", "1", out_wav],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        dur, rms = compute_rms_30fps(out_wav, fps=30)
        segments = [{"speaker": "narrator", "voice": voice, "start": 0.0, "end": round(dur, 3)}]
        ratio = {"narratorPct": 100, "characterPct": 0}
    else:
        tmp = os.path.join(args.out, "_edge_tmp")
        shutil.rmtree(tmp, ignore_errors=True)
        os.makedirs(tmp, exist_ok=True)
        gap_s = 0.14
        gap_wav = os.path.join(tmp, "gap.wav")
        subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(gap_s), gap_wav],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        speaker_profiles = {}
        all_words, segments, concat_files = [], [], []
        cursor = 0.0
        for idx, t in enumerate(turns):
            spk = t["speaker"]
            if spk not in speaker_profiles:
                speaker_profiles[spk] = resolve_speaker_style(
                    spk, args.lang, voice, rate, pitch, gender_hints, speaker_profiles
                )
            v, r, pt, ghost = speaker_profiles[spk]
            mp3_i = os.path.join(tmp, f"s_{idx}.mp3")
            wav_i = os.path.join(tmp, f"s_{idx}.wav")
            # Edge-TTS kadang gagal sesaat (jaringan): coba ulang sampai 3x
            for attempt in range(3):
                try:
                    wds = asyncio.run(synth(t["text"], v, r, pt, mp3_i))
                    break
                except edge_tts.exceptions.NoAudioReceived:
                    if attempt == 2:
                        raise
                    import time; time.sleep(1.5 * (attempt + 1))
            # Potong hening di awal DAN akhir tiap kalimat (edge-tts menyisakan ekor hening ±0,5 dtk)
            af_i = ["silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB",
                    "areverse", "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-42dB", "areverse"]
            if ghost:
                af_i.append("aecho=0.72:0.65:45|95:0.35|0.22")
            af_i.append("loudnorm=I=-15:TP=-1.8:LRA=9")
            subprocess.run(["ffmpeg", "-y", "-i", mp3_i, "-af", ",".join(af_i), "-ar", "44100", "-ac", "1", wav_i],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            with wave.open(wav_i, "rb") as w:
                seg_d = w.getnframes() / float(w.getframerate())
            for w in wds:
                all_words.append({"word": w["word"], "speaker": spk, "start": round(cursor + w["start"], 3), "end": round(cursor + w["end"], 3)})
            segments.append({"speaker": spk, "voice": v, "start": round(cursor, 3), "end": round(cursor + seg_d, 3)})
            concat_files.append(wav_i)
            cursor += seg_d
            if idx < len(turns) - 1:
                concat_files.append(gap_wav)
                cursor += gap_s
        lst = os.path.join(tmp, "list.txt")
        with open(lst, "w", encoding="utf-8") as f:
            for p in concat_files:
                f.write("file '" + os.path.abspath(p).replace("\\", "/").replace("'", "'\\''") + "'\n")
        merged = os.path.join(tmp, "merged.wav")
        subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", merged],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        af = []
        words = all_words
        if abs(args.tempo - 1.0) > 0.01:
            af.append(f"atempo={args.tempo:.3f}")
            for w in words:
                w["start"] = round(w["start"] / args.tempo, 3)
                w["end"] = round(w["end"] / args.tempo, 3)
            for s in segments:
                s["start"] = round(s["start"] / args.tempo, 3)
                s["end"] = round(s["end"] / args.tempo, 3)
        af.append("loudnorm=I=-14:TP=-1.5:LRA=11")
        subprocess.run(["ffmpeg", "-y", "-i", merged, "-af", ",".join(af), "-ar", "44100", "-ac", "1", out_wav],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        shutil.rmtree(tmp, ignore_errors=True)
        dur, rms = compute_rms_30fps(out_wav, fps=30)
        nd = sum(s["end"] - s["start"] for s in segments if s["speaker"] in ("narrator", "narator"))
        cd = sum(s["end"] - s["start"] for s in segments if s["speaker"] not in ("narrator", "narator"))
        tot = (nd + cd) or 1.0
        ratio = {"narratorPct": round(nd * 100 / tot), "characterPct": round(cd * 100 / tot)}

    captions = chunk_captions(words)
    timeline = {
        "lang": args.lang,
        "preset": args.preset,
        "voice": voice,
        "rate": rate,
        "pitch": pitch,
        "tempo": args.tempo,
        "duration": round(dur, 3),
        "fps": 30,
        "speakerRatio": ratio,
        "segments": segments,
        "wordCount": len(words),
        "captionCount": len(captions),
        "words": words,
        "captions": captions,
        "rms": rms,
    }
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(timeline, f, ensure_ascii=False, indent=2)

    print(f"VO OK [{args.lang}/{args.preset}] voice={voice} dur={dur:.2f}s words={len(words)} captions={len(captions)} -> {out_wav}")


if __name__ == "__main__":
    main()
