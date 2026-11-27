# Physic: Modul Listrik Statis — Desain

Tanggal: 2026-11-27. Pemilik: Yopi. Status: Yopi menjawab "Lanjutkan" atas tawaran modul listrik statis di akhir modul Gelombang; isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul kedelapan di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Dalam peta prasyarat fisika kuantum, listrik statis adalah langkah setelah gelombang: gaya Coulomb, medan listrik, dan energi muatan dalam medan adalah bahasa yang dipakai model atom dan efek fotolistrik. Modul ini membangunnya dari gaya Coulomb yang mirip hukum gravitasi, lewat medan listrik, sampai gerak elektron dalam medan listrik seragam (satuan elektronvolt). **[Saya]**

Gagasan utama: muatan sejenis tolak-menolak dan muatan berlawanan tarik-menarik dengan gaya `k q₁ q₂ / r²`; muatan menciptakan medan yang dijumlahkan sebagai vektor; muatan dalam medan mengalami gaya `q E`, dan energi yang diperoleh dari beda potensial adalah `q V`. **[Saya]**

## 2. Tujuan **[Saya]**
- Tiga tingkat pada satu halaman:
  - **Dasar:** hukum Coulomb untuk dua muatan titik. Pelajar mengatur `q₁`, `q₂` (bertanda) dan jarak `r`; panah gaya menunjukkan tarik atau tolak, dan grafik `F` terhadap `r` memperlihatkan pola kuadrat terbalik.
  - **Menengah:** medan listrik dua muatan titik tetap (di x = ±1,0 m) dan sebuah titik uji P. Pelajar mengatur `q₁`, `q₂`, dan posisi P; medan masing-masing muatan (`E₁`, `E₂`) dan jumlah vektornya (`E`) digambar di P, ditambah kisi anak panah arah medan.
  - **Lanjut:** partikel bermuatan (elektron atau proton) dipercepat oleh beda potensial `V` lalu dibelokkan oleh dua pelat sejajar (tabung sinar katoda sederhana). `v = √(2 |q| V / m)`, `E = V_d / d`, `a = q E / m`, simpangan di layar `Y = V_d ℓ (ℓ/2 + L) / (2 d V)`. Satuan elektronvolt diperkenalkan.
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan.
- Dasar dan Menengah adalah adegan statis (redraw saat slider berubah). Lanjut beranimasi lewat jam simulasi bersama (Mulai, Ulang) dan memakai rumus tertutup untuk posisi. Tanpa GSAP, tanpa Canvas (semua SVG).

## 3. Non-goal
- Bukan distribusi muatan kontinu, hukum Gauss, kapasitor, arus, atau listrik dinamis. **[Saya]**
- Bukan medan magnet dan bukan gaya Lorentz penuh (percobaan e/m Thomson hanya disebut). **[Saya]**
- Tanpa relativitas: Lanjut dibatasi sampai 2000 V dan teks menyatakan koreksinya kecil (sekitar 0,3% pada kecepatan elektron 2000 eV). **[Saya]**
- Muatan titik dalam hampa (konstanta `k` untuk ruang hampa); bahan dielektrik tidak dibahas. Medan tepi pelat diabaikan. **[Saya]**
- Tidak ada muatan yang bergerak di Dasar dan Menengah (statis). **[Saya]**

## 4. Anti-goal **[Saya]**
- Pelajar mengira gaya listrik dan gravitasi sama kuat. Teks menyebut gaya listrik jauh lebih besar pada partikel bermuatan.
- Pelajar mengira medan hanya ada di titik uji atau bergantung pada muatan uji. Medan ada di mana pun muatan sumber menciptakannya.
- Panjang anak panah `E₁`, `E₂`, `E` tidak sebanding sehingga jumlah vektor tampak salah. Ketiganya memakai skala yang sama.
- Animasi elektron terlihat seperti kejadian yang berlangsung beberapa detik. Layar menyebut bahwa waktu sebenarnya sekitar nanodetik dan gerak diperlambat.
- Angka di layar tidak cocok dengan rumus.

## 5. Kendala
- Semua kendala spec fondasi berlaku. Tanpa unit test; verifikasi manual dengan tabel di `docs/release-checklist.md`.
- Konstanta baru di `core/physics/constants.js`, bersumber CODATA 2018 (sama dengan `G`): `k = 8,9875517923 × 10⁹ N m² / C²`, muatan elementer `e = 1,602176634 × 10⁻¹⁹ C` (eksak sejak 2019), massa elektron `9,1093837015 × 10⁻³¹ kg`, massa proton `1,67262192369 × 10⁻²⁷ kg`, kecepatan cahaya `299.792.458 m/s` (eksak). Nilai CODATA 2022 berbeda hanya di digit yang tidak ditampilkan; pemeriksa fisika mengonfirmasi. **[Saya, belum diperiksa]**
- Geometri tabung (tetap, dinyatakan di halaman): celah pemercepat 2,0 cm, pelat defleksi sepanjang ℓ = 4,0 cm dengan jarak d = 2,0 cm, jarak ujung pelat ke layar L = 10,0 cm. **[Saya]**
- Rilis publik menunggu pemeriksa fisika (`reviewed: true`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `core/physics/electric.js`; adegan SVG menggambar hasilnya. Tiga adegan dengan pola yang sama seperti modul lain. Posisi elektron dihitung dari rumus tertutup (`x = ½ a t²`, lalu garis lurus dan parabola), bukan integrasi numerik.
- B. Simulasi numerik banyak muatan dengan Canvas: lebih bebas tetapi berat dan sulit diverifikasi. Ditolak.
- C. Garis medan (bukan kisi anak panah) di Menengah: lebih indah tetapi membutuhkan pelacakan garis yang rapuh di dekat muatan. Ditolak; kisi anak panah dengan transparansi menurut besar medan dipakai.

## 7. Desain

### 7.1 Model
- Gaya Coulomb: `F = k q₁ q₂ / r²` (positif = tolak, negatif = tarik), besarnya sama pada kedua muatan (hukum ketiga Newton).
- Medan muatan titik: `E = k q / r²`, arah menjauhi muatan positif dan menuju muatan negatif. Jumlah vektor: `E = ΣEᵢ`.
- Medan seragam antar pelat: `E = V_d / d`. Gaya `F = q E`, percepatan `a = q E / m`.
- Dipercepat dari diam melewati beda potensial `V`: `½ m v² = |q| V`, `v = √(2 |q| V / m)`. `1 eV = e × 1 V = 1,602176634 × 10⁻¹⁹ J`.
- Dalam pelat (panjang ℓ): waktu `t = ℓ / v`; simpangan keluar `y = ½ a t² = V_d ℓ² / (4 d V)`; kemiringan keluar `tan θ = a t / v = V_d ℓ / (2 d V)`; simpangan di layar `Y = y + L tan θ = V_d ℓ (ℓ/2 + L) / (2 d V)` (tidak bergantung pada massa dan besar muatan; tanda mengikuti tanda muatan).
- Tanda: `V_d > 0` berarti pelat atas positif; elektron membelok ke atas, proton ke bawah.

### 7.2 Penggeser **[Saya]**
- Dasar: `q₁`, `q₂` −10 sampai +10 µC (langkah 1; awal +5 dan −2), jarak `r` 0,10 sampai 1,00 m (langkah 0,05; awal 0,50).
- Menengah: `q₁`, `q₂` −10 sampai +10 µC (langkah 1; awal +4 dan −4), titik P: x −2,0 sampai +2,0 m dan y −1,5 sampai +1,5 m (langkah 0,25; awal x = 0, y = 1,0; rentang y dibatasi agar anak panah E₁, E₂, E selalu muat di layar). Muatan di (−1,0 ; 0) dan (+1,0 ; 0) m.
- Lanjut: partikel (elektron, proton; awal elektron), tegangan pemercepat `V` 400 sampai 2000 V (langkah 100; awal 800), tegangan pelat `V_d` −100 sampai +100 V (langkah 10; awal +40). Dengan batas ini partikel tidak pernah menabrak pelat (syaratnya `|V_d| ≤ V / 2`).

### 7.3 Tampilan
`modules/electrostatics/scenes/`: `coulomb.js` (Dasar), `field.js` (Menengah), `beam.js` (Lanjut), `view.js` (gaya, warna muatan). Fungsi hitung di `core/physics/electric.js`. Pemasangan SVG memakai `mountSvgRoot` di `core/svg.js`. Muatan positif merah, negatif biru, abu-abu bila nol.

### 7.4 Diserahkan ke pembuat
Tata letak label dan susunan teks `lesson`.
