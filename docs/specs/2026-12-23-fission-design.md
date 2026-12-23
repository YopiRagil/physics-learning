# Physic: Modul Reaktor Fisi dan Reaksi Berantai — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta tujuh materi berikutnya; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `fission`, `src/core/physics/fission.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: faktor pengali dan batang kendali.
- Menengah: moderator.
- Lanjut: neutron terlambat dan umpan balik.

## Bedanya dengan modul lain
Fisika inti memuat peluruhan dan energi ikat; reaksi berantai dan reaktor belum ada. Isinya sebatas pembangkit listrik.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-23.
- 2,4 neutron tiap pembelahan, waktu hidup neutron 10⁻⁴ s: https://en.wikipedia.org/wiki/Nuclear_chain_reaction. Arti kritis: https://en.wikipedia.org/wiki/Prompt_criticality. ξ dan banyaknya tumbukan: https://en.wikipedia.org/wiki/Neutron_moderator (18 / 25 / 114 / 2.172, model kami 18 / 25 / 115 / 2.172).
- Enam kelompok neutron terlambat dan β = 0,0065: https://en.wikipedia.org/wiki/Delayed_neutron. Persamaan kinetika titik tidak ada di halaman itu, dari pengetahuan umum. Pemeriksaan: 100 pcm memberi periode 54 s setelah satu menit; halaman menyebut 57 s.
- Hubungan batang kendali dan k, waktu pemanasan 5 s, dan pengaman pada 5 kali daya adalah contoh.
