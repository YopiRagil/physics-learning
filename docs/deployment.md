# Deploy ke fisika.online (GitHub Pages, gratis)

Hosting: **GitHub Pages**. Gratis, tanpa syarat non-komersial, HTTPS otomatis, dan cocok karena situs ini hanya berkas statis (`npm run build` menghasilkan folder `out/`, tanpa server, database, atau rahasia). HTTPS wajib karena PWA dan service worker hanya jalan lewat HTTPS.

Yang sudah disiapkan di repo:

| Berkas | Fungsi |
|---|---|
| `.github/workflows/deploy.yml` | Setiap push ke `main` (atau dijalankan manual): `npm ci`, `npm run typecheck`, `npm run build`, lalu terbitkan `out/` ke GitHub Pages |
| `public/CNAME` | Menyatakan domain `fisika.online` |
| `public/.nojekyll` | Mencegah GitHub Pages membuang folder berawalan garis bawah (`_next/` berisi seluruh JavaScript situs) |
| `public/_headers` | Header cache untuk Cloudflare Pages atau Netlify (GitHub Pages mengabaikannya; hanya berguna kalau nanti pindah hosting) |
| `src/app/robots.ts` dan `robots` di `layout.tsx` | Situs **belum boleh diindeks** mesin pencari sampai pemeriksa fisika menyetujui (lihat bagian 6) |

## 1. Prasyarat (kamu yang menyiapkan)

1. **Push ke GitHub sudah berhasil.** Repo: `https://github.com/YopiRagil/physics-learning.git`. Commit terbaru harus sudah ada di cabang `main` di sana (lewat PR yang digabung, atau push langsung).
2. **Repo harus publik** bila akun GitHub-mu paket Free. GitHub Pages pada repo privat hanya tersedia di paket berbayar. Seluruh kode dan dokumen ikut terlihat publik; tidak ada rahasia di dalamnya (proyek ini hanya berisi materi edukasi). Cek di Settings → General → Danger Zone → Change visibility.
3. **Akses ke pengaturan DNS fisika.online** (di registrar tempat domain dibeli, atau di Cloudflare bila DNS-nya dipindah ke sana).
4. Untuk domain `.online`, registrar biasanya mengirim **email verifikasi pemilik** setelah pembelian. Domain bisa ditangguhkan bila tidak diverifikasi dalam beberapa hari. Periksa kotak masuk email pendaftar domain.

## 2. Langkah di GitHub (sekali saja)

1. Buka repo → **Settings → Pages**.
2. **Build and deployment → Source: GitHub Actions** (bukan "Deploy from a branch").
3. Buka tab **Actions** dan pastikan workflow "Deploy to GitHub Pages" berjalan hijau. Workflow ini berjalan otomatis setiap push ke `main`; kalau perlu menjalankannya sekarang, pilih workflow itu lalu **Run workflow**. Setelah selesai, situs hidup di `https://yopiragil.github.io/physics-learning/`. **Alamat ini belum akan berfungsi penuh**, karena situs dibangun untuk berada di akar domain (`/`), bukan di sub-folder `/physics-learning/`. Gunakan domain sendiri (langkah 4 dan bagian 3) untuk melihat hasil yang benar.
4. Di **Settings → Pages → Custom domain**, isi `fisika.online` lalu **Save**. GitHub memeriksa DNS (bisa memakan beberapa menit sampai 24 jam).
5. Setelah muncul tanda centang hijau, aktifkan **Enforce HTTPS**. Sertifikat dibuat otomatis oleh GitHub (Let's Encrypt).
6. Disarankan: verifikasi domain di tingkat akun (**Settings akun → Pages → Add a domain**, lewat catatan TXT) supaya orang lain tidak bisa mengklaim domainmu lewat GitHub Pages.

## 3. Catatan DNS di registrar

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

## 5. Header cache di GitHub Pages

GitHub Pages tidak mengizinkan header khusus, sehingga `public/_headers` tidak berlaku di sana. Dampaknya kecil:
- `sw.js` disajikan dengan cache singkat. Browser tetap memeriksa pembaruan service worker dengan benar (pemeriksaan skrip service worker tidak bergantung pada cache HTTP biasa), jadi versi baru tetap sampai ke pengunjung.
- Berkas `_next/static/*` dicache dengan masa pendek, bukan satu tahun. Berkas ini bernama dengan hash isi, jadi tidak ada risiko berkas basi, hanya sedikit unduhan ulang.

Alternatif gratis lain bila nanti butuh header penuh atau repo harus privat: **Cloudflare Pages** (gratis, repo privat boleh, tanpa syarat non-komersial). Folder yang diterbitkan tetap `out/`, perintah build `npm run build`, dan `_headers` langsung dipakai.

## 6. Membuka situs untuk mesin pencari

Sampai pemeriksa fisika menyetujui materi (lihat `docs/release-checklist.md` bagian 1), situs sengaja memuat `noindex` dan `robots.txt` yang menolak crawler. Orang yang tahu alamatnya tetap bisa membuka situs dan melihat label "Draf belum diperiksa oleh pemeriksa fisika" di tiap tingkat. Saat siap dibuka:
1. Di `src/app/layout.tsx`, hapus baris `robots: { index: false, follow: false }`.
2. Di `src/app/robots.ts`, ganti `disallow: '/'` dengan `allow: '/'`.
3. Ubah `reviewed` menjadi `true` di manifest tingkat yang sudah diperiksa.
4. Commit dan push ke `main`; workflow menerbitkan ulang.

## 7. Membatalkan atau memperbaiki

- **Rilis bermasalah:** `git revert <commit-bermasalah>` lalu push ke `main`; workflow menerbitkan versi sebelumnya. Alternatif: tab Actions → pilih run lama yang sukses → "Re-run all jobs".
- **Mematikan situs sementara:** Settings → Pages → Unpublish site (domain dan DNS tidak berubah).
- Pengunjung lama menerima versi baru otomatis: `out/sw.js` dibuat ulang tiap build dengan nama cache dari hash isi, dan cache lama dihapus saat service worker baru aktif.

## 8. Yang tidak dilakukan otomatis

Tidak ada langkah di atas yang saya jalankan atas namamu: pengaturan GitHub, DNS, dan registrar adalah akunmu. Workflow tidak memakai secret apa pun. Satu-satunya jaringan keluar dari situs adalah unduhan model asisten AI oleh browser pengguna, setelah pengguna menekan "Aktifkan Asisten" (lihat `CLAUDE.md`).
