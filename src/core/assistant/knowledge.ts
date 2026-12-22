// Course material index and keyword search for the learning assistant.
// The index is built at runtime from every module manifest, so the material keeps a single source.
import { CURRICULUM, RECOMMENDED_BEFORE } from '../curriculum';
import { stageSentence } from '../education';
import { LEVELS, LEVEL_LABELS } from '../levels';
import { MODULES, type ModuleEntry } from '../registry';
import type { Level, ModuleManifest, Slider } from '../types';
import { RETRIEVAL_MAX_CHARS, RETRIEVAL_TOP_K } from './config';
import { GLOSSARY } from './glossary';

/** A module manifest together with its id: the input of buildIndex. */
export interface IndexEntry {
  moduleId: string;
  manifest: ModuleManifest;
}

/** One searchable piece of course material. */
export interface Chunk {
  id: string;
  moduleId: string;
  moduleTitle: string;
  level: Level | null;
  levelLabel: string | null;
  heading: string;
  text: string;
  terms: Map<string, number>;
  headingTerms: Set<string>;
}

export interface SearchIndex {
  chunks: Chunk[];
  idf: Map<string, number>;
}

export interface Hit {
  chunk: Chunk;
  score: number;
}

/** The page being read; material from it gets a bonus in search(). */
export interface PageHint {
  moduleId?: string;
  level?: Level | null;
}

const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'ini', 'itu', 'adalah', 'akan', 'atau', 'juga',
  'dalam', 'bisa', 'agar', 'karena', 'sebagai', 'saat', 'jika', 'apa', 'bagaimana', 'mengapa', 'kenapa', 'berapa',
  'apakah', 'siapa', 'saya', 'kamu', 'aku', 'kita', 'tolong', 'jelaskan', 'ada', 'tidak', 'oleh', 'sudah', 'sebuah', 'para',
  'nya', 'lah', 'kah', 'the', 'is', 'of',
  // Ordinals appear in many lessons ("pertama, kedua") and say nothing about the topic.
  'pertama', 'kedua', 'ketiga', 'keempat',
]);

/** Turns the small HTML used in lesson formulas (<sub>, &nbsp;, ...) into plain text. */
export function htmlToText(html: string): string {
  const withSubscripts = String(html).replace(/<sub>(.*?)<\/sub>/g, '_$1');
  const doc = new DOMParser().parseFromString(withSubscripts, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

const PREFIXES = ['meng', 'mem', 'men', 'me', 'ber', 'ter', 'di', 'pe'];
const SUFFIXES = ['kan', 'an', 'nya'];

/** Light, conservative Indonesian stemming so "jangkauan" and "menjangkau" meet; never leaves less than 4 letters. */
function stem(word: string): string {
  if (!/^\p{L}+$/u.test(word) || word.length < 5) return word;
  let result = word;
  for (const suffix of SUFFIXES) {
    if (result.endsWith(suffix) && result.length - suffix.length >= 4) {
      result = result.slice(0, -suffix.length);
      break;
    }
  }
  for (const prefix of PREFIXES) {
    if (result.startsWith(prefix) && result.length - prefix.length >= 4) {
      result = result.slice(prefix.length);
      break;
    }
  }
  return result;
}

/** Lower-case words and numbers without punctuation, common function words, or one-letter noise. */
export function tokenize(text: string): string[] {
  return String(text)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token && !STOPWORDS.has(token) && (token.length > 1 || /\d/.test(token)))
    .map(stem);
}

function countTerms(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return counts;
}

function makeChunk(entry: IndexEntry, level: Level | null, heading: string, text: string, serial: number): Chunk {
  const body = `${heading}. ${text}`;
  return {
    id: `${entry.moduleId}:${level ?? 'umum'}:${serial}`,
    moduleId: entry.moduleId,
    moduleTitle: entry.manifest.title,
    level,
    levelLabel: level ? LEVEL_LABELS[level] : null,
    heading,
    text,
    terms: countTerms(tokenize(body)),
    headingTerms: new Set(tokenize(heading)),
  };
}


/** Where a module belongs: its topic group, the school stages of its three levels, and what to study first. */
function placementText(moduleId: string, titles: Map<string, string>): string {
  const parts: string[] = [`${titles.get(moduleId) ?? moduleId}.`];
  const group = CURRICULUM.find((candidate) => candidate.moduleIds.includes(moduleId));
  if (group) parts.push(`Kelompok topik: ${group.title}.`);
  const stages = stageSentence(moduleId);
  if (stages) parts.push(`${stages[0].toUpperCase()}${stages.slice(1)}`);
  const before = (RECOMMENDED_BEFORE[moduleId] ?? []).map((id) => titles.get(id)).filter((title): title is string => Boolean(title));
  if (before.length) parts.push(`Sebaiknya dipelajari dulu: ${before.join(', ')}.`);
  return parts.length > 1 ? parts.join(' ') : '';
}

function sliderSummary(sliders: Slider[]): string {
  return sliders
    .map((slider) => {
      if (slider.kind === 'choice') return `${slider.label}: pilihan ${slider.options.map((o) => o.label).join(', ')}`;
      return `${slider.label}: ${slider.min} sampai ${slider.max} ${slider.unit}`;
    })
    .join('; ');
}

/**
 * entries: { moduleId, manifest }[]. Returns { chunks, idf } where each chunk is
 * { id, moduleId, moduleTitle, level, levelLabel, heading, text, terms, headingTerms }.
 */
export function buildIndex(entries: IndexEntry[]): SearchIndex {
  const chunks: Chunk[] = [];
  const titles = new Map(entries.map((entry) => [entry.moduleId, entry.manifest.title]));
  for (const entry of entries) {
    const { manifest } = entry;
    let serial = 0;
    chunks.push(makeChunk(entry, null, 'Ringkasan modul', `${manifest.title}. ${manifest.summary}`, serial++));
    const placement = placementText(entry.moduleId, titles);
    if (placement) chunks.push(makeChunk(entry, null, PLACEMENT_HEADING, placement, serial++));
    const keywords = GLOSSARY[entry.moduleId];
    if (keywords) chunks.push(makeChunk(entry, null, 'Kata kunci', `${manifest.title}. ${keywords}`, serial++));
    for (const level of LEVELS) {
      const config = manifest.levels[level];
      if (!config) continue;
      chunks.push(makeChunk(entry, level, 'Kontrol simulasi', sliderSummary(config.sliders), serial++));
      for (const section of config.lesson ?? []) {
        const parts: string[] = [...(section.body ?? []), ...(section.formulas ?? []).map(htmlToText)];
        for (const step of section.steps ?? []) parts.push(step.text, ...(step.formula ? [htmlToText(step.formula)] : []));
        chunks.push(makeChunk(entry, level, section.heading, parts.join(' '), serial++));
      }
      if (config.explanation?.length) {
        chunks.push(makeChunk(entry, level, 'Penjelasan', config.explanation.join(' '), serial++));
      }
      if (config.tryThis?.length) {
        chunks.push(makeChunk(entry, level, 'Coba ini', config.tryThis.join(' '), serial++));
      }
    }
  }

  const documentFrequency = new Map<string, number>();
  for (const chunk of chunks) {
    for (const term of chunk.terms.keys()) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
  }
  const idf = new Map<string, number>();
  for (const [term, count] of documentFrequency) idf.set(term, Math.log(1 + chunks.length / (1 + count)));
  return { chunks, idf };
}

const MIN_SCORE = 1.2; // below this a hit is treated as "nothing relevant found"
const HEADING_BONUS = 1.5;
const PARTIAL_WEIGHT = 0.4;
const SAME_MODULE_BONUS = 1.25;
const SAME_LEVEL_BONUS = 1.6;

/** Heading of the chunk that says which school stage a module fits and what to study first. */
const PLACEMENT_HEADING = 'Jenjang dan urutan belajar';
const PLACEMENT_BONUS = 1.4;
/** Query words that ask about school stage or study order; they favour the placement chunk of the module named in the question. */
const PLACEMENT_WORDS = new Set(['jenjang', 'kelas', 'smp', 'sma', 'smk', 'cocok', 'sebelum', 'prasyarat', 'urutan', 'dulu', 'tingkat', 'kuliah', 'mahasiswa', 'sesuai']);

function partialMatch(chunk: Chunk, term: string): boolean {
  if (term.length < 4) return false;
  for (const candidate of chunk.terms.keys()) {
    if (candidate.length >= 4 && (candidate.startsWith(term) || term.startsWith(candidate))) return true;
  }
  return false;
}

/**
 * Keyword search. page = { moduleId, level } gives a bonus to material from the page being read.
 * Returns up to RETRIEVAL_TOP_K hits { chunk, score }, best first, within RETRIEVAL_MAX_CHARS of text.
 * Returns [] when nothing is relevant (including an empty query).
 */
export function search(index: SearchIndex, query: string, page: PageHint = {}): Hit[] {
  const queryTerms = [...new Set(tokenize(query))];
  if (queryTerms.length === 0) return [];
  const asksPlacement = queryTerms.some((term) => PLACEMENT_WORDS.has(term));

  const scored: Hit[] = [];
  for (const chunk of index.chunks) {
    let score = 0;
    let wordMatched = false; // a match on a number alone ("1", "45") is never enough
    for (const term of queryTerms) {
      const weight = index.idf.get(term) ?? Math.log(1 + index.chunks.length);
      const count = chunk.terms.get(term);
      const isWord = /\D/.test(term);
      if (count) {
        score += weight * (1 + Math.log(count));
        if (isWord) wordMatched = true;
      } else if (partialMatch(chunk, term)) {
        score += PARTIAL_WEIGHT * weight;
        if (isWord) wordMatched = true;
      }
      if (chunk.headingTerms.has(term)) score += HEADING_BONUS * weight;
    }
    if (!wordMatched || score < MIN_SCORE) continue;
    if (page.moduleId && chunk.moduleId === page.moduleId) score *= SAME_MODULE_BONUS;
    if (page.level && chunk.level === page.level) score *= SAME_LEVEL_BONUS;
    if (chunk.heading === PLACEMENT_HEADING) {
      // The placement chunk answers only for the module the question names (or the page the learner is on).
      const named = tokenize(chunk.moduleTitle.split(':')[0]).some((term) => term !== 'hukum' && queryTerms.includes(term));
      if (!asksPlacement || !(named || (page.moduleId && chunk.moduleId === page.moduleId))) continue;
      score *= PLACEMENT_BONUS;
    }
    scored.push({ chunk, score });
  }
  scored.sort((a, b) => b.score - a.score);

  const hits: Hit[] = [];
  let used = 0;
  for (const hit of scored) {
    if (hits.length >= RETRIEVAL_TOP_K) break;
    if (hits.length > 0 && used + hit.chunk.text.length > RETRIEVAL_MAX_CHARS) continue;
    hits.push(hit);
    used += hit.chunk.text.length;
  }
  return hits;
}

/** Loads every module manifest listed in the registry. */
export async function loadEntries(modules: ModuleEntry[] = MODULES): Promise<IndexEntry[]> {
  return Promise.all(
    modules.map(async (module) => {
      const imported = await module.load();
      return { moduleId: module.id, manifest: imported.default };
    }),
  );
}

let sharedIndex: Promise<SearchIndex> | null = null;

/** Builds the index once and reuses it. */
export function getIndex(): Promise<SearchIndex> {
  if (!sharedIndex) sharedIndex = loadEntries().then(buildIndex);
  return sharedIndex;
}
