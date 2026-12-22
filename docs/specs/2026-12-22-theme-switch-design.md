# Tombol tema: Otomatis, Terang, Gelap

Disetujui Yopi pada 2026-12-22.

- **Tujuan:** pelajar bisa memilih mode terang atau gelap sendiri; sebelumnya situs hanya mengikuti pengaturan perangkat.
- **Perilaku:** tiga tombol ikon (layar = Otomatis, matahari = Terang, bulan = Gelap) di kanan atas setiap halaman; namanya tampil sebagai tooltip dan dibaca pembaca layar. "Otomatis" adalah pilihan awal dan mengikuti perangkat, juga saat pengaturannya berubah ketika halaman terbuka. Pilihan berlaku di semua halaman dan tab, tersimpan, dan bekerja offline.
- **Cara kerja:** skrip kecil di `<head>` memasang `data-theme="light|dark"` pada `<html>` sebelum halaman digambar, sehingga tidak ada kedipan. Token di `tokens.css` dan warna topik di `home.css` mengikuti atribut itu. Warna bilah browser (`theme-color`) ikut diganti.
- **Penyimpanan:** satu nilai `localStorage` (`physic.theme`: `light` atau `dark`; dihapus untuk Otomatis). Jika penyimpanan diblokir, pilihan tetap berlaku sampai halaman dimuat ulang.
- **Bukan bagian dari ini:** panggung simulasi tetap gelap di kedua mode, karena warna adegan dipilih untuk latar gelap.
- **Pendekatan lain:** CSS saja (pilihan tidak tersimpan) dan library tema (dependensi tambahan untuk hal kecil) tidak dipilih.
