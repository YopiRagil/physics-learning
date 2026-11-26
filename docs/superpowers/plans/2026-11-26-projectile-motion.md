# Modul Gerak Parabola — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menambah modul "Gerak Parabola" (tendangan bola) dengan tiga tingkat, animasi tiga sudut pandang (vertikal, horizontal, gabungan), timeline GSAP, dan penjelasan rinci.

**Architecture:** Fisika parabola ada di fungsi murni `core/physics/projectile.js`. Adegan `modules/projectile/scenes/kick.js` menggambar satu panggung SVG (lapangan + strip vertikal + strip horizontal). Jam simulasi bersama tetap satu-satunya sumber waktu; timeline GSAP yang dijeda digeser (`seek`) ke waktu itu, dan posisi bola selalu dihitung dari rumus pada waktu `t`. Kerangka bersama diperluas secara opsional (`lesson`, kontrol timeline) tanpa mengubah modul gravitasi.

**Tech Stack:** Sama seperti proyek (ES modules, Web Components, SVG, service worker) ditambah GSAP 3.15.1 inti, disimpan lokal di `vendor/gsap/`. Tanpa unit test (keputusan Yopi); verifikasi manual di browser.

**Spec:** `docs/specs/2026-11-26-projectile-motion-design.md` (fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`). Baca juga `CLAUDE.md`.

## Global Constraints
- Offline penuh; tanpa CDN atau API eksternal; GSAP dimuat lokal dari `vendor/`, semua file baru masuk `PRECACHE` di `sw.js` dan `CACHE_VERSION` dinaikkan.
- ES modules + Web Components, tanpa framework dan tanpa build step; teks pelajar Bahasa Indonesia; kode, komentar, commit message bahasa Inggris.
- Satuan SI dengan satuan di samping angka; `g` dari `surfaceGravity` dan `BODIES` (Bumi, Bulan, Mars, Jupiter) di `core/physics/`.
- Posisi bola dihitung dari rumus dengan waktu linear; GSAP tidak boleh mengubah posisi lewat easing (`ease: "none"`).
- Tanpa hambatan udara, spin, atau angin; dinyatakan jelas di halaman.
- Tanpa unit test otomatis; semua `reviewed: false` sampai pemeriksa fisika memeriksa; lencana "Draf belum diperiksa" tetap tampil.
- Tiga sudut pandang terbaca di lebar 375 px; `prefers-reduced-motion`: cerita terpandu tidak berjalan otomatis.
- Modul gravitasi tidak boleh berubah perilakunya (regresi dicek di Task 3 dan 8).
- Izin Yopi (2026-11-26): unduh GSAP (`gsap.min.js` + lisensi dari paket resmi `gsap` di registry npm) dan commit lokal per tahap, tanpa push. Akhiri commit message dengan `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Unduhan diperlakukan sebagai data tak tepercaya: simpan di folder baru yang kosong di scratchpad, skrip di folder lain, periksa checksum, jangan menjalankan isinya.

## Review Focus
1. Sudut ekstrem (5°, 85°) dan kecepatan minimum: tanpa NaN; tendangan sangat datar tetap terbaca; skala seragam dengan tinggi minimum (Task 4).
2. `T` ekstrem (≈0,04 s di Jupiter, ≈37 s di Bulan): putaran dijepit 2–8 s dengan faktor ditulis, 6–15 tanda dengan selang 1/2/5 × 10ᵏ (Task 2 dan 4).
3. Ganti tingkat atau geser slider saat putar atau cerita berjalan: timeline dimatikan, tidak ada tween tersisa, penggeser kembali ke awal (Task 3 dan 5).
4. Penggeser waktu: nilai di luar 0–1 dijepit; menggeser saat berjalan menjeda dulu (Task 3 dan 5).
5. `h₀` besar dengan θ = 85° dan lintasan bayangan θ_opt: skala auto-fit mencakup keduanya (Task 7).
6. `prefers-reduced-motion`: cerita tidak berjalan sendiri; penggeser tetap bekerja (Task 5).

## Peta file
```
vendor/gsap/gsap.min.js  LICENSE
core/physics/projectile.js
core/manifest.js  core/sim-controller.js                      (diubah)
core/components/phys-stage.js  phys-sim-page.js                (diubah)
modules/projectile/index.html  manifest.js
modules/projectile/timing.js  gsap-loader.js
modules/projectile/scenes/kick.js  kick-view.js  kick-timeline.js  kick-readout.js
core/registry.js  sw.js  docs/release-checklist.md  README.md  CLAUDE.md  (diubah)
```

---

### Task 1: GSAP lokal
**Files:** Create `vendor/gsap/gsap.min.js`, `vendor/gsap/LICENSE`
**Interfaces:** Produces `modules/projectile/gsap-loader.js`: `loadGsap(): Promise<typeof gsap>` (memuat file lokal sebagai efek samping lalu mengembalikan `window.gsap`).

- [ ] **Step 1:** Ambil metadata `https://registry.npmjs.org/gsap/3.15.1` dan catat `dist.tarball`, `dist.integrity`. Unduh tarball ke folder baru yang kosong di scratchpad.
- [ ] **Step 2:** Cocokkan sha512 tarball dengan `dist.integrity` (`openssl dgst -sha512 -binary | base64`). Berhenti bila tidak cocok.
- [ ] **Step 3:** Ekstrak hanya `package/dist/gsap.min.js` dan `package/LICENSE`; salin ke `vendor/gsap/`. Laporkan ukuran. Pastikan berkas lisensi berisi teks "Standard No Charge" dan banner hak cipta di `gsap.min.js` utuh.
- [ ] **Step 4:** Tulis `gsap-loader.js`. **Verifikasi di browser:** `await loadGsap()` mengembalikan objek dengan `gsap.version === "3.15.1"`, dan `gsap.timeline({paused:true})` bisa dibuat serta digeser dengan `time(1)` tanpa error.
- [ ] **Step 5:** Perbarui perintah cek URL eksternal agar mengecualikan `vendor/gsap/` (banner berisi URL situs GSAP) dan catat alasannya di checklist; periksa manual bahwa `gsap.min.js` tidak memuat `fetch(`/`XMLHttpRequest` ke luar.
- [ ] **Step 6: Commit** `chore: vendor GSAP 3.15.1 core locally`.

### Task 2: Fisika parabola dan pewaktuan
**Files:** Create `core/physics/projectile.js`, `modules/projectile/timing.js`
**Interfaces:** Produces:
- `launchComponents(v0, angleDeg): { vx, vy }`; `flightTime(vy0, g, h0 = 0): number`; `maxHeight(vy0, g, h0 = 0): number` (di atas tanah); `rangeOf(v0, angleDeg, g, h0 = 0): number`; `stateAt(v0, angleDeg, g, h0, t): { x, y, vx, vy }` (t dijepit ke `[0, flightTime]`); `trajectoryY(v0, angleDeg, g, h0, x): number`; `optimalAngle(v0, g, h0 = 0): number` (derajat); `impact(v0, angleDeg, g, h0 = 0): { speed, angleBelowHorizontal }`. Semua melempar `RangeError` untuk v0 ≤ 0, g ≤ 0, sudut di luar (0, 90), h0 < 0, atau nilai tak hingga/NaN.
- `niceInterval(T): number` — 1, 2, atau 5 × 10ᵏ detik yang memberi 6 sampai 15 tanda; `playbackPlan(T): { duration, factor }` — `duration = clamp(T, 2, 8)` detik putar, `factor = T / duration`.

- [ ] **Step 1:** Implementasikan sesuai spec 7.1.
- [ ] **Step 2: Verifikasi di konsol browser** terhadap nilai acuan spec bagian 8 (g Bumi 9,799, Bulan 1,623): Bumi 40°/20 m/s → `T` 2,62 s, `H` 8,43 m, `R` 40,2 m; Bumi 45° memberi `R` 40,8 m dan 30° serta 60° memberi `R` sama; Bulan 40°/20 → 15,8 s, 50,9 m, 243 m; Bumi h₀ 10 m → `optimalAngle` ≈ 39,3° dan kecepatan mendarat ≈ 24,4 m/s; `stateAt` di `t=0` memberi `x=0, y=h₀` dan di `t=T` memberi `y≈0`; `trajectoryY` di `x=R` memberi `y≈0`; argumen tidak valid melempar `RangeError`.
- [ ] **Step 3: Verifikasi pewaktuan:** sapuan `T` logaritmik dari 0,03 sampai 40 s: `floor(T/niceInterval(T))` selalu 6–15 dan `niceInterval` selalu berbentuk 1/2/5 × 10ᵏ; `playbackPlan(0.04)` → duration 2, factor 0,02; `playbackPlan(37)` → duration 8, factor 4,625; `playbackPlan(5)` → factor 1.
- [ ] **Step 4: Commit** `feat: add projectile physics and timing helpers`.

### Task 3: Perluasan kerangka bersama
**Files:** Modify `core/manifest.js`, `core/sim-controller.js`, `core/components/phys-stage.js`, `core/components/phys-sim-page.js`
**Interfaces:** Consumes: kontrak `Scene` dan `Readout` yang ada. Produces:
- Manifest tingkat: `timeline?: boolean`, `lesson?: { heading: string, body: string[], formulas?: string[] }[]`; `explanation` boleh dihilangkan bila `lesson` ada.
- `Readout.progress?: number` (0–1). Adegan opsional: `seek(fraction): Readout`, `startStory(): Readout`. `createScene(host, ctx)` menerima `ctx = { reduceMotion, level }`.
- Controller: `setSpeed(multiplier: number): void` (dt ke `scene.tick` dikali kecepatan), `seek(fraction: number): void` (dijepit 0–1, menjeda jam lalu memanggil `scene.seek`), `startStory(): void` (memanggil `scene.startStory`, lalu menjalankan jam).
- `<phys-stage>`: properti `timeline: boolean`, `story: boolean`, `progress: number`; event `phys-seek` `detail {fraction}`, `phys-speed` `detail {speed}`, `phys-story`; penggeser berlabel "Geser waktu" dan pilihan kecepatan 0,25×, 0,5×, 1×, 2× (1× awal), dapat dipakai dengan keyboard.
- `<phys-sim-page>`: menampilkan `lesson` (judul, paragraf, baris rumus sebagai HTML tepercaya) menggantikan `explanation` bila ada; menghubungkan event stage ke controller; memperbarui `stage.progress` dari `readout.progress`; mengembalikan kecepatan ke 1× saat ganti tingkat.

- [ ] **Step 1:** Implementasikan perluasan di atas; perilaku lama harus tetap persis bila bidang baru tidak dipakai.
- [ ] **Step 2: Verifikasi regresi modul gravitasi** (server lokal): ketiga tingkat memuat tanpa kotak galat, Dasar jatuh bebas 2,02 s dan Mulai memutar ulang, Menengah F = 1,5 × 10²² N dengan tombol tersembunyi, Lanjut v₀ = 0 menabrak dan v₀ = 9 lepas, tanpa NaN, tanpa kontrol timeline di modul gravitasi.
- [ ] **Step 3: Verifikasi dengan adegan uji sementara** (di konsol, bukan file): manifest uji dengan `timeline: true` dan `lesson` lolos validasi; `lesson` tidak valid (tanpa `heading`, `body` bukan array) melempar dengan path field.
- [ ] **Step 4: Commit** `feat: add lesson sections and timeline controls to shared shell`.

### Task 4: Inti adegan tendangan (tingkat Dasar)
**Files:** Create `modules/projectile/index.html`, `modules/projectile/manifest.js` (tingkat Dasar dulu; Menengah dan Lanjut memakai adegan yang sama sebagai kerangka), `modules/projectile/scenes/kick.js`, `kick-view.js`, `kick-readout.js`
**Interfaces:** Consumes: Task 2 dan 3. Produces:
- `kick-view.js`: `createKickView(host, level): { fit(params): void, renderAt(t: number): void, destroy(): void }` — menggambar SVG: lapangan, pemain, bola, lintasan terbentuk, jejak stroboscopic tiap `niceInterval(T)` dengan label "tanda tiap … s", strip vertikal dan strip horizontal dengan skala yang sama dengan lapangan, garis putus-putus proyeksi. `fit` memakai satu skala seragam dengan tinggi minimum terlihat seperempat lebar dan dihitung hanya saat slider berubah.
- `kick-readout.js`: `buildReadout(level, params, t, plan): Readout`.
- `kick.js`: `export function createScene(host, ctx)` dengan `update`, `tick`, `reset`, `destroy`, dan `progress` pada readout; waktu putar memakai `playbackPlan(T)` dan menulis faktornya ("diperlambat 57×" atau "dipercepat 4,6×") bila ≠ 1.
Slider Dasar: `angle` (5–85°, langkah 1, awal 40), `speed` (5–30 m/s, langkah 1, awal 20). Hasil: waktu di udara, tinggi maksimum, jangkauan; rumus berupa kalimat tentang gerak horizontal dan vertikal.

- [ ] **Step 1:** Implementasikan ketiga file dan manifest; daftarkan sementara lewat tautan langsung ke `modules/projectile/` (registry di Task 8).
- [ ] **Step 2: Verifikasi di browser:** nilai awal menampilkan `T` 2,62 s, `H` 8,43 m, `R` 40,2 m; di tiap waktu bayangan strip vertikal sama tinggi dengan bola dan bayangan strip horizontal sama jarak; tanda horizontal berjarak sama dan tanda vertikal simetris terhadap puncak; sudut tergambar sama dengan θ (ukur dari titik tendang dan titik tanda pertama); sudut 5° dan 85° serta kecepatan 5 dan 30 tanpa NaN dan terbaca; setelah mendarat jam berhenti dan Mulai memutar ulang; lebar 375 px tetap terbaca tanpa scroll horizontal.
- [ ] **Step 3: Commit** `feat: add projectile kick scene and Dasar level`.

### Task 5: Timeline GSAP dan cerita terpandu
**Files:** Create `modules/projectile/scenes/kick-timeline.js`; Modify `kick.js`, `manifest.js` (set `timeline: true`)
**Interfaces:** Consumes: Task 1, 3, 4. Produces `createKickTimeline({ gsap, duration, onRender(t: number, info), reduceMotion }): { time, seek(fraction), setMode('free'|'story'), storyLength, destroy() }`: timeline GSAP yang dijeda dengan `ease: "none"`, digeser oleh jam bersama (`tl.time(x)`); mode bebas = satu terbang selama `duration`; mode cerita = tiga fase berurutan (vertikal disorot, horizontal disorot, gabungan) dengan label dan keterangan Bahasa Indonesia, ketiganya memutar terbang yang sama.

- [ ] **Step 1:** Implementasikan timeline dan hubungkan ke `kick.js`: `tick(dt)` menggeser timeline; `seek(fraction)` menggeser lalu mengembalikan readout; `startStory()` beralih ke mode cerita dari awal; `update` dan `reset` mengembalikan mode bebas dan mematikan tween tersisa; `destroy` memanggil `kill`. Dengan `reduceMotion`, `startStory` hanya menyiapkan dan tidak berjalan sendiri.
- [ ] **Step 2: Verifikasi di browser:** penggeser mengikuti putaran dan menggeser maju-mundur memindahkan bola dan kedua bayangan sekaligus; nilai di luar 0–1 dijepit; menggeser saat berjalan menjeda dulu; kecepatan 0,25×/0,5×/1×/2× mengubah laju sesuai (periksa penunjuk `t`); `t` di layar tetap detik fisika; "Putar cerita" menjalankan tiga fase dengan keterangan bergantian lalu berhenti di akhir; ganti tingkat atau geser slider saat cerita berjalan menghentikan semuanya dan mengembalikan penggeser ke awal; posisi pada `t` sama dengan `stateAt` (selisih < 1e-6 m).
- [ ] **Step 3: Commit** `feat: add GSAP timeline, scrubbing and guided story`.

### Task 6: Tingkat Menengah
**Files:** Modify `kick.js`, `kick-view.js`, `kick-readout.js`, `manifest.js`
**Interfaces:** Consumes: Task 4 dan 5. Produces: slider `body` (`choice`: `bumi`, `bulan`, `mars`, `jupiter`, awal `bumi`) ditambah slider Dasar; panah `vₓ` (konstan) dan `vy` (berubah) pada bola; hasil dan rumus `v₀ₓ`, `v₀y`, `x(t)`, `y(t)`, `T`, `H`, `R` dengan nilai berjalan; catatan mengapa 45° memberi jangkauan terjauh (di Bulan dan Jupiter juga).

- [ ] **Step 1:** Implementasikan fitur Menengah.
- [ ] **Step 2: Verifikasi di browser:** Bulan 40°/20 m/s memberi 15,8 s, 50,9 m, 243 m dan jejak/skala menyesuaikan; panah `vₓ` panjangnya tetap dan `vy` memendek ke nol di puncak lalu terbalik; ganti benda langit mengulang dari awal; sudut komplementer 30° dan 60° memberi jangkauan sama.
- [ ] **Step 3: Commit** `feat: add projectile Menengah level`.

### Task 7: Tingkat Lanjut
**Files:** Modify `kick.js`, `kick-view.js`, `kick-readout.js`, `manifest.js`
**Interfaces:** Consumes: Task 6. Produces: slider `h0` (0–50 m, langkah 1, awal 10) ditambah slider Menengah; lintasan bayangan samar pada `optimalAngle` tanpa tanda stroboscopic, termasuk dalam skala auto-fit; hasil dan rumus `y(x)`, kecepatan dan sudut saat mendarat, `θ_opt` dengan jangkauannya, selisih jangkauan terhadap sudut terpilih.

- [ ] **Step 1:** Implementasikan fitur Lanjut.
- [ ] **Step 2: Verifikasi di browser:** Bumi 20 m/s, h₀ 10 m memberi `θ_opt` ≈ 39,3° dan kecepatan mendarat ≈ 24,4 m/s; bila θ sama dengan `θ_opt` selisih jangkauan 0; h₀ = 0 memberi `θ_opt` = 45°; h₀ 50 m dengan θ 85° dan v₀ 30 m/s menampilkan lintasan terpilih dan bayangan seluruhnya; tidak ada NaN di rentang slider.
- [ ] **Step 3: Commit** `feat: add projectile Lanjut level`.

### Task 8: Penjelasan rinci, registry, PWA, dokumen
**Files:** Modify `modules/projectile/manifest.js` (bagian `lesson`), `core/registry.js`, `sw.js`, `docs/release-checklist.md`, `README.md`, `CLAUDE.md`
**Interfaces:** Consumes: semua tugas sebelumnya.

- [ ] **Step 1:** Tulis draf `lesson` per tingkat (spec 7.5) dalam Bahasa Indonesia dengan `reviewed: false`, ditambah `tryThis` 2–3 butir per tingkat; nyatakan jelas bahwa model tanpa hambatan udara.
- [ ] **Step 2:** Tambahkan entri `projectile` di `core/registry.js`; tambahkan semua file baru (termasuk `vendor/gsap/*` dan `modules/projectile/**`) ke `PRECACHE` dan naikkan `CACHE_VERSION` menjadi `physic-v2`.
- [ ] **Step 3:** Perbarui `docs/release-checklist.md` (tabel nilai acuan parabola dari spec bagian 8 dan hasil terukur, jumlah entri cache baru, catatan lisensi GSAP, perintah cek URL tanpa `vendor/gsap/`), `README.md`, dan status di `CLAUDE.md`.
- [ ] **Step 4: Verifikasi akhir:** daftar `PRECACHE` sama dengan berkas di disk (perintah perbandingan di checklist), mock service worker memasang semua entri dengan status 200, cek URL eksternal bersih, regresi modul gravitasi (Task 3 Step 2), ketiga tingkat parabola tanpa kotak galat dan tanpa NaN, lebar 375 px.
- [ ] **Step 5: Commit** `feat: add projectile lessons, registry entry and PWA precache`.
