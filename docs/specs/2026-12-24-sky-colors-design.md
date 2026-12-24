# Physic: Modul Langit Biru, Senja Merah, dan Fatamorgana — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 16 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `sky-colors`, `src/core/physics/sky.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: warna langit dan Matahari menurut tingginya.
- Menengah: hamburan Rayleigh dan Mie, serta polarisasi.
- Lanjut: fatamorgana di jalan panas.

## Bedanya dengan modul lain
Dispersi membahas pelangi, Lapisan Atmosfer membahas suhu dan tekanan, Optik Geometri membahas pembiasan di batas dua medium. Hamburan dan fatamorgana belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Hukum λ⁻⁴, alasan biru dan bukan ungu, serta penampang N₂ 5,1 × 10⁻³¹ m² pada 532 nm: https://en.wikipedia.org/wiki/Rayleigh_scattering.
- Kedalaman optik udara memakai rumus Hansen dan Travis (1974) dari pengetahuan umum. Pada 532 nm hasilnya 0,111; hitungan terpisah dari penampang N₂ di atas memberi 0,110.
- Massa udara Kasten dan Young (sekitar 38 di ufuk): https://en.wikipedia.org/wiki/Air_mass_(astronomy).
- Ozon menjaga langit senja tetap biru dan tidak dihitung, jadi di bawah 6° warna kubah memakai hitungan untuk 6°: https://en.wikipedia.org/wiki/Diffuse_sky_radiation. Awan putih: https://en.wikipedia.org/wiki/Mie_scattering. Pola hamburan tetes di layar adalah contoh.
- Fatamorgana sebagai pembiasan bertahap: https://en.wikipedia.org/wiki/Mirage. Indeks bias udara 1,000293 pada 0 °C: https://en.wikipedia.org/wiki/Refractive_index. Sudut √(2Δn/n) kami turunkan dari n cos θ tetap, dan dicek dengan pelacakan sinar: sudut 0,9 kali berbalik, 1,1 kali mengenai jalan.
- Tebal lapisan panas 10 cm dan suhu udara 33 °C adalah contoh.
