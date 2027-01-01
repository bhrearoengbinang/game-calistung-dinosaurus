#!/usr/bin/env python3
"""
Normalisasi Volume Audio Dialog Lembah Dino (disamakan dengan median folder audio/fx)
+ Pembersihan otomatis noise di akhir file audio/num/8.mp3.

Cara pakai di Git Bash (dalam folder game-calistung-dinosaurus):
  python normalize_audio_dino.py
"""

import argparse
import glob
import os
import re
import shutil
import statistics
import subprocess
import sys

VOICE_FOLDERS = ["fx", "num", "op", "hatch", "secret", "enc", "id_vocab", "en", "fosil"]


def measure_mean_db(path):
    cmd = ["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    m = re.search(r"mean_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB", res.stderr)
    return float(m.group(1)) if m else None


def get_duration(path):
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path]
    res = subprocess.run(cmd, capture_output=True, text=True)
    try:
        return float(res.stdout.strip())
    except Exception:
        return None


def trim_tail_noise(path, trim_sec=0.14):
    """Potong sedikit noise di ujung akhir file (khusus audio/num/8.mp3) + fade-out halus."""
    dur = get_duration(path)
    if not dur or dur <= trim_sec + 0.25:
        return False
    new_dur = dur - trim_sec
    fade_start = max(0.0, new_dur - 0.06)
    tmp = path + ".trim.mp3"
    af = f"atrim=0:{new_dur:.3f},afade=t=out:st={fade_start:.3f}:d=0.06"
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", path, "-af", af, "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100",
        tmp
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0 and os.path.exists(tmp):
        os.replace(tmp, path)
        return True
    if os.path.exists(tmp):
        os.remove(tmp)
    return False


def adjust_volume_db(path, delta_db):
    tmp = path + ".norm.mp3"
    af = f"volume={delta_db:+.2f}dB,alimiter=limit=0.95"
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", path, "-af", af, "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100",
        tmp
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        if os.path.exists(tmp):
            os.remove(tmp)
        raise RuntimeError(res.stderr.strip())
    os.replace(tmp, path)


def main():
    parser = argparse.ArgumentParser(description="Normalisasi volume MP3 dialog Lembah Dino + bersihkan noise num/8.mp3")
    parser.add_argument("--dry-run", action="store_true", help="Hanya cek dB tanpa mengubah file")
    parser.add_argument("--tolerance", type=float, default=1.2, help="Abaikan jika selisih <= dB ini (default: 1.2 dB)")
    parser.add_argument("--trim8", type=float, default=0.14, help="Detik yang dipotong dari akhir audio/num/8.mp3 (default: 0.14s)")
    args = parser.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ERROR: ffmpeg tidak ditemukan di PATH. Install: winget install Gyan.FFmpeg")

    num8 = os.path.join("audio", "num", "8.mp3")
    if os.path.exists(num8) and not args.dry_run:
        if trim_tail_noise(num8, args.trim8):
            print(f"[TRIM] Noise akhir di {num8} dibersihkan (-{args.trim8}s + fade-out).")

    fx_files = sorted(glob.glob(os.path.join("audio", "fx", "*.mp3")))
    if not fx_files:
        sys.exit("ERROR: Folder audio/fx tidak ditemukan. Jalankan dari root repo game-calistung-dinosaurus.")

    fx_dbs = [d for d in (measure_mean_db(p) for p in fx_files) if d is not None]
    target_db = statistics.median(fx_dbs)
    print(f"Target referensi (median audio/fx, {len(fx_dbs)} file): {target_db:.2f} dB\n")

    changed = 0
    skipped = 0
    for folder in VOICE_FOLDERS:
        files = sorted(glob.glob(os.path.join("audio", folder, "*.mp3")))
        if not files:
            continue
        print(f"--- Folder audio/{folder} ({len(files)} file) ---")
        for p in files:
            cur_db = measure_mean_db(p)
            if cur_db is None:
                continue
            delta = target_db - cur_db
            if abs(delta) <= args.tolerance:
                skipped += 1
                continue
            delta = max(-14.0, min(14.0, delta))
            if args.dry_run:
                print(f"  [CEK] {p}: {cur_db:.1f} dB -> perlu {delta:+.1f} dB")
            else:
                adjust_volume_db(p, delta)
                print(f"  [OK]  {p}: {cur_db:.1f} dB -> {delta:+.1f} dB")
                changed += 1

    print(f"\nSelesai! {changed} file dinormalisasi ke ~{target_db:.1f} dB ({skipped} file sudah pas).")


if __name__ == "__main__":
    main()
