'use client';

// The module list of the home page: search, school-stage filter and topic links on top, then one compact card per module.
// The query and the stage are kept in the address (?cari=...&jenjang=...), so going back from a module returns to the same list.
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { groupModules, type PlacedGroup, type PlacedModule } from '@/core/curriculum';
import { MODULE_STAGES, type Stage } from '@/core/education';
import { LEVELS, LEVEL_LABELS } from '@/core/levels';
import { DEFAULT_ICON, MODULE_CARDS } from '@/core/module-cards';
import { createModuleSearch } from '@/core/module-search';
import { MODULES, moduleHref } from '@/core/registry';
import type { Level } from '@/core/types';

const GROUPS = groupModules(MODULES);
const PATH = GROUPS.flatMap((group) => group.modules);
const TOPIC_OF = new Map(GROUPS.flatMap((group) => group.modules.map(({ module }) => [module.id, group] as const)));
const searchModules = createModuleSearch(PATH.map(({ module }) => module));

const SCHOOLS = [
  { id: 'smp', label: 'SMP', stages: ['smp7', 'smp8', 'smp9'] },
  { id: 'sma', label: 'SMA', stages: ['sma10', 'sma11', 'sma12'] },
  { id: 'kuliah', label: 'Tingkat lanjut', stages: ['univ'] },
] as const satisfies readonly { id: string; label: string; stages: readonly Stage[] }[];
type School = (typeof SCHOOLS)[number]['id'];

/** The learning levels of a module that are usually met at this school. */
function levelsAt(moduleId: string, school: School): Level[] {
  const stages: readonly Stage[] = SCHOOLS.find((item) => item.id === school)?.stages ?? [];
  const byLevel = MODULE_STAGES[moduleId];
  return byLevel ? LEVELS.filter((_, i) => stages.includes(byLevel[i])) : [];
}

/** "Efek Hall: Tegangan Hall dan Pembawa Muatan" is listed as "Efek Hall"; the module page shows the full title. */
const shortTitle = (title: string): string => title.split(':')[0];

function ModuleCardLink({ item, school, showTopic }: { item: PlacedModule; school: School | null; showTopic: boolean }) {
  const { module, number } = item;
  const card = MODULE_CARDS[module.id];
  const topic = TOPIC_OF.get(module.id);
  const levels = school ? levelsAt(module.id, school) : [];
  return (
    <li data-topic={topic?.id}>
      <Link className="module-card" href={moduleHref(module.id) + (levels.length > 0 ? `#${levels[0]}` : '')} title={module.title}>
        <span className="module-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: card?.icon ?? DEFAULT_ICON }} />
        </span>
        <span className="module-text">
          <strong>{shortTitle(module.title)}</strong>
          <span className="module-hook">{card?.hook ?? module.summary}</span>
          {(showTopic || levels.length > 0) && (
            <span className="module-meta">
              {[showTopic ? topic?.title : null, levels.length > 0 ? `Tingkat ${levels.map((l) => LEVEL_LABELS[l]).join(', ')}` : null]
                .filter(Boolean)
                .join(' · ')}
            </span>
          )}
        </span>
        <span className="module-number" aria-hidden="true">
          {number}
        </span>
      </Link>
    </li>
  );
}

/** The topic whose section is at the top of the screen, for highlighting its link. */
function useCurrentTopic(groups: PlacedGroup[], active: boolean): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    if (!active) return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setCurrent(groups.find((group) => visible.has(group.id))?.id ?? null);
      },
      { rootMargin: '-160px 0px -55% 0px' },
    );
    for (const group of groups) {
      const section = document.getElementById(group.id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [groups, active]);
  return active ? current : null;
}

export function ModuleBrowser() {
  const [query, setQuery] = useState('');
  const [school, setSchool] = useState<School | null>(null);
  const restored = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const topicNav = useRef<HTMLElement>(null);
  const listStart = useRef<HTMLDivElement>(null);

  // The page is static HTML, so the address can only be read in the browser, after the first render.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('cari') ?? '');
    setSchool(SCHOOLS.find((item) => item.id === params.get('jenjang'))?.id ?? null);
  }, []);

  useEffect(() => {
    if (!restored.current) {
      restored.current = true; // first run: the state above is not applied yet
      return;
    }
    const params = new URLSearchParams();
    if (query.trim()) params.set('cari', query.trim());
    if (school) params.set('jenjang', school);
    const search = params.size > 0 ? `?${params}` : '';
    if (search !== window.location.search) window.history.replaceState(null, '', window.location.pathname + search + window.location.hash);
  }, [query, school]);

  const searching = query.trim() !== '';
  const groups = useMemo(
    () =>
      school
        ? GROUPS.map((group) => ({ ...group, modules: group.modules.filter(({ module }) => levelsAt(module.id, school).length > 0) })).filter(
            (group) => group.modules.length > 0,
          )
        : GROUPS,
    [school],
  );
  const results = useMemo(() => {
    if (!searching) return [];
    const allowed = new Map(groups.flatMap((group) => group.modules.map((item) => [item.module.id, item] as const)));
    return searchModules(query).flatMap((id) => allowed.get(id) ?? []);
  }, [groups, query, searching]);
  const count = searching ? results.length : groups.reduce((sum, group) => sum + group.modules.length, 0);
  const currentTopic = useCurrentTopic(groups, !searching);

  // On phones the topic links scroll sideways: keep the current one in sight.
  useEffect(() => {
    const nav = topicNav.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current]');
    if (nav && link) nav.scrollTo({ left: link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2 });
  }, [currentTopic]);

  const onQuery = (next: string) => {
    setQuery(next);
    // Typing while far down the page: go back to where the list starts, so the best results are the first thing in sight.
    const start = listStart.current?.getBoundingClientRect().top ?? 0;
    if (start < 0) window.scrollBy({ top: start });
  };

  const clear = () => {
    setQuery('');
    setSchool(null);
    input.current?.focus();
  };

  return (
    <>
      <div className="school-filter" role="group" aria-label="Jenjang">
        <button type="button" aria-pressed={school === null} onClick={() => setSchool(null)}>
          Semua jenjang
        </button>
        {SCHOOLS.map((item) => (
          <button key={item.id} type="button" aria-pressed={school === item.id} onClick={() => setSchool(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
      <p className="module-count" role="status">
        {searching ? `${count} modul cocok dengan “${query.trim()}”` : `${count} modul, diurutkan dari yang paling dasar`}
        {school ? '. Pembagian jenjang adalah usulan Physic, bukan acuan resmi.' : ''}
      </p>

      <div ref={listStart} />
      <div className="module-toolbar">
        <div className="module-search" role="search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5L21 21" />
          </svg>
          <input
            ref={input}
            type="search"
            aria-label="Cari materi"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Cari: pelangi, kacamata, GLBB…"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
          />
        </div>
        {!searching && (
          <nav className="topic-nav" aria-label="Topik" ref={topicNav}>
            {groups.map((group) => (
              <a key={group.id} data-topic={group.id} href={`#${group.id}`} aria-current={group.id === currentTopic ? 'true' : undefined}>
                {group.title} <span>{group.modules.length}</span>
              </a>
            ))}
          </nav>
        )}
      </div>

      {searching && results.length > 0 && (
        <ul className="module-list" aria-label="Hasil pencarian">
          {results.map((item) => (
            <ModuleCardLink key={item.module.id} item={item} school={school} showTopic />
          ))}
        </ul>
      )}
      {searching && results.length === 0 && (
        <div className="module-empty">
          <p>
            <strong>Belum ada materi yang cocok.</strong>
          </p>
          <p>Coba kata yang lebih umum, misalnya “cahaya” atau “energi”{school ? ', atau pilih semua jenjang' : ''}.</p>
          <button type="button" onClick={clear}>
            Tampilkan semua materi
          </button>
        </div>
      )}
      {!searching &&
        groups.map((group) => (
          <section key={group.id} id={group.id} data-topic={group.id} className="topic" aria-labelledby={`${group.id}-title`}>
            <h2 id={`${group.id}-title`}>{group.title}</h2>
            {group.blurb ? <p>{group.blurb}</p> : null}
            <ul className="module-list">
              {group.modules.map((item) => (
                <ModuleCardLink key={item.module.id} item={item} school={school} showTopic={false} />
              ))}
            </ul>
          </section>
        ))}
    </>
  );
}
