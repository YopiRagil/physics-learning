# Physic: Modul Giroskop dan Gasing — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan untuk 2 materi berikutnya"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `gyroscope`, `src/core/physics/gyroscope.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: roda sepeda digantung di satu ujung porosnya. Diam: jatuh. Berputar: presesi, Ω = m g d / (I ω).
- Menengah: roda berputar dipegang di kursi putar, poros dimiringkan; momentum sudut arah tegak tetap.
- Lanjut: gasing dengan ujung tetap, dihitung dari persamaan gerak lengkap (RK4): presesi, nutasi, dan putaran minimum.

## Bedanya dengan modul rotasi
Rotasi membahas torsi, momen inersia, dan menggelinding dengan poros yang arahnya tetap. Modul ini membahas poros yang arahnya berubah.

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
- Dasar: cincin tipis (I = m r²), poros ringan, tanpa gesekan. Roda dianggap dilepas dengan laju presesi yang tepat; untuk poros mendatar rumusnya eksak.
- Menengah: momentum sudut roda terhadap porosnya dianggap tetap; momen inersia "orang, kursi, dan roda" satu angka tetap.
- Lanjut: gasing contoh (cakram 100 g, jari-jari 3 cm, 4 cm dari ujung), ujung tidak bergeser, tanpa gesekan. Gasing sungguhan yang ujungnya bergesekan bisa tegak sendiri; itu tidak dimodelkan.
