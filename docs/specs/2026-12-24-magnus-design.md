# Physic: Modul Efek Magnus — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 20 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `magnus`, `src/core/physics/magnus.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: gaya pada bola yang berputar.
- Menengah: tendangan bebas melengkung.
- Lanjut: kapal rotor Flettner.

## Bedanya dengan modul lain
Gerak Parabola dan Hambatan Udara tidak menghitung putaran, Aerodinamika membahas sayap. Efek Magnus belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24; "ringkasan" berarti angkanya terbaca dari ringkasan halaman, bukan dari teksnya langsung.
- L′ = ρvΓ dan Γ = 2πωr²: https://en.wikipedia.org/wiki/Magnus_effect. Halaman itu mengingatkan bahwa ramalan gaya yang teliti pada bola sulit.
- Koefisien angkat bola C = S/(2S + 1) dari pengetahuan umum (rumus praktis bola olahraga); tidak ada di halaman yang dibaca. **Perlu diperiksa.**
- Bola sepak 410–450 g, keliling 68–70 cm: https://en.wikipedia.org/wiki/Ball_(association_football). Koefisien hambatan 0,25 adalah contoh.
- Rotor Buckau 15 m × 3 m, 37 kW, dan penghematan 5–20%: https://en.wikipedia.org/wiki/Rotor_ship. Putaran 125 per menit, faktor 0,4, dan koefisien hambatan 1 adalah contoh.
- Pola garis alir memakai aliran ideal di sekitar silinder, bukan bola.
