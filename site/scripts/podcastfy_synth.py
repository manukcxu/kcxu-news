#!/usr/bin/env python3
"""
Synthesizes a two-host KCXU 92.7 FM podcast episode using Podcastfy's free
EdgeTTS provider (zero paid API keys) and stitches broadcast-normalized MP3
audio (-16 LUFS, 44.1 kHz stereo, 128 kbps) via ffmpeg, returning exact
per-turn timestamps for accessible transcripts.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from podcastfy.tts.providers.edge import EdgeTTS

VOICES = {
    "Host 1": "en-US-JennyNeural",
    "Host 2": "en-US-EricNeural",
}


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
    tts = EdgeTTS()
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

        for idx, turn in enumerate(turns):
            speaker = turn.get("speaker", "Host 1")
            text = str(turn.get("text", "")).strip()
            if not text:
                continue
            voice = turn.get("voice") or VOICES.get(speaker, VOICES["Host 1"])
            raw_mp3 = os.path.join(tmpdir, f"turn_{idx:03d}.mp3")
            norm_wav = os.path.join(tmpdir, f"turn_{idx:03d}.wav")

            audio_bytes = tts.generate_audio(text, voice=voice, model="edge")
            with open(raw_mp3, "wb") as out_f:
                out_f.write(audio_bytes)

            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    raw_mp3,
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
