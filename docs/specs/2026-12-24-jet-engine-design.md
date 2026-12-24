# Physic: Modul Mesin Jet — Desain

Tanggal: 2026-12-24
Pemilik: Yopi
Status: topik tambahan atas permintaan "lanjut 2 materi berikutnya". Teks pelajar masih draf (`reviewed: false`).

## Tujuan

- **Dasar** (`scenes/push.ts`): udara dihisap, dimampatkan, dipanaskan, dan disemburkan; dorongan = udara tiap detik × (laju keluar − laju pesawat).
- **Menengah** (`scenes/bypass.ts`): dorongan yang sama dari sedikit udara kencang atau banyak udara pelan, efisiensi dorong, dan bahan bakar.
- **Lanjut** (`scenes/cycle.ts`): siklus Brayton dengan kerugian, turbin yang memutar kompresor, dan diagram T–s.

## Bedanya dengan modul lain

- `rocket`: membawa sendiri gasnya. `carnot`: batas mesin kalor umum. `four-stroke`: pembakaran bergantian di satu silinder.
- `drone`: teori momentum untuk melayang; di sini kendaraan bergerak dan udara dipanaskan.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)

- NASA Glenn, *Turbofan Thrust* (lewat hasil pencarian, 2026-12-24): rasio bypass dan persamaan dorongan.
- Wikipedia (teks mentah, 2026-12-24):
  - *Propulsive efficiency*: η = 2 / (1 + v₉/v₀).
  - *Brayton cycle*: η = 1 − (p₁/p₂)^((γ−1)/γ); tahap siklus ideal dan nyata.
  - *CFM International CFM56*: udara 638–1.065 lb/s (289–483 kg/s), rasio bypass 5,1–6,5, rasio tekanan 27,5–38,3, konsumsi jelajah 0,545–0,667 lb/(lbf h) atau 15–19 g/(kN s).
  - *Turbojet*: Whittle dan von Ohain, akhir 1930-an; pendinginan bilah menaikkan suhu turbin yang diizinkan. *Bypass ratio*: sampai 12:1.

Pengetahuan umum, tidak dicek ke sumber hari ini: nilai kalor bahan bakar jet 43 MJ/kg, c_p 1.005 J/(kg K), γ 1,4, massa bahan bakar sekitar 2% dari udara inti, bentuk saluran pendingin bilah, dan rasio bypass kecil pada pesawat tempur.

Nilai contoh: inti 40 kg/s, efisiensi termal 45% (Menengah), efisiensi kompresor dan turbin 88%, suhu turbin 1.600 K. Pada rasio bypass 5 dan 25 kN model memberi 15,6 g/(kN s), sesuai dengan rentang jelajah CFM56.

Batas model:
- Dasar: udara dan laju keluar tidak berubah bersama laju pesawat. Tekanan di mulut corong dianggap sama dengan udara luar.
- Menengah: semua udara keluar dengan satu laju; inti tetap 40 kg/s; berat dan hambatan kipas tidak dihitung.
- Lanjut: pesawat diam, kalor jenis tetap, tanpa penurunan tekanan di ruang pembakar, corong tanpa kerugian, dan efisiensi isentropik yang sama untuk kompresor dan turbin.
- Di gambar, ukuran, jumlah bilah, dan laju butir tidak sesuai skala. Warna udara di Dasar dan Menengah hanya gambaran.
