# Physic: Modul Tegangan Permukaan dan Viskositas — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (statika, tegangan permukaan dan viskositas, pengukuran dan vektor, atom dan zat padat) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Tegangan permukaan menjelaskan kenaikan air di pipa kecil, bentuk tetes dan gelembung; viskositas menjelaskan mengapa benda jatuh lebih lambat di fluida kental. Modul ini melengkapi Fluida Statis dan Dinamis. **[Saya]**

## 2. Tujuan (id `surface`, rumus di `src/core/physics/surface.ts`)
- **Dasar (`capillary`):** pipa kapiler tipis dicelupkan ke cairan. Pelajar memilih cairan (air, etanol, raksa) dan jari-jari pipa. Layar: tinggi h = 2γ cosθ / (ρ g r), naik (air, etanol, sudut kontak 0°) atau turun (raksa, 140°); γ, ρ dan sudut kontak ditampilkan sebagai asumsi buku teks (pipa kaca bersih).
- **Menengah (`drop`):** tetes cairan dan gelembung sabun. Pelajar memilih jenis (tetes: 2γ/R; gelembung sabun dengan dua permukaan: 4γ/R), cairan (air, etanol, raksa; untuk gelembung dipakai γ cairan yang dipilih secara skematis dan teks menjelaskan bahwa gelembung sabun nyata bertegangan permukaan sekitar sepertiga air), dan jari-jari. Layar: ΔP, serta bila memilih gelembung, gaya selaput pada kawat panjang 0,1 m F = 2γL sebagai ilustrasi.
- **Lanjut (`stokes`):** bola jatuh di fluida kental. Pelajar memilih bahan bola (baja, kaca, aluminium), jari-jari, dan fluida (air, minyak zaitun, gliserol). Layar: kecepatan terminal v = 2r²(ρs−ρf)g/(9η), konstanta waktu τ = 2ρs r²/(9η), grafik v(t) = v(1−e^(−t/τ)) dengan titik berjalan, bilangan Reynolds Re = ρf v 2r/η. Bila Re > 1: tanda jelas "rumus Stokes tidak berlaku di sini", angka v tetap ditampilkan sebagai hasil rumus saja dan animasi tidak menyiratkan kecepatan nyata (teks menjelaskan).
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan hukum Poiseuille, bukan fluida non-Newton, bukan efek suhu, bukan histeresis sudut kontak, bukan efek dinding pada Stokes, bukan massa tambahan.

## 4. Anti-goal **[Saya]**
Pelajar mengira tinggi kapiler bergantung bahan pipa saja (bergantung γ, ρ, sudut kontak, r); mengira pipa lebih lebar menaikkan lebih tinggi (h ∝ 1/r); mengira tetes lebih besar bertekanan lebih tinggi (ΔP ∝ 1/R); mengira Stokes berlaku untuk semua kecepatan; mengira benda yang lebih berat selalu jatuh lebih cepat tanpa memedulikan viskositas; angka layar tidak cocok rumus; nilai bahan dikira data presisi (angka dibulatkan, perlu dikonfirmasi pemeriksa).

## 5. Penggeser **[Saya]**
- Dasar: cairan (pilihan Air, Etanol, Raksa; awal Air), jari-jari pipa 0,2 sampai 2,0 mm (langkah 0,1; awal 0,5). Awal: h = 29,8 mm. Raksa 0,5 mm: −11,2 mm (turun).
- Menengah: jenis (Tetes, Gelembung sabun; awal Tetes), cairan (Air, Etanol, Raksa; awal Air), jari-jari 0,5 sampai 5,0 mm (langkah 0,5; awal 1,0). Tetes air 1 mm: ΔP = 145,6 Pa.
- Lanjut: bahan bola (Baja, Kaca, Aluminium; awal Baja), jari-jari 0,5 sampai 5,0 mm (langkah 0,5; awal 2,0), fluida (Air, Minyak zaitun, Gliserol; awal Gliserol). Baja 2 mm dalam gliserol: v = 0,0404 m/s, τ = 4,92 ms, Re = 0,145. Baja 2 mm dalam air: Re ≈ 2,4×10⁵ (Stokes tidak berlaku).

## 6. Tampilan
`src/modules/surface/scenes/`: `view.ts`, `capillary.ts` (statis), `drop.ts` (statis), `stokes.ts` (animasi terbatas bila perlu: Mulai dan Ulang, selesai pada 5τ atau tinggi tabung). Letak: grup Fluida setelah Fluida Dinamis. Id `surface`, judul "Tegangan Permukaan dan Viskositas".

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. Teks `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
