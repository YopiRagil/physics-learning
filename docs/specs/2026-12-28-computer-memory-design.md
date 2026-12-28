# Physic: Modul Memori Komputer — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menjelaskan mengapa prosesor cepat sering menunggu, dan bagaimana satu bit disimpan secara fisika. Id modul: `computer-memory`.

- **Dasar:** waktu tunggu cache, RAM, dan SSD yang diulur semiliar kali; daftar yang diulang dengan cache 8 tempat.
- **Menengah:** sel DRAM (bocor, penyegaran, pembagian muatan, baca yang merusak) dan lingkaran dua pembalik SRAM.
- **Lanjut:** penerobosan Fowler-Nordheim ke gerbang terapung, banyak tingkat dalam satu sel, dan rata-rata waktu akses.

## Bedanya dengan modul lain
- `capacitor`: pengisian RC umum. Di sini kebocoran menentukan jarak penyegaran.
- `digital-logic`: inverter dan kurva transfernya. Di sini dua inverter dirangkai menjadi penyimpan.
- `tunneling`: penghalang kotak. Di sini penghalang segitiga akibat medan kuat, dengan arus sebagai fungsi E.
- `processor-speed`, `chip-power`, `mosfet`, `chip-cooling`, `chip-wires`, `lithography`: detak, daya, kurva transistor, pendinginan, tundaan kabel, dan pencetakan tidak dibahas di sini.

## Rumus
- Cache LRU: kena = 1 ns, meleset = 1 + 100 ns. Daftar berurutan yang lebih panjang dari rak tidak pernah kena.
- DRAM: V = V_DD e^(−t/RC); ΔV = (V_sel − V_DD/2) C_s/(C_s + C_BL); batas waktu dari ΔV = 20 mV.
- SRAM: dV_A/dτ = f(V_B) − V_A dan sebaliknya, f = kurva tanh setangkup (gain 3 di tengah). Angka gain hanya contoh.
- Flash: J = A E² e^(−B/E). V_gerbang terapung = α (V_G − ΔV_T), sehingga dE/dt = −k E² e^(−B/E) dengan k = A (1 − α)/ε, dan E(t) = B / ln(e^(B/E₀) + B k t). Penyelesaian ini eksak untuk model tersebut.
- ΔV_T = −Q/C, C = α/(1 − α) × ε × luas / tebal.
- Tingkat: d = 6 V/(2ⁿ − 1); bagian salah = (1 − 2⁻ⁿ) erfc[d/(2√2 σ)] dengan batas baca di tengah.
- Rata-rata: t = t_cache + bagian meleset × tambahan tunggu.

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- Waktu tunggu: tabel "Latency numbers every programmer should know" (Dean/Norvig dan salinannya): cache L1 0,5–1,5 ns, RAM 100 ns, baca acak SSD 16–150 µs. Dipakai 1 ns, 100 ns, 100 µs sebagai ukuran besar.
- Penyegaran 64 ms, dan 32 ms di atas 85 °C: makalah HPCA 2013 (fast.cc.gatech.edu/papers/HPCA_2013_1.pdf) yang mengutip JEDEC; naskah JEDEC tidak diperiksa. Kebanyakan sel menahan muatan jauh lebih lama: arXiv 1808.04016; RAIDR (ISCA 2012).
- Pembagian muatan, prapengisian V_DD/2, dan baca yang merusak: kuliah UMD ENEE359a dan UNM ECE520; paten US 7149138. Kapasitas sel sekitar 25 fF: paten US 5950088 (DRAM 256 Mb); proses baru bisa di bawah 10 fF.
- Fowler-Nordheim pada SiO₂: Lenzlinger dan Snow 1969, J. Appl. Phys. 40, 278; bentuk A dan B: iue.tuwien.ac.at/phd/gehring. A dan B dihitung dari φ = 3,2 eV dan m* = 0,42 m. Sumber lain memakai m* 0,4–0,5 dan φ sampai 3,3 eV.
- Satu elektron menggeser ambang 5–20 mV pada sel NAND generasi 20 nm (paten); model ini 15 mV.
- Tingkat 2ⁿ, sebaran, dan keausan: Cai dkk. 2017, arXiv 1711.11427; survei arXiv 2507.10573.
- Dinding memori: Wulf dan McKee, "Hitting the Memory Wall" (1994/1995).

**Belum dikonfirmasi (angka contoh):** V_DD 1,1 V; hambatan bocor 1–20 TΩ; C_BL 50–300 fF; batas penguat 20 mV; sel 40 nm × 40 nm; kopling 0,6; pulsa 10 µs; batas terbaca 2 V; rentang 6 V dan σ 0,05–0,3 V; "puluhan nanodetik" untuk pembacaan DRAM; enam transistor per sel SRAM ditulis dari pengetahuan umum.

## Pilihan contoh dan penyederhanaan
- Satu tingkat cache, berisi 8 barang. Prosesor dianggap diam sampai data tiba.
- Gerak di layar: satu data 1/4/8 detik (cache/RAM/SSD), daftar 8 detik, DRAM 40 ms per detik, langkah baca dan SRAM sangat diperlambat, flash 6 detik dengan waktu logaritmik dari 0,01 sampai 10 µs.
- Penyegaran dianggap berhasil bila sinyal masih ≥ 20 mV; bila terlambat, grafik diteruskan tanpa penyegaran.
- Bit 0 DRAM tetap 0 V. Pada SRAM kedua simpul digeser sama besar, sehingga titik baliknya tepat V_DD/2.
- Flash dimulai dari sel kosong, saluran 0 V. Pada 20 V dan 7 nm medannya 1,7 × 10⁹ V/m, di atas yang wajar untuk sel sungguhan; dipertahankan agar kepekaannya terlihat, dengan catatan bahwa oksida cepat aus. Rumus tidak berlaku bila tegangan oksida di bawah 3,2 V.
- 40 sel di gambar adalah cuplikan tetap; persentase salah baca berasal dari rumus, bukan dari cuplikan.

## Nilai acuan
| Pengaturan | Hasil |
| --- | --- |
| RAM / SSD diulur semiliar kali | 1,7 menit / 27,8 jam |
| Daftar 4 barang × 5 | 420 ns, tanpa cache 2 µs, 4,8 kali lebih cepat |
| Daftar 8 / 9 barang × 5 | 840 ns / 4,55 µs |
| DRAM 8 TΩ, 150 fF | RC 200 ms, batas 93 ms; 0,8 V setelah 64 ms |
| Baca bit 1 setelah 64 ms / 96 ms | 35,5 mV / 18,7 mV (ragu) |
| Baca bit 0 | −78,6 mV |
| SRAM 0,4 / 0,6 V | bertahan / berbalik |
| Flash 18 V, 8 nm / 17 V / 9 nm | 2,63 V (170 elektron) / 1,68 V / 0,96 V |
| 2 / 3 / 4 bit, σ 0,15 V | 2 × 10⁻¹¹ / 0,37% / 17,1% |
| Meleset 3%, 100 ns | 4 ns, 75% menunggu |
