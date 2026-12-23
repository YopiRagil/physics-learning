# Physic: Modul Turbin Angin: Dari Hembusan ke Listrik — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `wind-turbine`, `src/core/physics/wind-turbine.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: kurva daya dari tenang sampai badai.
- Menengah: batas Betz.
- Lanjut: sudut angin dan puntiran bilah.

## Bedanya dengan modul lain
Sumber energi hanya memuat satu rumus daya angin dan menyebut batas Betz; alasan batas itu, kurva daya, dan bilahnya belum ada.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- Rumus Cp, 16/27, dan sisa laju 1/3: https://en.wikipedia.org/wiki/Betz%27s_law. Turbin mencapai 75–80% batas Betz: https://en.wikipedia.org/wiki/Wind_turbine. Mulai 3–4 m/s dan berhenti 25 m/s: https://en.wikipedia.org/wiki/Wind_turbine_design. Arti λ dan pengaruh laju ujung pada kebisingan: https://en.wikipedia.org/wiki/Tip-speed_ratio.
- Tidak ditemukan di halaman: λ terbaik untuk tiga bilah (kami memakai 8) dan batas laju ujung 80 m/s (contoh umum). Cp 0,45 dianggap tetap sampai generator penuh.
- Sudut angin memakai laju 2/3 v dari teori Betz tanpa putaran udara di belakang.
