import { AUTHOR } from '@/core/author';

// Footer of every page: the author and links to the author's profiles. External links open in a new tab and do not pass
// the page address on (noopener, noreferrer).
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Dibuat oleh <strong>{AUTHOR.name}</strong>
      </p>
      <ul>
        <li>
          <a href={AUTHOR.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn ${AUTHOR.name} (buka di tab baru)`}>
            LinkedIn
          </a>
        </li>
        <li>
          <a href={AUTHOR.github} target="_blank" rel="noopener noreferrer" aria-label={`GitHub ${AUTHOR.name} (buka di tab baru)`}>
            GitHub
          </a>
        </li>
      </ul>
    </footer>
  );
}
