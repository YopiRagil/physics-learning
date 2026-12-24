# Physic: Modul Heisenberg dan Schrödinger — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 23 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `wave-function`, `src/core/physics/wave-function.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: elektron atau proton lewat celah sempit; batas Δx Δp ≥ ħ/2.
- Menengah: paket gelombang dari banyak gelombang, bergerak dan melebar.
- Lanjut: persamaan Schrödinger di sumur parabola; keadaan stasioner, campuran dua tingkat, dan keadaan koheren.

## Bedanya dengan modul lain
Fisika Kuantum Awal membahas foton dan celah ganda, Sumur Potensial dan Terowongan membahas kotak dan penghalang, Difraksi membahas pola cahaya di celah, Atom membahas model Bohr. Batas Heisenberg, paket gelombang, dan gerak Ψ terhadap waktu belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks sumber halaman dibaca 2026-12-24.
- σₓσₚ ≥ ħ/2, nilai ħ(n + ½) untuk sumur parabola, dan ħ/2 untuk keadaan koheren: https://en.wikipedia.org/wiki/Uncertainty_principle.
- Paket gelombang elektron bebas bersifat dispersif: https://en.wikipedia.org/wiki/Wave_packet. Halaman itu memakai satuan tanpa dimensi; rumus Δx₀√[1 + (ħt/2mΔx₀²)²] kami tulis ulang dalam SI dan dicek dengan menjumlahkan 41 gelombang: 2,304 nm dibanding 2,313 nm dari rumus.
- Persamaan Schrödinger dan keadaan stasioner: https://en.wikipedia.org/wiki/Schr%C3%B6dinger_equation. Eₙ = (n + ½)ħω dan bobot Poisson keadaan koheren: https://en.wikipedia.org/wiki/Quantum_harmonic_oscillator.
- Laju riak setengah laju paket kami turunkan dari ω = ħk²/2m. Rata-rata posisi campuran dua tingkat, √[(n + 1)/2] cos ωt, kami turunkan dan dicek dengan integral numerik.
- Massa proton dan contoh bola sepak (0,43 kg) dari pengetahuan umum. Contoh energi 3,8 eV hanya perkiraan satu dimensi.
- Celah dianggap bertepi lembut (Gauss). Untuk celah bertepi tajam, simpangan baku momentumnya tidak terbatas, jadi batas itu tidak bisa ditampilkan dengan cara yang sama. **Perlu diperiksa.**
- Lebar jejak memakai pendekatan sudut kecil. Pada 0,2 nm dan 1.000 km/s sudutnya sudah 17°.
- Jarak layar 100 nm, laju, dan jarak antartingkat adalah contoh. Efek relativitas tidak dihitung; laju terbesar 5.000 km/s.
