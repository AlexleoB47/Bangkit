# Bangkit — Panduan Pemasangan

Aplikasi PWA untuk ibadah, olahraga, skripsi, keuangan, target, dan jurnal harian, lengkap dengan **Teman AI**.
Cara pasangnya sama seperti Tipo: data di **Supabase**, aplikasi di **GitHub Pages**, lalu dipasang di HP seperti aplikasi biasa.

## Isi folder

| File | Fungsi |
| --- | --- |
| `index.html` | Seluruh aplikasi |
| `config.js` | Tempat URL dan key Supabase |
| `manifest.json`, `sw.js`, `icon-*.png` | Agar bisa dipasang seperti aplikasi |
| `schema.sql` | Membuat tabel database |
| `ai-coach.ts` | Otak Teman AI (Edge Function) |

---

## Langkah 1 — Supabase (database)

1. Buka supabase.com → **New project** (disarankan project terpisah dari Tipo). Catat kata sandi database-nya.
2. Buka **SQL Editor → New query**, tempel seluruh isi `schema.sql`, lalu klik **Run**.
3. Supaya bisa langsung masuk setelah daftar: **Authentication → Sign In / Providers → Email**, matikan **Confirm email**, lalu Save. (Opsional, tapi lebih praktis.)
4. Buka **Project Settings → API** (atau **Data API**). Salin **Project URL** dan **anon / publishable key**.

## Langkah 2 — Kunci AI gratis (Google Gemini)

1. Buka **aistudio.google.com** → masuk dengan akun Google → **Get API key → Create API key**.
2. Salin kuncinya. Jangan pernah taruh kunci ini di `config.js` atau GitHub.

## Langkah 3 — Teman AI (Edge Function)

1. Di Supabase: **Edge Functions → Deploy a new function → Via Editor**.
2. Beri nama persis: `ai-coach`.
3. Hapus contoh kodenya, tempel seluruh isi `ai-coach.ts`, lalu **Deploy**.
4. Buka **Edge Functions → Secrets** (atau Manage secrets) → tambahkan:
   - Name: `GEMINI_API_KEY` → Value: kunci dari Langkah 2.
   - (Opsional) `GEMINI_MODEL` kalau ingin model lain. Bawaannya `gemini-flash-latest`.

## Langkah 4 — Isi `config.js`

Buka `config.js`, isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dari Langkah 1, lalu simpan.
Kalau dikosongkan, aplikasi akan meminta keduanya saat pertama dibuka (tersimpan di HP itu saja).

## Langkah 5 — GitHub Pages

1. Di GitHub (akun bilham674) → **New repository** → nama misalnya `Bangkit` → Public → Create.
2. **Add file → Upload files** → seret semua file dari zip ini (file `schema.sql` dan `ai-coach.ts` boleh ikut diupload, tidak mengganggu) → **Commit changes**.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
4. Tunggu 1–2 menit. Aplikasimu ada di `https://bilham674.github.io/Bangkit/`.

## Langkah 6 — Pasang di HP

- **Android (Chrome):** buka link di atas → menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
- **iPhone (Safari):** tombol Bagikan → **Tambahkan ke Layar Utama**.

Buka aplikasinya → tab **Daftar** → buat akun dengan email dan kata sandi. Target awal dan anggaran Rp6 juta langsung terisi otomatis; semuanya bisa diubah di ⚙️ Pengaturan.

---

## Fitur

- **Hari Ini:** hitungan hari bebas trading plus alasanmu berhenti, tombol darurat "Aku tergoda trading", centang 5 waktu salat dan Al-Qur'an, program olahraga pull-up bar (Senin/Rabu/Jumat) dan jalan kaki, jam skripsi, mood, statistik 7 hari.
- **Jurnal:** syukur, perasaan, pelajaran, rencana besok, riwayat jurnal, dan refleksi dari AI.
- **Uang:** pemasukan, pengeluaran, tabungan/investasi; anggaran vs realisasi; progres dana darurat; ringkasan per instrumen.
- **Target:** daftar target dengan kategori, tenggat, dan status.
- **Teman AI:** membaca catatan 7 hari, keuangan bulan ini, dan targetmu. Tombol cepat: evaluasi mingguan, melewati godaan trading, rencana skripsi, cek keuangan, memecah target, penguat hari ini.

## Kalau ada masalah

| Gejala | Solusi |
| --- | --- |
| "Database belum siap" | `schema.sql` belum dijalankan di SQL Editor |
| Teman AI error | Pastikan nama function `ai-coach`, sudah Deploy, dan secret `GEMINI_API_KEY` terisi |
| AI error soal model tidak ditemukan | Tambah secret `GEMINI_MODEL` dengan nama model Flash terbaru dari AI Studio |
| Setelah daftar tidak bisa masuk | Konfirmasi email dulu, atau matikan *Confirm email* (Langkah 1.3) |
| Tampilan tidak berubah setelah update | Tutup aplikasi lalu buka lagi (versi terbaru dimuat otomatis saat online) |
