# Fisika Renang (`swimming`): desain modul

Tanggal: 2026-12-24. Status: usulan dari daftar 20 topik baru yang disetujui Yopi. Semua tingkat `reviewed: false`.

## Tujuan
Menjelaskan mengapa perenang maju, mengapung, melambat, dan mengapa kakinya turun. Bukan saran latihan atau kesehatan. Ada satu catatan keselamatan: jangan berenang sendirian dan jangan berlomba menahan napas.

Beda dengan modul lain: Kapal membahas muatan, pemberat, dan metasenter; Fluida Statis membahas Archimedes umum; Hambatan Udara membahas benda jatuh. Modul ini memakai hukum yang sama untuk badan manusia.

## Tingkat
| Tingkat | Adegan | Isi |
|---|---|---|
| Dasar | `stroke.ts` | gaya balasan air, dorong lalu meluncur; massa jenis badan terhadap udara di paru-paru, air tawar dan laut |
| Menengah | `race.ts` | dorongan = hambatan, F ∝ v², P ∝ v³, luas depan bertambah saat badan miring; dua perenang berdorongan sama |
| Lanjut | `balance.ts` | titik berat dan titik apung, torsi yang menurunkan kaki, tendangan, lengan, pelampung busa |

## Rumus
- Massa jenis badan: m / (V jaringan + V udara). Gaya bersih saat terendam: (ρ V − m) g.
- Kayuhan: m dv/dt = F(t) − ½ ρ C_d A v², F tetap selama 0,5 s tiap kayuhan (langkah 0,002 s).
- Laju tetap: v = √[2F / (ρ C_d A)]; dari diam: v tanh(t √(Fk) / m), jarak (m/k) ln cosh(t √(Fk) / m), k = ½ ρ C_d A.
- Luas depan: A = A₀ + 0,6 sin α.
- Torsi: τ = F_apung d cos θ − F_kaki l − (gaya apung busa × lengannya) cos θ, terhadap titik berat.

## Sumber
- Wikipedia "Swimming": massa jenis relatif rata-rata 0,98, dipengaruhi isi paru-paru, lemak, otot, dan salinitas; memperkecil hambatan membuat renang lebih hemat; orang dewasa dengan paru-paru penuh umumnya mengapung.
- Wikipedia "Drag (physics)": hambatan sebanding dengan kuadrat laju pada aliran cepat.
- Wikipedia "Front crawl": lengan kembali di atas air untuk mengurangi hambatan; posisi "streamline".

## Tidak ada di halaman yang dibaca
- **Data bagian badan** (porsi massa, massa jenis, dan letaknya) mengikuti tabel antropometri yang umum dipakai dalam biomekanika (Dempster, Winter), ditulis dari pengetahuan umum. Massa jenis badan atas 1.060 kg/m³ tanpa udara adalah nilai contoh. Hasil gabungannya 980 kg/m³ dengan 6 L udara, sesuai angka 0,98 di atas.
- **Nilai contoh:** badan 70 kg dan 1,70 m, C_d 0,6, A₀ 0,09 m², luas sisi 0,6 m², dorongan 0,5 s tiap kayuhan, letak paru-paru 42 cm dari puncak kepala, busa 1 m dari puncak kepala, tendangan di 1,6 m.
- **Rumus luas miring**, inersia putar 28 kg m², hambatan putar, dan massa air yang ikut bergerak saat tenggelam adalah penyederhanaan kami.
- Massa jenis air laut 1.025 kg/m³ sama dengan modul Kapal.

## Batas model
- Dasar: tendangan kaki dan gaya angkat telapak tidak dihitung; paru-paru tidak menciut di kedalaman.
- Menengah: hambatan gelombang tidak dipisahkan; dorongan dirata-rata; daya hanya daya melawan air, bukan tenaga otot.
- Lanjut: badan kaku, seluruhnya terendam, tidak melaju; gerak naik turun tidak digambar; gaya angkat saat melaju tidak ada. Jarak kedua titik digambar 8 kali.

## Untuk pemeriksa fisika
- Apakah nilai bagian badan dan jarak titik apung ke titik berat (1,8 cm pada 4 L) wajar?
- Pernyataan "napas penuh menurunkan kaki" berlaku untuk badan yang terendam penuh; pada badan yang dadanya keluar dari air pengaruhnya berkurang.
- Pada 1 L udara, kedua titik hampir berimpit (0,5 cm) dan hasilnya peka terhadap nilai contoh.
