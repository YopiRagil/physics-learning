# Physic: Modul Efek Hall — Desain

Tanggal: 2026-12-21. Pemilik: Yopi. Status: Yopi meminta modul Efek Hall dikerjakan ("lanjut ke Efek Hall"). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Gaya Lorentz pada muatan bergerak sudah ada (`magnetic-field`, `charged-particle`), tetapi belum penerapannya pada pembawa muatan di dalam zat padat: tegangan Hall, penentuan jenis dan konsentrasi pembawa, dan sensor medan magnet. Tidak ditemukan modul sendiri untuk topik ini. **[Saya]**

## 2. Tujuan (id `hall-effect`, rumus di `src/core/physics/hall-effect.ts`)
Keping persegi panjang: arus I searah sumbu x, medan B searah sumbu z (keluar halaman), lebar w = 4 mm (searah y, antara kontak Hall), panjang L = 10 mm, tebal t (searah z). Bahan: tembaga (elektron, n = 8,5×10²⁸ m⁻³, μ = 4,4×10⁻³ m²/(V s)), silikon tipe-n (elektron, n = 10²² m⁻³, μ = 0,12 m²/(V s)), silikon tipe-p (lubang, n = 10²² m⁻³, μ = 0,04 m²/(V s)). Nilai dibulatkan dan ilustratif.
Tanda: V_H = V_atas − V_bawah (atas = +y). Pembawa dari kedua jenis terdorong ke tepi bawah, sehingga elektron memberi V_H > 0 dan lubang V_H < 0.
- **Dasar (`hall`):** tegangan Hall dari V_H = I B/(n q t) dengan t = 0,1 mm tetap. Slider bahan, I, dan B. Layar: keping dengan arah arus, B, gaya magnet, penumpukan muatan di tepi, kutub tegangan Hall, nilai V_H (nV, μV, mV), dan kalimat jenis pembawa dari tanda V_H.
- **Menengah (`carriers`):** kecepatan hanyut v = I/(n e w t), medan Hall E_H = v B, V_H = E_H w, dan menentukan n dari tegangan terukur: n = I B/(e t |V_H|) serta jenis pembawa dari tanda. Slider bahan, I, B, dan tebal t. Layar: rantai perhitungan dan perbandingan: makin tipis keping, makin besar V_H.
- **Lanjut (`sensor`):** mobilitas μ_H = |R_H|/ρ, resistivitas ρ = 1/(n e μ), sudut Hall tan θ = μ B, tegangan memanjang V = ρ L I/(w t) dengan V_H/V = μ B w/L, sensitivitas sensor S = |V_H|/(I B) = 1/(n e t) (V per A T) dan daya V I. Slider bahan, I, B, dan t. Layar: grafik V_H terhadap B (garis lurus) dengan titik terpilih, dan perbandingan bahan. Satu kalimat tentang efek Hall kuantum: resistansi h/e² = 25.812,807 Ω (nilai tepat SI 2019), tanpa menurunkannya.

## 3. Bukan tujuan
Efek Hall kuantum (hanya satu kalimat), pembawa ganda (elektron dan lubang bersamaan), magnetoresistansi, efek Hall anomali dan spin, pengaruh suhu, sensor Hall bersuhu terkompensasi, desain rangkaian. Modul tidak memberi petunjuk keselamatan alat.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
R_H = 1/(n q); V_H = −R_H I B/t; v = I/(n e w t); E_H = v B; ρ = 1/(n e μ); μ_H = |R_H|/ρ; tan θ = μ B; V = ρ L I/(w t); S = 1/(n e t). e = 1,602176634×10⁻¹⁹ C, h = 6,62607015×10⁻³⁴ J s (nilai tepat SI 2019).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| semua | `material` (pilihan) | copper / nsi / psi | nsi |
| semua | `current` I (mA) | 1–20 langkah 1 | 10 |
| semua | `field` B (mT) | 10–500 langkah 10 | 100 |
| Menengah, Lanjut | `thickness` t (μm) | 50–500 langkah 50 | 100 |

Dasar memakai t = 100 μm tetap.

## 6. Nilai acuan (dari `hall-effect.ts`, sudah dicek di Node)
- t = 100 μm: tembaga 10 mA, 100 mT → V_H = +0,734 nV (sangat kecil; pada 1 A dan 0,1 T, di luar rentang slider, 73,4 nV); silikon tipe-n 10 mA, 100 mT → +6,24 mV, R_H = −6,24×10⁻⁴ m³/C, v = 15,6 m/s, E_H = 1,56 V/m; silikon tipe-p, kondisi sama → −6,24 mV, R_H = +6,24×10⁻⁴ m³/C.
- t = 500 μm, silikon tipe-n 10 mA, 100 mT → +1,25 mV, v = 3,12 m/s, E_H = 0,312 V/m; n pulih = 10²² m⁻³. Silikon tipe-p, kondisi sama → −1,25 mV.
- Lanjut: ρ tembaga 1,67×10⁻⁸ Ω m, silikon tipe-n 5,20×10⁻³ Ω m, tipe-p 1,56×10⁻² Ω m; μ_H = μ (model satu pembawa). tan θ pada 100 mT: tembaga θ = 0,0252°, tipe-n 0,688°, tipe-p 0,229°; pada 500 mT (slider maksimum) tipe-n 3,43°. Silikon tipe-n, 10 mA, 100 mT, t = 500 μm: V memanjang 0,260 V; V_H/V = 4,8×10⁻³ = μ B w/L; S = 1,25 V/(A T).
- h/e² = 25.812,807 Ω.

## 7. Catatan jujur
Model satu pembawa dengan n dan μ tetap; pada silikon nyata keduanya bergantung pada doping dan suhu, dan faktor Hall sedikit berbeda dari satu. Tembaga memberi tegangan Hall sangat kecil karena n sangat besar, itulah sebabnya sensor Hall umumnya dibuat dari semikonduktor. Pada arus besar keping nyata memanas, dan itu tidak dimodelkan.
