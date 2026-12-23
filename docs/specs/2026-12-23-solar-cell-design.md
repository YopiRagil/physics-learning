# Physic: Modul Sel Surya — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `solar-cell`, `src/core/physics/solar-cell.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: matahari melintas di atas panel, daya sepanjang hari, panel tetap atau mengikuti matahari.
- Menengah: foton, celah energi, dan sambungan p-n.
- Lanjut: kurva arus-tegangan, titik daya terbesar, pengaruh cahaya dan suhu.

## Bedanya dengan modul lain
Sumber energi hanya menghitung P = ηGA pada satu saat. Atom menyebut celah pita, dan dioda membahas penyearah.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Cahaya langsung 1,353 × 0,7^(AM^0,678) kW/m², AM = 1/cos θ, persamaan I-V, dan definisi FF: PVEducation (pveducation.org), dibaca 2026-12-23.
- Arus 35 mA/cm²: ujung atas kisaran sel komersial 28–35 mA/cm² di PVEducation. Tegangan 0,62 V per sel adalah nilai contoh, sumbernya belum dicocokkan.
- Celah pita 0,66; 1,12; 1,42 eV sama dengan modul atom.
- Hanya cahaya langsung, khatulistiwa saat ekuinoks, langit cerah. Hambatan dalam panel dan kenaikan kecil arus karena suhu diabaikan.
