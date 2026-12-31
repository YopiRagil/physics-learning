# Physic: Modul Efek Aharonov–Bohm, Terpengaruh Tanpa Tersentuh — Desain

- **Tanggal:** 2026-12-30
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa fluks magnet yang tidak pernah disentuh elektron tetap menggeser pola interferensinya. Id modul: `aharonov-bohm`.

- **Dasar:** elektron jatuh satu per satu di belakang dua celah; magnet tersembunyi menggeser garis; satu celah tidak punya garis.
- **Menengah:** jarum fase di dua jalan; jumlah A satu putaran; fluks tersembunyi dibandingkan dengan medan biasa.
- **Lanjut:** magnet cincin terselubung (Tonomura 1986); cincin logam kecil dengan periode h/e; kebebasan memilih potensial.

## Bedanya dengan modul lain
- `quantum` Lanjut: celah ganda elektron dan panjang gelombang de Broglie. Di sini pola itu hanya alat untuk melihat pengaruh fluks.
- `interferometer`: beda jarak cahaya. Di sini jaraknya tetap, fasenya yang diubah.
- `magnetism`, `superconductor`: gaya Lorentz dan fluks terkuantum. Di sini dipakai sebagai pembanding dan selubung.

## Rumus dan sumber
Sumber dibaca lewat ringkasan pencarian atau halaman ringkas, bukan naskah lengkapnya.

- Δφ = eΦ/ħ, A = Φ/(2πr) di luar solenoida panjang: rumus baku (Wikipedia "Aharonov–Bohm effect"). h/e dihitung dari h dan e eksak SI.
- Tanda: elektron ke +x, B ke +y, fase = −(e/ħ)∫A·dl. Garis bergeser ke −z, arah yang sama dengan gaya Lorentz pada medan biasa.
- Pola dua celah: sinc²(πua/d) cos²(π(u + Φ/(h/e))), u dalam jarak garis. Medan biasa dengan fluks sama di antara jalan: sudut belok eBℓ/p = eΦ/(d p), sama dengan geseran garis Φ/(h/e) × λ/d, jadi garis dan selubung bergeser bersama. Diturunkan sendiri; tidak ditemukan sumber tertulis untuk perbandingan ini.
- Sejarah: Ehrenberg dan Siday 1949, Aharonov dan Bohm 1959 (Phys. Rev. 115, 485), Chambers 1960 (Phys. Rev. Lett. 5, 3; arXiv 1304.4736, 2508.08105).
- Tonomura dkk. 1986 (Phys. Rev. A 34, 815): magnet toroid berselubung superkonduktor dan tembaga, beda fase π (abstrak). Ukuran 6 µm dan suhu 5 K: halaman riset Hitachi. Niobium: arXiv 2611.09311 dan hasil pencarian lain.
- Webb dkk. 1985 (Phys. Rev. Lett. 54, 2696): cincin emas di bawah satu mikrometer, periode h/e, sekitar 0,1% dari hambatan. Diameter 825 nm dari Physics News 1985.
- Celah 62 nm, jarak 272 nm, elektron 600 eV: Bach dkk. 2013 (New J. Phys. 15, 033018; arXiv 1210.6243). Naskah arXiv versi HTML menulis 50 nm dan 280 nm.
- Penafsiran: Vaidman 2012 (Phys. Rev. A 86, 040101). Ditulis netral.

## Nilai contoh
- Layar 1 m di belakang celah, jarum besi 2,1 T berjari-jari 25 nm, magnet 25 nm pada topik Jumlah A.
- Suhu kritis niobium 9,2 K (nilai umum, tidak dicari ulang).
- Tambahan potensial: χ (putaran) = s[0,5 (x + 100)/200 + 0,35 sin(π(x + 100)/200) z/46], bentuk karangan.

## Nilai acuan
| Setelan | Hasil |
|---|---|
| Magnet 30 / 50 / 100% | terang di tengah 35 / 0 / 100% |
| Jarak garis contoh | 0,184 mm |
| Φ 0,25 / 0,5 / 1 h/e | beda jarum 90° / 180° / 360°; terang 50 / 0 / 100% |
| Lingkaran di samping magnet | jumlah A nol |
| 5 K, 0,7 / 0,8 / 0,3 h/e | total 0,5 / 1 / 0,5 h/e |
| Cincin 400 / 500 / 800 / 825 / 1000 nm | 32,91 / 21,06 / 8,23 / 7,74 / 5,27 mT |
| Potensial, 0,7 h/e, pilihan apa pun | beda 0,7 putaran |

## Penyederhanaan dan yang perlu diperiksa
- Magnet dianggap panjang tak hingga atau tertutup sempurna, dan hanya jalan yang melewati kedua sisi yang dihitung. Dengan satu celah pengaruhnya dianggap nol.
- Tempat jatuh diacak dengan benih tetap dan dibatasi ±3 jarak garis; 12 detik di layar mewakili semua elektron, makin lama makin cepat.
- Pembagian putaran jarum ke tiap jalan memakai pilihan potensial baku.
- Gambar pola 1986 hanya skema. Di atas suhu kritis fluks dianggap sama dengan fluks magnetnya; percobaan aslinya berfokus pada keadaan dingin.
- Riak cincin digambar sebagai satu kosinus yang mulai dari puncak. Riak h/2e, lebar kawat, dan pengaruh suhu tidak dihitung.
- Nilai 0,1% dari ringkasan tidak menyebut puncak ke puncak atau amplitudo.

## Belum terverifikasi
Naskah lengkap Tonomura 1986 dan Webb 1985 (suhu, tegangan, luas cincin), serta medan jenuh jarum besi pada ukuran nanometer.
