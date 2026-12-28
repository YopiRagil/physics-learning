# Modul Perahu Layar (`sailing`)

## Tujuan
- **Dasar:** ke arah mana perahu layar bisa melaju, mengapa tidak bisa tepat ke arah angin, dan zigzag ke pelampung di hulu angin.
- **Menengah:** gaya angkat dan hambat layar diuraikan ke haluan dan ke samping, lunas menahan gaya samping, laju akhir dari keseimbangan dengan hambatan air, dan kemiringan.
- **Lanjut:** angin semu, teorema beta, laju lebih besar daripada angin, diagram polar, dan arah terbaik ke hulu.

## Bedanya dengan modul lain
- `ship`: daya apung dan metasenter. Di sini GM hanya dipakai. `aerodynamics`, `kite`: gaya angkat ke atas. Di sini mendatar dan bersama gaya di air.
- `relative-motion`: menyeberang sungai dan hujan. Di sini kecepatan relatif dipakai untuk layar.

## Rumus
- L, D = ½ ρ v² S C; dorong = L sin β − D cos β; samping = L cos β + D sin β.
- Hambatan air contoh: 40 v² (1 + (v/3,1)⁴) N. Laju akhir: dorong = hambatan air (dicari dengan membagi dua).
- Hanyut: samping = ½ ρ_air A_lunas · 4 · sudut (rad) · v².
- Miring: F h cos φ = m g GM sin φ.
- Teorema beta: β = ε_layar + ε_lambung. Dari segitiga kecepatan: v/W = sin(γ − β)/sin β; puncak 1/sin β di 90° + β; ke hulu (1 − sin β)/(2 sin β) di 45° + β/2; ke hilir (1 + sin β)/(2 sin β) di 135° + β/2. Diturunkan sendiri dari aturan sinus.
- Waktu zigzag = jarak/(v cos γ) + belokan × 6 s.

## Nilai contoh (bukan data satu perahu)
Panjang 6,5 m, massa 1.000 kg, layar 15 m² (digulung 9 m²), lunas 1 m², h = 3,5 m, GM = 1,1 m, layar paling rapat 12°. Koefisien layar: mengepak di bawah 5°, C_L terbesar 1,5 di 20°, lalu turun sampai 0 di 90°; C_D = 0,1 + 0,07 C_L² + bagian lepas sampai 1,2 di 90°; di atas 90° nilainya cermin dari 180° dikurangi sudut itu, dengan C_L berbalik arah; hambatan angin pada lambung dan tiang 0,15. Batas miring 25° dan waktu belok 6 s juga contoh.

## Sumber
Dibaca lewat ringkasan hasil pencarian, bukan halaman penuhnya.
- Teorema beta (course theorem) dan definisi sudut seret: https://en.wikipedia.org/wiki/High-performance_sailing, https://en.wikipedia.org/wiki/Forces_on_sails, https://onemetre.net/Design/CourseTheorem/CourseTheorem.htm
- Zona mustahil sekitar 45° di tiap sisi, sebagian perahu balap sekitar 30°: https://en.wikipedia.org/wiki/Point_of_sail, https://americansailing.com/?p=37831, https://lifeofsailing.com/post/close-to-the-wind
- C_L layar 1,0 sampai 1,7 lazim dalam perancangan: http://syr.stanford.edu/RINA_Steve.pdf
- Perahu es sampai lima kali angin: https://www.wikipedia.org/wiki/Iceboat; tiga sampai enam kali: https://sandiegoreader.com/news/1996/may/30/straight-iceboats-hit-60-70-mph-without-breathing. Angin semu 7,5° dan enam kali angin di 135°: https://en.wikipedia.org/wiki/High-performance_sailing. Rumus modul memberi sin 127,5°/sin 7,5° = 6,08, cocok.
- Gambaran umum: https://www.phys.unsw.edu.au/~jw/sailing.html

## Belum terkonfirmasi lewat pencarian
- Bentuk kurva koefisien layar, hambatan air, ukuran lunas, dan GM perahu contoh.
- Kebiasaan menyetel layar (ulur sampai mengepak lalu tarik) dan angin yang lebih pelan di dekat permukaan air: pengetahuan umum.

## Penyederhanaan
- Kemiringan tidak mengurangi laju; hambatan tambahan karena hanyut tidak dihitung; angin rata tanpa ombak dan arus.
- Model Dasar dan Menengah mulai bergerak di 22° dari angin, lebih dekat daripada kebanyakan perahu sungguhan. Pelajaran menyebutkannya.
- Tingkat Lanjut memakai sudut seret tetap; kurva berhenti di 160°.

## Pemeriksaan angka (node)
| Pengaturan | Hasil |
|---|---|
| Angin 5 m/s, 30° / 90° / 180° | 1,10 / 2,45 / 1,73 m/s |
| Zigzag 300 m, 3 belokan, 30° / 45° / 60° | 332 / 232 / 281 s |
| 60°, layar 22° | L 574 N, D 156 N, dorong 269 N, samping 530 N, 2,28 m/s |
| Miring, 60°, layar 22°, angin 5 / 9 m/s | 9,7° / 25,6°; digulung pada 9 m/s 15,7° |
| β 34° / 8°, γ 90° | 1,48 / 7,12 kali angin |
