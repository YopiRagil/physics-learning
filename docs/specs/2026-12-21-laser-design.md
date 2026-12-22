# Physic: Modul Laser dan Emisi Terstimulasi — Desain

Tanggal: 2026-12-21. Pemilik: Yopi. Status: Yopi meminta modul ini ("Lanjut dulu ke Laser dan emisi terstimulasi"). Isi modul adalah usulan Claude (tanda **[Saya]**), boleh diubah.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`.

## 1. Maksud dan alasan
Tingkat energi atom dan foton sudah ada (`atom`, `quantum`), tetapi belum emisi terstimulasi, inversi populasi, dan syarat ambang laser. Tidak ditemukan modul sendiri untuk topik ini. **[Saya]**

## 2. Tujuan (id `laser`, rumus di `src/core/physics/laser.ts`)
Dua medium: rubi (tiga tingkat, 694,3 nm, τ = 3 ms, σ = 2,5×10⁻²⁴ m², n = 1,58×10²⁵ m⁻³) dan Nd:YAG (empat tingkat, 1064 nm, τ = 230 μs, σ = 2,8×10⁻²³ m², n = 1,38×10²⁶ m⁻³). Nilai buku teks yang dibulatkan, ilustratif. Foton laser rubi 1,786 eV (merah, tampak); Nd:YAG 1,165 eV (inframerah, tidak tampak; jangan diwarnai merah).
- **Dasar (`processes`):** tiga proses foton pada atom dua tingkat: absorpsi, emisi spontan, emisi terstimulasi (foton kedua identik: arah, fase, panjang gelombang sama). Satu foton bertemu satu atom: atom bawah menyerapnya (0 foton keluar), atom atas memancarkan foton kedua (2 foton keluar). Foton keluar rata-rata per foton masuk = 2 f₂ (`expectedPhotonsOut`). Penguat bila f₂ > 1/2. Slider: `upper` (persen atom di tingkat atas) dan `photons` (jumlah foton masuk). Layar: baris 20 atom (atas terisi sebanyak f₂), foton masuk, foton keluar rata-rata, dan kalimat peredam / sama / penguat. Pesan: pada sistem dua tingkat pemompaan cahaya paling jauh menyamakan populasi (f₂ → 1/2), jadi tidak bisa menguatkan; perlu tiga atau empat tingkat.
- **Menengah (`inversion`):** inversi populasi pada rubi dan Nd:YAG. Perbandingan Boltzmann N₂/N₁ = exp(−ΔE/kT) pada T (`thermalRatio`) menunjukkan bahwa kesetimbangan termal tidak pernah membalik populasi (pada 300 K sangat kecil). Dengan pemompaan, laju pompa per atom W, x = Wτ: f₂ = x/(1+x); inversi (N₂−N₁)/N = 2f₂−1 pada rubi (harus f₂ > 1/2, yaitu x > 1) dan N₂/N = f₂ pada Nd:YAG (tingkat bawah praktis kosong, jadi tiap x > 0 sudah memberi penguatan). Koefisien penguatan g = σ(N₂−N₁). Slider: `medium` (ruby | yag), `pump` x = Wτ, `temperature` T. Layar: diagram tiga atau empat tingkat dengan panah pompa, emisi spontan, dan emisi laser; batang populasi tiap tingkat; perbandingan termal dan terpompa.
- **Lanjut (`cavity`):** rongga resonator dengan cermin pantul penuh (R₁ = 1) dan cermin keluaran R₂, batang sepanjang L, rugi dalam α = 1 m⁻¹ (ilustratif), jari-jari batang 3 mm. Syarat ambang: R₁R₂ exp(2(g−α)L) = 1, jadi g_th = α + ln(1/(R₁R₂))/(2L); inversi ambang g_th/(σ n); laju pompa ambang W_th = x_th/τ. Di atas ambang penguatan terkunci di g_th (jenuh): daya keluar P = (W−W_th)(n−N₂,th) V hν × ln(1/R₂)/(ln(1/R₂) + 2αL). Slider: `medium`, `reflectivity` R₂ (persen), `length` L (cm), `pump` (persen dari laju pompa ambang rongga acuan R₂ = 0,9; L = 0,1 m: `referencePumpRate`, jadi 100 % = ambang acuan). Layar: rongga dengan dua cermin dan berkas keluar (tebal menurut P), grafik daya keluar terhadap laju pompa dengan titik terpilih dan garis ambang, penguatan satu putaran tanpa jenuh dan aktual (= 1 di atas ambang). Peringatan bila ambang tak tercapai (tidak terjadi pada rentang slider).

## 3. Bukan tujuan
Mode memanjang dan transversal, lebar garis, pelebaran Doppler, Q-switching, mode-locking, laser dioda dan semikonduktor, koherensi (hanya disebut), pengaruh suhu pada medium, efisiensi pompa (diabaikan), keselamatan laser (jangan ada klaim atau petunjuk keselamatan). Model keadaan tunak, pompa dan medan seragam. Rubi nyata umumnya dioperasikan berdenyut; daya yang dihitung adalah daya sesaat model.

## 4. Rumus dan sumber (usulan, **pemeriksa fisika mengonfirmasi**)
E = hc/λ; N₂/N₁ = exp(−ΔE/kT); f₂ = Wτ/(1+Wτ); g = σ ΔN; g_th = α + ln(1/(R₁R₂))/(2L); S = (W−W_th)(n−N₂,th)V; P = S hν ln(1/R₂)/(ln(1/R₂)+2αL). h = 6,62607015×10⁻³⁴ J s, c = 299.792.458 m/s, k = 1,380649×10⁻²³ J/K, e = 1,602176634×10⁻¹⁹ C (nilai tepat SI 2019).

## 5. Slider
| Tingkat | Slider | Rentang | Awal |
|---|---|---|---|
| Dasar | `upper` (%) | 0–100 langkah 5 | 20 |
| Dasar | `photons` | 1–10 langkah 1 | 5 |
| Menengah | `medium` (pilihan) | ruby / yag | ruby |
| Menengah | `pump` x = Wτ | 0,1–5,0 langkah 0,1 | 0,5 |
| Menengah | `temperature` (K) | 300–6000 langkah 100 | 300 |
| Lanjut | `medium` (pilihan) | ruby / yag | yag |
| Lanjut | `reflectivity` R₂ (%) | 50–99 langkah 1 | 90 |
| Lanjut | `length` L (cm) | 5–20 langkah 1 | 10 |
| Lanjut | `pump` (% dari acuan) | 0–300 langkah 10 | 200 |

## 6. Nilai acuan (dari `laser.ts`, sudah dicek di Node)
- Energi foton: rubi 2,861×10⁻¹⁹ J = 1,786 eV; Nd:YAG 1,867×10⁻¹⁹ J = 1,165 eV.
- Dasar: foton keluar per masuk = 2 f₂ (f₂ 0 → 0; 20 % → 0,4; 50 % → 1; 80 % → 1,6; 100 % → 2); dengan 5 foton masuk dan f₂ 20 %: 2 foton keluar.
- Menengah, perbandingan termal N₂/N₁ pada 300 K: rubi 1,00×10⁻³⁰; Nd:YAG 2,66×10⁻²⁰. Pada 6000 K: rubi 0,0316; Nd:YAG 0,105.
- Menengah, rubi: x = 0,1 → f₂ 0,0909, inversi −0,818, g = −32,3 m⁻¹; x = 0,5 → f₂ 0,333, inversi −0,333, g = −13,2 m⁻¹; x = 1 → f₂ 0,500, inversi 0, g = 0; x = 2 → f₂ 0,667, inversi 0,333, g = 13,2 m⁻¹; x = 5 → f₂ 0,833, inversi 0,667, g = 26,3 m⁻¹. W = x/τ: x = 1 → 333 s⁻¹.
- Menengah, Nd:YAG: x = 0,1 → f₂ 0,0909, inversi 0,0909, g = 351 m⁻¹; x = 0,5 → 0,333, g = 1288 m⁻¹; x = 1 → 0,500, g = 1932 m⁻¹; x = 5 → 0,833, g = 3220 m⁻¹. W: x = 1 → 4348 s⁻¹.
- Lanjut, R₂ = 90 %, L = 10 cm: g_th = 1,527 m⁻¹; V = 2,83×10⁻⁶ m³; kopling keluaran 0,345. Rubi: inversi ambang 0,03865; x_th 1,080; W_th 360,1 s⁻¹. Nd:YAG: inversi ambang 3,95×10⁻⁴; x_th 3,95×10⁻⁴; W_th 1,719 s⁻¹.
- Lanjut, pompa 50 / 100 / 200 / 300 % (acuan = W_th pada R₂ 90 %, L 10 cm): rubi W 180,1 / 360,1 / 720,3 / 1080 s⁻¹, penguatan satu putaran tanpa jenuh 0,0697 / 1,000 / 13,41 / 47,91, daya 0 / 0 / 763 / 1527 W. Nd:YAG W 0,859 / 1,719 / 3,437 / 5,156 s⁻¹, penguatan 0,858 / 1,000 / 1,357 / 1,840, daya 0 / 0 / 43,2 / 86,4 W.
- Lanjut, sudut slider: rubi R₂ 50 %, L 5 cm → g_th 7,93 m⁻¹, W_th 500,8 s⁻¹, P(200 %) 490 W; R₂ 99 %, L 20 cm → g_th 1,025, W_th 351,1, P(200 %) 112,7 W. Nd:YAG R₂ 50 %, L 5 cm → W_th 8,943 s⁻¹, P(200 %) = 0 (di bawah ambang); R₂ 99 %, L 20 cm → W_th 1,154, P(200 %) 8,15 W; R₂ 50 %, L 20 cm → W_th 3,077, P(300 %) 191,9 W.

## 7. Catatan jujur
Model tunak sangat disederhanakan: pompa seragam, tanpa jenuh serapan, tanpa efisiensi pompa, tanpa lebar garis; data medium dibulatkan dan ilustratif. Pada Nd:YAG nyata tingkat bawah laser cukup jauh di atas tingkat dasar dan atom di sana cepat turun ke dasar, sehingga praktis kosong tetapi tidak benar-benar kosong. Daya yang dihitung (ratusan watt sampai beberapa kilowatt untuk rubi) adalah daya sesaat model; laser rubi nyata umumnya berdenyut. Modul tidak memberi petunjuk keselamatan laser.
