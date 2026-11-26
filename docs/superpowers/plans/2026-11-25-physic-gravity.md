# Physic: Fondasi + Modul Gravitasi — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun web belajar fisika offline (PWA) dengan kerangka yang bisa menampung banyak modul, plus modul pertama: hukum gravitasi dalam tiga tingkat (Dasar, Menengah, Lanjut).

**Architecture:** JavaScript murni (ES modules) menghitung fisika lewat fungsi murni. Kerangka halaman (layout A) dibuat dari Web Components dan dipakai semua modul. Tiap modul = satu folder berisi manifest + adegan per tingkat; adegan menulis hasil ke variabel CSS/SVG. Service worker meng-cache semua file agar bisa offline.

**Tech Stack:** HTML, CSS, JavaScript ES modules, Web Components, SVG, service worker. Tanpa framework, tanpa build step, tanpa Node/npm, dan **tanpa unit test otomatis** (keputusan Yopi). Verifikasi dilakukan manual di browser lewat server statis lokal (`python3 -m http.server 8080`).

**Spec:** `docs/specs/2026-11-25-physic-gravity-design.md`. Baca juga `CLAUDE.md` di root sebelum bekerja.

## Global Constraints
- Offline penuh setelah kunjungan pertama; tanpa CDN, font eksternal, atau API eksternal; library disimpan lokal di `vendor/`.
- Akses lewat alamat web (HTTPS) sebagai PWA (service worker + manifest), bukan `file://`.
- HTML + CSS + JavaScript murni dengan ES modules dan Web Components; tanpa framework dan tanpa build step.
- Teks untuk pelajar dalam Bahasa Indonesia; kode, komentar, dan commit message dalam bahasa Inggris.
- Satuan SI konsisten dan tampil di samping angka; konstanta mencantumkan sumber (nama sumber saja, jangan URL); jangan menebak angka.
- **Tidak ada unit test otomatis.** Gantinya: tiap tugas punya langkah verifikasi manual dengan hasil yang diharapkan, dan tabel nilai acuan fisika di `docs/release-checklist.md` (Task 9).
- Browser minimal sekitar 2023 ke atas (Chrome, Edge, Samsung Internet, Safari iOS 16.4+, Firefox terbaru); perangkat lama melihat pesan ramah menyarankan memperbarui browser; tanpa jalur tampilan cadangan.
- Layout A: panggung kiri, panel slider kanan, rumus hidup bawah, pemilih tingkat atas.
- Tidak ada akun, backend, atau pengumpulan data pelajar. Bukan produk Farmacare; jangan membaca atau menulis file secret.
- Rilis publik diblokir sampai pemeriksa fisika dinamai Yopi dan semua teks bertanda sudah diperiksa.
- Langkah commit (termasuk `git init`) dijalankan hanya setelah Yopi mengizinkan.

## Perintah verifikasi bersama
- **Server lokal:** `python3 -m http.server 8080`, lalu buka `http://localhost:8080/`.
- **Cek URL eksternal** (hasil yang diharapkan: hanya `http://www.w3.org/2000/svg`):
  `grep -rEn "https?://" --include=*.html --include=*.css --include=*.js --include=*.webmanifest . | grep -v "^./docs/"`

## Review Focus
Kondisi yang tidak disebut spec tapi paling mungkin merusak, dan perilaku yang wajar. Tiap baris punya langkah verifikasi manual di tugas yang tertera:
1. Jarak nol atau minimum di slider, atau `0` diketik di kolom angka: tidak ada Infinity/NaN; nilai dijepit ke minimum (Task 4, 6).
2. Orbit dengan kecepatan awal 0: benda jatuh dan menabrak permukaan; simulasi berhenti dengan catatan "Menabrak permukaan" (Task 7).
3. Kecepatan awal sama dengan kecepatan lepas atau lebih: lintasan keluar panggung tanpa crash; catatan "Lepas dari gravitasi" (Task 7).
4. Pindah tingkat saat simulasi berjalan: jam berhenti, adegan lama dibuang, slider kembali ke nilai awal, tidak ada frame basi (Task 4).
5. Kolom angka diisi kosong, huruf, atau di luar rentang: nilai kembali ke nilai valid terakhir atau dijepit ke batas (Task 4).

## Peta file
```
.gitignore
index.html                      daftar modul, pesan browser tidak didukung
manifest.webmanifest, sw.js     PWA
core/levels.js manifest.js registry.js support.js sim-clock.js sim-controller.js register-sw.js
core/physics/constants.js gravity.js
core/components/normalize-value.js phys-slider.js phys-formula.js phys-level-switch.js phys-stage.js phys-sim-page.js
core/styles/tokens.css base.css
modules/gravity/manifest.js index.html scenes/free-fall.js force-pair.js orbit.js
docs/release-checklist.md       tabel nilai acuan + daftar periksa rilis
```

---

### Task 1: Kerangka proyek dan server lokal
**Files:** Create `.gitignore`, `index.html` (placeholder sementara)
**Interfaces:** Produces: cara menjalankan lokal (server statis) dan perintah cek URL eksternal di atas.

- [ ] **Step 1:** Jalankan `python3 --version`. Jika tidak ada, pakai server statis lain dan catat perintahnya di bagian "Perintah verifikasi bersama".
- [ ] **Step 2:** Buat `.gitignore` (`.DS_Store`, `.superpowers`) dan `index.html` placeholder berisi satu judul.
- [ ] **Step 3: Verifikasi:** jalankan server lokal; `http://localhost:8080/` menampilkan judul. Jalankan perintah cek URL eksternal; hasil kosong (placeholder belum memuat apa pun).
- [ ] **Step 4: Commit** `chore: scaffold project` (setelah izin Yopi, termasuk `git init`).

### Task 2: Fungsi fisika murni
**Files:** Create `core/physics/constants.js`, `core/physics/gravity.js`
**Interfaces:** Produces:
- `G: number` (CODATA, sebutkan edisi), `BODIES: Record<'bumi'|'bulan'|'mars'|'jupiter', {id, name, mass, radius, source}>` (SI; nilai dari NASA Planetary Fact Sheet; **cari dan cantumkan sumbernya, jangan menebak**).
- `gravitationalForce(m1, m2, r): number` (N); `surfaceGravity(mass, radius): number` (m/s²); `fallenDistance(height, g, t): number` (dijepit ke `height`); `freeFallTime(height, g): number`; `potentialEnergy(M, m, r): number` (J, negatif); `escapeVelocity(M, r)`; `circularVelocity(M, r)`; `orbitalPeriod(a, M)`; `orbitType(M, r, v): 'lingkaran'|'elips'|'lepas'` (toleransi relatif 1e-3 untuk lingkaran; energi ≥ 0 berarti `lepas`); `stepOrbit({x,y,vx,vy}, M, dt): {x,y,vx,vy}` (velocity Verlet).
- Semua melempar `RangeError` untuk massa ≤ 0, jarak ≤ 0, atau argumen bukan angka hingga.

- [ ] **Step 1:** Implementasikan sesuai signature; sumber konstanta ditulis sebagai teks di properti `source`.
- [ ] **Step 2: Verifikasi di konsol browser** (server lokal berjalan; di konsol jalankan `const m = await import('/core/physics/gravity.js')` dan `const c = await import('/core/physics/constants.js')`). Hasil yang diharapkan:
  - `m.gravitationalForce(1,1,1) === c.G`; `gravitationalForce(1,1,2)` tepat `c.G / 4`.
  - `m.surfaceGravity(c.BODIES.bumi.mass, c.BODIES.bumi.radius)` antara 9,75 dan 9,85; Mars lebih kecil dari Bumi dan lebih besar dari Bulan.
  - `m.escapeVelocity` Bumi antara 11.140 dan 11.240 m/s; `escapeVelocity(M,r) / circularVelocity(M,r)` ≈ 1,41421.
  - `m.fallenDistance(20, 9.8, 100) === 20`.
  - `m.orbitType(M, r, circularVelocity)` → `'lingkaran'`; 0,8× → `'elips'`; `escapeVelocity` → `'lepas'`.
  - `m.gravitationalForce(1,1,0)`, `(0,1,1)`, `(1,1,NaN)` melempar `RangeError`.
  - `stepOrbit` untuk orbit lingkaran Bumi, 2000 langkah selama 1 periode: jarak dari pusat tetap dalam 0,1% dari jarak awal.
- [ ] **Step 3: Commit** `feat: add pure gravity physics functions`.

### Task 3: Logika inti non-tampilan
**Files:** Create `core/levels.js`, `core/manifest.js`, `core/registry.js`, `core/support.js`, `core/sim-clock.js`, `core/components/normalize-value.js`, `core/sim-controller.js`
**Interfaces:** Consumes: tidak ada. Produces:
- `LEVELS = ['dasar','menengah','lanjut']`, `isLevel(x): boolean`.
- Bentuk manifest: `{ id, title, summary, levels: { [level]: { reviewed: boolean, sliders: Slider[], scene: string (path relatif ke modul adegan), explanation: string[], tryThis: string[] } } }`; `Slider = {id,label,unit,kind:'range',min,max,step,default} | {id,label,kind:'choice',options:{value,label}[],default}`.
- `validateManifest(manifest): manifest` — melempar `Error` dengan path field yang salah (kunci tingkat tak dikenal, tingkat hilang, `default` di luar rentang atau bukan salah satu opsi, `id` slider kembar, `min >= max`, `choice` tanpa opsi).
- `MODULES: {id, title, summary, manifestPath}[]` di `registry.js` (awalnya satu entri `gravity`).
- `isSupported(win): boolean` — butuh `win.customElements`, `win.CSS.registerProperty`, `'serviceWorker' in win.navigator`.
- `createClock({ onFrame(dt), onReset(), requestFrame, cancelFrame, now, maxDt = 0.05 }): { start(), pause(), reset(), readonly running }` — `dt` dalam detik, dijepit ke `maxDt`; `start` dua kali tidak menggandakan loop; `reset` menjeda lalu memanggil `onReset` sekali.
- `normalizeValue(raw: string|number, {min,max,step}, fallback: number): number` — bukan angka hingga → `fallback`; di luar rentang → dijepit; dibulatkan ke kelipatan `step` dari `min`.
- `createController({ manifest, mountScene(level, sceneUrl): Promise<Scene>, clock, onReadout(readout), onLevelChange(level, sliders, values) }): { setLevel(level): Promise<void>, setValue(id, raw): void, run(), pause(), reset(), readonly values, readonly level }`. `setLevel` mengembalikan `values` ke `default`, menjeda jam dan men-`destroy` adegan lama sebelum memasang yang baru; dua `setLevel` beruntun cepat hanya menyisakan adegan terakhir. Kontrak `Scene = { update(values): Readout, tick(dt): Readout, reset(): void, destroy(): void }`, `Readout = { formulaHtml: string, items: {label,value,unit}[], note?: string }`.

- [ ] **Step 1:** Implementasikan semua modul di atas sesuai signature (tanpa menyentuh DOM kecuali `support.js` yang hanya membaca objek `win`).
- [ ] **Step 2: Verifikasi di konsol browser:** `normalizeValue('', r, 5)` → 5; `('abc', r, 5)` → 5; `('0', {min:1,max:10,step:1}, 5)` → 1; `('999', ...)` → 10; `('2.4', {min:1,max:10,step:0.5}, 1)` → 2,5. `validateManifest` dengan manifest uji kecil: valid lolos; tiap kasus salah di atas melempar dengan pesan yang menyebut field-nya. `isSupported(window)` → `true` di browser modern; `isSupported({})` → `false`. Perilaku jam dan pengendali diverifikasi lewat UI di Task 4.
- [ ] **Step 3: Commit** `feat: add core logic (manifest, clock, controller)`.

### Task 4: Gaya dasar dan Web Components kerangka
**Files:** Create `core/styles/tokens.css`, `core/styles/base.css`, `core/components/phys-slider.js`, `phys-formula.js`, `phys-level-switch.js`, `phys-stage.js`, `phys-sim-page.js`, `modules/gravity/index.html`, `modules/gravity/manifest.js` (kerangka dulu); Modify `index.html`
**Interfaces:** Consumes: Task 3. Produces tag:
- `<phys-slider>` — atribut dari objek `Slider`; kolom angka + range tersinkron untuk `range`, kontrol pilihan (segmented/select) untuk `choice`; event `phys-change` `detail {id, value}`; memakai `normalizeValue`; bisa dioperasikan dengan keyboard (panah) dan punya label.
- `<phys-formula>` — properti `readout: Readout`.
- `<phys-level-switch level>` — event `phys-level` `detail {level}`.
- `<phys-stage>` — slot adegan + tombol Mulai, Jeda, Ulang; event `phys-run`, `phys-pause`, `phys-reset`.
- `<phys-sim-page manifest-src>` — memuat dan memvalidasi manifest, menyusun layout A, menghubungkan controller dan jam; menampilkan lencana "Draf belum diperiksa" selama `reviewed !== true`; di bawah 720px layout menjadi satu kolom (panggung, kontrol, rumus).

- [ ] **Step 1:** Tulis token desain (warna, spasi, radius, ukuran huruf; mode terang/gelap mengikuti `prefers-color-scheme`) dan `base.css`; hormati `prefers-reduced-motion` (animasi non-esensial mati).
- [ ] **Step 2:** Implementasikan lima komponen; `index.html` memuat `MODULES` dan menampilkan kartu modul; bila `isSupported(window)` salah, tampilkan pesan Bahasa Indonesia menyarankan memperbarui browser tanpa memuat modul.
- [ ] **Step 3:** Isi manifest kerangka dengan adegan sementara (kotak yang bergerak mengikuti satu slider) hanya untuk verifikasi; diganti di Task 5.
- [ ] **Step 4: Verifikasi di browser** dan centang satu per satu: kartu modul tampil; layout A terlihat; mengetik `0`, kosong, dan `abc` di kolom angka tidak menghasilkan NaN dan nilai kembali valid; slider bisa digerakkan dengan keyboard; Mulai/Jeda/Ulang bekerja; ganti tingkat saat simulasi berjalan menghentikan gerakan, adegan lama hilang, dan slider kembali ke nilai awal; lencana "Draf belum diperiksa" tampil; lebar 375px menjadi satu kolom tanpa scroll horizontal; konsol tanpa error. Jalankan perintah cek URL eksternal (hanya xmlns SVG).
- [ ] **Step 5: Commit** `feat: add shell components and module index`.

### Task 5: Modul gravitasi, tingkat Dasar (jatuh bebas)
**Files:** Create `modules/gravity/scenes/free-fall.js`; Modify `modules/gravity/manifest.js`
**Interfaces:** Consumes: Task 2, 3. Produces `export function computeFreeFall({body, height}): {g, time}` dan `createScene` sesuai kontrak `Scene`.
Slider Dasar: `body` (`choice`: `bumi`, `bulan`, `mars`, `jupiter`, default `bumi`); `height` (`range`, m, min 1, max 100, step 1, default 20). Rumus: hanya g.

- [ ] **Step 1:** Implementasikan adegan: dua bola (berat dan ringan) jatuh bersamaan dengan pengatur waktu terlihat, posisi dari `fallenDistance`; ketinggian digambar proporsional; saat selesai, `note` menjelaskan bahwa massa tidak memengaruhi kecepatan jatuh. Tulis draf `explanation` (1–3 paragraf) dan 2–3 `tryThis` dalam Bahasa Indonesia, `reviewed: false`.
- [ ] **Step 2: Verifikasi di browser:** Bumi dengan tinggi 20 m menampilkan waktu ≈ 2,02 s; Bulan lebih lama, Jupiter lebih singkat dari Bumi; kedua bola mendarat bersamaan; Ulang mengembalikan posisi; tinggi 1 m dan 100 m tampil tanpa kerusakan.
- [ ] **Step 3: Commit** `feat: add gravity module Dasar level (free fall)`.

### Task 6: Tingkat Menengah (gaya antar dua benda)
**Files:** Create `modules/gravity/scenes/force-pair.js`; Modify manifest
**Interfaces:** Produces `computeForcePair({m1, m2, r}): {force}` dan `createScene`. Slider (satuan skala, pilihan saya agar angka tidak ekstrem): `m1`, `m2` (×10²⁴ kg, min 1, max 100, step 1, default 6) dan `r` (×10⁸ m, min 1, max 10, step 0,5, default 4). Rumus: F = G·m₁·m₂ / r² dengan nilai berjalan; hasil dalam notasi ilmiah dengan satuan N.

- [ ] **Step 1:** Implementasikan adegan: dua planet dengan panah gaya; tebal panah skala log10(F) dalam batas tetap (pilihan saya karena F melintasi banyak orde besaran), nilai tepat tampil di angka; grafik SVG F terhadap r dengan penanda di `r` saat ini. Draf teks `reviewed: false`.
- [ ] **Step 2: Verifikasi di browser:** pada nilai awal F ≈ 1,5 × 10²² N (dikoreksi: nilai 10¹⁹ di versi awal rencana adalah salah hitung); menggandakan `r` membuat F tepat ¼ nilai sebelumnya; menggandakan m₁ menggandakan F; panah dan penanda grafik ikut bergerak; `r` di batas minimum dan `0` diketik di kolom jarak tetap stabil tanpa NaN atau Infinity.
- [ ] **Step 3: Commit** `feat: add gravity module Menengah level (force between bodies)`.

### Task 7: Tingkat Lanjut (energi, kecepatan lepas, orbit)
**Files:** Create `modules/gravity/scenes/orbit.js`; Modify manifest
**Interfaces:** Produces `computeOrbit({M, r0, v0}): {R, r0Clamped, vCircular, vEscape, type, willCollide, specificPotential, specificKinetic, period|null}` dan `createScene`. Slider: `M` (×10²⁴ kg, 1–100, default 6), `r0` (×10⁶ m, min 8, max 100, step 1, default 10), `v0` (km/s, 0–30, step 0,1, default 6,3). Benda pusat dimodelkan bola homogen berkepadatan rata-rata Bumi (5514 kg/m³) — **tampilkan asumsi ini di catatan UI**; energi dihitung per kilogram benda yang mengorbit. `willCollide` dihitung dari energi dan momentum sudut (periapsis ≤ R), bukan dari simulasi. Rumus: energi potensial, kecepatan lepas, hukum Kepler (T² ∝ a³) dalam HTML tanpa library.

- [ ] **Step 1:** Implementasikan adegan: SVG dengan lintasan jejak; `stepOrbit` dijalankan dalam beberapa substep per frame (waktu simulasi dipercepat sehingga satu orbit lingkaran ≈ 12 detik nyata); skala tampilan tetap berdasarkan `r0`; benda keluar panggung → simulasi berhenti dengan catatan "Lepas dari gravitasi"; jarak ≤ R → berhenti dengan catatan "Menabrak permukaan"; `r0` di bawah 1,2·R dijepit dengan catatan. Jika variabel CSS tidak mulus untuk lintasan, boleh Canvas 2D di adegan ini saja (catat alasannya di komentar). Draf teks `reviewed: false`.
- [ ] **Step 2: Verifikasi di browser:** `v0 = 6,3` dengan nilai awal mengorbit stabil minimal 3 putaran tanpa melebar atau menyusut kasat mata, dan jenis tertulis lingkaran; `v0` di bawah itu memberi elips; `v0 = 0` jatuh dan berhenti dengan "Menabrak permukaan"; `v0 = 30` dan nilai tepat sama kecepatan lepas yang tampil di UI keluar dengan "Lepas dari gravitasi" tanpa error konsol; `M = 100` dengan `r0 = 8` tidak menempatkan benda di dalam planet; periode yang tampil sesuai T = 2π√(a³/GM).
- [ ] **Step 3: Commit** `feat: add gravity module Lanjut level (orbit)`.

### Task 8: PWA dan offline
**Files:** Create `manifest.webmanifest`, `sw.js`, `icons/` (192 dan 512 PNG, metode bebas), `core/register-sw.js`; Modify `index.html`
**Interfaces:** Produces `sw.js` dengan `CACHE_VERSION: string` dan `PRECACHE: string[]` (path relatif agar bisa di-hosting di subpath). Strategi: pra-cache saat `install`, cache-first saat `fetch`, hapus cache versi lama saat `activate`. `manifest.webmanifest`: `name`, `short_name`, `lang: "id"`, `display: "standalone"`, `start_url: "./"`, `scope: "./"`, ikon 192 dan 512.

- [ ] **Step 1:** Implementasikan manifest, service worker, dan `register-sw.js` (dipanggil dari `index.html`). `PRECACHE` memuat semua file di `core/`, `modules/`, `icons/`, plus `index.html` dan `manifest.webmanifest`.
- [ ] **Step 2: Verifikasi kelengkapan cache:** buka DevTools → Application → Cache Storage; bandingkan daftar dengan `find core modules icons -type f` plus dua file akar; tidak boleh ada yang kurang. Perintah cek URL eksternal hanya menampilkan xmlns SVG.
- [ ] **Step 3: Verifikasi offline di browser:** kunjungi lewat server lokal, muat ulang sekali, matikan jaringan (DevTools → Offline), muat ulang: halaman, ketiga tingkat, dan simulasi tetap jalan. Naikkan `CACHE_VERSION`, muat ulang online, pastikan cache lama terhapus. Hasil Lighthouse/Application panel menyatakan manifest valid dan service worker aktif.
- [ ] **Step 4: Commit** `feat: add PWA manifest and service worker`.

### Task 9: Daftar periksa rilis dan serah terima
**Files:** Create `docs/release-checklist.md`, `README.md` (singkat: cara menjalankan, cara memverifikasi, cara menambah modul)

- [ ] **Step 1:** Tulis `docs/release-checklist.md` berisi: (a) **tabel nilai acuan fisika** (nilai di Task 2, 5, 6, 7 beserta cara memeriksanya) sebagai pengganti unit test; (b) nama pemeriksa fisika dan hasil pemeriksaan tiap tingkat (semua `reviewed` menjadi `true`); (c) hosting HTTPS dipilih dan dicatat (belum ditentukan); (d) cek URL eksternal bersih; (e) uji offline manual; (f) uji di setidaknya satu ponsel nyata; (g) uji lebar 375px.
- [ ] **Step 2:** Tulis `README.md` dengan langkah menambah modul (folder baru + manifest + satu entri `MODULES`).
- [ ] **Step 3:** Jalankan ulang seluruh verifikasi manual Task 2–8 dan laporkan hasil apa adanya, termasuk yang belum bisa diverifikasi (misalnya ponsel nyata). **Step 4: Commit** `docs: add release checklist and readme`.
