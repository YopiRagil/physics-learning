# Asisten AI Pemandu Belajar (WebLLM) — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menambah widget chat asisten AI lokal (WebLLM, Qwen2.5-1.5B-Instruct q4f16_1) yang opt-in, berbasis materi website, dengan fallback tanpa AI.

**Architecture:** Widget `<phys-assistant>` ringan dimuat di semua halaman lewat `core/boot.js`. WebLLM 0.2.89 disimpan lokal di `vendor/web-llm/` dan baru dimuat setelah klik "Aktifkan Asisten"; engine berjalan di Web Worker. Materi diindeks saat runtime dari semua `manifest.js` dan dicari dengan kata kunci; potongan teratas dimasukkan ke prompt bersama konteks halaman dari event `phys-context`.

**Tech Stack:** Sama seperti proyek (ES modules, Web Components, service worker) ditambah `@mlc-ai/web-llm` 0.2.89 (bundel ESM lokal). Tanpa unit test (keputusan Yopi); verifikasi manual di browser.

**Spec:** `docs/specs/2026-11-26-ai-assistant-design.md` (disetujui Yopi 2026-11-26). Baca juga `CLAUDE.md`.

## Global Constraints
- Satu-satunya request keluar: unduhan model dari `huggingface.co` dan `raw.githubusercontent.com`, hanya setelah klik "Aktifkan Asisten". Tanpa analytics, tanpa CDN; pustaka lokal di `vendor/web-llm/`.
- WebLLM versi **0.2.89** dikunci (bukan `@latest`). Nama model hanya di `core/assistant/config.js`.
- Model tidak diunduh otomatis; keterangan "sekitar 0,9 GB" dan progress bar saat unduh; setelah terunduh memakai cache browser. Bila penanda `localStorage` bilang model tersimpan tapi ternyata tidak, minta klik kedua sebelum mengunduh.
- Riwayat chat hanya di memori. `localStorage` hanya menyimpan satu penanda boolean "model pernah termuat".
- Asisten: Bahasa Indonesia, ramah, singkat, bertahap; hanya dari materi website; soal latihan petunjuk dulu; tidak menghitung angka; menolak sopan di luar fisika; `temperature` 0,3. Konteks asisten = modul, tingkat, nilai slider (bukan angka hasil simulasi).
- Tampilan dan isi materi yang ada tidak berubah selain menambah widget, event `phys-context`, dan dukungan `#tingkat`.
- Tanpa unit test otomatis. Kode, komentar, nama variabel, dan commit message bahasa Inggris; teks untuk pelajar Bahasa Indonesia.
- Izin Yopi (2026-11-26): unduh paket npm `@mlc-ai/web-llm` 0.2.89 (`lib/index.js` + `LICENSE`), commit lokal per tahap tanpa push. **Model 0,88 GB tidak diunduh oleh saya**: uji dengan mesin tiruan di konsol dan jalur fallback; uji model asli oleh Yopi. Akhiri commit dengan `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- Unduhan = data tak tepercaya: folder baru kosong di scratchpad, cocokkan checksum, jangan jalankan isinya.

## Review Focus
1. WebGPU tidak ada, adapter null, tanpa `shader-f16`, worker gagal dimuat, atau unduhan terputus: panel menampilkan pesan dan panduan tanpa AI, tanpa galat tak tertangani (Task 4, 5).
2. Sebelum klik "Aktifkan" tidak ada request ke `vendor/web-llm/`, Hugging Face, atau GitHub (Task 4, 6).
3. Pertanyaan kosong, sangat panjang, tanpa hasil pencarian, atau berisi HTML: teks dirender aman, panjang prompt dibatasi (Task 2, 4).
4. Ganti tingkat, `hashchange`, tutup-buka panel, dan Reset saat percakapan: konteks terbaru dipakai, riwayat tetap di memori (Task 3, 4).
5. Hentikan di tengah streaming, pertanyaan kedua saat masih menjawab, galat di tengah jawaban (Task 4, 5).
6. HP 375 px: tombol mengambang tidak menutupi tombol Mulai/Ulang atau penggeser; panel bottom sheet; fokus keyboard (Task 4).

## Peta file
```
vendor/web-llm/index.js  LICENSE  NOTICE.md
core/assistant/config.js knowledge.js prompt.js support.js engine.js engine.worker.js phys-assistant.js
core/boot.js  core/components/phys-sim-page.js  index.html  sw.js     (diubah)
docs/release-checklist.md  README.md  CLAUDE.md  docs/specs/2026-11-25-physic-gravity-design.md   (diubah)
```

---

### Task 1: WebLLM lokal
**Files:** Create `vendor/web-llm/index.js`, `vendor/web-llm/LICENSE`, `vendor/web-llm/NOTICE.md`
- [ ] **Step 1:** Ambil metadata `https://registry.npmjs.org/@mlc-ai/web-llm/0.2.89` (catat `dist.tarball`, `dist.integrity`). Unduh tarball ke folder baru kosong di scratchpad, cocokkan sha512, berhenti bila tidak cocok.
- [ ] **Step 2:** Ekstrak hanya `package/lib/index.js` dan `package/LICENSE` (dan `package/lib/index.d.ts` ke scratchpad untuk dibaca). Salin dua berkas pertama ke `vendor/web-llm/`.
- [ ] **Step 3: Verifikasi isi** (membaca, tidak menjalankan): tidak ada `import ... from` telanjang di seluruh bundel; ekspor `CreateWebWorkerMLCEngine`, `WebWorkerMLCEngineHandler`, `hasModelInCache`, `prebuiltAppConfig` ada; entri `Qwen2.5-1.5B-Instruct-q4f16_1-MLC` ada dengan `model`, `model_lib`, `vram_required_MB`, `required_features`; awalan URL model-lib; apa saja host `https://` dalam bundel (catat); tidak ada `sendBeacon`. Catat semua temuan di `NOTICE.md` dan perbarui tabel "belum terverifikasi" di spec.
- [ ] **Step 4:** Tulis `NOTICE.md` (versi, sumber, hash, lisensi Apache-2.0, host yang dihubungi saat unduh, ringkasan). Perbarui perintah cek URL eksternal di checklist agar mengecualikan `vendor/web-llm/` dengan alasannya.
- [ ] **Step 5: Commit** `chore: vendor WebLLM 0.2.89 locally`.

### Task 2: Konfigurasi, pencarian materi, prompt
**Files:** Create `core/assistant/config.js`, `knowledge.js`, `prompt.js`
**Interfaces:** Produces:
- `config.js`: `WEBLLM_VERSION`, `MODEL_ID = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'`, `MODEL_LABEL`, `APPROX_DOWNLOAD_TEXT = 'sekitar 0,9 GB'`, `TEMPERATURE = 0.3`, `MAX_ANSWER_TOKENS`, `RETRIEVAL_TOP_K = 4`, `RETRIEVAL_MAX_CHARS`, `QUESTION_MAX_CHARS`, `HISTORY_MAX_MESSAGES`, `LOADED_FLAG_KEY`, `LIB_CACHE_PREFIX = 'assistant-web-llm-'`.
- `knowledge.js`: `htmlToText(html): string`; `tokenize(text): string[]` (huruf kecil, tanpa tanda baca dan kata hubung umum); `buildIndex(entries: {moduleId, manifest}[]): Chunk[]` dengan `Chunk = { id, moduleId, moduleTitle, level: string|null, heading, text, tokens }`; `search(index, query, page?: {moduleId, level}): Hit[]` (skor kecocokan kata berbobot IDF, bonus judul dan halaman/tingkat aktif; top-K dalam batas karakter; kosong bila tidak ada kecocokan); `loadEntries(modules, baseUrl): Promise<{moduleId, manifest}[]>`.
- `prompt.js`: `SYSTEM_PROMPT` (Bahasa Indonesia, memuat semua aturan perilaku); `buildMessages({ question, history, page, hits, modules }): {role, content}[]` (sistem + konteks halaman + potongan materi bertanda sumber + riwayat terakhir + pertanyaan dipotong ke `QUESTION_MAX_CHARS`; bila `hits` kosong, instruksi "materi tidak ditemukan, sarankan bab" beserta daftar modul/tingkat).

- [ ] **Step 1:** Implementasikan ketiganya.
- [ ] **Step 2: Verifikasi di konsol browser:** indeks memuat potongan dari kedua modul dan tiga tingkat; `search` untuk "kenapa 45 derajat jangkauan terjauh" mengembalikan bagian "Mengapa 45° memberi jangkauan terjauh?" (Menengah) sebagai teratas; "gaya gravitasi jarak dikuadratkan" mengembalikan bagian gravitasi Menengah; "kecepatan lepas" mengembalikan Lanjut gravitasi; bonus halaman: pertanyaan ambigu ("rumus waktu terbang") di halaman parabola Lanjut memilih bagian Lanjut; pertanyaan tanpa kata cocok ("siapa presiden pertama") mengembalikan daftar kosong; panjang total potongan ≤ `RETRIEVAL_MAX_CHARS`; `htmlToText` mengubah `v<sub>0x</sub> = v<sub>0</sub> cos θ` menjadi teks tanpa tag; `buildMessages` dengan pertanyaan 10.000 karakter dan riwayat panjang tetap di bawah batas; tidak ada NaN atau galat.
- [ ] **Step 3: Commit** `feat: add assistant config, knowledge search and prompt`.

### Task 3: Konteks halaman dan tautan #tingkat
**Files:** Modify `core/components/phys-sim-page.js`
**Interfaces:** Produces event `phys-context` pada `<phys-sim-page>` (`bubbles`, `composed`) dengan `detail = { moduleId, title, level, values: { label, value, unit? }[] }`, dipancarkan saat tingkat berubah dan saat nilai slider berubah. Halaman modul membaca `#dasar`, `#menengah`, `#lanjut` sebagai tingkat awal dan menanggapi `hashchange`; hash tidak valid atau kosong = perilaku sekarang (Dasar).

- [ ] **Step 1:** Implementasikan; tidak ada perubahan tampilan.
- [ ] **Step 2: Verifikasi di browser:** `/modules/projectile/#lanjut` langsung membuka Lanjut dan `/modules/gravity/#menengah` membuka Menengah; hash tak valid membuka Dasar; mengubah hash di halaman yang sama berpindah tingkat; event `phys-context` terpantau dengan detail benar saat ganti tingkat dan menggeser slider (nilai pilihan benda langit berupa label, bukan id); tanpa hash dan tanpa widget semuanya sama seperti sebelumnya (regresi dua modul: angka acuan dari checklist).
- [ ] **Step 3: Commit** `feat: emit page context and support #level links`.

### Task 4: Widget, fallback, dan layar aktivasi
**Files:** Create `core/assistant/support.js`, `core/assistant/phys-assistant.js`; Modify `core/boot.js`, `index.html`
**Interfaces:** Consumes: Task 2 dan 3. Produces:
- `support.js`: `detectSupport(nav = navigator): Promise<{ ok: boolean, reason: null | 'no-webgpu' | 'no-adapter' | 'no-shader-f16' }>`.
- `<phys-assistant>`: tombol mengambang kanan bawah dan panel (dialog non-modal berlabel, bottom sheet di lebar < 720 px). Properti uji `engineFactory(onProgress): Promise<Engine>` dan `isModelCached(): Promise<boolean>` (bawaan: dari `engine.js`, dimuat dinamis hanya setelah klik). Tampilan: awal (keterangan + "Aktifkan Asisten" atau "Muat Asisten (model tersimpan)"), mengunduh (progress bar `role="progressbar"`), siap (chat: pesan, input, Kirim, Hentikan, Reset, label "Asisten bisa keliru, cek materi di halaman", tautan sumber dari `hits` berupa `modul/#tingkat`), fallback (pesan sebab + panduan tanpa AI: modul dan tingkat sebagai tautan `#tingkat`, petunjuk navigasi, tombol "Coba lagi" bila gagal sementara). Jawaban streaming lewat `textContent` (tanpa HTML), satu pertanyaan sekaligus.
- `boot.js`: `loadAssistant()` memuat komponen dan memasang `<phys-assistant>` bila belum ada; dipanggil oleh `bootModulePage()` dan `index.html`.
- `Engine` (kontrak dengan Task 5): `chat(messages, { onToken(text), signal }): Promise<string>`, `interrupt(): void`, `dispose(): void`.

- [ ] **Step 1:** Implementasikan semuanya; tidak memuat apa pun dari `vendor/web-llm/` sebelum klik.
- [ ] **Step 2: Verifikasi di browser dengan mesin tiruan di konsol** (mesin dan `isModelCached` palsu): sebelum klik tidak ada request ke `vendor/web-llm/` atau host luar (periksa daftar request jaringan); klik Aktifkan menampilkan progres lalu chat; jawaban tiruan mengalir token demi token; Hentikan menghentikan; pertanyaan kedua saat menjawab ditolak; Reset menghapus riwayat; ganti tingkat mengubah konteks yang dipakai pada pertanyaan berikutnya; teks berisi `<img onerror=alert(1)>` tampil sebagai teks; pertanyaan tanpa hasil memuat instruksi "materi tidak ditemukan"; penanda `localStorage` mengubah label tombol dan klik dengan cache palsu "tidak ada" meminta klik kedua; `isModelCached` melempar galat atau mesin gagal: tampil fallback, tanpa galat konsol tak tertangani.
- [ ] **Step 3: Verifikasi fallback tanpa WebGPU:** paksa `detectSupport` gagal untuk tiap alasan (`no-webgpu`, `no-adapter`, `no-shader-f16`): pesan jelas per alasan, panduan dan tautan bekerja, tidak ada halaman galat; di browser panel (bila WebGPU tidak tersedia) jalur nyata juga diperiksa.
- [ ] **Step 4: Verifikasi tampilan:** 375 px: tidak ada scroll horizontal, tombol mengambang tidak menutupi tombol Mulai/Ulang atau penggeser waktu (posisi dicek pada halaman parabola), panel hampir selebar layar, navigasi keyboard (Tab, Esc menutup panel dan mengembalikan fokus ke tombol), mode terang dan gelap; halaman tanpa widget tidak berubah selain tombol baru.
- [ ] **Step 5: Commit** `feat: add assistant widget, activation screen and no-AI fallback`.

### Task 5: Mesin WebLLM sungguhan
**Files:** Create `core/assistant/engine.js`, `core/assistant/engine.worker.js`
**Interfaces:** Consumes: `config.js`, `vendor/web-llm/index.js`. Produces: `isModelCached(): Promise<boolean>` (memuat pustaka lalu `hasModelInCache(MODEL_ID)`), `createEngine(onProgress({ fraction, text })): Promise<Engine>` (worker modul `new Worker(new URL('./engine.worker.js', import.meta.url), { type: 'module' })`, `CreateWebWorkerMLCEngine`, `initProgressCallback`, setelah sukses menyetel `localStorage[LOADED_FLAG_KEY]`), dan `Engine.chat` dengan `stream: true`, `temperature: TEMPERATURE`, `max_tokens: MAX_ANSWER_TOKENS`, mengumpulkan delta ke `onToken`, menghormati `signal` lewat `interruptGenerate`. Galat diteruskan sebagai `Error` berpesan jelas (dipetakan ke pesan fallback oleh widget).

- [ ] **Step 1:** Implementasikan sesuai nama API yang diverifikasi di Task 1.
- [ ] **Step 2: Verifikasi tanpa mengunduh model:** `engine.js` dan worker termuat tanpa galat sintaks; `isModelCached()` mengembalikan `false` tanpa memicu unduhan model; `createEngine` pada browser tanpa WebGPU gagal dengan galat yang dipetakan widget ke fallback, tanpa unhandled rejection; tidak ada request ke Hugging Face atau GitHub sebelum `createEngine` dipanggil; di browser dengan WebGPU, permintaan jaringan hanya muncul setelah klik Aktifkan (periksa daftar request, hentikan sebelum unduhan besar dimulai bila perlu). **Uji dengan model asli dilakukan Yopi** (langkah di dokumen).
- [ ] **Step 3: Commit** `feat: add WebLLM engine and worker`.

### Task 6: Service worker, pemasangan, offline
**Files:** Modify `sw.js`
- [ ] **Step 1:** Precache `core/assistant/*.js`, `vendor/web-llm/LICENSE`, `vendor/web-llm/NOTICE.md` (bukan `index.js`); handler `fetch`: bila permintaan same-origin di bawah `/vendor/web-llm/` belum ada di cache, ambil dari jaringan lalu simpan ke cache bernama `assistant-web-llm-0.2.89` dan kembalikan; `activate` menghapus cache `physic-*` yang bukan versi sekarang dan cache `assistant-web-llm-*` yang bukan versi sekarang; `CACHE_VERSION` menjadi `physic-v3`. Permintaan lintas origin tetap diabaikan.
- [ ] **Step 2: Verifikasi dengan tiruan service worker** (dijalankan dari halaman akar): install memasang semua entri PRECACHE dengan status 200; permintaan `vendor/web-llm/index.js` pertama diambil dari jaringan dan masuk ke `assistant-web-llm-0.2.89`, permintaan kedua dari cache; activate menghapus `physic-v2` tetapi tidak menghapus cache `assistant-web-llm-0.2.89`; permintaan lintas origin tidak dijawab; perintah perbandingan PRECACHE vs berkas di disk (kecuali `vendor/web-llm/index.js`) bersih.
- [ ] **Step 3: Commit** `feat: cache the assistant library at runtime and precache its code`.

### Task 7: Dokumen dan pemeriksaan akhir
**Files:** Modify `docs/release-checklist.md`, `README.md`, `CLAUDE.md`, `docs/specs/2026-11-25-physic-gravity-design.md`
- [ ] **Step 1:** Checklist: bagian asisten (lisensi model, daftar pertanyaan uji perilaku dari spec bagian 8, host yang dihubungi, penanda `localStorage`, cache `assistant-web-llm-0.2.89`, langkah uji desktop Chrome, HP, offline setelah terunduh, tanpa WebGPU), perintah cek URL tanpa `vendor/web-llm/`, jumlah entri precache.
- [ ] **Step 2:** `README.md`: cara memakai dan mengganti model (`core/assistant/config.js`), `#tingkat`, kontrak event `phys-context`. `CLAUDE.md` dan spec fondasi: catatan pengecualian jaringan (unduhan model atas klik pengguna) dan `localStorage`.
- [ ] **Step 3: Verifikasi akhir:** regresi dua modul (angka acuan checklist), widget di kedua modul dan di halaman daftar, fallback, mock engine, cek URL eksternal, perbandingan PRECACHE.
- [ ] **Step 4:** Satu pemeriksa independen atas seluruh hasil; perbaiki temuan Critical dan Important dalam satu putaran; **Step 5: Commit** `docs: document the assistant` dan `fix: address final review of the assistant`.
