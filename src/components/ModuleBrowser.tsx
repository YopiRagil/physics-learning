'use client';

// The module list of the home page with a search box: with 80+ modules, finding one by name is faster than scrolling.
// Without a query it shows every topic in learning order.
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { groupModules } from '@/core/curriculum';
import { MODULES, moduleHref } from '@/core/registry';

const GROUPS = groupModules(MODULES);

export function ModuleBrowser() {
  const [query, setQuery] = useState('');
  const words = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const groups = useMemo(
    () =>
      words.length === 0
        ? GROUPS
        : GROUPS.map((group) => ({
            ...group,
            modules: group.modules.filter(({ module }) => {
              const text = `${module.title} ${module.summary} ${group.title}`.toLowerCase();
              return words.every((word) => text.includes(word));
            }),
          })).filter((group) => group.modules.length > 0),
    [words],
  );
  const count = groups.reduce((sum, group) => sum + group.modules.length, 0);
  const searching = words.length > 0;

  return (
    <>
      <div className="module-search" role="search">
        <label htmlFor="module-search">Cari modul</label>
        <input
          id="module-search"
          type="search"
          autoComplete="off"
          placeholder="Contoh: gravitasi, lensa, arus"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="module-count" role="status">
          {searching ? `${count} modul ditemukan` : `${count} modul`}
        </p>
      </div>
      {!searching && (
        <nav className="topic-nav" aria-label="Topik">
          {groups.map((group) => (
            <a key={group.id} className="topic-chip" href={`#${group.id}`}>
              {group.title}
            </a>
          ))}
        </nav>
      )}
      {count === 0 && (
        <p className="module-empty">
          Tidak ada modul yang cocok. Coba kata yang lebih umum, atau{' '}
          <button type="button" className="link-button" onClick={() => setQuery('')}>
            tampilkan semua modul
          </button>
          .
        </p>
      )}
      {groups.map((group) => (
        <section key={group.id} id={group.id} className="topic" aria-labelledby={`${group.id}-title`}>
          <h2 id={`${group.id}-title`} className="topic-title">
            {group.title}
          </h2>
          {group.blurb && !searching ? <p className="topic-blurb">{group.blurb}</p> : null}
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
    </>
  );
}
