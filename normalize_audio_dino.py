#!/usr/bin/env python3
"""
Normalisasi Volume Audio Dialog Lembah Dino (disamakan dengan median folder audio/fx)
+ Pembersihan otomatis noise di awal & akhir file audio/num/1.mp3 - 12.mp3.

Cara pakai di Git Bash (dalam folder game-calistung-dinosaurus):
  1. Bersihkan noise awal/akhir angka 1-12 + normalisasi semua volume:
       python normalize_audio_dino.py

  2. Kalau noise masih sedikit terdengar, naikkan threshold sedikit (misal -34 dB):
       python normalize_audio_dino.py --noise-threshold -34

  3. Kalau mau bersihkan angka 1-12 saja tanpa normalisasi folder lain:
       python normalize_audio_dino.py --only-clean-nums
"""

import argparse
import glob
import os
import re
import shutil
import statistics
import subprocess
import sys

VOICE_FOLDERS = ["fx", "num", "op", "hatch", "secret", "enc", "id_vocab", "en", "fosil", "feed"]


def measure_mean_db(path):
    cmd = ["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    m = re.search(r"mean_volume:\s*([-+]?\d+(?:\.\d+)?)\s*dB", res.stderr)
    return float(m.group(1)) if m else None


def get_duration(path):
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    try:
        return float(res.stdout.strip())
    except Exception:
        return None


def clean_start_end_noise(path, threshold_db=-38):
    """
    Bersihkan noise/napas/klik di awal & akhir audio:
    1. highpass=f=85 buang dengung/pop frekuensi rendah.
    2. silenceremove potong noise rendah di awal & akhir (via areverse),
       sambil menyisakan 0.02s bantalan agar huruf awal/akhir tidak kepotong.
    3. fade-in 25ms & fade-out 45ms agar transisi benar-benar mulus tanpa klik.
    """
    tmp1 = path + ".step1.mp3"
    tmp2 = path + ".step2.mp3"
    af_trim = (
        f"highpass=f=85,"
        f"silenceremove=start_periods=1:start_duration=0.02:start_threshold={threshold_db}dB:start_silence=0.02,"
        f"areverse,"
        f"silenceremove=start_periods=1:start_duration=0.02:start_threshold={threshold_db}dB:start_silence=0.02,"
        f"areverse"
    )
    cmd1 = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", path, "-af", af_trim, "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100",
        tmp1
    ]
    res1 = subprocess.run(cmd1, capture_output=True, text=True)
    if res1.returncode != 0 or not os.path.exists(tmp1):
        if os.path.exists(tmp1):
            os.remove(tmp1)
        return False

    dur = get_duration(tmp1)
    if not dur or dur < 0.15:
        # Pengaman: kalau hasil trim terlalu pendek, jangan timpa file asli
        os.remove(tmp1)
        return False

    fade_out_start = max(0.0, dur - 0.045)
    af_fade = f"afade=t=in:st=0:d=0.025,afade=t=out:st={fade_out_start:.3f}:d=0.045"
    cmd2 = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", tmp1, "-af", af_fade, "-c:a", "libmp3lame", "-b:a", "64k", "-ar", "44100",
        tmp2
    ]
    res2 = subprocess.run(cmd2, capture_output=True, text=True)
    os.remove(tmp1)
    if res2.returncode == 0 and os.path.exists(tmp2):
        os.replace(tmp2, path)
        return True
    if os.path.exists(tmp2):
        os.remove(tmp2)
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
    parser = argparse.ArgumentParser(description="Bersihkan noise angka 1-12 + normalisasi volume MP3 Lembah Dino")
    parser.add_argument("--dry-run", action="store_true", help="Hanya cek dB tanpa mengubah file")
    parser.add_argument("--tolerance", type=float, default=1.2, help="Abaikan jika selisih <= dB ini (default: 1.2 dB)")
    parser.add_argument("--noise-threshold", type=int, default=-38, help="Ambang batas noise dB untuk angka 1-12 (default: -38)")
    parser.add_argument("--no-clean-nums", action="store_true", help="Lewati pembersihan noise awal/akhir angka 1-12")
    parser.add_argument("--only-clean-nums", action="store_true", help="Hanya bersihkan noise angka 1-12 tanpa normalisasi volume")
    args = parser.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ERROR: ffmpeg tidak ditemukan di PATH. Install: winget install Gyan.FFmpeg")

    if not args.no_clean_nums and not args.dry_run:
        print(f"--- Membersihkan noise awal & akhir audio/num/1.mp3 - 12.mp3 (threshold {args.noise_threshold} dB) ---")
        cleaned_n = 0
        for n in range(1, 13):
            p = os.path.join("audio", "num", f"{n}.mp3")
            if not os.path.exists(p):
                continue
            before_dur = get_duration(p) or 0.0
            if clean_start_end_noise(p, threshold_db=args.noise_threshold):
                after_dur = get_duration(p) or 0.0
                print(f"  [CLEAN] {p}: {before_dur:.2f}s -> {after_dur:.2f}s")
                cleaned_n += 1
            else:
                print(f"  [SKIP]  {p}: dilewati agar suara utama tidak terpotong")
        print(f"Selesai membersihkan {cleaned_n} file angka.\n")

    if args.only_clean_nums:
        return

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
