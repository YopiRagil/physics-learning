# Physic: Modul Resonansi Magnetik (MRI) — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `magnetic-resonance`, `src/core/physics/magnetic-resonance.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar. Hanya fisika, tanpa nasihat medis.
- Dasar: frekuensi Larmor dan resonansi dengan gelombang radio.
- Menengah: relaksasi T₁ dan T₂ setelah pulsa.
- Lanjut: gradien medan dan transformasi Fourier menjadi gambar satu dimensi.

## Bedanya dengan modul lain
Giroskop membahas presesi benda, medan magnet membahas gaya dan induksi. Resonansi magnetik belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- γ/2π proton 42,577478461 MHz/T: NIST CODATA 2022, https://physics.nist.gov/cgi-bin/cuu/Value?gammapbar, dibaca 2026-12-23.
- Rumus relaksasi dan perkiraan T₁, T₂ pada 1,5 T: https://en.wikipedia.org/wiki/Relaxation_(NMR). Halaman itu tidak mencantumkan sumber untuk nilainya; untuk lemak dan cairan otak dipakai nilai tengah kisarannya.
- f = γ̄(B₀ + Gx) hanya dipastikan secara kualitatif; Δx = 1/(γ̄GT) kami turunkan dari transformasi Fourier. Kisaran gradien 1–20 mT/m adalah contoh.
- Medan radio 10 µT adalah contoh. Rebah paling jauh saat meleset memakai kerangka berputar.
- Sebaran panah biru dipilih supaya rata-ratanya tepat e^(−t/T₂); ini ilustrasi. Derau dan T₂ diabaikan pada tingkat lanjut.
