import Link from 'next/link';
import { groupModules } from '@/core/curriculum';
import { MODULES, moduleHref } from '@/core/registry';

const PATH = groupModules(MODULES).flatMap((group) => group.modules.map(({ module }) => module));

/** Links to the previous and next module of the learning path. */
export function ModulePager({ moduleId }: { moduleId: string }) {
  const index = PATH.findIndex((module) => module.id === moduleId);
  if (index < 0) return null;
  const previous = PATH[index - 1];
  const next = PATH[index + 1];
  return (
    <nav className="module-pager" aria-label="Modul sebelum dan sesudah">
      {previous && (
        <Link href={moduleHref(previous.id)}>
          <span>← Sebelumnya</span>
          <strong>{previous.title}</strong>
        </Link>
      )}
      {next && (
        <Link className="pager-next" href={moduleHref(next.id)}>
          <span>Berikutnya →</span>
          <strong>{next.title}</strong>
        </Link>
      )}
    </nav>
  );
}
