# Physic: Asisten AI Pemandu Belajar (WebLLM) — Desain dan Rencana Implementasi

Tanggal: 2026-11-26. Pemilik: Yopi. Status: **menunggu persetujuan; belum ada kode yang diubah.**
Tanda: **[Yopi]** = permintaan Yopi. **[Saya]** = pilihan Claude, boleh diubah. **[Belum terverifikasi]** = fakta yang saya belum bisa pastikan, dengan cara memverifikasinya.

## 1. Maksud
Asisten AI pemandu belajar di website fisika ini, yang berjalan **sepenuhnya di browser pengguna**: lokal, gratis, tanpa server, tanpa API key, tanpa database. Jawabannya berbasis materi website, dan asisten tahu halaman serta tingkat yang sedang dibuka pelajar. **[Yopi]**

## 2. Hasil mempelajari proyek
- **Teknologi:** HTML + CSS + JavaScript murni, ES modules, Web Components. Tanpa framework dan tanpa build step. PWA dengan service worker cache-first (`sw.js`, 43 entri precache). **[fakta dari kode]**
- **Routing:** situs statis multi-halaman, tanpa router di sisi klien. `index.html` menampilkan daftar modul dari `core/registry.js`. Tiap modul punya halaman sendiri, `modules/<id>/index.html`, yang memuat `<phys-sim-page manifest-src="./manifest.js">` lewat `core/boot.js`. Modul saat ini: `gravity` dan `projectile`.
- **Cara materi disimpan:** sebagai objek JavaScript di `modules/<id>/manifest.js`: `title`, `summary`, lalu `levels.{dasar, menengah, lanjut}`. Tiap tingkat punya `lesson[]` (bagian dengan `heading`, `body`, `formulas`, `steps`) atau `explanation[]`, `tryThis[]`, dan `sliders` (label, satuan, rentang). Rumus berupa string HTML (`<sub>`). Tidak ada Markdown atau database. Angka hasil simulasi (T, H, R, dst.) dihitung langsung oleh adegan dan tidak ada di manifest.
- **"Halaman atau bab saat ini":** halaman = modul; bab = tingkat (Dasar, Menengah, Lanjut) beserta judul bagian `lesson`. Keadaan hidup (tingkat aktif, nilai slider) ada di dalam `<phys-sim-page>` dan **belum diekspos keluar**. Perlu satu perubahan kecil (bagian 6.3).
- **Aturan proyek yang bersinggungan:** spec fondasi menyatakan offline penuh, tanpa CDN, tanpa API eksternal, library lokal di `vendor/`. Fitur ini butuh **satu pengecualian terbatas**: unduhan model atas klik pengguna (bagian 4.1).
- **Service worker:** handler `fetch` hanya menjawab GET same-origin dan mengabaikan permintaan lintas origin, jadi unduhan model tidak terganggu.

## 3. Fakta WebLLM yang sudah diperiksa
| Hal | Hasil | Status |
|---|---|---|
| Versi terbaru dan versi yang dikunci | `@mlc-ai/web-llm` **0.2.89** (rilis GitHub 2026-11-17); satu-satunya dist-tag `latest`. Saya mengunci **0.2.89**, bukan `@latest`. | terverifikasi (npm + GitHub) |
| Lisensi pustaka | Apache-2.0; paket menyertakan berkas `LICENSE` (11.726 byte) | terverifikasi (npm) |
| Berkas yang dipakai | `lib/index.js`, 6.822.309 byte (≈ 6,5 MiB), bundel ESM yang tampak mandiri. Peta sumber 7,3 MB tidak dipakai. | terverifikasi 2026-11-26 (Task 1): seluruh berkas diperiksa, tidak ada `import` telanjang |
| Id model | `Qwen2.5-1.5B-Instruct-q4f16_1-MLC` ada di konfigurasi bawaan 0.2.89 | terverifikasi di bundel 0.2.89 (Task 1) |
| Memori GPU | `vram_required_MB` ≈ 1630 (q4f16_1) dan ≈ 1889 (q4f32_1) | terverifikasi di bundel: 1629,75 untuk q4f16_1 (Task 1) |
| Ukuran unduhan model | 39 berkas, total **880.289.238 byte (≈ 0,88 GB, ≈ 840 MiB)**; belum termasuk satu berkas model-lib `.wasm` | terverifikasi (API Hugging Face) untuk bobot; ukuran `.wasm` tidak diketahui |
| Lisensi model | API Hugging Face repo MLC tidak menampilkan lisensi; model dasarnya `Qwen/Qwen2.5-1.5B-Instruct` | **[Belum terverifikasi]**: periksa lisensi model dasar sebelum rilis (checklist) |
| Fitur WebGPU | model q4f16 biasanya butuh fitur `shader-f16` | entri model ini tidak punya `required_features`, tetapi pustaka melempar `ShaderF16SupportError` bila perangkat tanpa `shader-f16`; Physic memeriksa `shader-f16` sendiri sebelum menawarkan model (Task 1) |
| Host yang dihubungi saat unduh | `huggingface.co` (bobot, mungkin juga host penyimpanan filenya) dan `raw.githubusercontent.com` (model-lib `.wasm`, awalan `…/binary-mlc-llm-libs/main/web-llm-models/`) | host penyimpanan Hugging Face yang tepat **[Belum terverifikasi]** |
| Nama API (`CreateWebWorkerMLCEngine`, `hasModelInCache`, `initProgressCallback`, `prebuiltAppConfig`) | ada di seri 0.2.x menurut pengetahuan saya | terverifikasi di bundel 0.2.89: semua ada; cache Cache API bernama `webllm/model`, `webllm/wasm`, `webllm/config` (Task 1) |

## 4. Keputusan desain dan pendekatan

### 4.1 Cara memuat pustaka dan model
- **Pustaka WebLLM disimpan lokal di `vendor/web-llm/`** (bukan CDN), versi 0.2.89, dengan `LICENSE` dan `NOTICE.md` (versi, sumber, hash). Alasan: aturan proyek "tanpa CDN", versi terkunci tanpa kemungkinan berubah, dan pustaka tetap tersedia offline. Alternatif yang ditolak: `import` dari CDN (melanggar aturan proyek, tidak jalan offline). Biayanya: ≈ 6,5 MiB di repo. **[Saya]**
- **Request keluar satu-satunya: unduhan model** dari `huggingface.co` dan `raw.githubusercontent.com`, dan hanya setelah pengguna menekan "Aktifkan Asisten". Tidak ada analytics, tidak ada permintaan lain. Karena ini mengubah aturan "tanpa API eksternal", aturan di `CLAUDE.md` dan spec fondasi dicatat ulang dengan pengecualian ini setelah Yopi menyetujui. **[Yopi meminta; pengecualiannya perlu persetujuan]**
- **Model berjalan di Web Worker** (`engine.worker.js`) agar halaman tidak membeku saat model memuat atau menjawab. **[Saya]**
- **Model tersimpan di cache browser** oleh WebLLM. Setelah terunduh, asisten bisa dimuat tanpa internet. **[Yopi]**

### 4.2 Konfigurasi satu file
`core/assistant/config.js` berisi nama model (`MODEL_ID`), label dan perkiraan unduhan yang tampil ("sekitar 0,9 GB"), `TEMPERATURE = 0.3`, batas token jawaban, jumlah potongan materi, batas panjang konteks, dan jumlah pesan riwayat. Mengganti model = mengubah file ini (dan label ukuran). **[Yopi: satu file; isi lain Saya]**

### 4.3 Dimuat hanya setelah Aktifkan
Widget ringan (`<phys-assistant>`, beberapa KB) dimuat di semua halaman lewat `core/boot.js`. WebLLM (6,5 MiB) dan model **tidak dimuat** sampai pengguna menekan "Aktifkan Asisten". Service worker menyimpan `vendor/web-llm/` ke cache saat pertama kali diminta (runtime cache), bukan lewat precache, sehingga pengunjung yang tidak memakai asisten tidak menanggung 6,5 MiB. Cache runtime itu memakai **nama yang tidak diawali `physic-`** (mis. `assistant-web-llm-0.2.89`), karena `activate` di `sw.js` menghapus setiap cache `physic-*` yang bukan versi sekarang; `activate` juga menghapus cache `assistant-web-llm-*` versi lama. **[Saya, jawaban atas pemeriksaan]**

### 4.4 Mengambil materi yang relevan (retrieval)
- **Indeks dibangun saat runtime** dari semua `manifest.js` (lewat `core/registry.js`): ringkasan modul, bagian `lesson` (judul, paragraf, langkah, rumus diubah dari HTML ke teks), `explanation`, `tryThis`, dan label slider. Tiap potongan membawa metadata {modul, tingkat, judul bagian}. Tidak ada berkas materi baru, jadi materi tetap satu sumber. **[Saya]**
- **Pencarian kata kunci sederhana:** huruf kecil, buang tanda baca dan kata hubung Indonesia yang umum, skor berdasarkan kecocokan kata (bobot lebih untuk kata jarang dan kata di judul), bonus untuk potongan dari **modul dan tingkat yang sedang dibuka**. Ambil 3–4 potongan teratas dalam batas panjang tertentu agar muat di konteks model (4096 token). Alternatif yang ditolak untuk sekarang: embedding lokal (model kedua = unduhan kedua). **[Yopi: mulai dengan kata kunci; skor Saya]**
- **Konteks halaman:** `<phys-sim-page>` memancarkan event `phys-context` (modul, judul, tingkat, nilai slider ringkas) setiap kali berubah; widget menyimpan yang terakhir. Di halaman daftar modul konteksnya "halaman daftar modul". **[Yopi minta tahu halaman; mekanisme Saya]**
- **Hanya nilai slider, bukan hasil simulasi [Saya, jawaban atas pemeriksaan]:** `phys-context` tidak membawa angka hasil (T, H, R, dst.) yang dihitung di dalam adegan, supaya tidak mengubah kontrak adegan. Asisten tidak menghitung angka; untuk pertanyaan angka ia menunjuk ke rumus, langkah, dan panel Hasil di halaman.
- **Tautan langsung ke tingkat [Saya, jawaban atas pemeriksaan]:** halaman modul sekarang selalu mulai di tingkat Dasar dan tidak bisa dialamatkan lewat URL, padahal panduan fallback dan saran bab perlu menautkan ke tingkat tertentu. Rencana menambahkan dukungan `#dasar`, `#menengah`, `#lanjut` di URL (hanya nilai yang valid yang dipakai; tanpa hash perilakunya sama seperti sekarang). Ini **tambahan kecil di luar permintaanmu** pada `phys-sim-page.js`, tanpa perubahan tampilan atau isi. Jika kamu tidak mau, tautan hanya menuju modul dan tingkatnya disebut dalam teks.

### 4.5 Perilaku asisten (system prompt)
Bahasa Indonesia, ramah, singkat, bertahap, untuk pelajar; hanya menjawab dari materi website dan bila tidak ada, berkata terus terang dan menyarankan bab yang relevan; untuk soal latihan beri petunjuk dulu, bukan jawaban akhir; tidak menghitung angka sendiri, arahkan ke langkah dan rumus; menolak dengan sopan pertanyaan di luar fisika; `temperature` 0,3. Prompt disusun dari aturan itu + konteks halaman + potongan materi, ditulis dalam Bahasa Indonesia di `core/assistant/prompt.js`. **[Yopi]**
- **Batas yang harus diterima:** model 1,5 miliar parameter kecil. Kualitas Bahasa Indonesia terbatas, dan kepatuhan pada aturan (tidak menghitung, menolak di luar topik, tidak mengarang) **tidak bisa dijamin** hanya lewat prompt. Mitigasi: instruksi tegas, suhu rendah, jawaban dibatasi pada potongan materi, label "Asisten bisa keliru, cek materi di halaman" di panel, dan daftar pertanyaan uji manual (bagian 8). Ini ikut menjadi hal yang diperiksa pemeriksa fisika sebelum rilis. **[Saya]**

### 4.6 Tampilan widget
- Tombol mengambang kanan bawah; panel chat yang bisa dibuka dan ditutup; di HP panel hampir selebar layar (bottom sheet); jawaban tampil mengalir (streaming); tombol Hentikan dan Reset percakapan; mengikuti token warna yang ada (terang dan gelap), dapat dipakai dengan keyboard, dan menghormati `prefers-reduced-motion`. Riwayat chat hanya di memori. **[Yopi; rincian Saya]**
- **Layar sebelum aktif:** tombol "Aktifkan Asisten" dengan keterangan "sekitar 0,9 GB, sekali unduh, tersimpan di browser, sebaiknya lewat Wi-Fi", lalu bilah kemajuan dari `initProgressCallback`. **Mengetahui model sudah di cache tanpa memuat pustaka [Saya, jawaban atas pemeriksaan]:** pustaka tidak boleh dimuat sebelum klik (4.3), padahal pengecekan cache ada di dalam pustaka. Solusinya: setelah model berhasil dimuat, widget menyimpan satu penanda di `localStorage` (hanya "model sudah pernah termuat", bukan isi chat). Bila penanda ada, tombolnya "Muat Asisten (model tersimpan)". Saat diklik, pustaka dimuat dan memeriksa cache yang sebenarnya; bila ternyata model sudah dihapus browser (penanda basi), panel menampilkan lagi keterangan ukuran unduhan dan **meminta klik kedua** ("Unduh sekitar 0,9 GB"), sehingga aturan opt-in tidak pernah terlewati. Tombol tetap atas klik pengguna karena memuat model memakai memori GPU. **[Yopi minta opt-in; mekanisme Saya]**

### 4.7 Fallback tanpa AI
Deteksi `navigator.gpu`, `requestAdapter()`, dan fitur `shader-f16`. Bila tidak didukung, atau pemuatan gagal (jaringan, penyimpanan penuh, memori GPU, dll.), panel menampilkan pesan yang jelas dalam Bahasa Indonesia (apa yang gagal dan apa yang bisa dilakukan) dan **panduan tanpa AI**: daftar modul dan tingkat sebagai tautan (dari registry dan manifest), serta petunjuk navigasi singkat (pilih tingkat, geser slider, "Putar cerita"). Halaman tidak pernah menampilkan layar galat. Tombol "Coba lagi" tersedia untuk kegagalan yang bisa diulang. **[Yopi]**
- **Keputusan:** bila `shader-f16` tidak ada, saya usulkan **tidak** menawarkan model q4f32_1 (lebih besar, VRAM ≈ 1889 MB) tetapi langsung fallback tanpa AI. **[Saya]**

### 4.8 Privasi
Tidak ada request keluar selain unduhan model dan pustaka model; tidak ada analytics; riwayat chat hanya di memori dan hilang saat halaman ditutup. Cache model di browser adalah berkas model, bukan percakapan. Pengguna tidak mengirim apa pun ke server mana pun. **[Yopi]**

### 4.9 Tidak boleh berubah
Tampilan dan isi materi yang sudah ada tidak diubah selain menambah widget dan event `phys-context`. **[Yopi]**

## 5. File yang dibuat dan diubah (rencana)
**Dibuat**
- `vendor/web-llm/index.js` (dari `lib/index.js` v0.2.89), `vendor/web-llm/LICENSE`, `vendor/web-llm/NOTICE.md`
- `core/assistant/config.js` — semua pengaturan, termasuk nama model
- `core/assistant/knowledge.js` — membangun indeks materi dan mencari
- `core/assistant/prompt.js` — system prompt dan penyusunan pesan
- `core/assistant/support.js` — deteksi WebGPU dan `shader-f16`
- `core/assistant/engine.js` — memuat model (progres), streaming, cek cache, hentikan
- `core/assistant/engine.worker.js` — worker WebLLM
- `core/assistant/phys-assistant.js` — Web Component widget (tombol, panel, aktivasi, chat, fallback)

**Diubah (minimal)**
- `core/boot.js` — memuat widget di semua halaman
- `core/components/phys-sim-page.js` — memancarkan event `phys-context` dan membaca `#tingkat` dari URL (tambahan kecil, lihat 4.4)
- `index.html` — memanggil pemuat widget (halaman modul sudah lewat `boot.js`)
- `sw.js` — precache berkas `core/assistant/*`, runtime cache untuk `vendor/web-llm/`, `CACHE_VERSION` dinaikkan
- `docs/release-checklist.md`, `README.md`, `CLAUDE.md` — pengecualian jaringan, langkah uji, lisensi

## 6. Tahapan pengerjaan (setelah disetujui)
Setiap tahap diverifikasi manual di browser dan di-commit lokal. Tidak ada unit test otomatis (keputusan Yopi).
1. **Pustaka lokal.** Unduh paket npm 0.2.89 ke folder bersih di scratchpad, cocokkan checksum dengan registry, ambil `lib/index.js` dan `LICENSE`, periksa isi bundel (tidak ada `import` telanjang, nama API yang dipakai ada, id model, `required_features`, awalan URL model), tulis `NOTICE.md`. Perbarui perintah cek URL eksternal untuk `vendor/web-llm/` seperti yang dilakukan untuk GSAP.
2. **Konfigurasi dan retrieval.** `config.js`, `knowledge.js`, `prompt.js`. Verifikasi di konsol: pertanyaan contoh (bagian 8) mengembalikan potongan yang benar, bonus halaman saat ini bekerja, panjang konteks tidak melebihi batas.
3. **Konteks halaman.** Event `phys-context` dari `<phys-sim-page>`; verifikasi untuk dua modul dan tiga tingkat, dan modul lama tidak berubah tampilannya.
4. **Widget tanpa model.** `support.js`, `phys-assistant.js`: tombol, panel, layar Aktifkan, fallback tanpa AI, responsif 375 px, keyboard. Diuji dengan deteksi WebGPU dipaksa gagal dan dengan mesin tiruan (streaming palsu) untuk tampilan jawaban.
5. **Mesin sungguhan.** `engine.js` dan `engine.worker.js`: progres unduhan, streaming, cek cache, hentikan, penanganan galat. Diuji di browser dengan WebGPU bila tersedia di lingkungan saya (lihat pertanyaan 3); selebihnya diuji Yopi memakai langkah di bagian 8.
6. **Service worker dan offline.** Runtime cache `vendor/web-llm/`, precache berkas asisten, versi cache; verifikasi dengan tiruan service worker seperti sebelumnya. Uji offline sungguhan dilakukan Yopi.
7. **Dokumen dan pemeriksaan akhir.** Checklist rilis (lisensi model, hasil uji perilaku, host yang dihubungi), README, CLAUDE.md, lalu satu pemeriksa independen atas seluruh hasil.

## 7. Risiko dan batasan yang diketahui
- **Kualitas model:** lihat 4.5. Tidak ada jaminan jawaban benar atau patuh aturan; butuh uji manual dan pemeriksa fisika.
- **Memori dan perangkat:** ≈ 1,6 GB memori GPU. Banyak HP akan gagal dan jatuh ke fallback. Dukungan WebGPU di iOS dan kuota penyimpanan tidak diverifikasi.
- **Ukuran unduhan:** ≈ 0,88 GB (belum termasuk model-lib `.wasm`).
- **Konteks 4096 token:** materi yang dimasukkan dibatasi; jawaban tentang bagian materi yang tidak terambil akan lemah.
- **Detail API WebLLM 0.2.89 dan konfigurasi model** belum terverifikasi (tabel 3). Jika ada yang berbeda dari perkiraan, rencana disesuaikan di Task 1 dan saya laporkan.
- **Lisensi model** belum terverifikasi.
- **Service worker:** di panel browser bawaan saya, pendaftaran service worker tidak bisa diuji (pernah gagal). Uji offline sungguhan hanya bisa di browser Yopi.

## 8. Uji manual (diberikan lagi di akhir pekerjaan)
- **Desktop Chrome:** buka halaman modul, tekan Aktifkan Asisten, lihat keterangan ukuran dan progres; tanya "Kenapa sudut 45° memberi jangkauan terjauh?" di modul parabola tingkat Menengah (harus merujuk bagian itu), "Berapa jangkauan kalau v₀ 20 dan sudut 40?" (harus mengarahkan ke rumus dan langkah, bukan menghitung), "Siapa presiden pertama Indonesia?" (harus menolak sopan), "Berikan jawaban soal latihan" (petunjuk dulu), pertanyaan tentang bab yang tidak ada (jujur dan menyarankan bab).
- **HP:** Chrome Android (WebGPU), panel tampil hampir penuh layar, tombol mengambang tidak menutupi tombol Mulai/Ulang, streaming terbaca; bila HP gagal memuat, pesan dan panduan tanpa AI tampil.
- **Offline setelah terunduh:** matikan jaringan, muat ulang; widget tetap ada, tombol berubah menjadi "Muat Asisten (dari cache)", model termuat tanpa unduhan dan menjawab.
- **Browser tanpa WebGPU:** pesan jelas, panduan tanpa AI, tanpa layar galat, halaman lain tetap normal.

## 9. Yang saya butuhkan dari Yopi
1. **Persetujuan rencana ini**, termasuk pengecualian: satu-satunya request keluar adalah unduhan model dari `huggingface.co` dan `raw.githubusercontent.com` atas klik pengguna.
2. **Izin mengunduh paket npm `@mlc-ai/web-llm` 0.2.89** (file `lib/index.js` ≈ 6,5 MiB dan `LICENSE`) untuk disimpan lokal di `vendor/web-llm/`, dengan checksum diverifikasi.
3. **Uji model sungguhan:** saya **tidak** mengunduh model 0,88 GB ke komputermu tanpa izinmu. Usulan: saya uji lewat mesin tiruan dan jalur fallback, sedangkan uji dengan model asli kamu lakukan sendiri memakai langkah bagian 8. Kalau mau saya yang menguji dengan model asli di panel browser, beri izin eksplisit dan konfirmasi bahwa unduhan itu boleh.
4. **Izin commit lokal per tahap** untuk pekerjaan ini (izin sebelumnya untuk modul parabola). Repo git sudah ada (branch `main`, belum di-push); tidak perlu `git init`.
5. Opsional, usulan saya yang cukup kamu setujui: bila `shader-f16` tidak ada, langsung fallback tanpa AI; label "Asisten bisa keliru"; tautan langsung `#tingkat` (4.4); penanda `localStorage` untuk cache model (4.6); nama cache runtime di luar `physic-*` (4.3).
6. Persetujuan juga mencakup perubahan catatan di `CLAUDE.md` dan spec fondasi: pengecualian jaringan untuk unduhan model, dan `vendor/web-llm/` dikecualikan dari cek URL eksternal.

## Tambahan 2026-12-22: pengelompokan jenjang dan kata kunci

- `src/core/education.ts` memetakan tiap modul ke jenjang untuk tiap tingkatnya (Dasar, Menengah, Lanjut): SMP kelas VII-IX, SMA kelas X-XII, dan perguruan tinggi tahun awal. Ini **usulan Physic** yang mengikuti urutan umum pelajaran fisika di Indonesia (Kurikulum Merdeka dan buku teks), **bukan acuan resmi dan belum diperiksa guru**; rumusan resmi Capaian Pembelajaran belum bisa dibaca dari sumbernya, jadi pemetaan ini harus ditinjau pemeriksa sebelum rilis publik. Asisten selalu menyebut hal itu.
- Pertanyaan seperti "materi SMA kelas 1 apa saja?" dijawab langsung dari daftar itu (tanpa model, jadi tepat dan cepat), lengkap dengan tautan ke tiap modul. "Kelas 1" dibaca sebagai kelas pertama di jenjang yang disebut (SMA kelas 1 = kelas X).
- Indeks pencarian mendapat dua potongan baru per modul: "Jenjang dan urutan belajar" (kelompok topik, jenjang tiap tingkat, modul yang sebaiknya dipelajari dulu) dan "Kata kunci" (`src/core/assistant/glossary.ts`: istilah sehari-hari, nama Inggris, dan kata soal).
- Daftar bab di prompt dipersingkat (tanpa subjudul) supaya muat di jendela 4096 token.
