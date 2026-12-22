# Physic: Modul Listrik Rumah Tangga — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: usulan Claude (**[Saya]**), menunggu persetujuan Yopi. Pilihan "tiga modul" diputuskan Yopi.
Spec fondasi: `docs/specs/2026-11-25-physic-gravity-design.md`. Aturan proyek: `CLAUDE.md`. Pelengkap `circuits`, `ac`, dan `transformer`.

## 1. Maksud dan alasan
`circuits` menjelaskan hukum Ohm dan seri-paralel, tetapi belum menjawab pertanyaan sehari-hari: berapa biaya sebuah alat, dan mengapa MCB turun. Modul ini mengisi celah materi energi dan daya listrik SMP dan SMA. **[Saya]**

Pendekatan yang dipertimbangkan: (A) dua modul, (B) tiga modul, (C) memperluas `circuits` dan `heat-transfer`. Yopi memilih B.

## 2. Tujuan (id `household-electricity`, rumus di `src/core/physics/household.ts`)
Jaringan rumah 220 V. Alat dianggap beban resistif (faktor daya 1).
- **Dasar (`appliance`, statis):** satu alat. Slider: `appliance` (pilihan: lampu LED 10 W, kipas 50 W, TV 100 W, kulkas 125 W, setrika 350 W, pompa 250 W, AC 750 W), `hours` (jam per hari, 0–24 langkah 0,5, awal 6), `tariff` (Rp/kWh, 400–2000 langkah 50, awal 1500, **tarif contoh**). Layar: daya, energi 30 hari (kWh), biaya 30 hari, batang perbandingan.
- **Menengah (`circuit`, statis):** instalasi paralel dengan MCB. Slider: empat sakelar alat (lampu 10 W, setrika 350 W, pompa 250 W, AC 750 W), `extra` (beban tambahan 0–2000 W langkah 50, awal 0), `mcb` (pilihan 2 A/450 VA, 4 A/900 VA, 6 A/1300 VA, 10 A/2200 VA). Layar: arus tiap cabang, arus total, status MCB (putus bila I total > rating), pesan mengapa paralel: tiap alat mendapat 220 V dan bisa dinyalakan sendiri.
- **Lanjut (`wire`, statis):** rugi daya di kabel. Slider: `power` (W, 100–3000 langkah 50, awal 1000), `length` (panjang kabel satu arah, m, 5–50 langkah 1, awal 20), `area` (pilihan 0,75 / 1,5 / 2,5 / 4 mm², awal 1,5). Layar: R kabel = ρ·2L/A, arus, tegangan jatuh, daya terbuang jadi panas. Arus dihitung dari rangkaian seri beban + kabel.

## 3. Bukan tujuan
Daya reaktif dan faktor daya, tiga fasa, grounding dan ELCB secara rinci (hanya disebut dalam teks keselamatan), kurva waktu putus MCB (MCB asli tidak putus seketika), golongan tarif PLN resmi, panduan memasang instalasi.

## 4. Rumus dan sumber (**pemeriksa fisika mengonfirmasi**)
P = V·I; E = P·t; 1 kWh = 3,6 MJ; biaya = E × tarif; I_total = ΣI; R = ρL/A dengan ρ tembaga 1,68 × 10⁻⁸ Ω·m pada 20 °C (Serway & Jewett, tabel resistivitas).

## 5. Nilai acuan (220 V)
- LED 10 W, 6 jam/hari, 30 hari, Rp1.500: 1,8 kWh, Rp2.700.
- Setrika 350 W, 8 jam/hari: 84 kWh, Rp126.000. Kulkas 125 W, 24 jam: 90 kWh, Rp135.000.
- Arus: 10 W → 0,045 A; 75 W → 0,341 A; 350 W → 1,591 A; 1000 W → 4,545 A.
- MCB 2 A: setrika + pompa = 2,73 A → putus. MCB 4 A: setrika + pompa + AC = 6,14 A → putus.

## 6. Catatan jujur
Tarif adalah contoh dan teks menyuruh siswa memeriksa tagihan sendiri. VA dianggap setara W. Kulkas dan AC tidak menarik daya penuh terus-menerus; angkanya perkiraan atas. Teks memuat peringatan: jangan membongkar instalasi listrik sendiri.
