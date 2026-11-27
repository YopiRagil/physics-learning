# Physic

Web belajar fisika offline (PWA). Pelajar mengubah variabel dan melihat langsung akibatnya. Modul saat ini: hukum gravitasi, gerak parabola (tendangan bola), dan fluida statis (terapung, tekanan, hukum Pascal, gaya apung), fluida dinamis (kontinuitas, Bernoulli, Torricelli), Hukum Newton (gaya, gesekan, dua benda bertali), kerja dan energi (kekekalan energi, teorema kerja-energi, pegas), gelombang (gelombang berjalan, interferensi, celah ganda), listrik statis (gaya Coulomb, medan listrik, elektron dalam medan), fisika kuantum awal (efek fotolistrik, atom hidrogen model Bohr, gelombang materi), medan magnet dan induksi (gaya Lorentz, generator, batang pada rel), dan bunyi dan gelombang berdiri (bunyi longitudinal, dawai, pipa organa), masing-masing dalam tiga tingkat (Dasar, Menengah, Lanjut).

HTML + CSS + JavaScript murni dengan ES modules dan Web Components. Tanpa framework dan tanpa build step. Dua dependensi, keduanya disimpan lokal di `vendor/`: GSAP 3.15.1 core (timeline gerak parabola, `vendor/gsap/NOTICE.md`) dan WebLLM 0.2.89 (asisten AI, `vendor/web-llm/NOTICE.md`).

## Asisten AI (opsional, berjalan di browser)

Tombol mengambang "Asisten" di kanan bawah semua halaman membuka chat dengan asisten pemandu belajar. Model AI berjalan **sepenuhnya di browser pengguna** lewat WebGPU: tanpa server, tanpa API key, tanpa analytics, riwayat chat hanya di memori.

- **Opt-in:** tidak ada yang diunduh sebelum pengguna menekan "Aktifkan Asisten". Setelah itu browser mengunduh model (sekitar 0,9 GB, sekali) dari `huggingface.co` dan model-lib dari `raw.githubusercontent.com`; keduanya disimpan di cache browser sehingga asisten juga jalan offline. Ini satu-satunya request keluar.
- **Jawaban dari materi:** indeks dibangun saat runtime dari semua `manifest.js` (pencarian kata kunci sederhana, `core/assistant/knowledge.js`). Asisten tahu modul, tingkat, dan nilai slider yang sedang dibuka lewat event `phys-context` dari `<phys-sim-page>` (`detail = { moduleId, title, level, values }`).
- **Mengganti model:** ubah `MODEL_ID` (dan `MODEL_LABEL`, `APPROX_DOWNLOAD_TEXT`) di `core/assistant/config.js`. Id harus ada di daftar bawaan WebLLM versi yang disimpan. Mengganti versi WebLLM: lihat `vendor/web-llm/NOTICE.md`, lalu samakan `WEBLLM_VERSION` dan nama cache di `sw.js`.
- **Tanpa WebGPU atau gagal memuat:** panel menampilkan penyebab dan panduan tanpa AI (daftar modul dan tingkat).
- **Tautan ke tingkat:** halaman modul membuka tingkat dari URL, mis. `modules/projectile/#lanjut`. Memilih tingkat dengan pemilih di halaman juga memperbarui `#tingkat` di URL (tanpa menambah riwayat browser), sehingga tautan ke tingkat yang sama tetap bekerja dan muat ulang tidak melompat ke tingkat lain. Tautan dari asisten ke modul yang sedang dibuka hanya mengganti tingkat, tanpa memuat ulang halaman.
- Aturan dan alasan lengkap: `docs/specs/2026-11-26-ai-assistant-design.md`. Aturan kerja dan keputusan desain ada di [CLAUDE.md](CLAUDE.md) dan [docs/specs](docs/specs/2026-11-25-physic-gravity-design.md).

## Menjalankan

ES modules dan service worker tidak jalan dari `file://`, jadi pakai server statis:

```bash
npm start
```

Lalu buka `http://localhost:8080/`. `npm start` hanya menjalankan `python3 -m http.server 8080 --bind 127.0.0.1` (lihat `package.json`); tidak ada dependensi untuk di-install dan tidak ada build step. Tanpa npm, jalankan perintah itu langsung.

Saat mengembangkan dengan service worker aktif, browser bisa menyajikan file lama dari cache. Di DevTools → Application → Service Workers centang **Update on reload**, atau naikkan `CACHE_VERSION` di `sw.js`.

## Memverifikasi

Tidak ada unit test otomatis. Pakai [docs/release-checklist.md](docs/release-checklist.md): tabel nilai acuan fisika, perintah cek URL eksternal, dan langkah uji offline.

## Struktur

```
index.html            daftar modul
manifest.webmanifest  sw.js   PWA
core/                 dipakai semua modul
  components/         slider, panggung, rumus, pemilih tingkat, halaman simulasi
  physics/            fungsi hitung murni dan konstanta (gravity.js, projectile.js, fluid.js, flow.js, newton.js, energy.js, waves.js, electric.js, quantum.js, magnetism.js, sound.js)
  assistant/          asisten AI: widget, pencarian materi, prompt, mesin WebLLM, konfigurasi
  styles/             token desain dan gaya dasar
modules/gravity/      manifest, halaman, dan adegan per tingkat
modules/projectile/   gerak parabola: manifest, halaman, timing, pemuat GSAP, adegan tendangan
modules/fluid-statics/ fluida statis: manifest, halaman, tiga adegan SVG statis (float, pressure, cube-forces) dan view.js
modules/electrostatics/ listrik statis: manifest, halaman, hukum Coulomb (coulomb), medan dua muatan (field), dan berkas elektron dalam pelat (beam)
modules/sound/         bunyi dan gelombang berdiri: manifest, halaman, bunyi longitudinal (longitudinal), dawai (string), dan pipa organa (pipe)
modules/magnetism/     medan magnet dan induksi: manifest, halaman, gaya Lorentz (lorentz), generator (generator), dan batang pada rel (rod)
modules/quantum/       fisika kuantum awal: manifest, halaman, efek fotolistrik (photoelectric), atom hidrogen (hydrogen), dan celah ganda elektron (matter-wave)
modules/waves/         gelombang: manifest, halaman, gelombang berjalan (travelling), superposisi (superposition), dan celah ganda (double-slit)
modules/energy/        kerja dan energi: manifest, halaman, adegan luncuran (slide), kerja dan gesekan (work), dan pegas (spring)
modules/newton/        hukum Newton: manifest, halaman, adegan dorong (push), gesekan di bidang miring (friction), dan dua benda bertali (atwood)
modules/fluid-dynamics/ fluida dinamis: manifest, halaman, pipa dengan titik air (pipe.js, continuity.js, bernoulli.js) dan tangki berlubang (jet.js)
vendor/gsap/          GSAP core lokal + NOTICE.md
vendor/web-llm/       WebLLM 0.2.89 lokal + LICENSE + NOTICE.md
icons/                ikon PWA
docs/                 desain, rencana, daftar periksa rilis
```

## Menambah modul

1. Buat folder `modules/<id>/` berisi `index.html` (salin dari `modules/gravity/index.html` dan ubah judul), `manifest.js`, dan `scenes/`.
2. `manifest.js` mengekspor satu objek: `id`, `title`, `summary`, dan `levels` dengan tiga kunci `dasar`, `menengah`, `lanjut`. Tiap tingkat berisi `reviewed` (mulai dengan `false`), `scene`, `sliders`, `tryThis`, dan `explanation` (paragraf pendek) atau `lesson` (bagian rinci: `{ heading, body[], formulas[]? }`, rumus berupa HTML tepercaya). Opsional: `animated: false` untuk adegan statis dan `timeline: true` untuk menampilkan penggeser waktu, pilihan kecepatan, dan tombol "Putar cerita". Skemanya divalidasi oleh `core/manifest.js` dan galat akan menyebut field yang salah.
3. Setiap adegan mengekspor `createScene(host, ctx)` (boleh `async`; `ctx = { reduceMotion, level }`) yang mengembalikan `{ update(values), tick(dt), reset(), destroy() }`, ditambah opsional `seek(fraction)` dan `startStory()` untuk adegan dengan timeline. `update`, `tick`, dan `seek` mengembalikan `{ formulaHtml, items, note?, done?, progress?, autoplay? }`. Kontraknya dijelaskan di komentar `core/sim-controller.js`. Contoh adegan dengan timeline GSAP: `modules/projectile/scenes/`. GSAP dimuat lewat `modules/projectile/gsap-loader.js` (tag skrip biasa, bukan `import`).
4. Tambahkan satu entri di `core/registry.js`.
5. Tambahkan semua file baru ke `PRECACHE` di `sw.js` dan naikkan `CACHE_VERSION`.
6. Jalankan verifikasi manual dan tambahkan nilai acuan modul baru ke `docs/release-checklist.md`.
