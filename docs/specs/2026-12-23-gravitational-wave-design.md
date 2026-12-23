# Physic: Modul Gelombang Gravitasi — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `gravitational-wave`, `src/core/physics/gravitational-wave.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: dua benda mengitari, riak spiral, cincin partikel yang meregang.
- Menengah: pilinan sampai bergabung, massa kicau.
- Lanjut: detektor berbentuk L dan kepekaan arahnya.

## Bedanya dengan modul lain
Lubang hitam membahas cakrawala dan orbit, relativitas membahas kerangka bergerak. Gelombang gravitasi belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Massa kicau dan df/dt: https://en.wikipedia.org/wiki/Chirp_mass. GW150914 (36 dan 29 massa Matahari, 440 Mpc, 35–250 Hz, 0,2 s, 3 massa Matahari): https://en.wikipedia.org/wiki/First_observation_of_gravitational_waves. GW170817 (sekitar 100 s dari 24 Hz): https://en.wikipedia.org/wiki/GW170817. Lengan 4 km: https://en.wikipedia.org/wiki/LIGO. Semua dibaca 2026-12-23.
- Rumus kami memberi 190 ms untuk GW150914 dan 97 s untuk 1,4 + 1,4 massa Matahari dari 24 Hz, cocok dengan pengamatan.
- Tidak ditemukan di halaman yang dibaca: h = 4G²m₁m₂/(c⁴rd) (rumus kuadrupol baku) dan F = ½(1 + cos²θ) cos 2φ. Yang kedua kami periksa secara numerik dari proyeksi tensor gelombang ke kedua lengan.
- Garis tengah proton 1,68 fm dari jari-jari muatan 0,841 fm (pengetahuan umum).
- Pergeseran merah diabaikan. Penggabungan dan getaran akhirnya hanya ilustrasi. Halaman LIGO memuat angka yang saling berbeda untuk jumlah pantulan, jadi kami tidak memberi angka.
