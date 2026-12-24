# Physic: Modul Listrik pada Sel Saraf — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**). Hanya fisika; tidak ada nasihat kesehatan, obat, atau pengobatan.

## Tujuan (id `neuron`, `src/core/physics/neuron.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: denyut berjalan dari kaki ke otak, ion menyeberang, ambang semua-atau-tidak, dan pengaruh mielin pada waktu tempuh.
- Menengah: persamaan Nernst tiap ion dan tegangan istirahat dari persamaan Goldman–Hodgkin–Katz (GHK).
- Lanjut: persamaan Hodgkin–Huxley (HH): gerbang m, h, n, ambang, masa sulit dirangsang, dan denyut berulang.

## Bedanya dengan modul lain
Kapasitor membahas pengisian RC. Baterai dan Elektrolisis membahas ion dengan reaksi di elektrode. Rangkaian DC memakai elektron di logam.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24.
- Hantaran 120, 36, 0,3 mS/cm², E bocor −54,3 mV, istirahat −65 mV, 6,3 °C, dan semua laju α dan β: berkas `hh.mod` milik simulator NEURON, yang menyatakan diri sebagai model asli Hodgkin–Huxley 1952: https://raw.githubusercontent.com/neuronsimulator/nrn/master/src/nrnoc/hh.mod. Bentuk persamaannya dibandingkan dengan https://en.wikipedia.org/wiki/Hodgkin%E2%80%93Huxley_model. Makalah aslinya (J. Physiol. 117:500–544) belum dibaca.
- E Na +50 mV dan E K −77 mV: nilai bawaan yang biasa dipakai bersama model itu; dari ingatan, tidak ada di berkas yang dibaca.
- Persamaan GHK: https://en.wikipedia.org/wiki/Goldman_equation. Nernst dan RT/F dihitung dari tetapan SI.
- K⁺ 140 dan 5 mM, Na⁺ 10 dan 145 mM pada neuron mamalia: https://neuronaldynamics.epfl.ch/online/Ch2.S1.html.
- Laju serabut: peraba (Aβ) 33–75 m/s, tanpa mielin (C) 0,5–2 m/s, tercepat sekitar 120 m/s (di halaman itu ditandai perlu rujukan): https://en.wikipedia.org/wiki/Nerve_conduction_velocity. Kami memakai 50 dan 1 m/s sebagai contoh.
- Tidak ada di halaman yang dibaca: Cl⁻ 110 dan 10 mM, perbandingan P 1 : 0,04 : 0,45 saat istirahat, P Na 20 kali P K saat puncak, kapasitansi 1 µF/cm² untuk perhitungan jumlah ion, pompa 3 Na⁺ : 2 K⁺, serta tahun 1952 sebagai nilai buku teks. Halaman Resting potential menyebut P Na sekitar 5% dari P K atau kurang, sesuai dengan 0,04.
- Dasar memakai −70, −55, dan +40 mV sebagai angka bulat; Menengah menghitung −67,3 mV; Lanjut memakai −65 mV milik cumi-cumi.
- Dasar: bentuk denyut, lebarnya, jumlah celah mielin, dan pudarnya rangsang lemah hanya gambar. Kabar sungguhan dari kaki berganti sel di tulang belakang dan otak, dan lajunya tidak sama di seluruh jalur; di sini satu laju dipakai untuk semuanya.
- Menengah: perjalanan dari 0 ke tegangan akhir digambar eksponensial tanpa satuan waktu. Arah dan panjang panah memakai arus GHK sebenarnya. Pada keadaan seimbang, jumlah arus K⁺, Na⁺, dan Cl⁻ nol; pompa tidak ikut dihitung.
- Lanjut: Runge–Kutta orde 4, langkah 0,0125 ms, jendela 50 ms, satu potong membran. Arus terus-menerus 6 µA/cm² memberi 2 denyut dalam 50 ms; di jendela yang lebih panjang mungkin berhenti, jadi pelajaran tidak menyebutnya batas denyut berulang.
- Gerbang geser dan sumbat bertali hanya lambang untuk m, n, dan h.
