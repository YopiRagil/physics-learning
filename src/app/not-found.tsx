import type { Metadata } from 'next';
import Link from 'next/link';
import { ThemeSwitch } from '@/components/ThemeSwitch';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' };

export default function NotFound() {
  return (
    <main className="page">
      <div className="top-row">
        <ThemeSwitch />
      </div>
      <h1>Halaman tidak ditemukan</h1>
      <p className="lead">Alamat ini tidak ada atau sudah berubah.</p>
      <p>
        <Link href="/">Lihat semua modul</Link>
      </p>
    </main>
  );
}
