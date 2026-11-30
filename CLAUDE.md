<!-- DRAFT: menunggu review dan persetujuan Yopi. Item bertanda [USULAN] belum diputuskan. -->

# Physic: Web Belajar Fisika (Offline)

## Tujuan
Web interaktif untuk belajar fisika dengan fokus pada **visualisasi yang mudah dipahami**. Pelajar bisa mengubah variabel (massa, jarak, dll.) lalu melihat efeknya langsung. Modul pertama: **hukum gravitasi**. Modul fisika lain akan ditambahkan satu per satu, jadi arsitekturnya harus **scalable**.

## Pengguna
Pelajar SMP sampai mahasiswa. Satu halaman yang sama dengan **pilihan tingkat** (Dasar / Menengah / Lanjut) yang mengatur kedalaman materi, slider yang tampil, dan rumus yang ditampilkan.

## Aturan kerja (penting)
- **Jangan mulai membuat kode, scaffolding, atau menginstal dependency sebelum Yopi secara eksplisit bilang "mulai".** Diskusi, desain, dan penyusunan dokumen ini boleh.
- Ikuti aturan organisasi Farmacare. Project ini hanya berisi konten edukasi, tidak ada data pasien, pelanggan, atau rahasia. Jangan pernah membaca atau menulis file secret (`.env`, key, credentials).
- Balas dalam bahasa yang dipakai Yopi (Bahasa Indonesia atau Inggris), singkat dan praktis.
- Kode, komentar, dan commit message ditulis dalam **bahasa Inggris**. Teks yang dibaca pelajar (UI dan penjelasan materi) dalam **Bahasa Indonesia**.

## Keputusan yang sudah diambil
- **Akses:** pelajar membuka lewat alamat web, bukan file lokal. Setelah kunjungan pertama, web harus bisa dipakai penuh **offline** sebagai **PWA** (service worker + manifest).
- **Stack:** **Next.js 16 (App Router) + React 19 + TypeScript strict**, diekspor statis (`output: 'export'`, hasil build di `out/`, tanpa server). Migrasi dari HTML/JS murni dikerjakan atas permintaan Yopi (2026-11-27) dan sudah digabung ke `main`; versi lama ada di riwayat git sebelum commit `e680f5a`. Fisika murni (`src/core/physics/`) dan adegan SVG (`src/modules/*/scenes/`) tetap TypeScript imperatif biasa tanpa React supaya animasi dan hasil verifikasi tidak berubah; React dipakai untuk halaman, slider, panggung, rumus, dan penjelasan. Asisten AI tetap Web Component TypeScript (`phys-assistant`). Build: `npm run build` (menjalankan `next build` lalu `scripts/generate-sw.mjs` yang membuat `out/sw.js` dengan daftar cache otomatis). Versi paket dipatok persis di `package.json`. Satu pengecualian dependensi: **GSAP 3.15.1 core**, disimpan lokal di `public/vendor/gsap/` untuk timeline modul gerak parabola (lisensi "Standard No Charge", lihat `public/vendor/gsap/NOTICE.md`; keputusan Yopi 2026-11-26). Posisi benda tetap dihitung dari rumus, bukan dari easing GSAP.
- **Pembagian tugas:** JavaScript menghitung fisika, CSS/SVG menampilkan dan menganimasikan (nilai dikirim lewat variabel CSS). Canvas 2D hanya dipakai di modul yang memang butuh (misalnya orbit banyak benda).
- **Layout halaman simulasi (pilihan A):** panggung simulasi di kiri, panel slider di kanan, rumus hidup di bawah, dan pemilih tingkat di atas. Layout ini jadi komponen bersama yang dipakai semua modul.
- **Pembuat:** footer semua halaman memuat nama pembuat dan tautan LinkedIn dan GitHub (`src/core/author.ts`, `src/components/SiteFooter.tsx`). Hanya tautan yang dibuka saat diklik; situs tidak membuat request ke sana.
- **Tanpa CDN:** semua library, font, dan aset disimpan lokal (`public/vendor/`). Tidak ada API eksternal.
- **Satu pengecualian jaringan (disetujui Yopi 2026-11-26):** asisten AI (WebLLM 0.2.89, disimpan lokal di `public/vendor/web-llm/`, dimuat hanya setelah pengguna menekan "Aktifkan Asisten") mengunduh model dari `huggingface.co` dan model-lib dari `raw.githubusercontent.com`. Tidak ada request keluar lain, tidak ada analytics, riwayat chat hanya di memori; `localStorage` hanya menyimpan satu penanda boolean "model pernah termuat". Nama model hanya ada di `core/assistant/config.js`. Lihat `docs/specs/2026-11-26-ai-assistant-design.md`.

## Struktur proyek
```
src/
  app/            halaman Next.js: layout, beranda, /modules/[id], token desain dan gaya (tokens.css, base.css, sim.css)
  components/     komponen React: SimPage, Stage, SliderControl, LevelSwitch, FormulaPanel, Lesson, SupportGate, PwaClient
  core/           dipakai semua modul
    types.ts      tipe bersama (Scene, Readout, Slider, ModuleManifest...)
    physics/      fungsi hitung murni dan konstanta
    assistant/    asisten AI: widget, pencarian materi, prompt, mesin WebLLM, konfigurasi
    sim-clock.ts, sim-controller.ts, manifest.ts, registry.ts, ...
  modules/<id>/   manifest.ts dan scenes/ untuk tiap modul (gravity, projectile, fluid-statics, fluid-dynamics, newton,
                  energy, waves, electrostatics, quantum, magnetism, sound)
public/           aset statis: icons/, manifest.webmanifest, vendor/ (gsap, web-llm), assistant/engine.worker.js
scripts/          sw.template.js dan generate-sw.mjs (service worker dibuat saat build)
docs/             desain, rencana, daftar periksa rilis
```
- Tiap modul punya **manifest** (judul, slider per tingkat, rumus). Menambah modul = menambah satu folder di `src/modules/` dan satu entri di `src/core/registry.ts`, tanpa menyentuh modul lain (service worker dan daftar cache dibuat otomatis oleh build).
- Logika fisika dipisah dari kode tampilan agar mudah diverifikasi.

## Standar teknis
- Satuan SI konsisten (m, kg, s, N). Tampilkan satuan di setiap angka.
- Rumus dan konstanta (G, g, massa bumi, dll.) harus akurat dan mencantumkan sumbernya. Jika ragu, tanyakan, jangan menebak.
- **Tidak ada unit test otomatis** (keputusan Yopi, 2026-11-25). Verifikasi manual per tugas di browser dengan tabel nilai acuan fisika di `docs/release-checklist.md`, dan pemeriksa fisika manusia sebelum rilis publik.
- Pilih perubahan yang aman dan mudah dibatalkan.

## Belum diputuskan
- Hosting (PWA butuh HTTPS): GitHub Pages (gratis; pilihan Yopi 2026-11-30, bukan Vercel) dengan domain `fisika.online` (repo `YopiRagil/physics-learning`, harus publik di paket GitHub Free; panduan di `docs/deployment.md`), menunggu langkah akun, DNS, dan deploy yang dilakukan Yopi sendiri. Situs ini untuk belajar semua orang dan tidak dikomersialkan. Situs `noindex` sampai pemeriksa fisika menyetujui. Ini bukan produk atau sistem Farmacare kecuali diputuskan lain.
- Gaya visual (warna, tema) dan library rumus matematika (diserahkan ke pembuat).
- Siapa yang memeriksa ketepatan fisika dan teks pelajaran sebelum rilis publik (wajib, harus dinamai Yopi).
- Isi per tingkat modul gravitasi, isi belajar, dan browser minimal sudah diputuskan di `docs/specs/2026-11-25-physic-gravity-design.md`.

## Non-goal
- Bukan produk Farmacare, tidak terhubung ke sistem atau database Farmacare.
- Tidak ada akun pengguna, backend, atau pengumpulan data pelajar. [USULAN]
- Belum mencakup topik fisika selain gravitasi, gerak parabola, fluida statis, fluida dinamis, hukum Newton, kerja dan energi, gelombang, listrik statis, fisika kuantum awal, medan magnet dan induksi, dan bunyi dan gelombang berdiri.

## Status
Sebelas modul selesai (2026-11-27): hukum gravitasi, gerak parabola, fluida statis (spec `docs/specs/2026-11-26-fluid-statics-design.md`), fluida dinamis (spec `docs/specs/2026-11-26-fluid-dynamics-design.md`), hukum Newton (spec `docs/specs/2026-11-27-newton-design.md`), kerja dan energi (spec `docs/specs/2026-11-27-energy-design.md`), gelombang (spec `docs/specs/2026-11-27-waves-design.md`), listrik statis (spec `docs/specs/2026-11-27-electrostatics-design.md`), fisika kuantum awal (spec `docs/specs/2026-11-27-quantum-design.md`), medan magnet dan induksi (spec `docs/specs/2026-11-27-magnetism-design.md`), dan bunyi dan gelombang berdiri (spec `docs/specs/2026-11-27-sound-design.md`), masing-masing tiga tingkat, di atas kerangka bersama dan PWA, ditambah widget asisten AI lokal (WebLLM). Belum dirilis. Menunggu: pemeriksa fisika (juga untuk jawaban asisten), uji service worker, offline, dan model asli di browser sendiri (lihat `docs/release-checklist.md`), verifikasi lisensi model, dan keputusan hosting. Repo git lokal ada. Cabang `main` kini berisi hasil migrasi ke Next.js + TypeScript (2026-11-27; versi HTML/JS murni ada di riwayat git sebelum commit `e680f5a`): `tsc` strict 0 error, `next build` berhasil, 391 kombinasi slider di 33 adegan menghasilkan readout dan SVG identik dengan versi lama, 33 halaman diuji di browser; belum diuji: service worker dan offline sungguhan di browser sendiri. Sudah di-push ke GitHub oleh Yopi (2026-11-30); deploy ke `fisika.online` lewat GitHub Pages disiapkan di `docs/deployment.md` tetapi belum dijalankan. Commit lokal per tahap diizinkan Yopi; push dilakukan Yopi sendiri atau atas permintaan eksplisit.
