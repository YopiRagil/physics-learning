# Physic

Web belajar fisika offline (PWA). Pelajar mengubah variabel dan melihat langsung akibatnya. Modul pertama: hukum gravitasi, dalam tiga tingkat (Dasar, Menengah, Lanjut).

HTML + CSS + JavaScript murni dengan ES modules dan Web Components. Tanpa framework, tanpa build step, tanpa dependency. Aturan kerja dan keputusan desain ada di [CLAUDE.md](CLAUDE.md) dan [docs/specs](docs/specs/2026-11-25-physic-gravity-design.md).

## Menjalankan

ES modules dan service worker tidak jalan dari `file://`, jadi pakai server statis:

```bash
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080/`.

Saat mengembangkan dengan service worker aktif, browser bisa menyajikan file lama dari cache. Di DevTools → Application → Service Workers centang **Update on reload**, atau naikkan `CACHE_VERSION` di `sw.js`.

## Memverifikasi

Tidak ada unit test otomatis. Pakai [docs/release-checklist.md](docs/release-checklist.md): tabel nilai acuan fisika, perintah cek URL eksternal, dan langkah uji offline.

## Struktur

```
index.html            daftar modul
manifest.webmanifest  sw.js   PWA
core/                 dipakai semua modul
  components/         slider, panggung, rumus, pemilih tingkat, halaman simulasi
  physics/            fungsi hitung murni dan konstanta
  styles/             token desain dan gaya dasar
modules/gravity/      manifest, halaman, dan adegan per tingkat
icons/                ikon PWA
docs/                 desain, rencana, daftar periksa rilis
```

## Menambah modul

1. Buat folder `modules/<id>/` berisi `index.html` (salin dari `modules/gravity/index.html` dan ubah judul), `manifest.js`, dan `scenes/`.
2. `manifest.js` mengekspor satu objek: `id`, `title`, `summary`, dan `levels` dengan tiga kunci `dasar`, `menengah`, `lanjut`. Tiap tingkat berisi `reviewed` (mulai dengan `false`), `scene`, `sliders`, `explanation`, `tryThis`, dan opsional `animated: false` untuk adegan statis. Skemanya divalidasi oleh `core/manifest.js` dan galat akan menyebut field yang salah.
3. Setiap adegan mengekspor `createScene(host, ctx)` yang mengembalikan `{ update(values), tick(dt), reset(), destroy() }`. `update` dan `tick` mengembalikan `{ formulaHtml, items, note?, done? }`. Kontraknya dijelaskan di komentar `core/sim-controller.js`.
4. Tambahkan satu entri di `core/registry.js`.
5. Tambahkan semua file baru ke `PRECACHE` di `sw.js` dan naikkan `CACHE_VERSION`.
6. Jalankan verifikasi manual dan tambahkan nilai acuan modul baru ke `docs/release-checklist.md`.
