#!/usr/bin/env python3
"""
Synthesizes a two-host KCXU 92.7 FM podcast episode using free Microsoft Edge
neural voices (edge-tts, zero paid API keys) with strict per-turn timeouts and
retry/backoff, and stitches broadcast-normalized MP3 audio (-16 LUFS, 44.1 kHz
stereo, 128 kbps) via ffmpeg, returning exact per-turn timestamps for accessible
transcripts.
"""
import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import edge_tts

VOICES = {
    "Host 1": "en-US-JennyNeural",
    "Host 2": "en-US-EricNeural",
}

FALLBACK_MULTILINGUAL_POOL = {
    0: ["en-US-AvaMultilingualNeural", "en-US-EmmaMultilingualNeural", "en-US-BrianMultilingualNeural"],
    1: ["en-US-BrianMultilingualNeural", "en-US-EmmaMultilingualNeural", "en-US-AvaMultilingualNeural"],
}


async def _synth_edge_turn(text: str, voice: str, out_path: str) -> None:
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(out_path)


def split_for_tts(text: str, max_len: int = 220) -> list[str]:
    clean = " ".join(text.replace("&", " and ").split())
    if len(clean) <= max_len:
        return [clean]
    import re
    parts = [p.strip() for p in re.split(r"(?<=[.!?。！？])\s+", clean) if p.strip()]
    chunks: list[str] = []
    cur = ""
    for p in parts:
        if not cur:
            cur = p
        elif len(cur) + 1 + len(p) <= max_len:
            cur = f"{cur} {p}"
        else:
            chunks.append(cur)
            cur = p
    if cur:
        chunks.append(cur)
    return chunks or [clean]


def synth_turn_with_timeout(
    text: str,
    voice: str,
    out_path: str,
    fallback_voices: list[str] | None = None,
    timeout_sec: float = 15.0,
) -> str:
    candidates = [voice]
    for fv in (fallback_voices or []):
        if fv and fv not in candidates:
            candidates.append(fv)

    last_err = None
    for v_idx, candidate in enumerate(candidates):
        max_attempts = 2 if v_idx < len(candidates) - 1 else 3
        for attempt in range(1, max_attempts + 1):
            try:
                if os.path.exists(out_path):
                    os.remove(out_path)
                asyncio.run(
                    asyncio.wait_for(_synth_edge_turn(text, candidate, out_path), timeout=timeout_sec)
                )
                if os.path.exists(out_path) and os.path.getsize(out_path) > 512:
                    return candidate
                raise RuntimeError("Empty audio received from EdgeTTS")
            except Exception as exc:
                last_err = exc
                wait_sec = min(4.0, 1.0 * attempt)
                print(
                    f"[podcastfy_synth] voice {candidate} retry {attempt}/{max_attempts} after {wait_sec:.1f}s: {exc!r}",
                    file=sys.stderr,
                    flush=True,
                )
                time.sleep(wait_sec)
        if v_idx < len(candidates) - 1:
            print(
                f"[podcastfy_synth] Falling back from {candidate} to {candidates[v_idx + 1]}",
                file=sys.stderr,
                flush=True,
            )
    raise RuntimeError(f"EdgeTTS failed for voice {voice} (and fallbacks {candidates[1:]}): {last_err!r}")


def probe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


def format_ts(sec: float) -> str:
    total = int(sec)
    return f"{total // 60}:{total % 60:02d}"


def main() -> None:
    if len(sys.argv) < 2:
        print("Usage: podcastfy_synth.py <spec.json>", file=sys.stderr)
        sys.exit(2)

    spec_path = sys.argv[1]
    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    turns = spec.get("turns", [])
    output_mp3 = spec["output_mp3"]
    output_txt = spec.get("output_txt")
    pause_sec = float(spec.get("pause_sec", 0.35))

    if not turns:
        raise RuntimeError("No dialogue turns provided.")

    os.makedirs(os.path.dirname(output_mp3), exist_ok=True)
    tmpdir = tempfile.mkdtemp(prefix="kcxu-podcastfy-")

    try:
        pause_wav = os.path.join(tmpdir, "pause.wav")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=r=44100:cl=stereo",
                "-t",
                str(pause_sec),
                pause_wav,
            ],
            check=True,
        )

        concat_entries = []
        cues = []
        cursor = 0.0
        failed_voices = set()

        for idx, turn in enumerate(turns):
            speaker = turn.get("speaker", "Host 1")
            text = str(turn.get("text", "")).strip()
            if not text:
                continue
            voice = turn.get("voice") or VOICES.get(speaker, VOICES["Host 1"])
            raw_mp3 = os.path.join(tmpdir, f"turn_{idx:03d}.mp3")
            norm_wav = os.path.join(tmpdir, f"turn_{idx:03d}.wav")

            fallback_pool = [v for v in FALLBACK_MULTILINGUAL_POOL[idx % 2] if v not in failed_voices]
            if not fallback_pool:
                fallback_pool = FALLBACK_MULTILINGUAL_POOL[idx % 2]
            effective_voice = fallback_pool[0] if voice in failed_voices else voice

            sub_chunks = split_for_tts(text, max_len=220)
            chunk_wavs = []
            for c_idx, chunk_text in enumerate(sub_chunks):
                chunk_mp3 = os.path.join(tmpdir, f"turn_{idx:03d}_c{c_idx:02d}.mp3")
                chunk_wav = os.path.join(tmpdir, f"turn_{idx:03d}_c{c_idx:02d}.wav")
                used_voice = synth_turn_with_timeout(
                    chunk_text,
                    effective_voice,
                    chunk_mp3,
                    fallback_voices=fallback_pool,
                    timeout_sec=12.0,
                )
                if used_voice != voice:
                    failed_voices.add(voice)
                    effective_voice = used_voice
                time.sleep(0.2)
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-v",
                        "error",
                        "-i",
                        chunk_mp3,
                        "-ar",
                        "44100",
                        "-ac",
                        "2",
                        chunk_wav,
                    ],
                    check=True,
                )
                chunk_wavs.append(chunk_wav)

            if len(chunk_wavs) == 1:
                shutil.move(chunk_wavs[0], norm_wav)
            else:
                turn_list = os.path.join(tmpdir, f"turn_{idx:03d}.txt")
                with open(turn_list, "w", encoding="utf-8") as tlf:
                    tlf.write("\n".join(f"file '{w}'" for w in chunk_wavs) + "\n")
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-v",
                        "error",
                        "-f",
                        "concat",
                        "-safe",
                        "0",
                        "-i",
                        turn_list,
                        "-ar",
                        "44100",
                        "-ac",
                        "2",
                        norm_wav,
                    ],
                    check=True,
                )

            dur = probe_duration(norm_wav)
            start_sec = round(cursor, 2)
            end_sec = round(cursor + dur, 2)
            cues.append(
                {
                    "index": len(cues) + 1,
                    "speaker": speaker,
                    "startSec": start_sec,
                    "endSec": end_sec,
                    "timestamp": format_ts(start_sec),
                    "text": f"{speaker}: {text}",
                }
            )
            concat_entries.append(f"file '{norm_wav}'")
            cursor += dur

            if idx < len(turns) - 1:
                concat_entries.append(f"file '{pause_wav}'")
                cursor += pause_sec

        concat_list = os.path.join(tmpdir, "concat.txt")
        with open(concat_list, "w", encoding="utf-8") as cf:
            cf.write("\n".join(concat_entries) + "\n")

        # Stitch & normalize to broadcast loudness (-16 LUFS) for Radio.co FM & Podcast apps
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                concat_list,
                "-af",
                "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "128k",
                output_mp3,
            ],
            check=True,
        )

        final_duration = round(probe_duration(output_mp3))
        file_size = os.path.getsize(output_mp3)

        if output_txt:
            os.makedirs(os.path.dirname(output_txt), exist_ok=True)
            header = spec.get("transcript_header", "KCXU 92.7 FM News — Podcastfy Transcript (AI-generated narration)")
            lines = [header, ""]
            for c in cues:
                lines.append(f"[{c['timestamp']}] {c['text']}")
            with open(output_txt, "w", encoding="utf-8") as tf:
                tf.write("\n".join(lines) + "\n")

        result = {
            "output_mp3": output_mp3,
            "output_txt": output_txt,
            "durationSeconds": final_duration,
            "fileSizeBytes": file_size,
            "cues": cues,
        }
        print(json.dumps(result))
    finally:
        shutil.rmtree(tmpdir, ignore_errors=True)


if __name__ == "__main__":
    main()
