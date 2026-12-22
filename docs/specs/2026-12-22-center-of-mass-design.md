# Physic: Modul Titik Berat dan Kestabilan — Desain

Tanggal: 2026-12-22. Pemilik: Yopi. Status: Yopi meminta "Lanjutkan ke 3 materi berikutnya"; pilihan topik dan isi usulan Claude (**[Saya]**).

## Tujuan (id `center-of-mass`, `src/core/physics/center-of-mass.ts`)
- Dasar (animasi): balok di papan miring; terguling bila garis berat keluar dari alas, tan θ_kritis = b/h.
- Menengah: titik berat pelat L dari dua persegi panjang.
- Lanjut: tumpukan balok di tepi meja, jorokan maksimum (L/2)·H_n; geseran tiap lapis sebagai persentase batasnya.

## Bedanya dengan modul statika
Statika membahas keseimbangan torsi (jungkat-jungkit, balok bertumpu, tangga). Modul ini membahas letak titik berat dan syarat terguling.

## Catatan jujur (**pemeriksa fisika mengonfirmasi**)
Balok sejenis, kaku, tidak tergelincir. Gerak terguling dihitung sebagai rotasi terhadap tepi bawah, I = m(b² + h²)/3, gerak lambat 0,3 kali; berhenti saat sisi menyentuh papan. Satu balok per lapisan.
