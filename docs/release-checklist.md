# Daftar periksa rilis: Physic (modul gravitasi dan gerak parabola)

Tidak ada unit test otomatis (keputusan Yopi, 2026-11-25). Dokumen ini menggantikan peran test: tabel nilai acuan fisika, perintah verifikasi, dan hal yang harus dicek manusia sebelum rilis publik.

## 1. Blokir rilis (harus beres sebelum dipublikasikan)

- [ ] **Pemeriksa fisika dinamai:** ______________________ (Yopi, atau guru fisika). Belum ditentukan.
- [ ] Pemeriksa sudah memeriksa fisika dan teks pelajaran tiap tingkat, lalu `reviewed` diubah menjadi `true` di `modules/gravity/manifest.js` dan `modules/projectile/manifest.js`:
  - [ ] Gravitasi: Dasar, Menengah, Lanjut
  - [ ] Gerak parabola: Dasar, Menengah, Lanjut (termasuk bagian `lesson` yang rinci dan penurunan θopt)

  Selama `reviewed` bernilai `false`, halaman menampilkan lencana "Draf belum diperiksa oleh pemeriksa fisika".
- [ ] **Hosting HTTPS dipilih dan dicatat di sini:** ______________________ (belum ditentukan; bukan infrastruktur Farmacare kecuali diputuskan lain). PWA dan service worker hanya bekerja lewat HTTPS (atau `localhost`).
- [ ] Di hosting yang dipilih: alamat modul tanpa garis miring di akhir (`/modules/gravity`) harus dialihkan ke versi dengan garis miring (`/modules/gravity/`); kalau tidak, jalur relatif rusak dan halaman tidak ada di cache.
- [ ] Di Firefox mode privat: periksa apakah halaman malah menampilkan "Browser kamu belum didukung" karena `serviceWorker` tidak tersedia (belum terverifikasi).
- [ ] Hal yang perlu dilihat pemeriksa fisika (ditemukan saat pengerjaan):
  - Jupiter tidak punya permukaan padat. Dengan massa 1898 × 10²⁴ kg dan jari-jari acuan NASA 71.492 km, GM/R² memberi **24,78 m/s²**, sedangkan tabel NASA yang saya baca mencantumkan gravitasi Jupiter **23,1 m/s²**. Putuskan acuan mana yang dipakai dan bagaimana menjelaskannya ke pelajar.
  - Massa Mars (0,642 × 10²⁴ kg) dan Jupiter (1898 × 10²⁴ kg) hanya 3 sampai 4 angka penting karena itu yang tercetak di halaman NASA yang bisa dibaca. Bila perlu angka lebih teliti, ambil dari halaman fakta planet masing-masing.
  - Massa bola di adegan jatuh bebas ("10 kg" dan "1 kg") hanyalah contoh ilustrasi.
  - Benda pusat di tingkat Lanjut dimodelkan bola homogen berkepadatan rata-rata Bumi (5514 kg/m³); energi dihitung per kilogram benda yang mengorbit.
  - Gerak parabola memakai g dari modul gravitasi, jadi catatan Jupiter di atas (24,78 vs 23,1 m/s²) juga berlaku untuk tendangan di Jupiter.
  - Gerak parabola: seluruh teks `lesson` adalah draf Claude, termasuk penurunan sudut jangkauan terjauh (θopt) di tingkat Lanjut dan pernyataan bahwa dengan hambatan udara sudut terjauh biasanya di bawah 45°.
  - Gerak parabola: waktu putar dijepit 2–8 detik dan faktornya ditulis di layar ("diperlambat 57×"); penunjuk waktu t tetap detik fisika.
- [ ] **GSAP:** lisensi "Standard No Charge" (khusus, bukan open source; lihat `vendor/gsap/NOTICE.md`). Paket npm tidak menyertakan berkas lisensi, jadi hanya banner di `gsap.min.js` dan NOTICE yang ada. Bila web ini dipakai di luar lab, minta tim legal Farmacare memastikan syaratnya.

## 2. Uji yang harus dilakukan di browser sendiri (belum terverifikasi)

Panel browser bawaan tempat saya bekerja menolak mengambil skrip service worker, jadi **pendaftaran service worker dan uji offline sungguhan belum pernah dijalankan**. Lakukan ini di Chrome, Edge, atau Safari:

1. Jalankan server lokal (lihat README) dan buka `http://localhost:8080/`.
2. Buka DevTools → Application → Service Workers: status harus **activated and running**.
3. Application → Cache Storage → `physic-v2`: harus berisi **43 entri** (sama dengan daftar `PRECACHE` di `sw.js`, termasuk `vendor/gsap/gsap.min.js`). Cache `physic-v1` dari versi lama harus hilang.
4. Muat ulang sekali, lalu centang **Offline** (DevTools → Network atau Application → Service Workers), muat ulang lagi. Halaman daftar modul, halaman gravitasi dan gerak parabola, ketiga tingkat masing-masing, dan semua simulasi (termasuk geser waktu dan "Putar cerita" di gerak parabola) harus tetap jalan.
5. Matikan server lokal lalu muat ulang sebagai uji offline yang lebih keras.
6. Naikkan `CACHE_VERSION` di `sw.js` (mis. `physic-v3`), muat ulang saat online, dan pastikan cache `physic-v2` terhapus.
7. Lighthouse atau panel Manifest: manifest valid dan bisa di-install.

- [ ] Selesai dan lolos (tanggal dan browser: ______________________)

## 3. Uji perangkat

- [ ] Satu ponsel nyata (Android dan/atau iOS 16.4+): buka lewat alamat web, pasang ke layar utama, uji offline.
- [ ] Lebar 375 px: satu kolom tanpa scroll horizontal. (Sudah dicek di panel browser pada 2026-11-26 untuk gravitasi dan gerak parabola: `scrollWidth` 375. Ulangi di perangkat nyata, termasuk rumus panjang di bagian penjelasan.)
- [ ] `prefers-reduced-motion` diaktifkan di sistem: "Putar cerita" tidak berjalan sendiri dan tidak ada animasi denyut; geser waktu tetap bekerja. (Sudah dicek lewat `ctx.reduceMotion`; ulangi dengan pengaturan sistem sungguhan.)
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

### 4b. Gerak parabola (diperiksa 2026-11-26)

Cara menjalankan: `const p = await import('/core/physics/projectile.js')` di konsol, dengan g Bumi 9,799 m/s² dan Bulan 1,623 m/s² dari `surfaceGravity`. `h₀` = 0 kecuali disebut.

| Pemeriksaan | Hasil yang diharapkan |
|---|---|
| Bumi, θ = 40°, v₀ = 20 m/s | T = 2,62 s; H = 8,43 m; R = 40,2 m |
| Bumi, v₀ = 20 m/s, θ = 45° | R = 40,8 m (jangkauan terjauh) |
| Bumi, θ = 30° dan 60° | R sama (35,35 m) |
| Bulan, θ = 40°, v₀ = 20 m/s | T = 15,84 s; H = 50,9 m; R = 243 m; terjauh pada 45° = 246,5 m |
| Jupiter, θ = 40°, v₀ = 20 m/s | T = 1,04 s; R = 15,9 m; layar menulis "pada 1×: diperlambat 1,9×" |
| Bumi, v₀ = 20 m/s, h₀ = 10 m | T = 3,25 s; H = 18,43 m; R = 49,82 m; θopt = 39,33°; Ropt = 49,83 m |
| Bumi, v₀ = 20 m/s, h₀ = 10 m | kecepatan mendarat 24,41 m/s (sama untuk semua sudut); sudut mendarat 51,13° untuk θ = 40° |
| h₀ = 0 | θopt = 45,00° dan selisih jangkauan 0 pada θ = 45° |
| `stateAt(…, t)` | t dijepit ke 0..T; `y` = 0 tepat di T; `trajectoryY` di x = R memberi 0 |
| Masukan tidak valid (v₀ ≤ 0, sudut 0 atau 90, g ≤ 0, h₀ < 0, NaN, Infinity) | melempar `RangeError` |
| Penggeser waktu | posisi bola dan kedua bayangan sama dengan rumus (selisih < 0,00001 piksel); nilai di luar 0–1 dijepit; menggeser saat berjalan menjeda dulu |
| Kecepatan putar 0,25× / 0,5× / 1× / 2× | waktu fisika per 600 ms nyata: 0,15 / 0,30 / 0,60 / 1,21 s |
| Tanda stroboscopic | selang 1, 2, atau 5 × 10ᵏ s; 9–14 tanda (termasuk tendangan) untuk T dari 0,03 sampai 40 s; jarak horizontal sama, jarak vertikal mengecil ke puncak lalu membesar |
| Skala panggung | satu skala seragam untuk lapangan dan kedua penggaris; sudut yang tergambar 39,94° untuk θ = 40°; semua lintasan dan lintasan bayangan di dalam lapangan pada 72 kombinasi ekstrem |
| "Putar cerita" | empat fase berurutan dengan keterangan (1 tendangan, 2 vertikal, 3 horizontal, 4 gabungan) dan sorotan yang sesuai; waktu terbang tetap 0 di fase 1 lalu 0 sampai T di fase 2–4; selesai di 100% |
| Penggeser waktu (aksesibilitas) | langkah tombol panah 0,5%; pembaca layar mendengar "50% dari putaran" |
| Panah kecepatan, v₀ = 5 m/s dan h₀ = 50 m | panjang panah vy tidak melebihi 36 px (skala memakai kecepatan terbesar saat mendarat) |
| Catatan hambatan udara | di Bulan: "hampir tanpa udara… mendekati kenyataan"; di benda lain: tendangan sungguhan jatuh lebih dekat, bisa jauh lebih dekat pada kecepatan tinggi |
| Ganti tingkat atau geser slider saat cerita berjalan | cerita berhenti, keterangan hilang, tepat satu timeline GSAP tersisa |
| Panah kecepatan (Menengah, Lanjut) | panjang vₓ tetap (27,6 px pada 40°/20 m/s); vy mengecil sampai 0 di puncak lalu berbalik |

## 5. Perintah verifikasi

- **Cek URL eksternal** (hasil yang diharapkan: tidak ada keluaran. Baris `http://www.w3.org/2000/svg` di berkas adegan dikecualikan; `vendor/gsap/` dan `vendor/web-llm/` dikecualikan karena berisi URL di banner, komentar, dan alamat model; isi `vendor/web-llm/` yang relevan dicatat di `vendor/web-llm/NOTICE.md`):
  ```bash
  grep -rEn "https?://" --include='*.html' --include='*.css' --include='*.js' --include='*.webmanifest' . | grep -Ev '^(\./)?(docs|\.superpowers|vendor/gsap|vendor/web-llm)/' | grep -v "SVG_NS = 'http://www.w3.org/2000/svg'"
  ```
- **Pemeriksaan GSAP tidak memanggil jaringan** (hasil yang diharapkan: tidak ada keluaran; jalankan ulang setiap kali `gsap.min.js` diganti):
  ```bash
  grep -oE "fetch\(|XMLHttpRequest|sendBeacon|WebSocket|importScripts" vendor/gsap/gsap.min.js
  ```
- **Daftar cache vs file di disk:** setiap file di `core/`, `modules/`, `icons/`, `vendor/`, ditambah `index.html` dan `manifest.webmanifest`, harus ada di `PRECACHE` pada `sw.js`, dan sebaliknya (saat ini 43 entri).

## 6. Setiap kali file berubah

Naikkan `CACHE_VERSION` di `sw.js` dan perbarui `PRECACHE` bila ada file baru atau dihapus. Kalau lupa, pengunjung lama tetap melihat versi lama.
