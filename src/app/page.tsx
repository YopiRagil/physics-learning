import { ModuleBrowser } from '@/components/ModuleBrowser';

export default function HomePage() {
  return (
    <main className="page">
      <p className="home-brand">Physic</p>
      <h1 className="home-title">Mau belajar fisika apa hari ini?</h1>
      <p className="home-lead">Geser nilainya, lihat langsung akibatnya. Setiap materi punya simulasi, rumus, dan penjelasan bertingkat.</p>
      <ModuleBrowser />
    </main>
  );
}
