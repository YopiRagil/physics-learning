import Link from 'next/link';
import { RECOMMENDED_BEFORE } from '@/core/curriculum';
import { MODULES, moduleHref } from '@/core/registry';

/** Links to the modules worth knowing before this one. */
export function Prerequisites({ moduleId }: { moduleId: string }) {
  const modules = (RECOMMENDED_BEFORE[moduleId] ?? []).flatMap((id) => MODULES.find((module) => module.id === id) ?? []);
  if (modules.length === 0) return null;
  return (
    <p className="sim-before">
      Sebaiknya setelah:{' '}
      {modules.map((module, i) => (
        <span key={module.id}>
          {i > 0 ? ', ' : ''}
          <Link href={moduleHref(module.id)}>{module.title.split(':')[0]}</Link>
        </span>
      ))}
    </p>
  );
}
