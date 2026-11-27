import Link from 'next/link';
import { MODULES, moduleHref } from '@/core/registry';

export default function HomePage() {
  return (
    <main className="page">
      <h1>Physic</h1>
      <p className="lead">Belajar fisika dengan mengubah variabel dan melihat langsung akibatnya.</p>
      <div className="cards">
        {MODULES.map((module) => (
          <Link key={module.id} className="card" href={moduleHref(module.id)}>
            <h2>{module.title}</h2>
            <p>{module.summary}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
