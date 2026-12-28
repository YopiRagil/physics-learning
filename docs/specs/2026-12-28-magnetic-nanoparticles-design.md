# Physic: Modul Nanopartikel Magnetik dan Cairan Magnet — Desain

- **Tanggal:** 2026-12-28
- **Pemilik:** Yopi
- **Status:** draf, `reviewed: false` di semua tingkat

## Tujuan
Menjelaskan mengapa butir magnet berukuran nanometer berperilaku lain daripada magnet biasa. Id modul: `magnetic-nanoparticles`.

- **Dasar:** cairan yang berduri saat magnet mendekat; butir nano yang tidak mengendap.
- **Menengah:** magnetisasi Langevin dan tidak adanya sisa kemagnetan.
- **Lanjut:** waktu Néel dan penguncian, batas butir hard disk, dan awal munculnya duri.

## Bedanya dengan modul lain
- `ferromagnet`: domain, histeresis, dan suhu Curie. Di sini butir satu domain; kurva magnet biasa hanya pembanding.
- `brownian`: gerak acak dan difusi. Di sini hanya dipakai untuk menjelaskan mengapa butir tidak mengendap.
- `colloid`: kestabilan dan lapisan pelindung dibahas di sana, di sini hanya satu kalimat.

## Rumus
- Medan di sumbu magnet cakram: B = (B_r/2)[(z+L)/√(R²+(z+L)²) − z/√(R²+z²)].
- Langevin: M/M_s = coth x − 1/x, x = μ₀mH/(kT), m = M_s V.
- Lapisan cairan dalam medan tegak: B_luar = μ₀(H + M(H)), diselesaikan dengan bagi dua.
- Rosensweig: ω² = gk + σk³/ρ − μ₀M²k²/[ρ(1 + 1/r)], r = √(tali busur × garis singgung permeabilitas relatif); batas μ₀M²/(1 + 1/r) = 2√(ρgσ); λ_c = 2π√(σ/ρg). Lapisan dianggap dalam, udara diabaikan.
- Néel: τ = τ₀ e^(KV/kT); T_B = KV/[k ln(t/τ₀)]. Bagian yang terbalik setelah t: (1 − e^(−2t/τ))/2, dengan τ sebagai rata-rata waktu di antara dua lompatan.
- Mengendap: laju Stokes; tinggi sebaran kT/(berat bersih).

## Gambar dan gerak
- Tinggi, bentuk, dan laju tumbuh duri hanya gambaran (tertulis di layar). Jarak antarduri memakai λ_c.
- Lompatan butir: selang eksponensial dengan rata-rata τ dari daftar bilangan tetap, jadi selalu sama. Rekaman 10τ (paling lama 100 detik) diputar dalam 10 detik. Pada daftar ini rekaman penuh memuat 10 lompatan.
- Arah butir di Menengah: 24 bagian sama besar dari sebaran Boltzmann, jadi rata-rata komponennya mendekati nilai Langevin.
- Hard disk: 10 tahun diputar dalam 10 detik; 60 butir contoh dengan ambang tetap.

## Sumber dan catatan jujur
Sumber dibaca lewat ringkasan pencarian, bukan naskah lengkapnya.

- |K₁| magnetit 13,5 kJ/m³; K efektif butir sekitar 5 nm bisa jauh lebih besar (356 kJ/m³); τ₀ 10⁻¹³ sampai 10⁻⁹ s; patokan KV = 25 kT: hasil pencarian atas arXiv 1103.3784, 1103.4403, cond-mat/0604119, dan halaman Wikipedia "Néel relaxation theory".
- Patokan KV/kT: sekitar 40 untuk 10 tahun dan 60 dengan cadangan: disertasi Universitas Konstanz (kops.uni-konstanz.de) dan arXiv 1111.0524.
- Bilangan gelombang kritis √(ρg/σ): arXiv physics/9706005 dan 1101.3742. Syarat batas bentuk (μ₀M²/(1 + 1/r))² = 4ρgσ cocok dengan arXiv 1711.09942. Rujukan asli: Rosensweig, *Ferrohydrodynamics* (1985), belum diperiksa.

**Belum dikonfirmasi (angka contoh atau pengetahuan umum):** M_s magnetit 446 kA/m (pencarian hanya memberi 75–83 A·m²/kg; dengan massa jenis 5.170 kg/m³ setara 388–429 kA/m); definisi r sebagai rata-rata geometrik tali busur dan garis singgung; cairan contoh (7% volume, 1.200 kg/m³, 25 mN/m); magnet contoh (1,25 T, jari-jari 2 cm, tebal 2 cm); minyak 0,01 Pa·s; K dan tinggi butir hard disk; kurva magnet biasa.

## Keselamatan
Tidak ada klaim medis, dosis, atau kemanjuran. Tingkat Dasar memperingatkan jepitan magnet kuat, bahaya tertelan anak, dan alat medis di tubuh.
