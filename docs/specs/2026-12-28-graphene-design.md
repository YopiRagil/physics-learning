# Physic: Modul Grafena dan Nanotabung — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menunjukkan bahwa susunan atom, bukan jenis atomnya, menentukan sifat karbon. Id modul: `graphene`.

- **Dasar:** lima bentuk karbon; mengupas grafit sampai satu lapis; menggulung lembaran menjadi tabung.
- **Menengah:** menarik satu lapis sampai putus; perbandingan dengan baja pada tebal atau massa sama; serapan cahaya πα per lapis.
- **Lanjut:** pita E = ±t|f(k)|, kerucut Dirac dan foton, nanotabung (n, m) dan celahnya.

## Bedanya dengan modul lain
- `crystal-lattice`: sel kubus, kemasan, dan fonon. Di sini kisi sarang lebah dua dimensi.
- `atom`: pita intan dan silikon sebagai celah tetap. Di sini pita dihitung dari lompatan antaratom.
- `elasticity`: hukum Hooke benda biasa. Di sini tarikan per lebar, kurva melengkung, dan batas putus tanpa cacat.
- `tunneling`, `hydrogen-orbitals`: tidak diulang.

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- 340 N/m, −690 N/m, batas putus 42 N/m, modulus 1,0 TPa, kekuatan 130 GPa untuk membran tanpa cacat: Lee, Wei, Kysar, Hone, Science 321, 385 (2008).
- Serapan πα ≈ 2,3% (terukur 2,3 ± 0,1%) dan bertambah per lapis: Nair dkk., Science 320, 1308 (2008), arXiv 0803.3718.
- v_F = 3ta/2 (ħ = 1, a jarak antaratom), t ≈ 2,8 eV, v_F ≈ 10⁶ m/s: Castro Neto dkk., arXiv 0709.1163. Dengan t = 2,8 eV hasilnya sekitar 10% di bawah nilai terukur: arXiv 1402.1969.
- Aturan n − m kelipatan 3; celah kecil akibat lengkungan pada tabung bukan (n, n); (n, n) tetap tanpa celah: arXiv 1903.10544 dan tinjauan 2023 (par.nsf.gov 10434324).
- C₆₀: ikatan 0,140 dan 0,146 nm, garis tengah inti ke inti 0,71 nm: Wikipedia "Buckminsterfullerene", arXiv 2302.07359.
- Jarak antarlapis grafit 0,335 nm: hasil pencarian yang sama.

**Belum dikonfirmasi dari sumber yang dibaca:** celah dalam bentuk 2 t a_cc/d (diturunkan di sini dari kerucut: garis k terdekat berjarak 2/(3d) dari K; hasil pencarian hanya memberi bentuk setara 4ħv_F/(3d)); regangan putus 0,25 (di sini dihitung dari kurva, 24,6%); ikatan intan 0,154 nm; angka Poisson 0,165; kerapatan baja 7.850 kg/m³ dan modulus baja 200 GPa (nilai umum buku teks); lebar membran percobaan sekitar 1 µm; tahun 2004 dan pita perekat Manchester.

## Pilihan contoh dan penyederhanaan
- a = √3 × 0,142 nm = 0,246 nm. Semua atom lembaran dan tabung dihitung dari vektor kisi a₁, a₂.
- Mengupas: tiap belahan tepat separuh. Tinggi balok turun sama banyak tiap belahan, dan ini ditulis di layar.
- Tarikan = 340 ε − 690 ε². Puncaknya 41,9 N/m = 125 GPa; makalah memberi 42 N/m dan sekitar 130 GPa, dan selisih ini ditulis di pelajaran. Regangan digambar apa adanya.
- Baja 0,4–2 GPa hanya contoh. Pita 1 cm tanpa cacat dan baja setebal 0,1–0,3 nm adalah pengandaian. Beban naik sepuluh kali tiap 2 detik.
- Cahaya: T = (1 − πα)^N, tanpa pantulan dan tanpa pengaruh antarlapis. Foton yang terserap ditentukan oleh deret tetap, bukan acak.
- Pita: hanya tetangga terdekat, tanpa tumpang tindih orbital; grafena netral.
- Nanotabung: tanpa lengkungan. n mulai dari 6 karena aturan ini gagal untuk tabung yang lebih sempit. m dibatasi sampai n.
- Tidak ada klaim kesehatan atau produk. Pelajar diminta tidak membuat atau menghirup serbuk karbon.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| Mengupas 0,1 / 1 / 2 mm | 0,3 / 2,99 / 5,97 juta lapis; 19 / 22 / 23 belahan |
| Menggulung 10 / 13 / 16 segi enam | 0,78 / 1,02 / 1,25 nm |
| Tarikan 10 / 30 / 40 N/m | regangan 3,1 / 11,5 / 19,4% |
| Tarikan 41 / 42 N/m | bertahan / putus di 41,9 N/m |
| Baja 1 GPa, tebal / massa sama | 125 / 432 kali; baja 0,335 / 0,097 nm |
| 1 / 5 / 30 lapis | lolos 97,7 / 89,1 / 49,9% |
| t 2,8 / 3,1 eV | v_F 906 / 1.003 km/s; Γ 16,8 / 18,6 eV; M 5,6 / 6,2 eV |
| (10,0) / (9,0) / (10,10), t 2,8 eV | 0,78 / 0,7 / 1,36 nm; celah 1,02 / 0 / 0 eV |
