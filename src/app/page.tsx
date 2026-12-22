import { ModuleBrowser } from '@/components/ModuleBrowser';

export default function HomePage() {
  return (
    <main className="page">
      <h1>Physic</h1>
      <p className="lead">
        Belajar fisika dengan mengubah variabel dan melihat langsung akibatnya. Modul diurutkan dari yang paling dasar; ikuti nomornya
        atau langsung loncat ke topik yang kamu butuhkan.
      </p>
      <ModuleBrowser />
    </main>
  );
}
