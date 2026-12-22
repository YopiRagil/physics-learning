// Search over the module list of the home page. Besides titles it looks at the glossary (everyday words, English names,
// symbols), so "pelangi" finds the dispersion module and "sirine" the Doppler module. Better matches come first.
import { GLOSSARY } from './assistant/glossary';
import { MODULE_CARDS } from './module-cards';
import type { ModuleEntry } from './registry';

interface IndexedModule {
  id: string;
  title: string;
  hook: string;
  words: string;
  summary: string;
}

const normalize = (text: string): string =>
  ` ${text
    .toLowerCase()
    .replace(/\s*=\s*/g, '=')
    .replace(/[^\p{L}\p{N}=]+/gu, ' ')
    .trim()} `;

const queryWords = (query: string): string[] => normalize(query).trim().split(' ').filter(Boolean);

export function createModuleSearch(modules: ModuleEntry[]): (query: string) => string[] {
  const index: IndexedModule[] = modules.map((module) => ({
    id: module.id,
    title: normalize(module.title),
    hook: normalize(MODULE_CARDS[module.id]?.hook ?? ''),
    words: normalize(GLOSSARY[module.id] ?? ''),
    summary: normalize(module.summary),
  }));

  // A whole word counts most, then the start of a word (while typing), then the inside of a longer word ("cepat" in "percepatan").
  // A single letter must be a whole word, or it would match nearly everything.
  const hit = (text: string, word: string): number => {
    if (text.includes(` ${word} `)) return 1.5;
    if (word.length > 1 && text.includes(` ${word}`)) return 0.7;
    return word.length >= 4 && text.includes(word) ? 0.4 : 0;
  };

  /** Ids of the modules that contain every word of the query, best match first. */
  return (query) => {
    const words = queryWords(query);
    return index
      .map((module) => {
        let score = 0;
        for (const word of words) {
          const best = Math.max(hit(module.title, word) * 8, hit(module.words, word) * 4, hit(module.hook, word) * 3, hit(module.summary, word) * 2);
          if (best === 0) return { id: module.id, score: 0 };
          score += best;
        }
        return { id: module.id, score };
      })
      .filter((result) => result.score > 0)
      .sort((a, b) => b.score - a.score) // stable: equal scores keep the learning order
      .map((result) => result.id);
  };
}
