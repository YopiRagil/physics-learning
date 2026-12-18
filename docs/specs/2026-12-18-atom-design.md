# Physic: Modul Atom Bohr dan Pita Energi Zat Padat — Desain

Tanggal: 2026-12-18. Pemilik: Yopi. Status: Yopi meminta empat materi berikutnya (statika, tegangan permukaan dan viskositas, pengukuran dan vektor, atom dan zat padat) dikerjakan di cabang `feat/em-nuclear-capacitor-elasticity` (PR #9), satu per satu, pemeriksaan di akhir. Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Setelah fisika kuantum awal: tingkat energi hidrogen menjelaskan garis spektrum, dan ketika banyak atom bergabung, tingkat itu melebar menjadi pita yang menjelaskan konduktor, semikonduktor, dan isolator (dasar dioda dan LED). **[Saya]**

## 2. Tujuan (id `atom`, rumus di `src/core/physics/atom.ts`)
- **Dasar (`levels`):** model Bohr hidrogen. Pelajar memilih tingkat n (1 sampai 6). Layar: jari-jari orbit n² a₀, energi Eₙ = −13,6/n² eV, diagram tingkat energi dengan garis ionisasi, dan gambar orbit skematis (tidak berskala; teks menyatakan).
- **Menengah (`spectrum`):** transisi n awal ke n akhir. Pelajar memilih n awal dan n akhir (awal > akhir: pemancaran; awal < akhir: penyerapan). Layar: energi foton, panjang gelombang, nama deret (Lyman, Balmer, Paschen) dan, bila tampak, warna perkiraan; panah transisi pada diagram tingkat; spektrum garis semua transisi ke n akhir.
- **Lanjut (`bands`):** pita energi. Pelajar memilih bahan (germanium, silikon, galium arsenida, intan) dan suhu. Layar: celah pita Eg, gambar pita valensi dan konduksi, kT, faktor pembawa exp(−Eg/2kT) relatif terhadap 300 K, panjang gelombang batas hc/Eg (foton yang lebih panjang tidak bisa menaikkan elektron melewati celah) dan penggolongan menurut Eg (nilai Eg besar: isolator pada suhu kamar; nilai kecil: semikonduktor), dengan catatan bahwa konduktor tidak punya celah.
- Penjelasan rinci (`lesson`) dengan penurunan dan contoh angka.

## 3. Non-goal **[Saya]**
Bukan mekanika kuantum penuh (orbital, bilangan kuantum l dan m), bukan atom berelektron banyak, bukan pita secara rinci (kerapatan keadaan, massa efektif), bukan doping dan dioda secara rinci (disinggung di teks), bukan perhitungan tepat konsentrasi pembawa.

## 4. Anti-goal **[Saya]**
Pelajar mengira elektron benar-benar mengorbit seperti planet (model Bohr hanya gambaran); mengira energi negatif berarti tidak punya energi (acuan ionisasi nol); mengira foton pada transisi 3→2 tidak punya warna (656 nm merah, tampak); mengira intan konduktor karena sama-sama karbon; mengira semikonduktor tidak menghantar sama sekali (jumlah pembawa naik dengan suhu); angka celah dikira konstan untuk semua suhu (nilai 300 K); angka layar tidak cocok rumus.

## 5. Penggeser **[Saya]**
- Dasar: n 1 sampai 6 (langkah 1; awal 2). n = 2: r = 0,2117 nm, E = −3,40 eV.
- Menengah: n awal 1 sampai 6 (langkah 1; awal 3), n akhir 1 sampai 6 (langkah 1; awal 2). Bila sama: layar menyatakan "tidak ada transisi". 3→2: 1,889 eV, 656,5 nm (merah, Balmer). 2→1: 10,20 eV, 121,6 nm (ultraungu, Lyman).
- Lanjut: bahan (pilihan; awal Silikon), suhu 200 sampai 500 K (langkah 25; awal 300). Silikon 300 K: kT 0,02585 eV, batas 1107 nm; faktor pembawa Si 350 K / 300 K = 22,1; intan 300 K faktor 1,1×10⁻⁴⁶.

## 6. Tampilan
`src/modules/atom/scenes/`: `view.ts`, `levels.ts`, `spectrum.ts`, `bands.ts` (semua statis). Letak: grup Modern setelah Fisika Kuantum Awal. Id `atom`, judul "Atom Bohr dan Pita Energi Zat Padat".

## Kendala
Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif (`createScene(host)`), teks pelajar Bahasa Indonesia, kode dan komentar Inggris, satuan SI dengan satuan tampil, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`). `reviewed: false`. Terbaca di 375 px. Teks `lesson.body` dan `tryThis` teks biasa (tanpa HTML); hanya `formulas` dan `steps[].formula` boleh HTML. Tidak ada klaim kesehatan atau keselamatan.
