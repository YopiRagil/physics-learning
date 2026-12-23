# Physic: Modul Motor Listrik — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "Lanjut"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `electric-motor`, `src/core/physics/electric-motor.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: motor mengangkat beban; daya listrik = daya angkat + panas; motor macet.
- Menengah: GGL balik dan lonjakan arus saat dinyalakan.
- Lanjut: medan berputar tiga fase, laju sinkron, slip, dan perbandingan dengan satu fase.

## Bedanya dengan modul medan magnet
Medan magnet (Lanjut) sudah membahas torsi kumparan dan komutator, dan menyatakan GGL balik tidak dihitung. Modul ini melanjutkan dari situ.

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Motor contoh: k = 0,6 N·m/A, hambatan 3 Ω, penggulung 5 cm. Induktansi, gesekan, dan rugi besi diabaikan.
- Motor macet di Dasar: beban dianggap ditahan rem.
- Lanjut: tiap kumparan dianggap memberi medan seragam searah sumbunya, p = 1. Slip diatur pelajar, tidak dihitung dari beban. Satu fase: rotor yang diam tidak mulai berputar.
