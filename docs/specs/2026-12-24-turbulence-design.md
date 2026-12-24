# Physic: Modul Turbulensi dan Lapisan Batas — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: dibuat, menunggu pemeriksa fisika.

## Tujuan (id `turbulence`)
- **Dasar:** aliran tenang, peralihan, dan bergolak: tinta di pipa, air keran, asap dupa.
- **Menengah:** bilangan Reynolds di pipa, bentuk sebaran laju, faktor gesekan, dan tekanan yang hilang.
- **Lanjut:** lapisan batas di pelat, udara yang lepas dari bola golf, pusaran di belakang tiang, dan aliran energi ke pusaran kecil (teks).

## Bedanya dengan modul lain
- `fluid-dynamics`: fluida ideal tanpa gesekan. `surface`: hukum Stokes pada Re kecil. `aerodynamics` dan `air-drag`: C_d tetap dan laju terminal; di sini penyebab C_d berubah.
- `non-newtonian`: hanya aliran laminar. `vortex`: satu pusaran besar. `bridge`: resonansi dek; di sini hanya irama pusaran di belakang tiang bundar. `magnus`: bola berputar.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Sumber dibaca lewat ringkasan hasil pencarian, bukan halaman penuh.
- Batas pipa 2.300 dan 4.000: Engineering ToolBox (laminar-transitional-turbulent-flow d_577). Aliran laminar terjaga sampai Re 100.000 dan perlunya gangguan: Physics Today, "New experiments set the scale for the onset of turbulence in pipe flow".
- f = 64/Re dan Blasius 0,3164/Re^0,25 (sekitar 4.000 sampai 10⁵): Wassgren, Purdue, PipeFlows_Losses_Reading.pdf.
- δ ≈ 5,0 x/√Re: Wassgren, BoundaryLayer_LaminarBL_Reading.pdf (sumber lain memakai 4,91). δ ≈ 0,37 x/Re^(1/5) dan Re kritis 5 × 10⁵: RWTH Aachen, turbulent_boundary_layer.pdf (Purdue memberi 0,382).
- Bola: udara lepas sekitar 82° pada bola halus untuk Re 0,5–2,8 × 10⁵, lekukan menurunkan hambatan sampai sekitar 50%, dan C_d tetap di atas Re sekitar 0,9 × 10⁵: Choi, Jeon, Choi, Phys. Fluids 18, 041702 (2006) dan presentasi terkait (UC Davis).
- St 0,20–0,21 untuk Re 200 sampai 10⁵: hasil pencarian Strouhal number (Wikipedia dan arXiv).
- Richardson 1922, Kolmogorov 1941, ukuran (ν³/ε)^(1/4): Wikipedia "Energy cascade" dan Cambridge.
- **Tidak ditemukan sumbernya (pengetahuan umum):** hukum pangkat 1/7 dan perbandingan 0,817 (= 2n²/((n+1)(2n+1)), n = 7), rincian percobaan tinta 1883, awal turunnya C_d bola berlekuk di Re 4 × 10⁴, sudut lepas 115° (sumber lain menyebut sekitar 120° untuk lapisan bergolak), dan kekentalan udara 1,8 × 10⁻⁵ Pa·s.

## Pilihan contoh dan penyederhanaan
- Semua liukan, golakan, dan pusaran di gambar adalah gerak tetap dari jumlahan sinus, **bukan simulasi fluida**. Layar dan pelajaran menyatakannya.
- Keran memakai batas pipa panjang; ini hanya perkiraan. Penyempitan pancaran dari Bernoulli, tanpa tegangan permukaan. Tinggi asap mulai bergolak hanya contoh.
- Daerah peralihan menampilkan dua angka (rumus laminar dan rumus Blasius) dan menyebut keduanya tidak bisa diandalkan.
- Pelat: rumus bergolak dihitung dari tepi depan, sehingga grafik melompat di Re 5 × 10⁵. Tebal digambar 7,7 kali. Peralihan di gambar diratakan sepanjang 8 cm.
- C_d bola berlekuk: 0,47 sampai Re 4 × 10⁴, turun halus ke 0,25 pada 8 × 10⁴. Sudut lepas mengikuti kurva itu (82° ke 115°). Garis arus: aliran ideal sampai titik lepas, lalu mempertahankan arah.
- Tiang: St dibulatkan 0,2; di luar Re 200–10⁵ frekuensi tidak ditampilkan.
