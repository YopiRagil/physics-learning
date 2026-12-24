# Physic: Modul Plasma — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: dibuat, menunggu pemeriksa fisika.

## Tujuan (id `plasma`)
- **Dasar:** gas panas yang atomnya terurai menjadi ion dan elektron; beda gas dan plasma (menghantar, menanggapi magnet, bercahaya).
- **Menengah:** ayunan elektron pada frekuensi plasma, lalu radio yang dikembalikan atau menembus ionosfer.
- **Lanjut:** selubung dan panjang Debye, jumlah elektron dalam bola Debye, serta β (tekanan plasma dibanding tekanan medan magnet).

## Bedanya dengan modul lain
- `fusion`: pengurungan, syarat menyala, dan anggaran energi. Di sini jari-jari putar hanya angka pendamping; pokoknya selubung Debye dan β.
- `charged-particle`: satu partikel dalam medan. `states-of-matter`: padat, cair, gas. `lightning`, `lamps`, `aurora`: hanya disebut sebagai contoh.
- `big-bang`: Saha untuk alam semesta mula-mula; di sini Saha pada tekanan tetap 1 atm.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Ionisasi: persamaan Saha, https://en.wikipedia.org/wiki/Saha_ionization_equation. Pada tekanan total p: x = 1 / √(1 + p / (S kT)).
- Frekuensi kritis f = 9 × 10⁻³ √N MHz (N per cm³), setara 9 √n Hz (n per m³): WMO OSCAR, https://space.oscar.wmo.int/variables/view/fof2. Lapisan F sekitar 10 MHz: https://en.wikipedia.org/wiki/F-layer.
- Panjang Debye dan orde besaran: https://en.wikipedia.org/wiki/Debye_length; R. Fitzpatrick, https://farside.ph.utexas.edu/teaching/plasma/Plasma/node7.html (angin surya 10⁷ per m³, 10 eV, 7 m; tokamak 10²⁰ per m³, 10⁴ eV, 7 × 10⁻⁵ m; ionosfer 10¹² per m³, 0,1 eV, 2 × 10⁻³ m; nilai dari ringkasan pencarian, tabel di halaman berupa gambar).
- β = p / (B²/2μ₀): https://en.wikipedia.org/wiki/Beta_(plasma_physics).
- Tidak dicek ke sumber khusus: medan angin surya sekitar 10⁻⁸ T, serapan AM di lapisan bawah ionosfer pada siang hari, dan "sebagian besar zat biasa yang tampak berwujud plasma" (pengetahuan umum).

## Pilihan contoh dan penyederhanaan
- Dasar memakai hidrogen 1 atm dalam kesetimbangan. Molekul H₂ (penting di bawah sekitar 5.000 K) dan tingkat tereksitasi diabaikan. Empat puluh atom digambar; ukuran dan laju tidak sesuai skala.
- Lampu neon dan bola plasma tidak setimbang (elektron panas, gas dingin), jadi kurva Saha tidak berlaku untuknya; ini dinyatakan dalam pelajaran.
- Menengah: ion diam, elektron dingin, diperlambat 10⁷ kali. Lapisan ionosfer datar dengan kerapatan naik lurus sampai tengah lalu turun; lintasan sinar dihitung eksak dari hukum Snell. Medan magnet Bumi, tumbukan, dan kelengkungan Bumi diabaikan.
- Lanjut: hanya elektron yang menyelubungi (bila ion ikut dengan suhu sama, λ_D lebih pendek √2 kali). β memakai p = 2nkT. Penumpukan elektron, putaran, dan lengkungan garis medan hanya gambaran.
- Keselamatan: pelajaran melarang membuat atau membongkar alat tegangan tinggi.
