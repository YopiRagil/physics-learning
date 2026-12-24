# Physic: Modul Drone dan Helikopter — Desain

Tanggal: 2026-12-24
Pemilik: Yopi
Status: usulan dari daftar 20 topik baru yang disetujui Yopi (bukan daftar 29 topik). Teks pelajar masih draf (`reviewed: false`).

## Tujuan

- **Dasar** (`scenes/quad.ts`): empat baling-baling mendorong udara ke bawah. Drone naik, melayang, turun, maju dengan miring, dan menoleh karena torsi balik.
- **Menengah** (`scenes/hover.ts`): daya melayang dari teori momentum, pengaruh jari-jari baling-baling, dan waktu terbang terhadap massa baterai.
- **Lanjut** (`scenes/tail.ts`): torsi balik rotor utama helikopter dan dorongan rotor ekor yang menyeimbangkannya.

## Bedanya dengan modul lain

- `aerodynamics`: sayap yang bergerak maju. Di sini udara digerakkan oleh baling-baling dan kendaraannya diam.
- `wind-turbine`: cakram yang mengambil energi dari angin; di sini cakram memberi energi ke udara.
- `rocket`: dorongan dari gas yang dibawa sendiri. `gyroscope`: momentum sudut dan presesi. `rotation`: torsi pada benda tegar secara umum.

## Sumber dan catatan jujur (**pemeriksa fisika mengonfirmasi**)

Wikipedia (teks mentah, dibaca 2026-12-24):
- *Quadcopter*: dua rotor searah dan dua berlawanan jarum jam, menoleh dengan mengubah imbangan torsi, maju dengan mengubah dorongan rotor di satu sisi.
- *Momentum theory* dan *Disk loading*: P = √[T³ / (2ρA)], v = √[T / (2ρA)], cakram tipis tanpa gesekan.
- *Helicopter rotor*: rotor lebar lebih efisien karena menggerakkan banyak udara dengan pelan; torsi rotor memutar badan ke arah sebaliknya; banyak helikopter Amerika berputar berlawanan jarum jam dari atas.
- *Tail rotor* dan *Helicopter*: dorongan rotor ekor searah putaran rotor utama, pedal mengubah sudut bilahnya, kipas dalam sirip, NOTAR, rotor tandem dan sesumbu.
- *Lithium polymer battery / Lithium-ion battery*: rentang energi jenis; dipilih 160 Wh/kg sebagai contoh.

Turunan sendiri (tidak ada di halaman sumber):
- Waktu terbang ∝ m_b / (m₀ + m_b)^(3/2) terbesar pada m_b = 2 m₀.
- Pada laju ujung bilah tetap, P ∝ 1/R dan Ω ∝ 1/R sehingga torsinya tidak bergantung pada R.
- Dorongan sebanding dengan kuadrat putaran (hukum kesebangunan baling-baling, pengetahuan umum).

Nilai contoh:
- Dasar: 1 kg terangkat pada 6.000 putaran per menit, miring 20°, beda dorongan 10% saat menoleh, hambatan 0,06 N/(m/s)², lengan torsi 1,5 cm, momen inersia 0,012 m² per kg, redaman menoleh 1 s.
- Menengah: 50% daya baterai sampai ke udara, 80% isi baterai terpakai.
- Lanjut: efisiensi rotor 75%, ujung bilah 210 m/s, rotor ekor berjari-jari 0,9 m dan 1,2 m di luar ujung bilah utama, jari-jari girasi 1,7 m, redaman 2,5 s.

Batas model:
- Pengaruh tanah, saling ganggu antarrotor, dan angin diabaikan. Batas tenaga motor dan massa baling-baling tidak dihitung, jadi waktu terbang untuk baterai besar atau baling-baling lebar terlalu baik.
- Rotor ekor memakai efisiensi yang sama dengan rotor utama. Geseran ke samping karena dorongan ekor tidak digambar.
- Dalam gerak maju, dorongan dianggap tetap untuk putaran yang sama.
- Pada Dasar gambar berhenti di 0 dan 10 m. Kecepatan putar baling-baling di semua gambar diperlambat.
