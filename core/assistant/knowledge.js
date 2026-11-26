// Course material index and keyword search for the learning assistant.
// The index is built at runtime from every module manifest, so the material keeps a single source.
import { LEVELS, LEVEL_LABELS } from '../levels.js';
import { MODULES } from '../registry.js';
import { RETRIEVAL_MAX_CHARS, RETRIEVAL_TOP_K } from './config.js';

const SITE_ROOT = new URL('../../', import.meta.url);

const STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'ini', 'itu', 'adalah', 'akan', 'atau', 'juga',
  'dalam', 'bisa', 'agar', 'karena', 'sebagai', 'saat', 'jika', 'apa', 'bagaimana', 'mengapa', 'kenapa', 'berapa',
  'apakah', 'siapa', 'saya', 'kamu', 'aku', 'kita', 'tolong', 'jelaskan', 'ada', 'tidak', 'oleh', 'sudah', 'sebuah', 'para',
  'nya', 'lah', 'kah', 'the', 'is', 'of',
  // Ordinals appear in many lessons ("pertama, kedua") and say nothing about the topic.
  'pertama', 'kedua', 'ketiga', 'keempat',
]);

/** Turns the small HTML used in lesson formulas (<sub>, &nbsp;, ...) into plain text. */
export function htmlToText(html) {
  const withSubscripts = String(html).replace(/<sub>(.*?)<\/sub>/g, '_$1');
  const doc = new DOMParser().parseFromString(withSubscripts, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

const PREFIXES = ['meng', 'mem', 'men', 'me', 'ber', 'ter', 'di', 'pe'];
const SUFFIXES = ['kan', 'an', 'nya'];

/** Light, conservative Indonesian stemming so "jangkauan" and "menjangkau" meet; never leaves less than 4 letters. */
function stem(word) {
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
export function tokenize(text) {
  return String(text)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token && !STOPWORDS.has(token) && (token.length > 1 || /\d/.test(token)))
    .map(stem);
}

function countTerms(tokens) {
  const counts = new Map();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return counts;
}

function makeChunk(entry, level, heading, text, serial) {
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

function sliderSummary(sliders) {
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
export function buildIndex(entries) {
  const chunks = [];
  for (const entry of entries) {
    const { manifest } = entry;
    let serial = 0;
    chunks.push(makeChunk(entry, null, 'Ringkasan modul', `${manifest.title}. ${manifest.summary}`, serial++));
    for (const level of LEVELS) {
      const config = manifest.levels[level];
      if (!config) continue;
      chunks.push(makeChunk(entry, level, 'Kontrol simulasi', sliderSummary(config.sliders), serial++));
      for (const section of config.lesson ?? []) {
        const parts = [...(section.body ?? []), ...(section.formulas ?? []).map(htmlToText)];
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

  const documentFrequency = new Map();
  for (const chunk of chunks) {
    for (const term of chunk.terms.keys()) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
  }
  const idf = new Map();
  for (const [term, count] of documentFrequency) idf.set(term, Math.log(1 + chunks.length / (1 + count)));
  return { chunks, idf };
}

const MIN_SCORE = 1.2; // below this a hit is treated as "nothing relevant found"
const HEADING_BONUS = 1.5;
const PARTIAL_WEIGHT = 0.4;
const SAME_MODULE_BONUS = 1.25;
const SAME_LEVEL_BONUS = 1.6;

function partialMatch(chunk, term) {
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
export function search(index, query, page = {}) {
  const queryTerms = [...new Set(tokenize(query))];
  if (queryTerms.length === 0) return [];

  const scored = [];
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
    scored.push({ chunk, score });
  }
  scored.sort((a, b) => b.score - a.score);

  const hits = [];
  let used = 0;
  for (const hit of scored) {
    if (hits.length >= RETRIEVAL_TOP_K) break;
    if (hits.length > 0 && used + hit.chunk.text.length > RETRIEVAL_MAX_CHARS) continue;
    hits.push(hit);
    used += hit.chunk.text.length;
  }
  return hits;
}

/** Imports every module manifest listed in the registry. baseUrl defaults to the site root. */
export async function loadEntries(modules = MODULES, baseUrl = SITE_ROOT) {
  return Promise.all(
    modules.map(async (module) => {
      const imported = await import(new URL(module.manifestPath, baseUrl).href);
      return { moduleId: module.id, manifest: imported.default };
    }),
  );
}

let sharedIndex = null;

/** Builds the index once and reuses it. */
export function getIndex() {
  if (!sharedIndex) sharedIndex = loadEntries().then(buildIndex);
  return sharedIndex;
}
