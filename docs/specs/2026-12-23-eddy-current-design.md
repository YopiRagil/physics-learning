# Physic: Modul Arus Pusar dan Rem Magnet — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `eddy-current`, `src/core/physics/eddy-current.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: magnet jatuh di pipa plastik dan pipa logam.
- Menengah: ayunan pelat utuh, bersisir, dan plastik di antara kutub magnet.
- Lanjut: rem magnet pada kereta, gaya terhadap kelajuan, kelajuan kritis.

## Bedanya dengan modul lain
Medan magnet dan induksi membahas batang di atas rel (satu lintasan arus). Modul ini membahas arus di dalam logam pejal.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Magnet di pipa: Levin, da Silveira, dan Rizzato, "Electromagnetic braking: a simple quantitative model" (arXiv physics/0603270), pers. 7 dan 13, dibaca 2026-12-23 lewat ar5iv. Rumus kami memberi 7,3 cm/s untuk percobaan mereka (teori 7,3; terukur 7,4 cm/s).
- Massa magnet: teks ar5iv terbaca "66g", yang tidak mungkin untuk ukurannya. Kami memakai 6 g karena cocok dengan volumenya dan dengan tabel makalah.
- Pers. itu untuk dinding tipis; pada 3 mm hasilnya perkiraan.
- Hambatan jenis tembaga, aluminium, dan kuningan: nilai buku teks yang dibulatkan, belum dicocokkan ulang.
- Rem kereta: bentuk F(v) dan v_k = 2ρ/(μ₀d) adalah model ideal. Pencarian memastikan adanya kelajuan kritis, penurunan 1/v, dan gaya puncak yang tidak bergantung pada konduktivitas, tetapi **tidak** memastikan rumus v_k. F_maks = B²A/μ₀ kami turunkan supaya cocok dengan batas kelajuan rendah F = σ d B² A v.
- Ayunan: faktor 1/2 dan 1/n² (n gigi) adalah perkiraan orde besar.
