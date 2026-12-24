# Physic: Modul Tomografi — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: topik tambahan sesudah daftar 20 selesai, dipilih Claude (**[Saya]**).

## Tujuan (id `tomography`, `src/core/physics/tomography.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: kotak tertutup disinari dari arah yang berputar; satu bayangan bisa menipu, setengah putaran menghasilkan irisan.
- Menengah: empat balok, setiap sinar memberi jumlah μx; baris dan kolom belum cukup, satu diagonal menyelesaikannya.
- Lanjut: transformasi Radon, sinogram, proyeksi balik dengan dan tanpa saringan, banyak arah, dan bintik foton.

## Bedanya dengan modul lain
Modul Sinar-X membahas penyerapan, tabung, dan kristal. Di sini penyerapan hanya dipakai untuk mendapatkan jumlah di sepanjang garis.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Dibaca 2026-12-24 lewat ringkasan hasil pencarian, bukan halaman lengkap.
- Radon 1917 beserta rumus kebalikannya, sinogram, proyeksi balik bersaringan, tomografi seismik dan mikroskop elektron: https://en.wikipedia.org/wiki/Radon_transform.
- CT pertama 1971, Hounsfield dan Cormack, Nobel 1979: https://en.wikipedia.org/wiki/Allan_MacLeod_Cormack, https://en.wikipedia.org/wiki/Godfrey_Hounsfield, https://www.nobelprize.org/prizes/medicine/1979/speedread/.
- Banyak arah kira-kira sama dengan banyak sinar: Kak dan Slaney bab 5, https://engineering.purdue.edu/~malcolm/pct/CTI_Ch05.pdf. Faktor π/2 diturunkan sendiri dari jarak di tepi gambar (Rπ/M = 2R/N); faktor itu tidak ditemukan di ringkasan yang dibaca. **Perlu diperiksa.**
- Saringan |ν| (Ram-Lak) sebagai konvolusi 1/4, 0, −1/(n²π²) dibagi jarak detektor, noda 1/r, ketidakpastian 1/√N, asal kata "tomos", pengerasan berkas, dan pemakaian di bandara, fosil, dan pabrik: pengetahuan umum, tidak ada di ringkasan yang dibaca. **Perlu diperiksa.**

## Pilihan contoh dan penyederhanaan
- Semua benda buatan sendiri. Tidak ada gambar atau data pasien, dan tidak ada saran medis atau dosis.
- Berkas sejajar, satu energi, tanpa hamburan. Benda di kotak berdiri tegak, jadi satu irisan mewakili semuanya.
- Dasar: kotak 20 cm, 42 sinar, satu bayangan tiap 5°. Bayangan dihitung terpisah bila ada celah dengan jumlah serap di bawah 0,02. Terang irisan yang belum lengkap diatur ulang agar terlihat.
- Menengah: jawaban yang dicoba hanya μ 0–0,5 per cm dengan langkah 0,1. Untuk μ sembarang jawabannya tak terhingga tanpa diagonal.
- Lanjut: 48 sinar, gambar 48 × 48. Bintik memakai kurva lonceng dengan deret acak tetap, paling sedikit satu foton. Selisih = akar rata-rata kuadrat di dalam lingkaran pandang, dibagi μ batu 0,2 per cm. Tanpa saringan, gambar dikalikan satu faktor terbaik sebelum dibandingkan, dan terangnya direntangkan saat digambar.
- "Berbintik" berarti selisihnya lebih dari 1,4 kali selisih tanpa bintik; "hampir cukup" mulai 36 arah. Keduanya batas buatan sendiri.
