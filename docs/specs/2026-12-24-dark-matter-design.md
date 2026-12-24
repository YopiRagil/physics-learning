# Physic: Modul Materi Gelap — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `dark-matter`, `src/core/physics/dark-matter.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: bintang mengorbit galaksi dengan materi tampak saja atau ditambah halo; bintang luar yang terlalu cepat lepas bila tidak ada halo.
- Menengah: kurva rotasi v = √(GM(r)/r), komponen tampak dan halo, massa dari laju, dan ramalan MOND.
- Lanjut: lensa gravitasi oleh halo isotermal: jari-jari cincin Einstein, dua gambar dan busur, massa di dalam cincin dibanding bintang dan gas.

## Bedanya dengan modul lain
Hukum Hubble membahas pemuaian dan jarak; modul ini hanya memakai fungsi jaraknya. Lubang Hitam membahas satu benda padat. Kepler membahas orbit mengelilingi satu massa titik.

## Model
- Galaksi contoh seukuran Bima Sakti: materi tampak 6 × 10¹⁰ M☉ (1/6 di tonjolan Hernquist 0,6 kpc, sisanya cakram eksponensial 3 kpc), halo isotermal berinti 3 kpc dengan laju jauh 200 km/s.
- Cakram dihitung seolah massanya tersebar dalam bola. Rumus cakram pipih (Freeman) memberi laju yang sedikit berbeda.
- Orbit dihitung dengan integrasi leapfrog, langkah 1 juta tahun. Tarikan antarbintang tidak dihitung.
- Lensa: bola isotermal singular, α = 4π(σ/c)², alam semesta datar H₀ = 70 km/s/Mpc, Ωm = 0,3. Radiasi tidak dihitung.
- Arsiran gambar dihitung dari persamaan lensa untuk sumber bundar berjari-jari 12% cincin.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Teks halaman dibaca 2026-12-24 dari Wikipedia bahasa Inggris.
- 4,9% materi biasa, 26,5% materi gelap, 68,5% energi gelap; Zwicky 1933; calon WIMP, axion, lubang hitam purba; belum ada teori gravitasi baru yang menjelaskan semua pengamatan: https://en.wikipedia.org/wiki/Dark_matter.
- Rubin dan Ford mengumumkan kurva mendatar pada 1975; hidrogen 21 cm: https://en.wikipedia.org/wiki/Galaxy_rotation_curve.
- Rumus sudut Einstein dan jarak diameter sudut: https://en.wikipedia.org/wiki/Einstein_radius.
- a₀ ≈ 1,2 × 10⁻¹⁰ m/s², Milgrom 1983, kekurangan massa pada gugus: https://en.wikipedia.org/wiki/Modified_Newtonian_dynamics.
- Gugus 10¹⁴–10¹⁵ M☉, laju acak 800–1.000 km/s: https://en.wikipedia.org/wiki/Galaxy_cluster.
- Gugus Peluru: https://en.wikipedia.org/wiki/Bullet_Cluster.
- Laju bintang Bima Sakti 200–220 km/s; perkiraan massa total berkisar dari 2,06 × 10¹¹ sampai 1,54 × 10¹² M☉: https://en.wikipedia.org/wiki/Milky_Way.
- Parameter cakram, tonjolan, halo, dan 15% bintang dan gas adalah contoh. Massa Matahari 1,98847 × 10³⁰ kg dari ingatan (nilai IAU/CODATA).
- α = 4π(σ/c)² dan v = √2 σ dari teori bola isotermal, tidak dicek ke halaman tertentu.
