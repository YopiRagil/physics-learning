# Deploy ke fisika.online

Dua pilihan hosting gratis, keduanya cocok karena situs ini hanya berkas statis (`npm run build` menghasilkan folder `out/`, tanpa server, database, atau rahasia). HTTPS wajib karena PWA dan service worker hanya jalan lewat HTTPS.

| | **Vercel (Hobby)** | **GitHub Pages** |
|---|---|---|
| Biaya | Gratis | Gratis |
| Repo privat | Boleh | Hanya paket berbayar (repo harus publik) |
| Syarat penggunaan | **Non-komersial, pemakaian pribadi** (ketentuan Hobby) | Tidak ada syarat khusus untuk situs statis |
| Batas lalu lintas | Sekitar 100 GB per bulan (cek halaman harga terbaru) | Sekitar 100 GB per bulan (batas lunak) |
| Header cache khusus | Bisa (`vercel.json`) | Tidak bisa |
| Pratinjau tiap cabang | Ada (URL pratinjau otomatis) | Tidak ada |
| Diterbitkan ulang saat | Tiap push ke `main` | Manual (workflow `Deploy to GitHub Pages`), atau otomatis bila pemicu `push` diaktifkan |

**Usulan: Vercel** (kamu minta yang gratis, dan repo bisa tetap privat). **Perhatikan syarat Hobby:** Vercel mensyaratkan paket Hobby untuk penggunaan pribadi non-komersial. Situs edukasi gratis tanpa iklan atau penjualan memenuhi syarat itu; bila situs ini nanti dipakai untuk bisnis (misalnya sebagai produk Farmacare, yang saat ini bukan tujuannya), pakai paket berbayar atau GitHub Pages.

Yang sudah disiapkan di repo:

| Berkas | Fungsi |
|---|---|
| `vercel.json` | Perintah build (`npm run build`, yang juga membuat `sw.js`), folder hasil (`out`), garis miring di akhir alamat, dan header cache untuk Vercel |
| `.github/workflows/deploy.yml` | Alternatif GitHub Pages: `npm ci`, `npm run typecheck`, `npm run build`, lalu terbitkan `out/`. Hanya jalan bila dijalankan manual |
| `public/CNAME` | Dipakai GitHub Pages untuk domain `fisika.online` (tidak berpengaruh di Vercel) |
| `public/.nojekyll` | Mencegah GitHub Pages membuang folder `_next/` (tidak berpengaruh di Vercel) |
| `public/_headers` | Header cache untuk Cloudflare Pages atau Netlify (Vercel dan GitHub Pages mengabaikannya) |
| `src/app/robots.ts` dan `robots` di `layout.tsx` | Situs **belum boleh diindeks** mesin pencari sampai pemeriksa fisika menyetujui (lihat bagian 6) |

## A. Deploy ke Vercel (usulan)

1. **Push sudah berhasil** ke `https://github.com/YopiRagil/physics-learning.git` (commit terbaru dari folder ini harus sudah ada di sana).
2. Buka `https://vercel.com/signup`, pilih paket **Hobby**, dan masuk dengan akun GitHub-mu.
3. **Add New → Project**, pilih repo `YopiRagil/physics-learning`. Saat Vercel meminta izin ke GitHub, pilih **Only select repositories** dan beri akses hanya ke repo ini.
4. Di layar konfigurasi biarkan **Framework Preset: Next.js**. Perintah build, folder hasil, dan header sudah dibaca dari `vercel.json`, jadi tidak ada yang perlu diubah (jangan aktifkan "Override"). Klik **Deploy**.
5. Setelah selesai, Vercel memberi alamat bawaan `https://<nama-proyek>.vercel.app/`. Buka dan periksa: beranda tampil, tiap modul bisa dibuka, dan tombol Mulai berjalan. Alamat bawaan ini berfungsi penuh karena situs berada di akar domain.
6. Pasang domain: **Project → Settings → Domains → Add** `fisika.online`, lalu tambahkan juga `www.fisika.online` dan pilih agar `www` dialihkan ke `fisika.online`. Vercel menampilkan **catatan DNS yang harus dibuat; ikuti persis nilai yang ditampilkan di dashboard**. Yang umum untuk Vercel (sepengetahuan saya, bisa berubah): satu catatan `A` untuk `@` ke `76.76.21.21` dan satu `CNAME` untuk `www` ke `cname.vercel-dns.com`. Hapus dulu catatan A/AAAA/CNAME lama bawaan registrar ("parkir") untuk `@` dan `www`.
7. Tunggu sampai domain berstatus **Valid Configuration** (beberapa menit sampai beberapa jam). HTTPS dibuat otomatis oleh Vercel.
8. Selanjutnya: setiap push ke `main` otomatis menjadi Production; push ke cabang lain mendapat URL pratinjau.
9. Rollback: **Deployments** → pilih deployment lama yang bagus → **Promote to Production** (langsung, tanpa build ulang).

Catatan Vercel: tidak ada variabel lingkungan atau rahasia yang dibutuhkan. Unduhan model asisten AI (sekitar 0,9 GB) terjadi dari `huggingface.co` ke browser pengguna, tidak lewat Vercel, jadi tidak memakai kuota lalu lintas. Header cache ada di `vercel.json` (`sw.js` selalu diperiksa ulang; berkas `_next/static` bernama hash dan di-cache lama oleh Vercel secara otomatis). `vercel.json` belum pernah dijalankan di akun Vercel dari sini, jadi periksa hasil deploy pertama dengan bagian 4.

## B. Deploy ke GitHub Pages (alternatif)

Bagian 1 sampai 3 di bawah khusus GitHub Pages.

## 1. Prasyarat GitHub Pages (kamu yang menyiapkan)

1. **Push ke GitHub sudah berhasil.** Repo: `https://github.com/YopiRagil/physics-learning.git`. Commit terbaru dari folder ini harus sudah ada di sana.
2. **Repo harus publik** bila akun GitHub-mu paket Free. GitHub Pages pada repo privat hanya tersedia di paket berbayar. Seluruh kode dan dokumen di repo ikut terlihat publik; tidak ada rahasia di dalamnya (proyek ini hanya berisi materi edukasi).
3. **Akses ke pengaturan DNS fisika.online** (di registrar tempat domain dibeli, atau di Cloudflare bila DNS-nya dipindah ke sana).
4. Untuk domain `.online`, registrar biasanya mengirim **email verifikasi pemilik** setelah pembelian. Domain bisa ditangguhkan bila tidak diverifikasi dalam beberapa hari. Periksa kotak masuk email pendaftar domain.

## 2. Langkah di GitHub (sekali saja)

1. Buka repo → **Settings → Pages**.
2. **Build and deployment → Source: GitHub Actions** (bukan "Deploy from a branch").
3. Buka tab **Actions**, pilih workflow "Deploy to GitHub Pages" dan klik **Run workflow** (workflow ini sengaja hanya berjalan manual; untuk otomatis tiap push, tambahkan pemicu `push` ke `main` di berkasnya). Pastikan berjalan hijau. Setelah selesai, situs sudah hidup di `https://yopiragil.github.io/physics-learning/`. **Alamat ini belum akan berfungsi penuh**, karena situs dibangun untuk berada di akar domain (`/`), bukan di sub-folder `/physics-learning/`. Gunakan domain sendiri (langkah 3 dan 4) untuk melihat hasil yang benar.
4. Di **Settings → Pages → Custom domain**, isi `fisika.online` lalu **Save**. GitHub memeriksa DNS (bisa memakan beberapa menit sampai 24 jam).
5. Setelah muncul tanda centang hijau, aktifkan **Enforce HTTPS**. Sertifikat dibuat otomatis oleh GitHub (Let's Encrypt).
6. Disarankan: **Settings → Pages → Add a domain** di tingkat akun (verifikasi domain lewat catatan TXT) supaya orang lain tidak bisa mengklaim domainmu lewat GitHub Pages.

## 3. Catatan DNS untuk GitHub Pages

Hapus dulu catatan lama yang bentrok (A, AAAA, atau CNAME bawaan "parkir" registrar untuk `@` dan `www`), lalu tambahkan:

| Tipe | Host (Name) | Nilai |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `yopiragil.github.io` |

- Alamat IP di atas adalah yang saya ketahui dari dokumentasi GitHub Pages. **Cocokkan dengan dokumentasi resmi GitHub Pages ("Managing a custom domain for your GitHub Pages site") sebelum dipakai**, karena GitHub bisa mengubahnya.
- Bila domain memakai Cloudflare: awalnya matikan proxy (awan abu-abu, "DNS only") sampai sertifikat GitHub terbit, baru boleh diaktifkan.
- Dengan `fisika.online` sebagai domain utama dan `www` sebagai CNAME, GitHub mengarahkan `www.fisika.online` ke `fisika.online` otomatis.
- TTL 300 sampai 3600 detik. Perubahan DNS bisa butuh waktu untuk menyebar.

## 4. Verifikasi

Cek DNS (tidak mengubah apa pun):

```bash
dig +short fisika.online A
dig +short fisika.online AAAA
dig +short www.fisika.online CNAME
```

Setelah HTTPS aktif:

```bash
curl -sI https://fisika.online/ | head -5
curl -sI https://fisika.online/modules/gravity | head -5
curl -s https://fisika.online/robots.txt
curl -s -o /dev/null -w "%{http_code}\n" https://fisika.online/sw.js
```

Yang diharapkan: `HTTP/2 200` untuk beranda, halaman modul tanpa garis miring dialihkan (301) ke versi dengan garis miring, `robots.txt` berisi `Disallow: /`, dan `sw.js` mengembalikan `200`.

Lalu di browser (Chrome atau Edge): buka `https://fisika.online/`, lalu ikuti bagian 2 di `docs/release-checklist.md` (uji service worker dan offline sungguhan; ini belum pernah dijalankan). Dari sisi build, pengecekan URL cache bisa diulang kapan saja dengan `npm run build`, `npm start`, lalu `npm run check:precache`.

## 5. Header cache di GitHub Pages (tidak berlaku untuk Vercel)

GitHub Pages tidak mengizinkan header khusus, sehingga `public/_headers` tidak berlaku di sana. Dampaknya kecil:
- `sw.js` disajikan dengan cache singkat. Browser tetap memeriksa pembaruan service worker dengan benar (pemeriksaan skrip service worker tidak bergantung pada cache HTTP biasa), jadi versi baru tetap sampai ke pengunjung.
- Berkas `_next/static/*` dicache dengan masa pendek, bukan satu tahun. Berkas ini bernama dengan hash isi, jadi tidak ada risiko berkas basi, hanya sedikit unduhan ulang.

Bila nanti butuh header penuh, pindahkan hosting ke Cloudflare Pages atau Netlify: folder yang diterbitkan tetap `out/`, perintah build `npm run build`, dan `_headers` langsung dipakai.

## 6. Membuka situs untuk mesin pencari

Sampai pemeriksa fisika menyetujui materi (lihat `docs/release-checklist.md` bagian 1), situs sengaja memuat `noindex` dan `robots.txt` yang menolak crawler. Orang yang tahu alamatnya tetap bisa membuka situs dan melihat label "Draf belum diperiksa oleh pemeriksa fisika" di tiap tingkat. Saat siap dibuka:
1. Di `src/app/layout.tsx`, hapus baris `robots: { index: false, follow: false }`.
2. Di `src/app/robots.ts`, ganti `disallow: '/'` dengan `allow: '/'`.
3. Ubah `reviewed` menjadi `true` di manifest tingkat yang sudah diperiksa.
4. Commit dan push ke `main`; Vercel menerbitkan ulang otomatis (GitHub Pages: jalankan workflow).

## 7. Membatalkan atau memperbaiki

- **Rilis bermasalah:** Vercel: Promote deployment lama ke Production. Atau `git revert <commit-bermasalah>` lalu push ke `main` (GitHub Pages: jalankan workflow lagi, atau tab Actions → run lama yang sukses → "Re-run all jobs").
- **Mematikan situs sementara:** Vercel: Project → Settings → hapus domain atau pause proyek. GitHub Pages: Settings → Pages → Unpublish site (domain dan DNS tidak berubah).
- Pengunjung lama menerima versi baru otomatis: `out/sw.js` dibuat ulang tiap build dengan nama cache dari hash isi, dan cache lama dihapus saat service worker baru aktif.

## 8. Yang tidak dilakukan otomatis

Tidak ada langkah di atas yang saya jalankan atas namamu: pengaturan GitHub, DNS, dan registrar adalah akunmu. Workflow tidak memakai secret apa pun. Satu-satunya jaringan keluar dari situs adalah unduhan model asisten AI oleh browser pengguna, setelah pengguna menekan "Aktifkan Asisten" (lihat `CLAUDE.md`).
