# Daftar periksa rilis: Physic (modul gravitasi)

Tidak ada unit test otomatis (keputusan Yopi, 2026-11-25). Dokumen ini menggantikan peran test: tabel nilai acuan fisika, perintah verifikasi, dan hal yang harus dicek manusia sebelum rilis publik.

## 1. Blokir rilis (harus beres sebelum dipublikasikan)

- [ ] **Pemeriksa fisika dinamai:** ______________________ (Yopi, atau guru fisika). Belum ditentukan.
- [ ] Pemeriksa sudah memeriksa fisika dan teks pelajaran tiap tingkat, lalu `reviewed` diubah menjadi `true` di `modules/gravity/manifest.js`:
  - [ ] Dasar
  - [ ] Menengah
  - [ ] Lanjut

  Selama `reviewed` bernilai `false`, halaman menampilkan lencana "Draf belum diperiksa oleh pemeriksa fisika".
- [ ] **Hosting HTTPS dipilih dan dicatat di sini:** ______________________ (belum ditentukan; bukan infrastruktur Farmacare kecuali diputuskan lain). PWA dan service worker hanya bekerja lewat HTTPS (atau `localhost`).
- [ ] Di hosting yang dipilih: alamat modul tanpa garis miring di akhir (`/modules/gravity`) harus dialihkan ke versi dengan garis miring (`/modules/gravity/`); kalau tidak, jalur relatif rusak dan halaman tidak ada di cache.
- [ ] Di Firefox mode privat: periksa apakah halaman malah menampilkan "Browser kamu belum didukung" karena `serviceWorker` tidak tersedia (belum terverifikasi).
- [ ] Hal yang perlu dilihat pemeriksa fisika (ditemukan saat pengerjaan):
  - Jupiter tidak punya permukaan padat. Dengan massa 1898 × 10²⁴ kg dan jari-jari acuan NASA 71.492 km, GM/R² memberi **24,78 m/s²**, sedangkan tabel NASA yang saya baca mencantumkan gravitasi Jupiter **23,1 m/s²**. Putuskan acuan mana yang dipakai dan bagaimana menjelaskannya ke pelajar.
  - Massa Mars (0,642 × 10²⁴ kg) dan Jupiter (1898 × 10²⁴ kg) hanya 3 sampai 4 angka penting karena itu yang tercetak di halaman NASA yang bisa dibaca. Bila perlu angka lebih teliti, ambil dari halaman fakta planet masing-masing.
  - Massa bola di adegan jatuh bebas ("10 kg" dan "1 kg") hanyalah contoh ilustrasi.
  - Benda pusat di tingkat Lanjut dimodelkan bola homogen berkepadatan rata-rata Bumi (5514 kg/m³); energi dihitung per kilogram benda yang mengorbit.

## 2. Uji yang harus dilakukan di browser sendiri (belum terverifikasi)

Panel browser bawaan tempat saya bekerja menolak mengambil skrip service worker, jadi **pendaftaran service worker dan uji offline sungguhan belum pernah dijalankan**. Lakukan ini di Chrome, Edge, atau Safari:

1. Jalankan server lokal (lihat README) dan buka `http://localhost:8080/`.
2. Buka DevTools → Application → Service Workers: status harus **activated and running**.
3. Application → Cache Storage → `physic-v1`: harus berisi **31 entri** (sama dengan daftar `PRECACHE` di `sw.js`).
4. Muat ulang sekali, lalu centang **Offline** (DevTools → Network atau Application → Service Workers), muat ulang lagi. Halaman daftar modul, halaman gravitasi, ketiga tingkat, dan simulasi harus tetap jalan.
5. Matikan server lokal lalu muat ulang sebagai uji offline yang lebih keras.
6. Naikkan `CACHE_VERSION` di `sw.js` (mis. `physic-v2`), muat ulang saat online, dan pastikan cache `physic-v1` terhapus.
7. Lighthouse atau panel Manifest: manifest valid dan bisa di-install.

- [ ] Selesai dan lolos (tanggal dan browser: ______________________)

## 3. Uji perangkat

- [ ] Satu ponsel nyata (Android dan/atau iOS 16.4+): buka lewat alamat web, pasang ke layar utama, uji offline.
- [ ] Lebar 375 px: satu kolom tanpa scroll horizontal. (Sudah dicek di panel browser pada 2026-11-26: `scrollWidth` 375. Ulangi di perangkat nyata.)
- [ ] Browser lama: pesan "Browser kamu belum didukung" tampil. (Sudah dicek dengan `isSupported({})`; ulangi di perangkat lama bila ada.)

## 4. Tabel nilai acuan fisika (pengganti unit test)

Cara menjalankan: buka server lokal, lalu di konsol browser pada halaman mana pun jalankan
`const m = await import('/core/physics/gravity.js'); const c = await import('/core/physics/constants.js');`
dan seterusnya. Nilai di bawah sudah diperiksa pada 2026-11-26.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| `gravitationalForce(1, 1, 1)` | tepat `G` (6,6743 × 10⁻¹¹) |
| `gravitationalForce(1, 1, 2)` | tepat `G / 4` |
| g di Bumi, Bulan, Mars, Jupiter (`GM/R²`) | 9,80; 1,62; 3,72; 24,78 m/s² |
| Kecepatan lepas Bumi (jari-jari ekuator) | ≈ 11.180 m/s |
| Kecepatan lepas ÷ kecepatan melingkar | 1,41421 (√2) |
| `fallenDistance(20, 9.8, 100)` | 20 (dijepit ke tinggi awal) |
| `orbitType` untuk v melingkar, 0,8×, kecepatan lepas | `lingkaran`, `elips`, `lepas` |
| Jarak, massa, atau angka tidak valid (0, negatif, NaN, Infinity) | melempar `RangeError` |
| Orbit lingkaran Bumi, 2000 langkah, 1 periode | jari-jari menyimpang < 0,1% (terukur 0,0005%) |
| **Dasar:** Bumi, 20 m | t = 2,02 s, kecepatan mendarat 19,8 m/s |
| **Dasar:** Bulan / Mars / Jupiter, 20 m | 4,96 s / 3,28 s / 1,27 s |
| **Dasar:** Bumi, 40 m | 2,86 s (= 2,02 × √2, bukan dua kali lipat) |
| **Menengah:** nilai awal (6, 6, 4) | F = 1,5 × 10²² N |
| **Menengah:** gandakan m₁ / gandakan r | F × 2 / F × 0,25 |
| **Menengah:** r = 1 / r = 10 (m₁ = m₂ = 6) | 2,4 × 10²³ N / 2,4 × 10²¹ N |
| **Lanjut:** nilai awal (6, 10, 6,3) | v melingkar 6,33 km/s; v lepas 8,95 km/s; e = 0,0089; T = 2,72 jam; jari-jari planet 6381 km |
| **Lanjut:** T²/a³ | sama dengan 4π²/(G·M) |
| **Lanjut:** gandakan jarak orbit lingkaran | T × 2,828 (= 2^1,5) |
| **Lanjut:** v₀ = 0 | menabrak permukaan di 6,38 × 10⁶ m, simulasi berhenti |
| **Lanjut:** v₀ = 9 atau 30 km/s | "Lepas dari gravitasi", simulasi berhenti |
| **Lanjut:** v₀ = 8,9 km/s | tetap terikat (elips), catatan di luar panggung |
| **Lanjut:** M = 100, r₀ = 8 | jarak awal dinaikkan ke 19.558 km (1,2 × 16.299 km) |

## 5. Perintah verifikasi

- **Cek URL eksternal** (hasil yang diharapkan: hanya `http://www.w3.org/2000/svg` di tiga file adegan):
  ```bash
  grep -rEn "https?://" --include='*.html' --include='*.css' --include='*.js' --include='*.webmanifest' . | grep -v '^./docs/' | grep -v '^./.superpowers/'
  ```
- **Daftar cache vs file di disk:** setiap file di `core/`, `modules/`, `icons/`, ditambah `index.html` dan `manifest.webmanifest`, harus ada di `PRECACHE` pada `sw.js`, dan sebaliknya.

## 6. Setiap kali file berubah

Naikkan `CACHE_VERSION` di `sw.js` dan perbarui `PRECACHE` bila ada file baru atau dihapus. Kalau lupa, pengunjung lama tetap melihat versi lama.
