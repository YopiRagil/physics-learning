import Link from 'next/link';
import { groupModules } from '@/core/curriculum';
import { MODULES, moduleHref } from '@/core/registry';

export default function HomePage() {
  const groups = groupModules(MODULES);
  return (
    <main className="page">
      <h1>Physic</h1>
      <p className="lead">
        Belajar fisika dengan mengubah variabel dan melihat langsung akibatnya. Modul diurutkan dari yang paling dasar; ikuti nomornya
        atau langsung loncat ke topik yang kamu butuhkan.
      </p>
      <nav className="topic-nav" aria-label="Topik">
        {groups.map((group) => (
          <a key={group.id} className="topic-chip" href={`#${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>
      {groups.map((group) => (
        <section key={group.id} id={group.id} className="topic" aria-labelledby={`${group.id}-title`}>
          <h2 id={`${group.id}-title`} className="topic-title">
            {group.title}
          </h2>
          {group.blurb ? <p className="topic-blurb">{group.blurb}</p> : null}
          <div className="cards">
            {group.modules.map(({ module, number, after }) => (
              <Link key={module.id} className="card" href={moduleHref(module.id)}>
                <span className="card-number" aria-label={`Urutan ${number}`}>
                  {number}
                </span>
                <h3>{module.title}</h3>
                <p>{module.summary}</p>
                {after.length > 0 ? <p className="card-after">Sebaiknya setelah: {after.join(', ')}</p> : null}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
