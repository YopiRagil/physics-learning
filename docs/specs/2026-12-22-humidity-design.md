# Physic: Modul Kelembapan, Embun, dan Awan — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan untuk 2 materi berikutnya"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `humidity`, `src/core/physics/humidity.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: 1 m³ udara, uap air, batas jenuh, kelembapan relatif; kelebihannya mengembun.
- Menengah: gelas dingin, titik embun pada kurva tekanan uap jenuh.
- Lanjut: udara melewati gunung: pendinginan kering 9,76 K/km, dasar awan, pendinginan jenuh yang lebih lambat, angin föhn.

## Bedanya dengan modul wujud zat
Wujud zat membahas perubahan wujud dan pendidihan. Modul ini membahas uap air di udara di bawah titik didih.

## Sumber
- Tekanan uap jenuh: rumus WMO-No. 8, Annex 4.B, 6,112 exp(17,62 t / (243,12 + t)) hPa, −45 sampai 60 °C. Dicocokkan 2026-12-22 lewat salinan sekunder, dokumen resmi WMO belum dibuka (**pemeriksa mengonfirmasi**).
- Laju pendinginan jenuh dan perkiraan dasar awan 125 (T − T_d): https://en.wikipedia.org/wiki/Lapse_rate dan https://en.wikipedia.org/wiki/Lifting_condensation_level (diperiksa 2026-12-22; halaman AMS Glossary menolak dibuka otomatis).
- Tetapan: R_v 461,5 dan R_d 287,05 J/(kg·K), c_p 1005 J/(kg·K), kalor uap 2,501 MJ/kg (dianggap tetap).

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Dasar: suhu dijaga tetap; kalor pengembunan tidak menaikkan suhu.
- Menengah: udara yang menyentuh gelas dianggap mencapai suhu gelas; tekanan total tetap. Banyaknya tetes hanya ilustrasi.
- Lanjut: semua air yang mengembun dianggap jatuh sebagai hujan sebelum puncak; es diabaikan; tidak ada campuran dengan udara sekitar. Kenaikan suhu di balik gunung adalah batas atas.
