# Physic: Modul Radiasi Benda Hitam dan Hukum Planck — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan ke 3 materi berikutnya"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `blackbody`, `src/core/physics/blackbody.ts`)
- Dasar (animasi): benda berpijar, pembagian daya inframerah, tampak, dan ultraungu.
- Menengah: kurva Planck pada dua suhu, hukum Wien dan Stefan-Boltzmann.
- Lanjut: Rayleigh-Jeans dibanding Planck (bencana ultraungu), energi kuanta hf terhadap kT.

## Bedanya dengan modul lain
Perpindahan kalor memakai daya total dan puncak Wien; bintang memakainya untuk warna dan luminositas. Kurva Planck dan kegagalan rumus klasik hanya ada di sini.

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
Emisivitas 1. Besaran yang dipakai M_λ (daya keluar per luas per panjang gelombang), bukan radiansi B_λ; keduanya berbeda faktor π. Cahaya tampak 380–780 nm. Batas mulai berpijar sekitar 800 K (titik Draper, sekitar 798 K). Warna memakai pendekatan CIE 1931 dari Wyman, Sloan, dan Shirley (2013), hanya perkiraan. Panjang gelombang di gambar tidak berskala.
