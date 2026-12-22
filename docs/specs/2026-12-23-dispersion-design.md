# Physic: Modul Dispersi Cahaya dan Pelangi — Desain

Tanggal: 2026-12-23. Pemilik: Yopi. Status: Yopi meminta "kerjakan 1 dan 2" dari daftar materi baru (dispersi dan pelangi, lalu sumur potensial dan terowongan kuantum). Isi modul adalah usulan Claude (**[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `optics` (pembiasan, sudut kritis), `optical-instruments`, dan `em` (spektrum).

## 1. Maksud dan alasan
`optics` memakai indeks bias satu nilai per bahan. Modul ini menambah kenyataan bahwa indeks bias bergantung pada warna (panjang gelombang), sehingga prisma menguraikan cahaya putih dan tetes air membentuk pelangi. **[Saya]**

## 2. Tujuan (id `dispersion`, rumus di `src/core/physics/dispersion.ts`)
- **Dasar (`prism`, statis):** cahaya putih menembus prisma segitiga. Enam warna (ungu 410 nm, biru 470, hijau 530, kuning 580, jingga 610, merah 680) membias berbeda: ungu paling dibelokkan, merah paling sedikit. Slider: `material` (pilihan crown/flint/water), `apex` (sudut puncak prisma, derajat, 30–60 langkah 5, awal 60), `incidence` (sudut datang, derajat, 30–70 langkah 5, awal 50). Layar: prisma, berkas datang, enam berkas keluar dengan warna, layar penangkap; angka n ungu, n merah, deviasi ungu dan merah, sebaran sudut (deviasi ungu − merah). Bila sinar suatu warna terpantul sempurna di sisi kedua (mis. flint, puncak 60°, datang 50°: ungu terperangkap, merah masih keluar), warna itu digambar berhenti/memantul dan nilainya tampil "tidak keluar" (bukan angka, tidak ada NaN).
- **Menengah (`drop`, statis):** satu sinar dalam tetes air bulat. Sudut datang i dan warna dipilih; sinar membias masuk, memantul sekali di dalam, membias keluar; deviasi D = 180° + 2i − 4r. Grafik D terhadap i untuk warna terpilih dengan titik minimum (sinar pelangi), garis D minimum. Slider: `colour` (pilihan violet/green/red), `incidence` (i, derajat, 0–85 langkah 1, awal 59). Layar: tetes, jalur sinar dengan sudut i, r, D; angka n, r, D, sudut dari titik lawan Matahari (180° − D), D minimum, i pada minimum.
- **Lanjut (`sky`, statis):** busur pelangi di langit. Pelangi utama (satu pantulan; merah di luar, radius merah 42,41°, ungu 40,73°) dan pelangi kedua (dua pantulan; urutan warna terbalik, merah 50,29°, ungu 53,32°) berpusat di titik lawan Matahari, yang berada h di bawah cakrawala. Ketinggian puncak busur = radius − h; lebar busur di cakrawala memakai segitiga bola cos ρ = cos h cos Δaz. Pita gelap Alexander di antara dua busur dijelaskan (tidak ada sinar yang berbelok pada sudut itu). Slider: `sun` (tinggi Matahari h, derajat, 0–60 langkah 5, awal 10), `bow` (pilihan primary/secondary/both, awal both). Layar: pemandangan langit dan cakrawala dengan busur berwarna (yang tidak melewati cakrawala digambar hilang), Matahari kecil di sisi, titik lawan Matahari; angka radius merah dan ungu tiap busur, tinggi puncak, setengah lebar di cakrawala (atau "di bawah cakrawala").

## 3. Bukan tujuan
Busur berlebih (supernumerary), teori Mie dan Airy, polarisasi pelangi, halo, pelangi putih, kabut, pelangi bulan, lebih dari dua pantulan, hamburan Rayleigh (biru langit), aberasi kromatik lensa (hanya disebut), spektrum garis.

## 4. Rumus, data, dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
Hukum Snell; deviasi prisma δ = i + e − A; deviasi minimum δ_min = 2 asin(n sin(A/2)) − A; tetes: D_k = k·180° + 2i − 2(k+1)r; minimum di cos²i = (n² − 1)/(k(k+2)); radius busur 180° − D_min (utama), D_min − 180° (kedua).
Indeks bias: kaca kron BK7 dan kaca flint N-SF10 dengan persamaan Sellmeier (koefisien katalog Schott dalam µm; BK7: nd 1,5168, bilangan Abbe 64,17 cocok persis; N-SF10 (kaca flint bebas timbal): nd dihitung 1,7283 dan bilangan Abbe 28,5, sama dengan nilai katalog Schott; ditemukan reviewer bahwa koefisien ini milik N-SF10, bukan SF10 lama); air dengan fit Cauchy dua suku n = A + B/λ² lewat nilai buku teks dibulatkan nC 1,3312, nD 1,3330, nF 1,3371 (20 °C). Teks pelajar menyebutnya "nilai buku teks yang dibulatkan".

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `material` (pilihan) | crown / flint / water | crown |
| Dasar | `apex` (derajat) | 30–60 langkah 5 | 60 |
| Dasar | `incidence` (derajat) | 30–70 langkah 5 | 50 |
| Menengah | `colour` (pilihan) | violet / green / red | green |
| Menengah | `incidence` (derajat) | 0–85 langkah 1 | 59 |
| Lanjut | `sun` (derajat) | 0–60 langkah 5 | 10 |
| Lanjut | `bow` (pilihan) | primary / secondary / both | both |

Label pilihan (Indonesia): kaca kron (BK7), kaca flint (N-SF10), air; ungu, hijau, merah; pelangi utama, pelangi kedua, keduanya.

## 6. Nilai acuan (dari `dispersion.ts`, sudah dicek di Node; minimum dicek dengan pemindaian sudut)
- n: kron ungu 1,5296, merah 1,5136; flint ungu 1,7731, merah 1,7189; air ungu 1,3424, hijau 1,3350, merah 1,3307.
- Dasar (deviasi ungu / merah / sebaran, derajat): kron 60°/50° → 39,78 / 38,38 / 1,40 (r1 ungu 30,05, r2 ungu 29,95). Kron 45°/70° → 35,89 / 35,05 / 0,84. Flint 45°/50° → 41,09 / 38,12 / 2,97. Air 60°/50° → 24,87 / 24,01 / 0,86. Air 60°/30° → 25,99 / 24,88 / 1,10. Flint 60°/50° → ungu tidak keluar (r2 = 34,40° > sudut kritis), merah 61,73. Kron 30°/50° → 19,92 / 19,39 / 0,53 (r2 ungu −0,05°: berkas keluar hampir tegak lurus, sudut keluar −0,08° berarti di seberang normal sisi kedua; tampil apa adanya). Warna yang terpantul sempurna (physics `prismRay(...).tir`) tampil "tidak keluar"; sudut keluar negatif tetap valid.
- Menengah (warna, i → r, D, 180° − D): ungu 59 → 39,68; 139,27; 40,73. Hijau 30 → 21,99; 152,02; 27,98. Hijau 59 → 39,95; 138,22; 41,78. Hijau 75 → 46,35; 144,61; 35,39. Merah 45 → 32,10; 141,61; 38,39. Merah 59 → 40,10; 137,59; 42,41. D minimum: ungu 139,27 (i 58,86°), hijau 138,22 (59,29°), merah 137,59 (59,54°).
- Lanjut (radius ungu / merah): utama 40,73° / 42,41°; kedua 53,32° / 50,29°. h = 10°: puncak utama merah 32,41°, ungu 30,73°; kedua merah 40,29°, ungu 43,32°; setengah lebar di cakrawala utama merah 41,44°, ungu 39,69°; kedua merah 49,55°, ungu 52,66°. h = 0°: setengah lebar = radius (busur setengah lingkaran: 42,41° merah). h = 30°: puncak utama merah 12,41°; kedua merah 20,29°. h = 45°: busur utama (42,41°) tidak muncul; kedua (50,29°) puncak 5,29°. h ≥ 55°: tidak ada busur di atas cakrawala.

## 7. Catatan jujur
Hanya enam panjang gelombang yang digambar; warna sebenarnya kontinu. Prisma tunggal dengan berkas sempit. Sudut kecil dan lebar busur di cakrawala memakai geometri bola; kecerahan dan lebar warna pelangi nyata (ukuran tetes) tidak dimodelkan.
