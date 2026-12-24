# Physic: Modul Partikel Elementer — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: nomor 22 dari daftar 29 topik yang belum ada; Yopi menyetujui pengerjaannya. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `elementary-particles`, `src/core/physics/elementary-particles.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: kuark, muatan, massa, dan daftar Model Standar.
- Menengah: pemusnahan elektron dan positron, ambang, dan hasilnya.
- Lanjut: massa invarian dan puncak di atas latar.

## Bedanya dengan modul lain
Fisika Inti berhenti pada proton dan neutron. Relativitas membahas energi diam. Kuark, antimateri, dan penemuan partikel belum dibahas.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24; "ringkasan" berarti angkanya terbaca dari ringkasan halaman, bukan dari teksnya langsung.
- 17 partikel: https://en.wikipedia.org/wiki/Elementary_particle. Muatan dan sifat kuark: https://en.wikipedia.org/wiki/Quark. Massa kuark (2,2; 4,7; 95 MeV) adalah pembulatan, karena halaman-halaman itu saling berbeda.
- Massa dan umur barion: https://en.wikipedia.org/wiki/List_of_baryons. Yang terbaca langsung: p, n, Λ, Σ⁺, Δ⁺⁺. Massa dan umur Σ⁻, Ξ⁰, Ξ⁻, dan umur Ω⁻ berasal dari pengetahuan umum. **Perlu diperiksa dengan Particle Data Group.**
- Pemusnahan dan 0,511 MeV: https://en.wikipedia.org/wiki/Electron%E2%80%93positron_annihilation. Massa muon: https://en.wikipedia.org/wiki/Muon. Ambang 2mc² dan energi sasaran diam kami turunkan sendiri.
- Massa invarian: https://en.wikipedia.org/wiki/Invariant_mass. Massa dan lebar W dan Z: https://en.wikipedia.org/wiki/W_and_Z_bosons. Higgs 125,11 GeV: https://en.wikipedia.org/wiki/Higgs_boson. J/ψ 3,0969 GeV: https://en.wikipedia.org/wiki/List_of_mesons (ringkasan).
- Peristiwa di grafik dibuat komputer. Bagian sinyal dan bentuk latar adalah contoh; latar Higgs yang asli jauh lebih besar.
