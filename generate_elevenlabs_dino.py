#!/usr/bin/env python3
"""
Generator Audio ElevenLabs untuk Lembah Dino (Hanya file yang BELUM ada di Misi Antariksa).
24 file audio umum (angka 0-12, tambah/kurang/samadengan, benar/kurang_tepat/waktu_habis, & 5 SFX)
sudah ikut ter-copy otomatis lewat patch revisi-jejak-dino-v53-siap-push.zip.

Cara pakai di Git Bash (dalam folder game-calistung-dinosaurus):
  1. Set API Key & Voice ID:
       export ELEVENLABS_API_KEY="sk_xxxxxxxxxxxxxxxx"
       export ELEVENLABS_VOICE_ID="voice_id_bahasa_indonesia"
       # Opsional: kalau mau suara native berbeda untuk English Corner:
       # export ELEVENLABS_VOICE_ID_EN="voice_id_bahasa_inggris"

  2. Cek estimasi karakter dulu (tanpa mengurangi kredit):
       python generate_elevenlabs_dino.py --dry-run

  3. Generate semua sisa audio Dino (pakai --force untuk menimpa gTTS lama):
       python generate_elevenlabs_dino.py --force

  4. Opsional: generate per folder saja:
       python generate_elevenlabs_dino.py --folders num fx hatch secret --force
       python generate_elevenlabs_dino.py --folders en --force
"""

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request

API_BASE = "https://api.elevenlabs.io/v1"

# Format: path -> (text, lang_code)
VOICE_CLIPS = {}

# 1. Angka 13 - 20 (0-12 sudah dicopy dari Misi Antariksa)
for n, text in {
    13: "tiga belas",
    14: "empat belas",
    15: "lima belas",
    16: "enam belas",
    17: "tujuh belas",
    18: "delapan belas",
    19: "sembilan belas",
    20: "dua puluh",
    100: "seratus",
}.items():
    VOICE_CLIPS[f"audio/num/{n}.mp3"] = (text, "id")

# 1b. Operator Kali, Bagi, & Puluh (untuk soal perkalian/pembagian)
for op_name, op_text in {
    "kali": "dikali",
    "bagi": "dibagi",
    "puluh": "puluh",
}.items():
    VOICE_CLIPS[f"audio/op/{op_name}.mp3"] = (op_text, "id")

# 2. FX khusus Lembah Dino (benar, kurang_tepat, waktu_habis sudah dicopy)
for name, text in {
    "fosil": "Fosil ditemukan!",
    "got_skull": "Hebat! Kamu menemukan Tengkorak T-Rex!",
    "got_rib": "Hebat! Kamu menemukan Tulang Rusuk!",
    "got_claw": "Hebat! Kamu menemukan Cakar Raptor!",
    "got_print": "Hebat! Kamu menemukan Jejak Kaki Purba!",
    "got_ammon": "Hebat! Kamu menemukan Kerang Amonit!",
    "got_eggf": "Hebat! Kamu menemukan Telur Fosil!",
    "koin_kurang": "Koinnya belum cukup, ayo main lagi untuk mengumpulkan koin!",
    "tetaskan_telur": "Ayo tetaskan telur dinomu!",
    "habitat_baru": "Selamat! Ayo eksplorasi habitat baru!",
}.items():
    VOICE_CLIPS[f"audio/fx/{name}.mp3"] = (text, "id")

# 3. Ucapan Menetas 8 Dinosaurus
for did, name in {
    "bronto": "Bronto",
    "trex": "T-Rex",
    "stego": "Stego",
    "tricera": "Tricera",
    "ptero": "Ptero",
    "ankylo": "Ankylo",
    "spino": "Spino",
    "diplo": "Diplo",
}.items():
    VOICE_CLIPS[f"audio/hatch/{did}.mp3"] = (f"Selamat! {name}-mu sudah menetas!", "id")
    VOICE_CLIPS[f"audio/feed/{did}.mp3"] = (f"Selamat! {name}-mu sudah kenyang dan bertambah besar!", "id")

# 4. Ucapan 8 Hewan Purba Rahasia
for sid, name in {
    "dodo": "Burung Dodo",
    "sarco": "Buaya Purba",
    "saber": "Sabertooth",
    "dimetro": "Dimetrodon",
    "archelon": "Penyu Purba",
    "mammoth": "Mammoth",
    "glypto": "Glyptodon",
    "argentavis": "Elang Purba",
}.items():
    VOICE_CLIPS[f"audio/secret/{sid}.mp3"] = (f"Selamat! Kamu dapat hewan purba rahasia, {name}!", "id")

# 4b. Ucapan Selesai Merakit 5 Fosil Dino
for fid, fname in {
    "trex_gold": "T-Rex Emas",
    "tricera_set": "Triceratops",
    "stego_set": "Stegosaurus",
    "ptero_set": "Pteranodon",
    "bronto_set": "Brachiosaurus",
}.items():
    VOICE_CLIPS[f"audio/fosil/{fid}.mp3"] = (f"Selamat! Kamu berhasil mendapatkan fosil {fname}!", "id")

# 5. 34 Encounter di Game Hitung Jejak Dino
for slug, text in {'batu_purba': 'batu purba', 'daun_pakis': 'daun pakis', 'ketemu_apel_segar': 'Benar! Kamu bertemu apel segar!', 'ketemu_batu_es': 'Benar! Kamu bertemu batu es!', 'ketemu_batu_hangat': 'Benar! Kamu bertemu batu hangat!', 'ketemu_batu_merah': 'Benar! Kamu bertemu batu merah!', 'ketemu_bintang': 'Benar! Kamu bertemu bintang!', 'ketemu_bola_pantai': 'Benar! Kamu bertemu bola pantai!', 'ketemu_buku_fosil': 'Benar! Kamu bertemu buku fosil!', 'ketemu_burung_awan': 'Benar! Kamu bertemu burung awan!', 'ketemu_burung_salju': 'Benar! Kamu bertemu burung salju!', 'ketemu_daun_hijau': 'Benar! Kamu bertemu daun hijau!', 'ketemu_daun_pakis': 'Benar! Kamu bertemu daun pakis!', 'ketemu_ekor_fosil': 'Benar! Kamu bertemu ekor fosil!', 'ketemu_gunung_api': 'Benar! Kamu bertemu gunung api!', 'ketemu_ikan_pantai': 'Benar! Kamu bertemu ikan pantai!', 'ketemu_ikan_rawa': 'Benar! Kamu bertemu ikan rawa!', 'ketemu_jejak_singa': 'Benar! Kamu bertemu jejak singa!', 'ketemu_kalung_amber': 'Benar! Kamu bertemu kalung amber!', 'ketemu_katak_rawa': 'Benar! Kamu bertemu katak rawa!', 'ketemu_koin_kuno': 'Benar! Kamu bertemu koin kuno!', 'ketemu_kolam_purba': 'Benar! Kamu bertemu kolam purba!', 'ketemu_kura_kura': 'Benar! Kamu bertemu kura kura!', 'ketemu_mahkota_awan': 'Benar! Kamu bertemu mahkota awan!', 'ketemu_mahkota_emas': 'Benar! Kamu bertemu mahkota emas!', 'ketemu_matahari': 'Benar! Kamu bertemu matahari!', 'ketemu_pohon_pinus': 'Benar! Kamu bertemu pohon pinus!', 'ketemu_sarang_telur': 'Benar! Kamu bertemu sarang telur!', 'ketemu_tulang_kaki': 'Benar! Kamu bertemu tulang kaki!', 'ketemu_tulang_purba': 'Benar! Kamu bertemu tulang purba!', 'ketemu_tulang_rusuk': 'Benar! Kamu bertemu tulang rusuk!', 'kolam_purba': 'kolam purba', 'pohon_pinus': 'pohon pinus', 'sarang_telur': 'sarang telur'}.items():
    VOICE_CLIPS[f"audio/enc/{slug}.mp3"] = (text, "id")

# 6. 32 Kosakata Bahasa Indonesia (English Corner)
for slug, text in {'red': 'Merah', 'blue': 'Biru', 'green': 'Hijau', 'yellow': 'Kuning', 'orange': 'Oranye', 'purple': 'Ungu', 'one': 'Satu', 'two': 'Dua', 'five': 'Lima', 'seven': 'Tujuh', 'ten': 'Sepuluh', 'twelve': 'Dua belas', 'fifteen': 'Lima belas', 'twenty': 'Dua puluh', 'dinosaur': 'Dinosaurus', 'cat': 'Kucing', 'dog': 'Anjing', 'bird': 'Burung', 'fish': 'Ikan', 'frog': 'Katak', 'lion': 'Singa', 'turtle': 'Kura-kura', 'book': 'Buku', 'ball': 'Bola', 'cup': 'Cangkir', 'chair': 'Kursi', 'table': 'Meja', 'apple': 'Apel', 'egg': 'Telur', 'leaf': 'Daun', 'sun': 'Matahari', 'tree': 'Pohon', 'three': 'Tiga', 'four': 'Empat', 'six': 'Enam', 'eight': 'Delapan', 'nine': 'Sembilan', 'eleven': 'Sebelas', 'thirteen': 'Tiga belas', 'fourteen': 'Empat belas', 'sixteen': 'Enam belas', 'seventeen': 'Tujuh belas', 'eighteen': 'Delapan belas', 'nineteen': 'Sembilan belas'}.items():
    VOICE_CLIPS[f"audio/id_vocab/{slug}.mp3"] = (text, "id")

# 7. 34 Kosakata Bahasa Inggris (English Corner, lang=en)
for word in ['apple', 'ball', 'bird', 'blue', 'book', 'cat', 'chair', 'cup', 'dinosaur', 'dog', 'egg', 'fifteen', 'fish', 'five', 'frog', 'green', 'leaf', 'lion', 'one', 'orange', 'purple', 'red', 'rock', 'seven', 'sun', 'table', 'ten', 'tree', 'turtle', 'twelve', 'twenty', 'two', 'volcano', 'yellow', 'three', 'four', 'six', 'eight', 'nine', 'eleven', 'thirteen', 'fourteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']:
    VOICE_CLIPS[f"audio/en/{word}.mp3"] = ("Sun." if word == "sun" else word, "en")


def generate_voice(api_key, voice_id, model_id, out_path, text, language_code):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    url = f"{API_BASE}/text-to-speech/{voice_id}?output_format=mp3_44100_64"
    payload = {
        "text": text,
        "model_id": model_id,
        "voice_settings": {
            "stability": 0.50,
            "similarity_boost": 0.78,
            "style": 0.25,
            "use_speaker_boost": True,
        },
    }
    if language_code and ("flash" in model_id or "turbo" in model_id):
        payload["language_code"] = language_code
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        audio_bytes = resp.read()
    with open(out_path, "wb") as f:
        f.write(audio_bytes)


def main():
    parser = argparse.ArgumentParser(description="Generate sisa audio ElevenLabs untuk Lembah Dino")
    parser.add_argument("--model", default="eleven_flash_v2_5", help="Default: eleven_flash_v2_5 (mendukung language_code id & en)")
    parser.add_argument("--folders", nargs="+", default=None, help="Filter subfolder, misal: --folders num fx hatch secret enc id_vocab en")
    parser.add_argument("--files", nargs="+", default=None, help="Filter nama file tertentu saja")
    parser.add_argument("--force", action="store_true", help="Timpa file MP3 lama")
    parser.add_argument("--dry-run", action="store_true", help="Cek jumlah file & karakter tanpa memanggil API")
    args = parser.parse_args()

    def _match(path):
        if args.folders:
            parts = path.replace("\\", "/").split("/")
            sub = parts[1] if len(parts) > 2 else ""
            if sub not in set(args.folders):
                return False
        if args.files:
            wanted = set(args.files)
            if os.path.splitext(os.path.basename(path))[0] not in wanted and path not in wanted:
                return False
        return True

    items = {p: v for p, v in VOICE_CLIPS.items() if _match(p)}
    total_chars = sum(len(t) for t, _ in items.values())
    print(f"Ringkasan: {len(items)} file Voice ({total_chars} karakter) | model={args.model}")

    if args.dry_run:
        print("Mode --dry-run aktif. Tidak ada kredit yang terpakai.")
        return

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id_id = os.environ.get("ELEVENLABS_VOICE_ID", "").strip()
    voice_id_en = os.environ.get("ELEVENLABS_VOICE_ID_EN", "").strip() or voice_id_id
    if not api_key:
        sys.exit("ERROR: ELEVENLABS_API_KEY belum diset.")
    if not voice_id_id:
        sys.exit("ERROR: ELEVENLABS_VOICE_ID belum diset.")

    for i, (path, (text, lang)) in enumerate(items.items(), 1):
        if os.path.exists(path) and not args.force:
            print(f"[{i}/{len(items)}] SKIP (ada): {path}")
            continue
        vid = voice_id_en if lang == "en" else voice_id_id
        print(f"[{i}/{len(items)}] [{lang}] -> {path} ({text})")
        try:
            generate_voice(api_key, vid, args.model, path, text, lang)
            time.sleep(0.25)
        except urllib.error.HTTPError as e:
            print(f"  GAGAL {path}: HTTP {e.code} - {e.read().decode('utf-8', errors='ignore')[:200]}")

    print("\nSelesai! Semua sisa audio Lembah Dino siap dipakai.")


if __name__ == "__main__":
    main()
