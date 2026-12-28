// Processor speed. Physics: src/core/physics/processor-speed.ts, sources: docs/specs/2026-12-28-processor-speed-design.md.
import type { ModuleManifest, Slider } from '../../core/types';

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][]): Slider => ({ id, label, kind: 'choice', options: options.map(([value, name]) => ({ value, label: name })), default: options[0][0] });

const manifest: ModuleManifest = {
  id: 'processor-speed',
  title: 'Kecepatan Prosesor',
  summary: 'Perlambat detak prosesor dua miliar kali, adu dua prosesor, lalu cari tahu mengapa GHz yang lebih tinggi tidak selalu berarti lebih cepat.',
  levels: {
    dasar: { reviewed: false, scene: () => import('./scenes/ticks'), sliders: [
      choice('topic', 'Yang dilihat', [['tick', 'Satu detak'], ['race', 'Adu dua prosesor']]),
      range('clock', 'Satu detak: laju detak', 'GHz', 0.5, 5, 0.5, 3),
      range('rival', 'Adu: detak prosesor jingga', 'GHz', 2, 5, 0.5, 4),
      range('work', 'Adu: tugas per detak si jingga', 'tugas', 1, 4, 1, 1),
    ], lesson: [
        {
          heading: 'Prosesor bekerja mengikuti detak',
          body: [
            'Prosesor adalah bagian komputer dan ponsel yang mengerjakan perintah. Di dalamnya ada sinyal yang naik turun terus dengan teratur. Itulah detaknya, seperti aba-aba dalam baris-berbaris.',
            'Setiap ada detak, setiap bagian menyerahkan hasilnya ke bagian berikutnya. Di gambar, bola maju satu pos setiap detak: ambil perintah, baca artinya, hitung, lalu simpan hasilnya.',
          ],
        },
        {
          heading: 'Apa arti 3 GHz?',
          body: ['Hertz (Hz) berarti "kali per detik". Giga berarti miliar. Jadi 3 GHz berarti 3 miliar detak setiap detik.'],
          steps: [
            { text: 'Lama satu detak pada 3 GHz:', formula: '1 detik ÷ 3 miliar = 0,333 nanodetik = 333 pikodetik' },
            { text: 'Satu nanodetik adalah sepermiliar detik. Banyak detak dalam 4 nanodetik:', formula: '3 × 4 = 12 detak' },
          ],
        },
        {
          heading: 'Seberapa singkat itu?',
          body: [
            'Kita tidak mungkin melihatnya langsung. Karena itu gambar ini diperlambat 2 miliar kali. Satu detik sungguhan akan perlu 2 miliar detik di layar, yaitu lebih dari 63 tahun.',
          ],
        },
        {
          heading: 'GHz lebih tinggi, pasti lebih cepat?',
          body: [
            'Belum tentu. Bayangkan dua orang memindahkan bata. Yang satu melangkah cepat tetapi membawa satu bata. Yang lain melangkah lebih pelan tetapi membawa dua bata sekali jalan.',
            'Prosesor juga begitu. Yang menentukan adalah banyak detak dikali banyak tugas yang selesai setiap detak.',
          ],
          formulas: ['tugas per detik = detak per detik × tugas per detak'],
          steps: [
            { text: 'Jingga, 4 GHz dan 1 tugas per detak:', formula: '4 × 1 = 4 miliar tugas per detik' },
            { text: 'Biru, 3 GHz dan 2 tugas per detak:', formula: '3 × 2 = 6 miliar tugas per detik' },
          ],
        },
        {
          heading: 'Jadi, kapan GHz boleh dibandingkan?',
          body: [
            'GHz adil dibandingkan kalau rancangan prosesornya sama. Untuk prosesor yang berbeda, bandingkan waktu yang diperlukan untuk menjalankan program yang sama.',
            'Detak yang sangat cepat juga membuat prosesor makin panas. Itu dibahas di modul tentang panas prosesor.',
          ],
        },
      ],
      tryThis: [
        'Satu detak: ubah lajunya menjadi 1 GHz. Berapa detak terjadi dalam 4 nanodetik? (4 detak)',
        'Berapa lama satu detak pada 5 GHz? (200 pikodetik)',
        'Adu dua prosesor dengan nilai awal, lalu tekan Mulai. Siapa yang menang? (Biru: 2 nanodetik melawan 3, walau detaknya hanya 3 GHz)',
        'Biarkan tugas per detak si jingga 1. Naikkan detaknya sampai 5 GHz. Apakah bisa menang? (Tidak, jingga tetap perlu 2,4 nanodetik)',
        'Sekarang beri jingga 3 tugas per detak. Pada detak berapa ia seri dengan biru? (2 GHz, sebab 2 × 3 = 3 × 2)',
      ],
    },
    menengah: { reviewed: false, scene: () => import('./scenes/path'), sliders: [
      choice('topic', 'Yang dilihat', [['path', 'Jalur terpanjang'], ['program', 'Waktu program']]),
      range('clock', 'Laju detak f', 'GHz', 1, 6, 0.1, 3),
      range('gates', 'Jalur: banyak gerbang', 'gerbang', 4, 30, 1, 12),
      range('delay', 'Jalur: tunda satu gerbang', 'ps', 5, 30, 1, 15),
      range('count', 'Program: banyak perintah', 'miliar', 1, 10, 1, 6),
      range('cpi', 'Program: detak per perintah (CPI)', 'detak', 0.5, 4, 0.25, 1.5),
    ], lesson: [
        {
          heading: 'Sinyal perlu waktu',
          body: [
            'Hitungan di dalam cip dikerjakan oleh deretan gerbang logika (modul Rangkaian Logika Digital). Setiap gerbang baru mengubah keluarannya sesaat setelah masukannya berubah. Selang itu disebut tunda gerbang, biasanya beberapa sampai puluhan pikodetik. Satu pikodetik (ps) adalah sepertriliun detik.',
            'Di kedua ujung deretan ada register, yaitu tempat menyimpan data yang hanya berubah saat ada detak. Pada satu detak, register pengirim melepas data. Pada detak berikutnya, register penerima menyimpan apa pun yang ada di depannya.',
          ],
        },
        {
          heading: 'Jalur terpanjang menentukan detak',
          body: [
            'Di dalam cip ada sangat banyak jalur, dan semuanya memakai detak yang sama. Jalur yang pendek selesai lebih awal lalu menunggu. Jadi yang membatasi detak hanya jalur yang paling lama, disebut jalur kritis.',
            'Satu detak harus cukup untuk tiga hal: register melepas data, sinyal melewati semua gerbang, dan data sudah diam sebentar sebelum disimpan (waktu siap).',
          ],
          formulas: ['T ≥ t<sub>kirim</sub> + n t<sub>gerbang</sub> + t<sub>siap</sub>', 'f<sub>maks</sub> = 1 / T'],
          steps: [
            { text: '12 gerbang masing-masing 15 ps, register 30 ps dan 20 ps:', formula: 'T = 30 + 180 + 20 = 230 ps' },
            { text: 'Detak tertinggi:', formula: '1 / 230 ps = 4,35 GHz' },
          ],
        },
        {
          heading: 'Kalau detaknya terlalu cepat',
          body: [
            'Prosesornya tidak sekadar terlambat. Register penerima menyimpan data lama, seolah-olah itu hasil yang benar. Hitungan berikutnya ikut salah.',
            'Kalau data tiba tepat di dalam waktu siap, register bisa menyimpan yang lama atau yang baru. Hasilnya tidak bisa diandalkan. Karena itu pembuat cip selalu menyisakan waktu, sebab tunda juga berubah menurut suhu dan tegangan.',
          ],
        },
        {
          heading: 'Dua cara menaikkan detak',
          body: ['Dari rumusnya, ada dua jalan: buat tiap gerbang lebih cepat (transistor yang lebih baik), atau kurangi gerbang di antara dua register. Cara kedua disebut pipeline dan dibahas di tingkat Lanjut.'],
        },
        {
          heading: 'Waktu menjalankan program',
          body: [
            'Yang dirasakan pengguna adalah waktu, bukan GHz. Waktu program adalah hasil kali tiga hal: banyak perintah, rata-rata detak per perintah (CPI, dari bahasa Inggris cycles per instruction), dan lama satu detak.',
            'Di simulasi, ketiganya menjadi panjang, tinggi, dan tebal balok. Isi baloknya adalah waktu.',
          ],
          formulas: ['waktu = N × CPI × T = N × CPI / f'],
          steps: [
            { text: '6 miliar perintah, CPI 1,5, detak 3 GHz:', formula: '6 × 1,5 / 3 = 3 detik' },
            { text: 'Detak dua kali lebih cepat, tetapi CPI juga dua kali:', formula: '6 × 3 / 6 = 3 detik, tidak ada untungnya' },
          ],
        },
        {
          heading: 'CPI bisa kurang dari 1',
          body: [
            'Prosesor modern bisa menyelesaikan beberapa perintah dalam satu detak, sehingga CPI rata-ratanya kurang dari 1. Sebaliknya, menunggu data dari memori membuat CPI membesar.',
            'Di simulasi, CPI dianggap tidak berubah saat detak dinaikkan. Pada komputer sungguhan memori tidak ikut lebih cepat, jadi manfaat menaikkan detak lebih kecil dari hitungan ini.',
          ],
        },
      ],
      tryThis: [
        'Jalur terpanjang, detak 3 GHz, tunda 15 ps. Berapa gerbang paling banyak agar hasilnya masih benar? (18 gerbang, perlu 320 ps dari 333 ps)',
        'Lanjutkan sampai 21 gerbang. Apa yang disimpan penerima? (Data lama, bukan yang seharusnya)',
        'Kembali ke 12 gerbang. Naikkan detak pelan-pelan. Mulai berapa hasilnya tidak pasti? (4,4 GHz, sebab batasnya 4,35 GHz)',
        'Buat tunda gerbang dua kali lebih lama, 30 ps. Apakah batas detaknya jadi setengah? (Tidak persis: dari 4,35 ke 2,44 GHz, sebab waktu register tidak berubah)',
        'Waktu program: turunkan CPI dari 1,5 ke 0,75 pada 3 GHz. Berapa waktunya? (1,5 detik, sama seperti menaikkan detak ke 6 GHz)',
      ],
    },
    lanjut: { reviewed: false, scene: () => import('./scenes/parallel'), sliders: [
      choice('topic', 'Yang dilihat', [['pipe', 'Pipeline'], ['cores', 'Banyak inti']]),
      range('stages', 'Pipeline: banyak tahap k', 'tahap', 1, 40, 1, 10),
      range('wrong', 'Pipeline: tebakan salah per 100 perintah', 'kali', 0, 10, 1, 4),
      range('overhead', 'Pipeline: waktu register t_r', 'ps', 20, 100, 10, 50),
      range('shared', 'Inti: bagian yang bisa dibagi p', '%', 0, 99, 1, 90),
      range('cores', 'Inti: banyak inti N', 'inti', 1, 64, 1, 8),
    ], lesson: [
        {
          heading: 'Pipeline: ban berjalan untuk perintah',
          body: [
            'Tanpa pipeline, perintah berikutnya baru masuk setelah yang sebelumnya melewati seluruh jalur. Dengan register di tengah jalur, jalur terpotong menjadi beberapa tahap. Setiap tahap mengerjakan perintah yang berbeda pada saat yang sama, seperti ban berjalan di pabrik.',
            'Di gambar, panjang jalurnya selalu sama. Yang bertambah hanya sekat registernya (ungu).',
          ],
        },
        {
          heading: 'Untungnya tidak sebesar banyaknya tahap',
          body: ['Setiap register menambah waktu t_r sendiri. Waktu itu tidak bisa dipotong. Jadi berapa pun tahapnya, satu detak tidak akan lebih pendek dari t_r.'],
          formulas: ['T = t<sub>logika</sub> / k + t<sub>r</sub>'],
          steps: [
            { text: 'Jalur 2.000 ps, 10 tahap, register 50 ps:', formula: 'T = 200 + 50 = 250 ps, jadi 4 GHz' },
            { text: 'Tanpa pipeline:', formula: 'T = 2.050 ps' },
            { text: 'Untung terbesar yang mungkin dengan 10 tahap:', formula: '2.050 / 250 = 8,2 kali, bukan 10 kali' },
          ],
        },
        {
          heading: 'Lama satu perintah malah bertambah',
          body: ['Pipeline menaikkan banyak perintah yang selesai per detik, bukan mempercepat satu perintah. Dengan 10 tahap, satu perintah berada di dalam pipa selama 10 × 250 = 2.500 ps, lebih lama dari 2.050 ps.'],
        },
        {
          heading: 'Tebakan cabang yang salah',
          body: [
            'Program penuh percabangan: jika begini, kerjakan ini; jika tidak, kerjakan itu. Hasilnya baru diketahui di ujung pipa. Agar pipa tidak kosong, prosesor menebak jalan mana yang akan diambil.',
            'Kalau tebakannya salah, semua perintah di belakang cabang itu dibuang. Pada model ini, k − 1 detak hilang. Makin panjang pipanya, makin mahal satu tebakan yang salah.',
          ],
          formulas: ['CPI = 1 + h (k − 1)', 'waktu per perintah = (t<sub>logika</sub>/k + t<sub>r</sub>) (1 + h (k − 1))'],
          steps: [
            { text: '10 tahap, h = 4 tebakan salah per 100 perintah:', formula: 'CPI = 1 + 0,04 × 9 = 1,36' },
            { text: 'Waktu rata-rata per perintah:', formula: '250 × 1,36 = 340 ps, atau 6,03 kali lebih cepat dari satu tahap' },
          ],
        },
        {
          heading: 'Jumlah tahap terbaik',
          body: [
            'Pipa pendek: detaknya lambat. Pipa panjang: terlalu banyak yang terbuang. Turunkan waktu per perintah terhadap k dan samakan dengan nol.',
            'Di sekitar titik terbaik, kurvanya landai. Jadi rancangan dengan tahap yang lebih sedikit hampir sama cepatnya, sedangkan panasnya lebih kecil. Panas tidak dihitung di sini, sehingga detak 10 GHz pada 40 tahap bukan angka yang bisa dicapai begitu saja.',
          ],
          formulas: ['k<sub>terbaik</sub> = √( t<sub>logika</sub> (1 − h) / (t<sub>r</sub> h) )'],
          steps: [
            { text: 'h = 0,04 dan t<sub>r</sub> = 50 ps:', formula: '√(2.000 × 0,96 / (50 × 0,04)) = 31 tahap, 8,14 kali' },
            { text: 'Dengan 20 tahap saja:', formula: '7,77 kali' },
          ],
        },
        {
          heading: 'Banyak inti dan hukum Amdahl',
          body: [
            'Kalau detak sulit dinaikkan, prosesor diberi beberapa inti yang bekerja bersamaan. Tetapi hampir setiap pekerjaan punya bagian yang harus berurutan. Bagian itu tetap dikerjakan satu inti sementara yang lain menunggu.',
            'Misalkan p adalah bagian yang bisa dibagi rata ke N inti. Waktu totalnya menjadi (1 − p) + p/N dari waktu semula.',
          ],
          formulas: ['S = 1 / ((1 − p) + p/N)', 'S<sub>batas</sub> = 1 / (1 − p)'],
          steps: [
            { text: 'p = 90%, 8 inti:', formula: '1 / (0,1 + 0,9/8) = 4,71 kali' },
            { text: 'Berapa pun intinya, batasnya:', formula: '1 / 0,1 = 10 kali' },
          ],
        },
        {
          heading: 'Batas model',
          body: [
            'Pipa sungguhan tidak terbagi rata, bisa menjalankan beberapa perintah per detak, dan juga terhenti karena menunggu memori. Banyaknya tebakan salah di sini sengaja dibuat besar supaya terlihat.',
            'Hukum Amdahl menganggap ukuran pekerjaannya tetap. Kalau inti tambahan dipakai untuk pekerjaan yang lebih besar, misalnya simulasi yang lebih teliti, untungnya bisa jauh lebih besar. Sebaliknya, ongkos mengirim data antarinti membuat hasilnya lebih kecil.',
          ],
        },
      ],
      tryThis: [
        'Pipeline, tebakan salah 0. Bandingkan 10 dan 20 tahap. Apakah dua kali lebih cepat? (Tidak: 8,2 menjadi 13,67 kali, sebab waktu register tetap ada)',
        'Tebakan salah 10 per 100, register 50 ps. Mana yang lebih cepat, 19 atau 40 tahap? (19 tahap: 4,72 kali. Pada 40 tahap hanya 4,18 kali walau detaknya 10 GHz.)',
        'Kembalikan tebakan salah ke 4, lalu naikkan waktu register ke 100 ps. Berapa jumlah tahap terbaiknya sekarang? (Sekitar 22, turun dari 31)',
        'Banyak inti, p = 90%. Naikkan inti dari 8 ke 64. Berapa kali lebih cepat? (Dari 4,71 menjadi 8,77 kali, tidak pernah sampai 10)',
        'Dengan 64 inti, naikkan p menjadi 99%. (39,26 kali. Bagian berurutan yang 1% saja sudah membuang lebih dari sepertiga kemampuan.)',
      ],
    },
  },
};
export default manifest;
