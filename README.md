# Physic

Web belajar fisika offline (PWA). Pelajar mengubah variabel dan melihat langsung akibatnya. Modul saat ini: hukum gravitasi, gerak parabola (tendangan bola), dan fluida statis (terapung, tekanan, hukum Pascal, gaya apung), fluida dinamis (kontinuitas, Bernoulli, Torricelli), Hukum Newton (gaya, gesekan, dua benda bertali), kerja dan energi (kekekalan energi, teorema kerja-energi, pegas), gelombang (gelombang berjalan, interferensi, celah ganda), listrik statis (gaya Coulomb, medan listrik, elektron dalam medan), fisika kuantum awal (efek fotolistrik, atom hidrogen model Bohr, gelombang materi), medan magnet dan induksi (gaya Lorentz, generator, batang pada rel), bunyi dan gelombang berdiri (bunyi longitudinal, dawai, pipa organa), getaran dan gerak harmonik (periode pegas, energi, redaman), momentum dan tumbukan (tumbukan satu garis, tumbukan bola dengan sudut, pantulan pada lantai), kalor dan termodinamika (kurva pemanasan, kalorimetri, proses gas ideal), optik geometri (pemantulan dan pembiasan, sudut kritis, lensa dan cermin), gerak lurus (GLB, GLBB, dua mobil berkejaran), gerak melingkar (benda pada tali, tikungan datar, tikungan miring), rangkaian listrik DC (hukum Ohm, seri dan paralel, hukum Kirchhoff), rotasi benda tegar (torsi, momen inersia, menggelinding), arus bolak-balik dan RLC (nilai rms, reaktansi, fasor, resonansi), gas ideal dan teori kinetik (PV = nRT, sebaran laju Maxwell-Boltzmann), bandul dan resonansi (sudut besar, getaran paksa), relativitas khusus (jam cahaya, penyusutan panjang, E = γmc²), gelombang elektromagnetik dan spektrum, fisika inti dan radioaktivitas (waktu paruh, energi ikat), kapasitor dan rangkaian RC (dielektrik), elastisitas dan hukum Hooke (tegangan, regangan, modulus Young), statika dan keseimbangan benda tegar, tegangan permukaan dan viskositas, pengukuran, vektor, dan ketidakpastian, atom Bohr dan pita energi zat padat, efek Doppler dan desibel dan layangan, transformator dan transmisi daya, difraksi kisi dan lapisan tipis, mesin kalor dan siklus Carnot, perpindahan kalor, polarisasi cahaya, dioda dan penyearah, induktor dan rangkaian RL, alat optik, potensial listrik dan hukum Gauss, medan magnet arus dan motor, transistor, gerak relatif, penguat operasional, mata dan kacamata, partikel bermuatan di medan, dan aerodinamika, masing-masing dalam tiga tingkat (Dasar, Menengah, Lanjut).

Next.js 16 (App Router) + React 19 + TypeScript strict, diekspor sebagai situs statis (`output: 'export'`, hasil di `out/`, tanpa server). Fisika murni dan adegan SVG adalah TypeScript biasa tanpa React; React dipakai untuk halaman, slider, panggung, rumus, dan penjelasan. Dua dependensi di luar Next/React, keduanya disimpan lokal di `public/vendor/`: GSAP 3.15.1 core (timeline gerak parabola, `public/vendor/gsap/NOTICE.md`) dan WebLLM 0.2.89 (asisten AI, `public/vendor/web-llm/NOTICE.md`).

## Asisten AI (opsional, berjalan di browser)

Tombol mengambang "Asisten" di kanan bawah semua halaman membuka chat dengan asisten pemandu belajar. Model AI berjalan **sepenuhnya di browser pengguna** lewat WebGPU: tanpa server, tanpa API key, tanpa analytics, riwayat chat hanya di memori.

- **Opt-in:** tidak ada yang diunduh sebelum pengguna menekan "Aktifkan Asisten". Setelah itu browser mengunduh model (sekitar 0,9 GB, sekali) dari `huggingface.co` dan model-lib dari `raw.githubusercontent.com`; keduanya disimpan di cache browser sehingga asisten juga jalan offline. Ini satu-satunya request keluar.
- **Jawaban dari materi:** indeks dibangun saat runtime dari semua `manifest.ts` (pencarian kata kunci sederhana, `src/core/assistant/knowledge.ts`). Asisten tahu modul, tingkat, dan nilai slider yang sedang dibuka lewat event `phys-context` dari `SimPage` (`detail = { moduleId, title, level, values }`).
- **Mengganti model:** ubah `MODEL_ID` (dan `MODEL_LABEL`, `APPROX_DOWNLOAD_TEXT`) di `src/core/assistant/config.ts`. Id harus ada di daftar bawaan WebLLM versi yang disimpan. Mengganti versi WebLLM: lihat `public/vendor/web-llm/NOTICE.md`, lalu samakan `WEBLLM_VERSION` dan nama cache di `scripts/sw.template.js`.
- **Tanpa WebGPU atau gagal memuat:** panel menampilkan penyebab dan panduan tanpa AI (daftar modul dan tingkat).
- **Tautan ke tingkat:** halaman modul membuka tingkat dari URL, mis. `/modules/projectile/#lanjut`. Memilih tingkat dengan pemilih di halaman juga memperbarui `#tingkat` di URL (tanpa menambah riwayat browser), sehingga tautan ke tingkat yang sama tetap bekerja dan muat ulang tidak melompat ke tingkat lain. Tautan dari asisten ke modul yang sedang dibuka hanya mengganti tingkat, tanpa memuat ulang halaman.
- Aturan dan alasan lengkap: `docs/specs/2026-11-26-ai-assistant-design.md`. Aturan kerja dan keputusan desain dicatat di berkas lokal `CLAUDE.md` (sengaja tidak disertakan di repo ini) dan di [docs/specs](docs/specs/2026-11-25-physic-gravity-design.md).

## Menjalankan

Pertama sekali: `npm install` (Node 20 ke atas). Lalu:

```bash
npm run dev
```

Buka `http://localhost:8080/`. Perintah lain:

- `npm run typecheck`: pemeriksaan tipe TypeScript (strict).
- `npm run build`: `next build` lalu `scripts/generate-sw.mjs`; hasil lengkap (halaman, aset, dan `sw.js`) ada di `out/`.
- `npm start`: menyajikan `out/` di `http://localhost:8080/` (setelah `npm run build`). Service worker hanya didaftarkan pada build produksi, jadi uji offline memakai ini, bukan `npm run dev`.

Service worker dibuat otomatis saat build: daftar cache berisi semua berkas di `out/` dan versinya adalah hash isinya, jadi tidak ada lagi daftar yang harus dipelihara manual atau nomor versi yang harus dinaikkan. Untuk hosting di sub-path, atur `basePath` di `next.config.ts` (dan alamat `/sw.js`, `/manifest.webmanifest`, `/vendor/...` perlu mengikuti).

## Deploy

Rencana: GitHub Pages (gratis) dengan domain `fisika.online`, diterbitkan otomatis oleh `.github/workflows/deploy.yml` setiap push ke `main`. Langkah GitHub, DNS, dan verifikasi ada di [docs/deployment.md](docs/deployment.md). Situs sengaja `noindex` sampai pemeriksa fisika menyetujui materi.

## Memverifikasi

Tidak ada unit test otomatis. Pakai [docs/release-checklist.md](docs/release-checklist.md): tabel nilai acuan fisika, perintah cek URL eksternal, dan langkah uji offline.

## Struktur

```
src/app/              halaman Next.js (layout, beranda, /modules/[id]) dan gaya (tokens.css, base.css, sim.css)
src/components/       komponen React: SimPage, Stage, SliderControl, LevelSwitch, FormulaPanel, Lesson, SupportGate, PwaClient
src/core/             dipakai semua modul: types.ts, sim-clock.ts, sim-controller.ts, manifest.ts, registry.ts, format.ts, svg.ts
src/core/view3d.ts     gambar 3D sederhana di SVG (kotak, roda, silinder, panah) yang bisa diputar; seesaw3d.ts memakainya untuk jungkat-jungkit
src/core/picture3d.ts  bagian gambar 3D yang dipakai banyak modul (lantai, panah gaya, busur, pegas); globe3d.ts untuk bola dengan sisi terang dan gelap
src/core/physics/     fungsi hitung murni dan konstanta (gravity, projectile, fluid, flow, newton, energy, waves, electric, quantum, magnetism, sound, oscillation, momentum, thermo, optics, kinematics, circular, circuits, rotation, ac, gas, pendulum, relativity, em, nuclear, capacitor, elasticity, statics, surface, measurement, atom, doppler, transformer, diffraction, carnot, heat-transfer, polarization, diode, inductor, optical-instruments, electric-potential, magnetic-field, transistor, relative-motion, op-amp, eye, charged-particle, aerodynamics, digital-logic, hall-effect, laser, coriolis, cosmology, thermal-expansion, simple-machines, temperature-scales, air-pressure, solar-system, compton, dispersion, tunneling, mach, hohmann, brownian, stars, black-hole, gps, fiber, double-pendulum, center-of-mass, blackbody, xray, gyroscope, humidity, air-drag, electric-motor, roller-coaster, eddy-current, solar-cell, balloon, water-waves, tsunami, magnetic-resonance, superconductor, fusion, gravitational-wave, loudspeaker, battery, ferromagnet, aurora, vortex, bridge, wind-turbine, ear, thermoelectric, microwave, fission, exoplanet, shadow, mirror, pressure, friction, ship, weather, bicycle, units, sundial, electroscope, body-pressure, earth-interior, atmosphere, comet, electric-meters, timbre, entropy, kepler, hydraulics, electromagnet, vehicle-safety, apparent-weight, planets, tectonics, calendar, insulation, phase-diagram, pumps, induction-cooker, lamps, display, camera, sky-colors, radar, maglev, room-acoustics, magnus, radiation, elementary-particles, interferometer, coupled-oscillators, real-gas, wave-function, maxwell, kite, hydropower, touchscreen, electric-car, trampoline, lagrange, qubit, archery, swimming, electrolysis, fuel-cell, drone, non-newtonian, acoustic-levitation, piezoelectric, neuron, electron-microscope, big-bang, dark-matter, entanglement, jet-engine, tomography, boltzmann, hydrogen-orbitals, spin, crystal-lattice, plasma, curved-spacetime, quantum-oscillator, phase-transition, pulsar, accelerator, turbulence, osmosis, lc-oscillation, scaling-laws, leidenfrost, fluorescence, voice, stirling, roche, generator, spectroscopy, granular, sailing, drivetrain, trebuchet, accelerometer, convection-cells, gravitational-lens, processor-speed, chip-power, mosfet, chip-cooling, chip-wires, computer-memory, lithography, nano-world, quantum-dots, plasmon, colloid, magnetic-nanoparticles, graphene, atom-microscope, laser-cooling, quantum-gases, soliton, neutrino, white-dwarf, zeeman, josephson, quantum-hall, aharonov-bohm, casimir)
src/core/assistant/   asisten AI: widget, pencarian materi, prompt, mesin WebLLM, konfigurasi
src/modules/<id>/     manifest.ts dan scenes/ tiap modul (gravity, projectile, fluid-statics, fluid-dynamics, newton, energy,
                      waves, electrostatics, quantum, magnetism, sound, vibration, momentum, thermo, optics, linear-motion, circular, circuits, rotation, ac, gas, pendulum, relativity, em, nuclear, capacitor, elasticity, statics, surface, measurement, atom, doppler, transformer, diffraction, carnot, heat-transfer, polarization, diode, inductor, optical-instruments, electric-potential, magnetic-field, transistor, relative-motion, op-amp, eye, charged-particle, aerodynamics, digital-logic, hall-effect, laser, coriolis, cosmology, thermal-expansion, simple-machines, temperature-scales, air-pressure, solar-system, compton, dispersion, tunneling, mach, hohmann, brownian)
public/               aset statis: icons/, manifest.webmanifest, vendor/ (gsap, web-llm), assistant/engine.worker.js
scripts/              sw.template.js dan generate-sw.mjs (membuat out/sw.js saat build)
docs/                 desain, rencana, daftar periksa rilis
```

## Menambah modul

1. Buat folder `src/modules/<id>/` berisi `manifest.ts` dan `scenes/`.
2. `manifest.ts` mengekspor satu objek bertipe `ModuleManifest` (lihat `src/core/types.ts`): `id`, `title`, `summary`, dan `levels` dengan tiga kunci `dasar`, `menengah`, `lanjut`. Tiap tingkat berisi `reviewed` (mulai dengan `false`), `scene` (fungsi pemuat, misalnya `() => import('./scenes/x')`), `sliders`, `tryThis`, dan `lesson` (bagian rinci: `{ heading, body[]?, formulas[]?, steps[]? }`, rumus berupa HTML tepercaya) atau `explanation` (paragraf pendek). Opsional: `animated: false` untuk adegan tanpa gerak sendiri (tombol Mulai lalu menggeser satu slider otomatis, lihat `src/core/sweep.ts`; pilih slidernya dengan `play: '<id slider>'`, bawaan: slider rentang pertama) dan `timeline: true` untuk penggeser waktu, pilihan kecepatan, dan tombol "Putar cerita". Skemanya divalidasi saat halaman dibuka oleh `src/core/manifest.ts`.
3. Setiap adegan mengekspor `createScene(host, ctx)` (boleh `async`; `ctx = { reduceMotion, level }`) yang mengembalikan `Scene<Nilai>`: `{ update(values), tick(dt), reset(), destroy() }`, ditambah opsional `seek(fraction)` dan `startStory()`. `update`, `tick`, dan `seek` mengembalikan `Readout` (`{ formulaHtml, items, note?, done?, progress?, autoplay? }`). Kontraknya ada di komentar `src/core/sim-controller.ts`. Contoh adegan dengan timeline GSAP: `src/modules/projectile/scenes/`.
4. Tambahkan satu entri di `src/core/registry.ts` (dengan `load: () => import('@/modules/<id>/manifest')`).
5. Tempatkan id modul di grup dan urutan belajar pada `src/core/curriculum.ts` (modul yang belum dicantumkan tetap tampil di grup "Topik lain" di beranda).
6. Jalankan `npm run typecheck` dan `npm run build`. Service worker dan daftar cache dibuat otomatis.
7. Jalankan verifikasi manual dan tambahkan nilai acuan modul baru ke `docs/release-checklist.md`.
# Belajar-fisika
# physics-learning
