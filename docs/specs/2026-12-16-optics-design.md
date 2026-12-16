# Physic: Modul Optik Geometri — Desain

Tanggal: 2026-12-16. Pemilik: Yopi. Status: Yopi memilih "Optik geometri" sebagai materi setelah kalor dan termodinamika. Isi modulnya adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Modul keempat belas di atas fondasi yang sudah ada. Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Optik geometri menjelaskan cahaya sebagai sinar lurus yang dipantulkan dan dibiaskan. Topik ini ada di kurikulum SMP sampai SMA, sangat cocok divisualkan, dan belum tercakup modul mana pun (modul gelombang hanya menyebut cahaya sebagai gelombang). **[Saya]**

Gagasan utama: sinar memantul dengan sudut pantul sama dengan sudut datang; sinar membelok saat masuk medium lain menurut hukum Snell; pada sudut cukup besar dari medium rapat ke medium renggang tidak ada sinar yang keluar (pemantulan sempurna); cermin dan lensa membentuk bayangan yang letak dan ukurannya ditentukan oleh jarak benda dan jarak fokus. **[Saya]**

## 2. Tujuan
- Tiga tingkat pada satu halaman, semuanya digambar sebagai diagram sinar yang langsung berubah mengikuti penggeser (tanpa animasi waktu; `animated: false`):
  - **Dasar:** **pemantulan dan pembiasan.** Sinar dari udara mengenai batas dengan air, kaca, atau intan. Pelajar mengatur medium dan sudut datang; layar menunjukkan sinar datang, sinar pantul, sinar bias, garis normal, dan ketiga sudut. **[Saya]**
  - **Menengah:** **pemantulan sempurna.** Sinar dari dalam air, kaca, atau intan menuju udara. Layar menunjukkan sudut kritis, sinar bias yang makin menjauhi normal saat sudut datang membesar, dan pemantulan sempurna di atas sudut kritis. **[Saya]**
  - **Lanjut:** **cermin dan lensa.** Pelajar memilih lensa cembung, lensa cekung, cermin cekung, atau cermin cembung, lalu mengatur jarak fokus, jarak benda, dan tinggi benda. Layar menunjukkan tiga sinar istimewa, letak dan tinggi bayangan, serta sifat bayangan (nyata atau maya, tegak atau terbalik, diperbesar atau diperkecil). **[Saya]**
- Penjelasan rinci dan bertahap (`lesson`) dengan penurunan dan contoh angka dari simulasi.

## 3. Non-goal **[Saya]**
- Bukan optik gelombang (difraksi, interferensi, polarisasi), bukan dispersi (pelangi, prisma), bukan intensitas pantulan dan pembiasan (rumus Fresnel), bukan lensa tebal, aberasi, atau gabungan beberapa lensa, bukan mata dan alat optik.
- Indeks bias dianggap satu nilai per medium (tanpa bergantung pada warna cahaya).
- Cermin dan lensa dianggap ideal (tipis, sinar dekat sumbu, cermin lengkung kecil sehingga memakai pendekatan paraksial).

## 4. Anti-goal **[Saya]**
- Pelajar mengira sudut diukur terhadap permukaan. Semua sudut digambar dan ditulis terhadap **garis normal**.
- Pelajar mengira sinar bias selalu mendekati normal. Layar menunjukkan bahwa dari medium rapat ke renggang sinar menjauhi normal.
- Pelajar mengira pemantulan sempurna terjadi dari udara ke air. Teks menyebut syaratnya: cahaya dari medium berindeks bias lebih besar.
- Pelajar tidak membedakan bayangan nyata (sinar benar-benar berpotongan, dapat ditangkap layar) dari maya (perpanjangan sinar). Sinar perpanjangan digambar putus-putus.
- Tanda jarak dan fokus membingungkan. Teks menetapkan satu aturan: f positif untuk lensa cembung dan cermin cekung, negatif untuk lensa cekung dan cermin cembung; s' positif bila bayangan nyata.
- Gambar tidak cocok dengan rumus. Posisi bayangan pada diagram dan angka yang ditampilkan berasal dari rumus yang sama.

## 5. Kendala
- Semua kendala spec fondasi berlaku: offline, tanpa CDN, TypeScript strict, adegan SVG imperatif, teks pelajar Bahasa Indonesia, satuan tampil di setiap angka, tanpa data pribadi, tanpa unit test otomatis (verifikasi manual dengan tabel di `docs/release-checklist.md`).
- Indeks bias (nilai buku teks untuk cahaya kuning sekitar 589 nm): udara 1,00 (nilai sebenarnya 1,000293), air 1,33, kaca biasa 1,50, intan 2,42. **Nilai ini dibulatkan, kaca bervariasi antara sekitar 1,45 dan 1,9 menurut jenisnya; pemeriksa fisika harus mengonfirmasi sebelum rilis.**
- Rilis publik menunggu pemeriksa fisika (`reviewed: false`). Terbaca di 375 px.

## 6. Pendekatan **[Saya memilih A]**
- A. Rumus tertutup di `src/core/physics/optics.ts` (hukum pantul, hukum Snell, sudut kritis, persamaan cermin dan lensa tipis); adegan SVG menggambar sinar dari hasilnya.
- B. Penelusuran sinar umum (ray tracing) di permukaan lengkung: lebih umum tetapi jauh lebih rumit, dan hasil paraksial sudah cukup. Ditolak.
- C. Animasi gelombang cahaya yang membelok: indah tetapi mengaburkan hukum sinar dan menumpuk dengan modul gelombang. Ditolak.

## 7. Desain

### 7.1 Model
- Pemantulan: `θ_pantul = θ_datang`, diukur dari garis normal.
- Pembiasan: `n₁ sin θ₁ = n₂ sin θ₂`. Bila `n₁ sin θ₁ / n₂ > 1` tidak ada sinar bias (pemantulan sempurna). Sudut kritis `θ_c = arcsin(n₂ / n₁)` hanya ada bila `n₁ > n₂`.
- Cermin dan lensa tipis (paraksial): `1/f = 1/s + 1/s'`, `M = −s'/s = h'/h`. Tanda: f > 0 untuk lensa cembung dan cermin cekung, f < 0 untuk lensa cekung dan cermin cembung; s > 0 untuk benda nyata; s' > 0 bila bayangan nyata (di sisi sinar keluar pada lensa, di depan cermin), s' < 0 bila maya. M < 0 berarti terbalik. Bila s = f bayangan berada di tak hingga.
- Sinar istimewa (benda dan cahaya datang dari kiri): (1) sejajar sumbu, setelah elemen lewat fokus (atau seolah berasal dari fokus bila divergen); (2) lewat pusat lensa atau puncak cermin (titik potong cermin dengan sumbu), lensa tidak membelokkan dan cermin memantulkan simetris; (3) menuju fokus, keluar sejajar sumbu.

### 7.2 Penggeser **[Saya]**
- Dasar: medium (air, kaca, intan; awal kaca), sudut datang 0 sampai 80° (langkah 5; awal 40).
- Menengah: medium (air, kaca, intan; awal kaca), sudut datang 0 sampai 85° (langkah 1; awal 30).
- Lanjut: alat (lensa cembung, lensa cekung, cermin cekung, cermin cembung; awal lensa cembung), jarak fokus 4 sampai 12 cm (langkah 1; awal 8), jarak benda 2 sampai 30 cm (langkah 1; awal 18), tinggi benda 1 sampai 6 cm (langkah 1; awal 3).

### 7.3 Tampilan
`src/modules/optics/scenes/`: `view.ts` (gaya, warna, pembantu sudut dan pemotong sinar), `interface.ts` (adegan batas dua medium yang dipakai bersama), `refraction.ts` (Dasar) dan `critical.ts` (Menengah) sebagai pembungkus tipis, serta `lens.ts` (Lanjut). Fungsi hitung di `src/core/physics/optics.ts`. Skala diagram Lanjut 6 piksel per cm dan bagian di luar panggung dipotong.

### 7.4 Diserahkan ke pembuat
Tata letak label, warna, bentuk gambar elemen, dan susunan teks `lesson`.
