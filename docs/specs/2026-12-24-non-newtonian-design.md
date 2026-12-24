# Physic: Modul Fluida Non-Newton — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `non-newtonian`, `src/core/physics/non-newtonian.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: adonan pati, saus tomat, dan air diaduk atau dipukul; kekentalan terhadap laju; adonan yang memadat saat dipukul; meluruskan mitos pasir hisap.
- Menengah: fluida di antara dua pelat; τ terhadap γ̇ untuk fluida Newton, hukum pangkat, dan Bingham; kekentalan semu dan tegangan luluh.
- Lanjut: aliran di pipa untuk model Herschel–Bulkley (τ = τ₀ + K γ̇ⁿ): profil laju, sumbat, dan debit terhadap tekanan.

## Bedanya dengan modul lain
Tegangan Permukaan dan Viskositas membahas kekentalan yang tetap dan hukum Stokes. Fluida Dinamis memakai fluida ideal. Tekanan pada Tubuh memakai rumus Poiseuille dan hanya menyebut bahwa kekentalan darah berubah. Kekentalan yang bergantung pada laju geser belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks halaman Wikipedia dibaca 2026-12-24.
- Jenis fluida, contoh (cat, saus, mayones, pasta gigi), dan resep adonan pati 1 : 1,5–2: https://en.wikipedia.org/wiki/Non-Newtonian_fluid
- τ = K γ̇ⁿ, kekentalan semu, batas model, kopling kental, dan profil laju di pipa bundar: https://en.wikipedia.org/wiki/Power-law_fluid
- Tegangan luluh dan pasta gigi yang keluar sebagai sumbat: https://en.wikipedia.org/wiki/Bingham_plastic. Model gabungan: https://en.wikipedia.org/wiki/Herschel–Bulkley_fluid
- Pasir hisap: mengencer bila diganggu, massa jenis sekitar 2 g/cm³, terbenam sampai sekitar pinggang, bahaya air pasang: https://en.wikipedia.org/wiki/Quicksand
- Kekentalan saus tomat 5–20 Pa·s dan madu 2–10 Pa·s (nilai contoh kami dicocokkan dengan orde besarnya): https://en.wikipedia.org/wiki/Viscosity
- **Tidak ada di halaman yang dibaca:** pemadatan akibat hantaman (pengetahuan umum dari penelitian Waitukaitis dan Jaeger, 2012; makalahnya tidak berhasil dibuka). Model massa ikut-terbawa (⅓)π C ρ (R + kz)³ dengan C = 0,37 dan k = 12 ditulis dari ingatan. Halaman Wikipedia menjelaskan berjalan di atas adonan hanya dengan pengentalan geser. **Perlu diperiksa.**
- **Diturunkan sendiri:** profil dan debit Herschel–Bulkley, jari-jari sumbat 2τ₀/G, perbandingan laju (3n + 1)/(n + 1), dan Q ∝ G^(1/n) R^(3 + 1/n). Debit dicocokkan dengan Hagen–Poiseuille (19,63 mL/s) dan Buckingham–Reiner (6,95 mL/s) dari hitungan terpisah.
- **Pengetahuan umum:** ikatan lemah pada saus, butiran yang macet, serpihan pengeboran, luncuran di dinding, dan anjuran tidak membuang adonan ke wastafel.
- **Contoh, bukan data:** semua K, n, dan τ₀; sendok 2 cm dengan laju geser = laju / 1 cm; tangan 2 kg berjari-jari 4 cm; batas pemadatan 0,5 m/s; bak 40 cm; fluida pipa berkekentalan 2 Pa·s pada 10 per sekon.
- Penyederhanaan: adonan pati sungguhan mengental secara mendadak pada laju geser tertentu, bukan mulus seperti n = 2, dan pada laju sangat kecil bisa mengencer. Saus tomat juga punya tegangan luluh, tetapi di sini diabaikan. Gaya sendok memakai rumus Stokes dengan kekentalan semu, jadi hanya perkiraan. Ketergantungan pada waktu (tiksotropi) dan elastisitas tidak dihitung. Dasar bak tidak ikut menahan bagian yang memadat.
