# Physic: Modul Mikroskop Elektron — Desain

Tanggal: 2026-12-24. Pemilik: Yopi. Status: usulan dari daftar 20 topik baru yang diterima Yopi. Isi tiap tingkat usulan Claude (**[Saya]**).

## Tujuan (id `electron-microscope`, `src/core/physics/electron-microscope.ts`)
Ketiga tingkat beranimasi 3D dan bisa diputar.
- Dasar: benda yang sama (rambut, sel darah, bakteri, virus, atom emas) dilihat dengan cahaya dan dengan elektron; gambarnya dikaburkan sesuai rincian terkecil.
- Menengah: tegangan pemercepat → laju dan panjang gelombang relativistik; arus kumparan → jarak fokus lensa magnet; mengapa tabungnya hampa.
- Lanjut: difraksi melawan aberasi sferis dan bukaan terbaik; mikroskop pemindai dengan elektron sekunder pada lereng.

## Bedanya dengan modul lain
Alat Optik membahas lensa kaca dan perbesaran. Difraksi membahas celah dan kisi. Fisika Kuantum Awal membahas de Broglie tanpa relativitas (1–10 kV) dan celah ganda. Sumur dan Terowongan Kuantum membahas penerowongan, jadi mikroskop terowongan tidak diulang di sini.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)
Halaman dibaca 2026-12-24 lewat ringkasan alat pembaca halaman atau hasil pencarian; rumusnya dihitung ulang sendiri.
- Knoll dan Ruska 1931, Nobel 1986, irisan < 100 nm, sampel kering atau dibekukan, pelapisan logam, elektron sekunder dari beberapa nanometer teratas, resolusi pemindai lebih baik dari 1 nm, dan tembus di bawah 0,05 nm dengan korektor: https://en.wikipedia.org/wiki/Electron_microscope, https://en.wikipedia.org/wiki/Transmission_electron_microscopy, https://en.wikipedia.org/wiki/Scanning_electron_microscope. Korektor pertama 1998–1999 (halaman pertama).
- Difraksi 0,61 λ/α dan aberasi C_s α³: https://www.doitpoms.ac.uk/tlplib/tem/resolution.php. Rumus bukaan terbaik di halaman itu tampaknya salah ketik pangkatnya, jadi tidak dipakai.
- Gabungan akar jumlah kuadrat, lalu turunan = 0: α = (0,61λ/(√3 C_s))^¼ = 0,77(λ/C_s)^¼ dan d = 0,91(C_s λ³)^¼, diturunkan sendiri; seingat Claude sama dengan buku Williams & Carter, belum dicocokkan dengan bukunya. Catatan kuliah https://numis.northwestern.edu/465/Pdf_Notes_2019/imaging.pdf menyamakan kedua suku dan mendapat 0,88 dan 0,69. Konvensi: jari-jari di bidang bayangan Gauss; memakai lingkaran kabur terkecil (¼ C_s α³) memberi angka lebih kecil.
- Lensa lemah (Busch) 1/f = e/(8 m V*) ∫B² dz dengan V* relativistik dan syarat kira-kira V*/(NI)² > 0,009: https://arxiv.org/pdf/1405.4653. Rentang penggeser (≤ 1,4 A, ≥ 20 kV) memenuhi syarat itu.
- Putaran berkas √(e/(8mV*)) ∫B dz: pengetahuan umum, **perlu diperiksa**.
- λ relativistik = h/√(2meV*): 3,70 pm pada 100 kV, 2,51 pm pada 200 kV, 1,97 pm pada 300 kV (hitungan sendiri, tetapan CODATA 2018).
- Hasil elektron sekunder ∝ 1/cos θ, Scherzer 1936, elektron berenergi tinggi melempar atom, dan kawat pijar rusak oleh udara: pengetahuan umum, tidak ada di halaman yang dibaca. **Perlu diperiksa.**
- Contoh buatan sendiri: ukuran dan bentuk benda, 1.000 lilitan, celah 10 mm, sampel di 40 mm, berkas 400 µm, B = μ₀NI/L (inti besi tanpa jenuh, medan rata). Jarak atom emas 0,288 nm adalah nilai umum.
- Kabur gambar tingkat Dasar memakai kurva lonceng dengan σ = 0,344 × rincian terkecil (hampiran bercak Airy). Rincian elektron 1 nm (pemindai) dan 0,2 nm (tembus) nilai khas, bukan hasil hitungan.
- Hamburan di udara hanya gambaran acak yang tetap; energi yang hilang tidak dihitung. Sudut, lebar berkas, dan bercak dilebihkan.
