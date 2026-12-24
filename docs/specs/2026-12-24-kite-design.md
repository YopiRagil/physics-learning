# Physic: Modul Layang-Layang — Desain

Tanggal: 2026-12-24
Pemilik: Yopi
Status: usulan dari daftar 20 topik baru yang disetujui Yopi (bukan daftar 29 topik). Teks pelajar masih draf (`reviewed: false`).

## Tujuan

- **Dasar** (`scenes/fly.ts`): empat gaya pada layang-layang dan laju udara paling sedikit untuk terbang. Berlari menambah laju udara.
- **Menengah** (`scenes/balance.ts`): keseimbangan gaya, tan β = (L − W) / D dan T = √[(L − W)² + D²], serta batas sudut tali L / D.
- **Lanjut** (`scenes/bridle.ts`): torsi terhadap simpul tali kekang, sudut serang tempat layang-layang menetap, kestabilan, dan ekor.

## Bedanya dengan modul lain

- `aerodynamics`: gaya angkat sayap dan hambatan pesawat. Di sini gaya angkat dipakai untuk benda yang tertambat, dan yang dicari sudut serta tegangan tali.
- `air-drag`: benda jatuh dan kelajuan terminal. `wind-turbine`: daya dari angin. `magnus`: gaya angkat karena putaran.
- `statics`: keseimbangan torsi pada balok. Di sini torsinya bergantung pada sudut, jadi bisa stabil atau tidak seimbang.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)

Dibaca 2026-12-24 dari NASA Glenn, *Beginner's Guide*, `www.grc.nasa.gov/WWW/K-12/airplane/`:
- `kitelift`: C_L0 = 2π α, C_L = C_L0 / (1 + C_L0 / (π AR)), AR = s² / A. `kitedrag`: C_D = 1,28 sin α + C_L² / (0,7 π AR).
- `kitefor`: P_v + W − L = 0, P_h = D, tan b = P_v / P_h. `kitetor`, `kitetrim`, `kitestab`: torsi terhadap simpul, sudut seimbang, dan syarat stabil (grafik torsi memotong nol dengan kemiringan negatif). Rumus torsi di `kitetrim` dan `kitestab` sama, dan sama dengan yang dipakai di `pitchTorque`.
- `kitecp`: pusat tekanan tiap permukaan di 1/4 tali busur. `kitefly`: berlari menambah laju udara relatif; angin bertambah dengan ketinggian. `kitesafe`: lapangan terbuka, jauh dari jalan, dan jangan pernah dekat kabel listrik.

Wikipedia (teks mentah, 2026-12-24): *Kite* (tali kekang dan ekor, bahaya kabel listrik dan petir), *Aspect ratio (aeronautics)* (AR = b² / A).

Turunan sendiri:
- Pusat tekanan 26,7% dari hidung = letak palang / 3 + 1/6 (rata-rata 1/4 tali busur tiap irisan, dibobot luas) untuk palang di 30%.
- Pusat massa 43,3% = (1 + 0,3) / 3 untuk lembaran seragam. Rangka sungguhan menggesernya.

Tidak ada di halaman sumber (contoh atau penyederhanaan):
- Bentuk (lebar 0,8 × tinggi, palang di 30%, AR 1,6), jarak simpul 0,2 × tinggi di depan layar, sudut serang 20° di tingkat dasar, massa, dan luas.
- Ekor: 5 g dan luas hambat 0,01 m² per meter. Redaman gerak mengangguk. Keduanya angka contoh; redaman hanya memengaruhi lama ayunan, bukan sudut akhirnya.
- Anjuran menggeser simpul saat angin lemah atau kencang mengikuti hasil model ini, bukan kutipan sumber.
- Larangan bermain dekat bandara, kawat, dan benang tajam adalah saran keselamatan umum.
- Istilah "tali kekang" untuk *bridle* perlu dicek; sebagian daerah memakai nama lain.

Batas model:
- NASA menyebut koefisien pelat datar berlaku untuk sudut serang kecil. Di sini dipakai sampai 25° (menengah) dan 40° (lanjut) tanpa stall dan tanpa pergeseran pusat tekanan, jadi angka pada sudut besar hanya perkiraan. "Tidak ada titik seimbang" berarti tidak ada di bawah 40° pada model ini.
- Massa jenis udara 1,225 kg/m³ (konstanta proyek; halaman NASA memakai 1,229).
- Berat dan hambatan tali diabaikan. Gerak oleng dan menggeleng tidak dihitung.
- Di tingkat dasar naiknya layang-layang di awal hanya gambaran; tempat akhirnya dihitung.
