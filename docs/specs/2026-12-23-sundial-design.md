# Physic: Modul Jam Matahari — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tiga materi berikutnya; ini nomor 8 dari daftar topik SMP yang belum ada. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `sundial`, `src/core/physics/sundial.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: bayangan tongkat tegak sepanjang hari di tiga kota dan tiga tanggal.
- Menengah: jam matahari khatulistiwa dengan jarum sejajar sumbu Bumi, 15° tiap jam.
- Lanjut: selisih arloji dan jam matahari: bujur kota, persamaan waktu, dan analema.

## Bedanya dengan modul lain
Tata Surya membahas musim dan tinggi Matahari tengah hari; Bayangan membahas lampu dan layar. Membaca waktu dari bayangan belum dibahas. Deklinasi Matahari dipakai ulang dari `solar-system.ts`.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Jarum sejajar sumbu Bumi, miring sebesar lintang, dan garis jam berjarak sama pada piringan khatulistiwa: https://en.wikipedia.org/wiki/Sundial.
- Sisi piringan yang tersinari dan rumus pelat mendatar tan(sudut) = sin(lintang) tan(sudut jam) hanya terbaca dari ringkasan halaman itu, bukan teks aslinya; keduanya juga mengikuti geometri yang dihitung modul ini.
- Rumus pendekatan persamaan waktu, tanda (sejati − rata-rata), dan sebabnya: https://en.wikipedia.org/wiki/Equation_of_time. Tabel di sana memberi −14 menit 15 detik (11 Februari) dan +16 menit 25 detik (3 November); rumus kami memberi paling rendah −14,4 dan paling tinggi +16,5 menit.
- Bentuk angka delapan dan 15° tiap jam: https://en.wikipedia.org/wiki/Analemma.
- Rumus letak Matahari adalah trigonometri bola baku yang kami turunkan sendiri. Koordinat kota dibulatkan dari pengetahuan umum, tidak dicek ke halaman sumber. Pembiasan udara diabaikan.
