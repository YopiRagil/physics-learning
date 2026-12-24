# Physic: Modul Kisi Kristal dan Fonon — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: draf, menunggu pemeriksa fisika (`reviewed: false` di semua tingkat).

## Tujuan
- **Dasar:** kristal sebagai pola yang berulang, isi satu sel (sudut 1/8, muka 1/2), ruang terisi, dan alasan butir garam berbentuk kubus.
- **Menengah:** jarak atom terdekat, ruang terisi, dan massa jenis dari satu sel untuk enam logam; gelombang rapat dan renggang di antara atom.
- **Lanjut:** dispersi rantai dua jenis atom, tepi zona Brillouin, celah frekuensi, cepat bunyi sebagai batas gelombang panjang, dan kapasitas kalor (Dulong–Petit, Einstein, Debye).

## Bedanya dengan modul lain
- `coupled-oscillators`: manik-manik berhingga dan mode normalnya. Di sini rantai tak berhingga, dua massa, dua cabang, dan kapasitas kalor.
- `xray`: hukum Bragg. Di sini rusuk sel dipakai sebagai masukan, cara mengukurnya hanya disebut.
- `states-of-matter`, `thermal-expansion`, `atom`: perubahan wujud, pemuaian, dan pita energi tidak diulang.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Semua sumber dibaca di Wikipedia bahasa Inggris pada 2026-12-24.
- Ruang terisi 0,52 / 0,68 / 0,74: "Atomic packing factor".
- Rusuk sel dan massa jenis 20 °C (mengutip Arblaster 2018), cepat bunyi batang, dan daerah suhu besi pusat muka (912–1394 °C): kotak info tiap unsur. Rusuk sel garam 0,564 nm: "Lattice constant" dan "Ionic radius". Massa jenis pada rujukan itu kemungkinan juga diturunkan dari rusuk sel, jadi kecocokan 0,01% bukan uji yang mandiri.
- Dispersi satu dan dua jenis atom: "Phonon". Rumus Debye, hukum T³, dan suhu Debye (Pb 105, Cu 343, Al 428, intan 2230 K): "Debye model". Rumus Einstein: "Einstein solid". Hukum Dulong–Petit (1819): "Dulong–Petit law".
- Jari-jari ion Na⁺ 0,102 nm dan Cl⁻ 0,181 nm (Shannon, enam tetangga): "Ionic radius". Massa molar enam logam: "Standard atomic weight".
- **Pengetahuan umum, belum dicocokkan ke sumber:** penjelasan pertumbuhan kristal lapis demi lapis, bentuk pecahan kaca, dan asal nama cabang optik.

## Pilihan contoh dan penyederhanaan
- Atom digambar sebagai bola keras. "Andai" di Menengah mengganti susunan dengan jari-jari atom tetap; frekuensi tidak dihitung untuk pengandaian itu.
- Frekuensi di Menengah = cepat bunyi batang / λ. Ini perkiraan: kecepatan di kristal bergantung arah, dan pada λ = 4 sel dispersi sudah terasa.
- Rantai di Lanjut memakai K = 15 N/m, m = 23 u, sel 0,564 nm. Nilai K dipilih agar mirip garam, bukan hasil ukur. Ayunan digambar melintang supaya terlihat.
- Saat massanya sama, sel tetap berisi dua atom, jadi kurva rantai satu jenis atom tampak terlipat di tepi zona dan celahnya nol.
- Suhu Einstein dipilih √(3/5) T_D supaya kedua kurva sama pada suhu tinggi (dari uraian deret keduanya).
- Kapasitas kalor hanya dari getaran; sumbangan elektron tidak dihitung. Amplitudo atom pada gambar sebanding dengan akar energi termal, bukan skala sebenarnya, dan getaran titik nol tidak digambar.
