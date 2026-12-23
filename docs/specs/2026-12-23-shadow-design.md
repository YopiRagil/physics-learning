# Physic: Modul Bayangan dan Kamera Lubang Jarum — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh topik SMP dari daftar yang belum ada (nomor 1–7); isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `shadow`, `src/core/physics/shadow.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: bayangan dari lampu titik.
- Menengah: umbra dan penumbra dari lampu lebar.
- Lanjut: kamera lubang jarum dan lebar lubang terbaik.

## Bedanya dengan modul lain
Optik geometri memuat lensa dan cermin lengkung; Tata Surya memuat gerhana. Bayangan sendiri belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Arti umbra dan penumbra: https://en.wikipedia.org/wiki/Umbra,_penumbra_and_antumbra.
- Lubang terbaik √(2 f λ) (Petzval), √(2,44 f λ) (Young), 2√(f λ) (Rayleigh), gambar terbalik, dan kabur karena difraksi: https://en.wikipedia.org/wiki/Pinhole_camera (tanda akar hilang saat halaman diambil; dicocokkan dengan contoh angkanya).
- Rumus lebar bayangan, umbra, dan tinggi gambar diturunkan dari segitiga sebangun, tidak ada di halaman yang dibaca. Terang penumbra dihitung dari luas dua piringan yang bertumpuk.
- Menjumlahkan kabur karena lubang dan karena difraksi adalah penyederhanaan kami.
