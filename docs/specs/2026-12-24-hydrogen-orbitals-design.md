# Physic: Modul Orbital Atom Hidrogen — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: dari daftar topik lanjutan yang disetujui Yopi; isi per tingkat diusulkan Claude (**[Saya]**).

## Tujuan
- **Dasar:** elektron bukan planet kecil. Tiap pengukuran memberi satu titik, banyak pengukuran membentuk awan; bentuk s, p, d. Pembanding: model planet yang jaraknya selalu sama.
- **Menengah:** bilangan kuantum n, l, m dan batasnya, energi −13,6/n² eV, 2n² keadaan, simpul bola dan simpul sudut, sebaran jarak dan jarak paling mungkin.
- **Lanjut:** ψ = R·Y, r²R², jarak rata-rata, campuran 1s dengan 2p/2s/3p/3d yang berdenyut pada frekuensi transisi, aturan seleksi Δl = ±1.

## Bedanya dengan modul lain
- `atom`: lintasan Bohr, lompatan, deret spektrum. Di sini tidak ada deret; Bohr hanya disebut sebagai pembanding jarak.
- `wave-function`: Schrödinger di dalam kotak satu dimensi dan paket gelombang. Di sini atom tiga dimensi.
- `quantum`: fotolistrik dan gelombang materi, tidak diulang.

## Cara gambar dibuat
- Titik diambil dari |ψ|² yang sebenarnya dengan bilangan acak berbenih (hasil sama setiap kali), disimpan per orbital. Jarak lewat tabel peluang kumulatif, arah lewat metode tolak-terima.
- Orbital dengan m bukan nol digambar sebagai bentuk nyata (gabungan +m dan −m).
- Campuran: titik diambil dari rata-rata kedua awan, lalu disaring menurut suku interferensi, sehingga titik yang tampak mengikuti |ψ(t)|². Sekitar separuh titik tampak pada satu saat.
- Nilai l dan m yang tidak boleh diganti nilai terdekat yang boleh, dan diberitahukan di layar.

## Sumber dan catatan jujur
- Rumus ψₙₗₘ, batas n, l, m, dan puncak 1s di a₀: Wikipedia "Hydrogen atom". Jumlah simpul: Wikipedia "Atomic orbital" (dari ringkasan halaman). ⟨r⟩ 1s = 1,5 a₀: HyperPhysics "hydr". Lyman alfa 121,567 nm, 2,46607 × 10¹⁵ Hz, 10,2 eV: Wikipedia "Lyman-alpha". ΔL = ±1 untuk E1: Wikipedia "Selection rule".
- Normalisasi, letak simpul, puncak, dan ⟨r⟩ = a₀[3n² − l(l + 1)]/2 dicocokkan dengan integral numerik untuk semua n sampai 4.
- **Pemeriksa fisika mengonfirmasi:** rumus umum ⟨r⟩, Δm = 0, ±1, 2n², dan umur 2p (dihitung 1,60 ns dari rumus emisi dipol; belum ada sumber yang dibaca).
- Tidak dihitung: spin-orbit, massa tereduksi pada a₀ (selisih 0,05%), pergeseran Lamb. Karena energi ionisasi memakai nilai hidrogen, panjang gelombang tetap 121,57 nm.
- Bagian campuran dibuat tetap. Gambaran "awan bergoyang memancarkan cahaya" adalah gambaran semi-klasik; keadaan 2p murni diam tetapi tetap memancar, dan ini dikatakan di pelajaran.

## Angka acuan
| Orbital | puncak (a₀) | ⟨r⟩ (a₀) | simpul bola (a₀) | E (eV) |
|---|---|---|---|---|
| 1s | 1 | 1,5 | – | −13,6 |
| 2s | 5,24 | 6 | 2 | −3,4 |
| 2p | 4 | 5 | – | −3,4 |
| 3s | 13,07 | 13,5 | 1,90 dan 7,10 | −1,51 |
| 3p | 12 | 12,5 | 6 | −1,51 |
| 3d | 9 | 10,5 | – | −1,51 |
| 4f | 16 | 18 | – | −0,85 |

Campuran 50%: 1s + 2p goyangan pusat 0,745 a₀, periode 0,406 fs, 121,6 nm; 1s + 3p 0,298 a₀, 0,342 fs, 102,6 nm; 1s + 2s pusat diam, ⟨r⟩ 3,19 sampai 4,31 a₀; 1s + 3d pusat diam, ⟨r⟩ tetap 6 a₀.
