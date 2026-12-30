import type { LevelConfig, ModuleManifest, Slider } from '@/core/types';

// DRAFT for physics review. Formulas, sources and check values: docs/specs/2026-12-30-laser-cooling-design.md.

const range = (id: string, label: string, unit: string, min: number, max: number, step: number, value: number): Slider => ({ id, label, kind: 'range', unit, min, max, step, default: value });
const choice = (id: string, label: string, options: [string, string][], value = options[0][0]): Slider => ({ id, label, kind: 'choice', options: options.map(([option, text]) => ({ value: option, label: text })), default: value });
const atom = choice('atom', 'Jenis atom', [['na', 'Natrium'], ['rb', 'Rubidium-87']]);

const dasar: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/push'),
  sliders: [
    choice('topic', 'Yang diamati', [['stop', 'Dorongan foton'], ['colour', 'Warna yang pas']]),
    atom,
    range('speed', 'Dorongan: laju awal atom', 'm/s', 100, 800, 50, 600),
    choice('tune', 'Warna: laser terhadap warna atom', [['below', 'Sedikit di bawah'], ['exact', 'Tepat'], ['above', 'Sedikit di atas']]),
    range('slow', 'Warna: laju atom', 'm/s', 2, 10, 1, 6),
  ],
  lesson: [
    {
      heading: 'Cahaya bisa mendorong',
      body: [
        'Bayangkan bola boling yang menggelinding. Lempari dari depan dengan bola pingpong. Satu lemparan hampir tidak terasa, tetapi puluhan ribu lemparan bisa menghentikannya.',
        'Atom gas bergerak secepat peluru. Bola pingpongnya adalah foton, yaitu butir cahaya. Setiap kali atom menyerap satu foton dari depan, lajunya berkurang sedikit.',
        'Setelah menyerap, atom memancarkan cahaya lagi ke arah acak. Dorongan dari pancaran acak itu rata-rata saling meniadakan. Yang tersisa hanya dorongan dari arah laser.',
      ],
    },
    {
      heading: 'Berapa foton untuk berhenti?',
      formulas: ['perubahan laju tiap foton = h / (λ m)', 'N = m v / (h/λ)'],
      steps: [
        { text: 'Satu foton kuning mengubah laju atom natrium sebesar:', formula: 'h / (λ m) = 2,95 cm/s' },
        { text: 'Untuk menghentikan atom natrium berlaju 600 m/s:', formula: 'N = 600 / 0,0295 ≈ 20 ribu foton' },
        { text: 'Atom natrium bisa menyerap paling banyak sekitar 31 juta foton tiap detik, jadi ia berhenti dalam:', formula: 't ≈ 0,66 ms, sejauh sekitar 20 cm' },
      ],
    },
    {
      heading: 'Memilih atom yang mendekat',
      body: [
        'Atom hanya menyerap warna yang sangat tertentu. Laser disetel sedikit di bawah warna itu, jadi atom yang diam hampir tidak menyerapnya.',
        'Bagi atom yang mendekati laser, frekuensi cahaya terasa naik, seperti sirene ambulans yang mendekat terdengar lebih tinggi. Warnanya menjadi pas, lalu atom menyerap dan direm.',
        'Suhu gas menunjukkan seberapa cepat atomnya bergerak acak. Jadi memperlambat atom berarti mendinginkannya.',
      ],
    },
    {
      heading: 'Aman dengan laser',
      body: ['Jangan pernah mengarahkan laser ke mata, termasuk laser kecil. Percobaan ini memerlukan ruang hampa dan laser khusus di laboratorium, bukan untuk dicoba di rumah.'],
    },
  ],
  tryThis: [
    'Pada "Dorongan foton", ganti natrium dengan rubidium pada laju 600 m/s. Mana yang perlu lebih banyak foton? (Rubidium, sekitar 102 ribu, lima kali natrium. Atomnya lebih berat dan dorongan fotonnya lebih kecil.)',
    'Ubah laju awal natrium dari 400 menjadi 800 m/s. Apa yang terjadi pada jumlah foton dan jarak berhenti? (Foton menjadi dua kali, dari sekitar 13,6 ribu menjadi 27,2 ribu. Jarak menjadi empat kali, dari 8,82 cm menjadi 35,3 cm.)',
    'Pada "Warna yang pas", setel laser sedikit di atas warna atom. Atom mana yang paling banyak menyerap? (Yang menjauh. Ia didorong searah geraknya sehingga makin cepat.)',
    'Untuk rubidium dan laser sedikit di bawah warna atom, laju berapa yang membuat atom mendekat paling banyak menyerap? (8 m/s, sekitar 99%.)',
  ],
};

const menengah: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/molasses'),
  sliders: [
    choice('topic', 'Yang diamati', [['force', 'Dua laser berhadapan'], ['cloud', 'Suhu awan atom'], ['trap', 'Jebakan magnet-optik']]),
    atom,
    choice('side', 'Warna laser', [['below', 'Di bawah warna atom'], ['above', 'Di atas warna atom']]),
    range('offset', 'Jarak dari warna atom', 'Γ', 0.3, 3, 0.1, 1),
    range('power', 'Gaya dan jebakan: kuat laser s', '', 0.1, 1, 0.1, 0.5),
    range('speed', 'Gaya: laju awal', 'm/s', 2, 25, 1, 10),
    range('gradient', 'Jebakan: perubahan medan', 'G/cm', 0, 20, 1, 10),
  ],
  lesson: [
    {
      heading: 'Seberapa sering atom menyerap',
      body: [
        'Γ (gamma) adalah lebar alami warna atom: 9,8 MHz untuk natrium dan 6,1 MHz untuk rubidium-87. δ adalah jarak frekuensi laser dari warna atom.',
        'Huruf s adalah kuat laser dibandingkan kuat jenuh. Bila s jauh lebih besar dari 1, atom tidak sempat menyerap lebih cepat lagi.',
      ],
      formulas: ['R = (Γ/2) · s / (1 + s + 4δ²/Γ²)', 'δ yang dirasakan = δ ± v/λ (dalam Hz)'],
    },
    {
      heading: 'Dua laser menjadi rem',
      body: [
        'Pasang dua laser yang berhadapan, keduanya di bawah warna atom. Ke arah mana pun atom bergerak, laser di depannya terasa lebih pas. Gaya total selalu melawan gerak, seperti bergerak di dalam madu. Susunan ini disebut molase optik.',
        'Bila laser di atas warna atom, yang terasa pas adalah laser di belakang. Atom malah makin cepat.',
        'Rem ini hanya kuat di sekitar laju tertentu. Atom yang terlalu cepat hampir tidak direm.',
      ],
      formulas: ['F = (h/λ) (R<sub>kiri</sub> − R<sub>kanan</sub>)'],
    },
    {
      heading: 'Batas Doppler',
      body: ['Setiap foton yang diserap dan dipancarkan juga memberi tendangan acak. Tendangan ini memanaskan atom. Suhu berhenti turun saat pemanasan dan pengereman seimbang.'],
      formulas: ['T = (ħΓ/8k) (1 + 4δ²/Γ²) / (|δ|/Γ)', 'T<sub>D</sub> = ħΓ/2k, pada |δ| = Γ/2'],
      steps: [
        { text: 'Natrium:', formula: 'T<sub>D</sub> = 235 µK' },
        { text: 'Rubidium-87:', formula: 'T<sub>D</sub> = 146 µK' },
        { text: 'Sebagai pembanding, suhu ruang sekitar 300 K, lebih dari sejuta kali batas Doppler natrium.', formula: '300 K / 235 µK ≈ 1,3 juta' },
      ],
    },
    {
      heading: 'Jebakan magnet-optik',
      body: [
        'Molase hanya mengerem, tidak mengumpulkan. Dua kumparan dengan arus berlawanan membuat medan magnet yang nol di tengah dan makin kuat ke tepi.',
        'Medan menggeser warna atom (efek Zeeman). Dengan polarisasi laser yang tepat, atom di sebelah kanan lebih banyak menyerap laser yang mendorong ke kiri, dan sebaliknya. Atom ditarik ke tengah.',
      ],
      formulas: ['geseran warna = v/λ + μ<sub>B</sub> B(x)/h'],
    },
  ],
  tryThis: [
    'Pada "Dua laser berhadapan", pindahkan laser ke atas warna atom. Apa yang terjadi? (Gaya menjadi searah gerak dan atom makin cepat.)',
    'Untuk natrium dengan s = 0,5 dan laju awal 10 m/s, bandingkan δ = −0,5 Γ, −1 Γ, dan −2 Γ. Mana yang paling cepat mengerem? (−1 Γ, sekitar 77 µs. Pada −0,5 Γ perlu 97 µs dan pada −2 Γ perlu 310 µs.)',
    'Pada "Suhu awan atom", cari jarak warna yang memberi suhu terendah. (0,5 Γ. Suhunya 235 µK untuk natrium dan 146 µK untuk rubidium.)',
    'Pada "Jebakan magnet-optik", buat perubahan medan 0 G/cm. Apakah atom tetap terkumpul? (Tidak. Atom direm, lalu tertinggal sekitar 3 mm dari tengah.)',
  ],
};

const lanjut: LevelConfig = {
  reviewed: false,
  scene: () => import('./scenes/uses'),
  sliders: [
    choice('topic', 'Yang diamati', [['jitter', 'Pinset cahaya: getaran'], ['pull', 'Pinset cahaya: mengukur gaya'], ['clock', 'Jam air mancur atom']]),
    range('power', 'Pinset: daya laser', 'mW', 10, 500, 10, 100),
    range('radius', 'Pinset: jari-jari manik', 'nm', 50, 150, 10, 100),
    range('force', 'Mengukur gaya: gaya aliran', 'pN', 0, 5, 0.1, 1),
    range('height', 'Jam: tinggi lontaran', 'm', 0.1, 1, 0.05, 0.5),
    range('heat', 'Jam: suhu awan', 'µK', 1, 125, 1, 2),
  ],
  lesson: [
    {
      heading: 'Pinset cahaya',
      body: [
        'Laser yang difokuskan tajam bisa memegang manik bening berukuran nanometer. Medan listrik cahaya membuat muatan manik sedikit bergeser. Karena itu manik tertarik ke tempat cahaya paling terang.',
        'Gaya ini berbeda dari dorongan foton di dua tingkat sebelumnya. Arahnya menuju fokus, bukan searah laser.',
      ],
      formulas: ['F = (2π n a³/c) · (m² − 1)/(m² + 2) · ∇I', 'm = n<sub>manik</sub> / n<sub>air</sub>'],
    },
    {
      heading: 'Mengukur kekakuan dari getaran',
      body: [
        'Molekul air terus menabrak manik sehingga ia bergetar. Untuk geseran kecil, jebakan bekerja seperti pegas. Energi rata-rata pegas pada satu arah adalah setengah kT.',
        'Jadi kekakuan bisa dihitung dari catatan letak manik saja, tanpa mengetahui ukuran atau bahan manik.',
      ],
      formulas: ['½ k ⟨x²⟩ = ½ k<sub>B</sub> T', 'k = k<sub>B</sub> T / ⟨x²⟩'],
      steps: [
        { text: 'Contoh 100 mW dan jari-jari 100 nm: manik bergetar 17,7 nm.', formula: 'k = 4,12 × 10⁻²¹ J / (17,7 nm)² ≈ 13,2 pN/µm' },
      ],
    },
    {
      heading: 'Mengukur gaya piconewton',
      body: [
        'Setelah kekakuan diketahui, geseran manik menunjukkan gaya. Cara ini dipakai untuk mengukur gaya satu molekul, misalnya protein motor di dalam sel.',
        'Hubungan lurus hanya berlaku dekat tengah. Di atas gaya terbesar, manik terlepas.',
      ],
      formulas: ['F ≈ k x', 'F<sub>maks</sub> = 2U₀ / (w√e), pada x = w/2'],
    },
    {
      heading: 'Jam air mancur atom',
      body: [
        'Awan sesium dingin dilontarkan ke atas dan jatuh lagi melalui rongga gelombang mikro yang sama. Atom diuji dua kali, saat naik dan saat turun. Makin lama jeda T, makin sempit garis yang dilihat jam.',
        'Awan harus sangat dingin. Atom yang panas menyebar sebelum sempat kembali ke lubang rongga.',
      ],
      formulas: ['T = 2 √(2h/g)', 'Δf = 1/(2T)'],
      steps: [
        { text: 'Untuk tinggi 0,5 m:', formula: 'T = 0,639 s dan Δf = 0,78 Hz' },
        { text: 'Frekuensi jam sesium 9.192.631.770 Hz. Angka ini dipakai untuk mendefinisikan satu detik.', formula: 'Δf / f ≈ 1 : 11,7 miliar' },
      ],
    },
    {
      heading: 'Lebih dingin dari batas Doppler',
      body: [
        'Sesium 2 µK jauh di bawah batas Doppler sesium, sekitar 125 µK. Itu dicapai dengan pendinginan sub-Doppler, yang memakai polarisasi cahaya dan beberapa keadaan dasar atom.',
        'Batas berikutnya adalah tendangan satu foton, atau batas pentalan. Untuk sesium nilainya sekitar 0,2 µK.',
      ],
      formulas: ['T<sub>pentalan</sub> = (h/λ)² / (m k<sub>B</sub>)'],
    },
  ],
  tryThis: [
    'Pada "Pinset cahaya: getaran", naikkan daya dari 100 menjadi 400 mW dengan jari-jari 100 nm. Berapa getarannya? (Dari 17,7 menjadi 8,84 nm. Daya empat kali membuat getaran setengahnya.)',
    'Untuk manik 50 nm, berapa daya terkecil agar jebakan jauh lebih dalam daripada dorongan panas (10 kT)? (40 mW.)',
    'Pada "Mengukur gaya", pakai manik 100 nm dan gaya 3 pN. Berapa daya terkecil yang masih menahannya? (160 mW.)',
    'Pada "Jam air mancur atom", bandingkan tinggi 0,25 m dan 1 m. Apa yang terjadi pada lebar garis? (Turun dari 1,11 menjadi 0,55 Hz. Tinggi empat kali membuat T dua kali.)',
    'Naikkan suhu awan sampai 125 µK pada tinggi 0,5 m. Berapa bagian atom yang kembali? (Hanya 0,4%, padahal pada 2 µK masih 20%.)',
  ],
};

const manifest: ModuleManifest = {
  id: 'laser-cooling',
  title: 'Mendinginkan Atom dengan Laser',
  summary: 'Hentikan atom dengan dorongan foton, buat rem dan jebakan dari cahaya, lalu pakai atom dingin untuk jam dan sinar laser sebagai pinset.',
  levels: { dasar, menengah, lanjut },
};

export default manifest;
