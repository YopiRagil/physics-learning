# Physic: Modul Mata, Cacat Mata, dan Kacamata — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta empat materi lagi (batch keempat hari ini). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Optik geometri dan alat optik sudah ada; mata sebagai sistem lensa dan cara kacamata memperbaiki rabun jauh dan dekat adalah lanjutan yang selalu ada di kurikulum. **[Saya]**

## 2. Tujuan (id `eye`, rumus di `src/core/physics/eye.ts`; mata dianggap "mata tereduksi": satu lensa berubah-ubah kekuatannya pada jarak tetap 17 mm dari retina)
- **Dasar (`focus`):** akomodasi. Kekuatan lensa mata yang diperlukan P = 1/d_o + 1/d_i (d_i = 0,017 m); mata rileks melihat tak hingga (≈ 58,8 D), akomodasi tambahan 1/d_o dioptri. Titik dekat mata dapat diubah; objek lebih dekat dari titik dekat tidak bisa difokuskan.
- **Menengah (`myopia`):** rabun jauh. Titik jauh PR; lensa negatif P = −1/PR (lensa di mata, jarak lensa ke mata diabaikan). Layar: bayangan maya yang dibentuk kacamata untuk objek pada jarak tertentu dan apakah terlihat jelas (di antara titik dekat 25 cm dan titik jauh).
- **Lanjut (`hyperopia`):** rabun dekat. Titik dekat PP; untuk membaca pada jarak s lensa positif P = 1/s − 1/PP (bayangan maya jatuh di titik dekat); jarak fokus f = 1/P. Bila jarak baca sudah tidak lebih dekat dari titik dekat, tidak perlu lensa.

## 3. Bukan tujuan
Astigmatisme, lensa kontak (jarak lensa ke mata), kekuatan mata dengan banyak permukaan, penuaan, tindakan medis. Modul tidak memberi saran kesehatan; resep nyata hanya dari tenaga kesehatan yang berwenang.

## 4. Konstanta (usulan, nilai buku teks yang dibulatkan: **pemeriksa fisika mengonfirmasi**)
Jarak lensa ke retina 17 mm, titik dekat normal 25 cm, titik jauh normal tak hingga.

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `distance` jarak objek (cm) | 10–500 langkah 10 | 50 |
| Dasar | `near` titik dekat (cm) | 10–50 langkah 5 | 25 |
| Menengah | `far` titik jauh PR (cm) | 25–200 langkah 5 | 50 |
| Menengah | `object` jarak objek (cm) | 25–500 langkah 25 | 100 |
| Lanjut | `near` titik dekat PP (cm) | 30–150 langkah 5 | 100 |
| Lanjut | `reading` jarak baca (cm) | 20–50 langkah 5 | 25 |

## 6. Nilai acuan (dari `eye.ts`, sudah dicek di Node)
- Dasar 50 cm, titik dekat 25 cm: kekuatan lensa mata 60,8 D; akomodasi 2,00 D; akomodasi maksimum 4,00 D; rileks (tak hingga) 58,8 D. 10 cm dengan titik dekat 25 cm: tidak bisa difokuskan (butuh 10,0 D).
- Menengah PR 50 cm: P −2,00 D, f −50 cm. Objek 100 cm: bayangan maya 33,3 cm (terlihat jelas). Objek 25 cm: bayangan maya 16,7 cm (lebih dekat dari titik dekat 25 cm, tidak jelas).
- Lanjut PP 100 cm, jarak baca 25 cm: P +3,00 D, f 33,3 cm; bayangan maya 100 cm. PP 30 cm, jarak baca 40 cm: tidak perlu lensa.

## 7. Catatan jujur
Lensa dianggap menempel pada mata; pada kacamata nyata ada jarak sekitar 1–2 cm sehingga kekuatan resep sedikit berbeda untuk kekuatan besar. Model mata tereduksi adalah penyederhanaan. Di Menengah titik dekat dianggap tetap 25 cm, jadi akomodasi mata rabun jauh hanya 4,00 D − 1/PR (2,00 D untuk PR 50 cm) dan dengan kacamata titik dekatnya bergeser ke 50 cm; pelajaran menyebut ini sebagai sifat model. Di Lanjut titik jauh tetap di tak hingga dan hanya titik dekat yang menjauh (penyederhanaan buku teks). Di gambar semua tingkat, geseran titik fokus dari retina dibesar-besarkan. Rumus di Dasar menampilkan suku 2 desimal dan total 1 desimal dengan tanda ≈, karena tidak ada pembulatan tetap yang membuat semua jumlah pas untuk semua jarak.
