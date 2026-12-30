# Physic: Tambahan Modul Baterai: Mengisi Ulang dan Bahan — Desain

Tanggal: 2026-12-30. Pemilik: Yopi. Status: Yopi meminta tambahan pada modul `battery` yang sudah ada (bukan modul baru): cara baterai menyimpan energi, mengisi ulang, memakainya, atom dan molekul yang dipakai, sifatnya, dan sifat bahan yang ideal. Pembagian per tingkat usulan Claude (**[Saya]**).

## Isi
Tiap tingkat mendapat pilihan "Percobaan"; simulasi lama tetap pilihan pertama dan tidak berubah.
- Dasar: pakai lalu isi ulang (litium-ion dan alkalin).
- Menengah: mengisi daya (tegangan pengisi melawan GGL) dan membandingkan enam logam.
- Lanjut: mengisi dua tahap (arus tetap, tegangan tetap) dan bahan penyimpan ion.

## Sumber (dibaca 2026-12-30; **pemeriksa fisika mengonfirmasi**)
- Potensial baku Li, Na, Mg, Al, Zn, Pb: https://en.wikipedia.org/wiki/Standard_electrode_potential_(data_page).
- Muatan tiap gram logam dihitung dari n F / M.
- Pengisian arus tetap lalu tegangan tetap, 4,2 V, bahaya di bawah 0 °C, SEI, LiC₆ 372 mAh/g, 160–300 Wh/kg: https://en.wikipedia.org/wiki/Lithium-ion_battery. Reaksi setengah sel dan bagian pengisian dibaca lewat ringkasan, belum dicocokkan kata demi kata.
- LiCoO₂ 3,9 V dan 140 mAh/g, LiFePO₄ 3,45 V dan 170 mAh/g, Li₄Ti₅O₁₂ 1,5 V dan 175 mAh/g: artikel Sigma-Aldrich "Electrode Materials for Lithium Ion Batteries", dibaca dari hasil pencarian saja.
- Grafit 0,2 V dihitung dari selisih potensial LiC₆ (−2,84 V) dan Li (−3,04 V) di tabel yang sama.
- Alkalin: https://en.wikipedia.org/wiki/Alkaline_battery. Halaman itu menyebut baterai alkalin kadang bisa diisi beberapa kali dengan kapasitas yang turun, tetapi bisa pecah atau bocor; di sini kami hanya menyarankan jangan.
- Aki: https://en.wikipedia.org/wiki/Lead%E2%80%93acid_battery. Jari-jari ion Na⁺ 116 pm dan Li⁺ 90 pm: https://en.wikipedia.org/wiki/Sodium-ion_battery.

## Penyederhanaan
- Kurva tegangan diam, hambatan rangkaian 0,5 Ω, isi awal 40%, dan arus berhenti 5% adalah contoh kami.
- Tahap 1 berakhir pada isi 85% di model; sumber lain menyebut sekitar 65–70%, karena ion juga tersendat di dalam bahan.
- Energi tiap kilogram hanya menghitung kedua bahan penyimpan ion. Karena itu besi fosfat tampak setara kobalt oksida, padahal baterai utuhnya lebih kecil energinya.
- Alkalin digambar sebagai butir seng yang berubah menjadi seng oksida; ion hidroksida tidak digambar.
- Sifat umum (ion bermuatan dua atau tiga sulit bergerak, penuaan karena panas dan penuh, jarum litium) dari pengetahuan umum.
