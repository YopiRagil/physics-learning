# Physic: Modul Panas dan Batas GHz — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menjelaskan dari mana panas prosesor berasal dan mengapa detaknya berhenti naik di beberapa GHz. Id modul: `chip-power`.

- **Dasar:** ember muatan yang diisi dan dikosongkan tiap detak; panas tiap cm² cip dibanding kompor listrik.
- **Menengah:** P = αCV²f; tegangan tetap lawan tegangan pas; satu inti cepat lawan 2 atau 4 inti pelan pada tugas dan waktu yang sama.
- **Lanjut:** penskalaan Dennard dan tiga strategi, arus bocor, silikon gelap; elektron yang melewati penghalang sakelar mati; batas Landauer (teks).

## Bedanya dengan modul lain
- `digital-logic`: daya satu gerbang CMOS. Di sini seluruh cip, tugas, energi, dan sejarah pengecilan.
- `capacitor`: pengisian RC. Di sini hanya jumlah energinya.
- `mosfet`: cara gerbang membentuk saluran. Di sini hanya akibat bocornya pada panas.
- `chip-cooling`: cara membuang panas. Di sini batas pendingin hanya angka yang dipilih.
- `processor-speed`: detak dan jalur kritis.

## Sumber dan catatan jujur
Dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Akhir penskalaan Dennard sekitar 2005–2007: Wikipedia "Dennard scaling".
- Tegangan termal kT/q tidak ikut mengecil dan V_T membatasi tegangan catu: Horowitz dkk. 2005 (seas.upenn.edu/~leebcc/teachdir/ece252_fall11/Horowitz.pdf).
- Penskalaan medan tetap menjaga panas kerja tiap luas, dan penurunan V_T menaikkan bocor berlipat-lipat: Berkeley ICECS07 (people.eecs.berkeley.edu/~bora/Conferences/2007/ICECS07.pdf).
- Silikon gelap lebih dari 70% pada 8 nm (abstrak ISCA 2011): Esmaeilzadeh dkk., doi 10.1145/2000064.2000108. Versi lain makalah itu menyebut lebih dari 50%.
- k dan q: CODATA (tepat menurut definisi SI). S ideal dan kT ln 2 dihitung dari situ.

**Belum dikonfirmasi dari sumber yang dibaca:** tabel faktor 1/κ lengkap (diturunkan dari hubungan dasar medan tetap); tahun 1974 untuk makalah Dennard dan rumus Landauer (pengetahuan umum); pernyataan bahwa cip berhenti di beberapa GHz (pengetahuan umum).

## Pilihan contoh dan penyederhanaan
- 1 fF tiap sakelar, 5–40 juta sakelar tiap detak, cip 1,5 cm². Kompor 1.500 W bergaris tengah 18 cm: 5,9 W/cm², dihitung.
- Satu inti αC = 20 nF; V = 0,4 + 0,2 f (GHz), paling rendah 0,6 V: garis contoh, bukan data.
- Tugas terbagi rata tanpa bagian berurutan; bocor diabaikan di Menengah.
- Lanjut: awal 130 nm, 1,3 V, V_T 0,33 V, 2 GHz, 40 W/cm², 100 juta transistor/cm²; κ = √2; I₀ = 2 µA pada V_T; n = 1,5. V_T dianggap tidak berubah karena suhu, semua transistor dianggap bocor, dan bocor lewat isolasi tidak dihitung.
- Gerak: ember diperlambat 5 miliar kali; tugas memakai waktu nyata, sedangkan kedip inti hanya gambaran. Banyak kotak cip dan banyak elektron bocor hanya gambaran, dinyatakan di layar.
- Keselamatan: tidak ada anjuran menaikkan tegangan atau detak; jangan membuka gawai.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| 1 fF, 1 / 1,3 V | 1 / 1,69 fJ; pada 3 GHz 3 / 5,07 µW |
| 20 juta sakelar, 1 V, 3 GHz | 60 W, 40 W/cm², 6,8 kali kompor |
| Satu inti 3 / 5 GHz | 60 / 196 W; 12 miliar detak 240 / 470,4 J |
| 2 inti, total 3 GHz | 0,7 V, 29,4 W, 117,6 J (hemat 51%) |
| 4 GHz: 1 / 2 / 4 inti | 115,2 / 51,2 / 28,8 W |
| Dennard, 4 kali, 300 K | 32 nm, 40 + 31 = 71 W/cm² |
| Dennard, 5 kali, 300 K | 40 + 57,8 = 97,8 W/cm² |
| Tegangan tetap, detak naik, 4 kali | 640,2 W/cm², 84% padam pada batas 100 |
| Tegangan tetap, detak tetap, 4 / 6 kali | 160,2 / 320,4 W/cm², 38% / 69% padam |
| V_T 0,3 V, 300 / 360 K | S 89,3 / 107,1 mV; 0,87 / 3,17 nA |
| kT ln 2, 300 K | 2,87 × 10⁻²¹ J |
