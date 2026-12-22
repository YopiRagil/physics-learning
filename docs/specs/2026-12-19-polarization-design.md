# Physic: Modul Polarisasi Cahaya, Hukum Malus, dan Sudut Brewster — Desain

Tanggal: 2026-12-19. Pemilik: Yopi. Status: Yopi meminta materi berikutnya dikerjakan di cabang yang sama (PR #10). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Modul Optik Geometri dan Difraksi membahas cahaya sebagai sinar dan gelombang, tetapi belum arah getarnya (polarisasi). **[Saya]**

## 2. Tujuan (id `polarization`, rumus di `src/core/physics/polarization.ts`)
- **Dasar (`malus`):** cahaya tak terpolarisasi melewati polarisator lalu penganalisis yang diputar θ. Layar: I setelah polarisator pertama = I₀/2; sesudah penganalisis I = (I₀/2) cos²θ; panah arah getar.
- **Menengah (`three`):** polarisator pada 0° dan sudut akhir Θ dengan N polarisator penyela yang sama jarak sudut. Layar: I tiap tahap, hasil akhir = ½ cos^{2(N+1)}(Θ/(N+1)); dua polarisator bersilang menghalangi semua, penyela membuat cahaya lewat lagi.
- **Lanjut (`brewster`):** pantulan cahaya di permukaan dielektrik dari udara. Layar: reflektansi Fresnel R_s dan R_p, sudut bias, sudut Brewster tan θ_B = n₂/n₁ di mana R_p = 0 (pantulan terpolarisasi penuh).

## 3. Bukan tujuan
Polarisasi sirkular/elips, bahan bi-refringen, optik aktif, penyerapan nyata polarisator (polarisator ideal tanpa rugi).

## 4. Data
Indeks bias udara 1,00; air 1,33; kaca 1,50; intan 2,42 (nilai buku teks dibulatkan: **pemeriksa fisika harus mengonfirmasi**).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `angle` θ penganalisis (°) | 0–90 langkah 5 | 45 |
| Menengah | `total` Θ sudut akhir (°) | 30–90 langkah 10 | 90 |
| Menengah | `steps` N penyela | 0–10 langkah 1 | 1 |
| Lanjut | `incidence` sudut datang (°) | 0–85 langkah 1 | 56 |
| Lanjut | `index` n₂ (pilihan 1.33, 1.50, 2.42) | | 1.50 |

## 6. Nilai acuan (dari `polarization.ts`, sudah dicek di Node)
- Dasar θ 45°: 25,0 % dari I₀ (setelah polarisator 50 %); θ 30°: 37,5 %; θ 90°: 0 %.
- Menengah Θ 90°: N = 0 → 0 %; N = 1 → 12,5 %; N = 2 → 21,1 %; Θ 60° N = 0 → 12,5 %.
- Lanjut n 1,50: θ_B 56,31°; di θ_B R_p 0, R_s 14,8 %, tak terpolarisasi 7,40 %, sudut bias 33,69°; tegak lurus (0°): 4,0 %; 60°: R_s 17,66 %, R_p 0,18 %; 80°: R_s 53,86 %, R_p 23,68 %. n 1,33: θ_B 53,06°; n 2,42: θ_B 67,55°.

## 7. Catatan jujur
Polarisator ideal (tanpa rugi, tepat membuang komponen tegak lurus). Reflektansi Fresnel untuk dielektrik tanpa serapan, cahaya datang dari udara. Pada sudut 56° (bilangan bulat) R_p kecil tetapi tak persis nol.
