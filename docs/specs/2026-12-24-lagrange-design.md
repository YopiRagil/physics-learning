# Physic: Modul Mekanika Lagrange — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 27 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `lagrange`, `src/core/physics/lagrange.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: membengkokkan jalur bola di antara dua kejadian tetap, lalu membandingkan aksinya dengan jalur sebenarnya.
- Menengah: satu koordinat umum dan persamaan Euler–Lagrange untuk manik pada cincin berputar, dengan batas putaran saat dasar cincin tidak stabil lagi.
- Lanjut: bandul ke segala arah; koordinat siklik, momentum sudut yang kekal, energi potensial efektif, dan simetri yang dirusak angin.

## Bedanya dengan modul lain
Gerak Parabola menghitung lintasan dari kecepatan awal; di sini lintasannya dibandingkan lewat aksi. Bandul membahas ayunan satu bidang. Bandul Ganda membahas kekacauan. Hukum Kepler memakai kekekalan momentum sudut tanpa membahas asal simetrinya. Aksi, Lagrangian, dan teorema Noether belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Syaratnya aksi stasioner; titiknya bisa minimum atau pelana, tetapi bukan maksimum: https://en.wikipedia.org/wiki/Stationary-action_principle. Satuan joule sekon: https://en.wikipedia.org/wiki/Action_(physics).
- Persamaan Euler–Lagrange: https://en.wikipedia.org/wiki/Euler%E2%80%93Lagrange_equation. L = T − V dan koordinat siklik: https://en.wikipedia.org/wiki/Lagrangian_mechanics. Koordinat umum: https://en.wikipedia.org/wiki/Generalized_coordinates.
- Noether menerbitkan teoremanya tahun 1918; simetri putar memberi momentum sudut: https://en.wikipedia.org/wiki/Noether%27s_theorem.
- Lagrangian bandul ke segala arah, momentum sudut m ℓ² sin²θ φ′, energi, dan gerak di antara dua lingkaran lintang: https://en.wikipedia.org/wiki/Spherical_pendulum. Bandul kerucut: https://en.wikipedia.org/wiki/Conical_pendulum.

Tidak ada di halaman yang dibaca (diturunkan sendiri atau pengetahuan umum):
- Aksi jalur sebenarnya m[X²/(2T) − g²T³/24] dan aksi tambahan m π²(a² + 4b²)/(4T). Rumus ini cocok dengan penjumlahan numerik sampai 2 × 10⁻⁶ J s.
- Contoh pegas: untuk waktu 0,75 periode, aksi tambahan jalur sinus pertama negatif dan jalur kedua positif, jadi titiknya pelana.
- Persamaan manik pada cincin berputar, batas √(g/R), sudut diam cos θ = g/(ω²R), dan periode getaran kecil adalah contoh buku teks yang diturunkan sendiri. Hasil Runge–Kutta sama dengan metode Verlet setelah 5 s (selisih di bawah 10⁻⁴ derajat).
- Sudut balik kedua bandul diturunkan dari kekekalan energi dan p. Cocok dengan integrasi numerik sampai 0,5° (dibatasi jarak cuplikan 0,02 s).
- Peringatan bahwa p tidak boleh dimasukkan langsung ke L (cara Routh) adalah pengetahuan umum.
- Gerak bandul dihitung dalam x, y, z dengan gaya batang; dibandingkan dengan persamaan sudut θ dan φ, letaknya sama sampai 2 × 10⁻⁴ m setelah 5 s. Energi berubah kurang dari 0,001 J selama 16 s.

## Penyederhanaan
- Dasar hanya memakai dua bentuk bengkokan (sin πt/T dan sin 2πt/T); gerak mendatar tetap rata, tanpa hambatan udara. Karena suku gravitasi linear terhadap ketinggian, aksinya selalu minimum di sini.
- Jarak 6 m, tinggi tangan 1,2 m, massa beban 1 kg, dan angin 2 N adalah contoh.
- Gesekan manik sebanding dengan laju dan ditambahkan sebagai gaya umum.
- Gerak manik diperlambat 2 kali; cincin dan batang tidak sesuai skala.

## Nilai acuan
| Tingkat | Setelan | Hasil |
|---|---|---|
| Dasar | 0,5 kg, 1,2 s, lengkungan 1 m | 4,04 J s (sebenarnya), 5,07 J s |
| Menengah | R 20 cm, 90 putaran/menit | batas 66,9 putaran/menit; diam di 56,5° |
| Lanjut | 1 m, 50°, 1 m/s | p 0,77 kg m²/s; 16,6° sampai 50°; E −5,80 J |

Semua tingkat `reviewed: false`.
