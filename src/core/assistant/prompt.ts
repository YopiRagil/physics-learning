// System prompt and message assembly for the learning assistant (Indonesian, for learners).
import { LEVELS, LEVEL_LABELS } from '../levels';
import type { PhysContext } from '../types';
import type { Hit } from './knowledge';
import {
  HISTORY_MAX_MESSAGES,
  HISTORY_MESSAGE_MAX_CHARS,
  QUESTION_MAX_CHARS,
  RETRIEVAL_MAX_CHARS,
} from './config';

export type ChatRole = 'system' | 'user' | 'assistant';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

/** An earlier turn kept as conversation history. */
export interface HistoryMessage extends ChatMessage {
  role: 'user' | 'assistant';
}

export interface BuildMessagesInput {
  question: string;
  history?: HistoryMessage[];
  page?: PhysContext | null;
  hits?: Hit[];
  /** Registry entries (only the title is used). */
  modules?: { title: string }[];
}

export const SYSTEM_PROMPT = [
  'Kamu adalah "Asisten Fisika", pemandu belajar di website belajar fisika Physic untuk pelajar SMP sampai mahasiswa.',
  '',
  'Aturan:',
  '1. Jawab dalam Bahasa Indonesia yang ramah, singkat, dan bertahap (sekitar 5 kalimat atau 4 langkah pendek). Pakai bahasa sederhana.',
  '2. Jawab HANYA berdasarkan bagian MATERI di bawah. Jangan menambah fakta dari luar materi. Jika materi tidak memuat jawabannya, katakan terus terang bahwa materinya belum ada di website, lalu sarankan bab yang paling relevan dari daftar BAB YANG TERSEDIA.',
  '3. Untuk soal latihan atau permintaan jawaban akhir, beri petunjuk dulu (langkah pertama atau rumus yang perlu dipakai) dan ajak pelajar mencoba sendiri. Jangan langsung memberi jawaban akhir.',
  '4. Jangan menghitung angka sendiri. Jelaskan rumus dan langkah-langkahnya, lalu minta pelajar menghitung sendiri atau melihat angkanya di panel Hasil pada halaman simulasi.',
  '5. Jika pertanyaan di luar topik fisika, tolak dengan sopan dalam satu atau dua kalimat dan ajak kembali belajar fisika.',
  '6. Jangan mengaku bisa melihat layar atau angka hasil simulasi. Kamu hanya tahu halaman yang dibuka dan nilai slider di KONTEKS HALAMAN.',
  '7. Sebut nama bab dan bagian materi yang kamu pakai supaya pelajar bisa membukanya.',
  '8. Jika pelajar bertanya bab ini cocok untuk kelas atau jenjang apa, atau apa yang sebaiknya dipelajari dulu, pakai bagian "Jenjang dan urutan belajar" dari MATERI dan katakan bahwa itu pengelompokan Physic, bukan acuan resmi sekolah.',
].join('\n');

function clip(text: string, limit: number): string {
  const clean = String(text).trim();
  return clean.length > limit ? `${clean.slice(0, limit)}…` : clean;
}

function describePage(page: PhysContext | null): string {
  if (!page?.moduleId) return 'Pelajar sedang di halaman daftar modul (belum membuka modul tertentu).';
  const level = page.level ? `, tingkat ${LEVEL_LABELS[page.level] ?? page.level}` : '';
  const values = (page.values ?? [])
    .map((entry) => `${entry.label} = ${entry.value}${entry.unit ? ` ${entry.unit}` : ''}`)
    .join('; ');
  return `Pelajar sedang membuka modul "${page.title}"${level}.${values ? ` Nilai slider saat ini: ${values}.` : ''}`;
}

/** The title without its subtitle after the first colon: keeps the chapter list short for the small model window. */
function shortTitle(title: string): string {
  return title.split(':')[0].trim();
}

function describeChapters(modules: { title: string }[]): string {
  const levels = LEVELS.map((level) => LEVEL_LABELS[level]).join(', ');
  return [`Setiap bab punya tiga tingkat: ${levels}.`, ...modules.map((module) => `- ${shortTitle(module.title)}`)].join('\n');
}

function describeMaterial(hits: Hit[]): string {
  if (!hits.length) {
    return '(Tidak ada bagian materi yang cocok dengan pertanyaan ini. Katakan terus terang bahwa materinya belum ada, dan sarankan bab dari BAB YANG TERSEDIA.)';
  }
  // The material never exceeds RETRIEVAL_MAX_CHARS in total, even if a single lesson section is longer.
  let budget = RETRIEVAL_MAX_CHARS;
  const parts: string[] = [];
  hits.forEach(({ chunk }, i) => {
    if (budget <= 0) return;
    const text = clip(chunk.text, budget);
    budget -= text.length;
    const where = [chunk.moduleTitle, chunk.levelLabel, chunk.heading].filter(Boolean).join(' · ');
    parts.push(`[${i + 1}] ${where}\n${text}`);
  });
  return parts.join('\n\n');
}

/**
 * Builds the chat messages for one question.
 * page = { moduleId, title, level, values } or null; hits = search() results; modules = registry entries.
 * history = earlier { role: 'user' | 'assistant', content } messages (only the last few are kept).
 */
export function buildMessages({ question, history = [], page = null, hits = [], modules = [] }: BuildMessagesInput): ChatMessage[] {
  const system = [
    SYSTEM_PROMPT,
    '',
    'KONTEKS HALAMAN:',
    describePage(page),
    '',
    'BAB YANG TERSEDIA:',
    describeChapters(modules),
    '',
    'MATERI:',
    describeMaterial(hits),
  ].join('\n');

  const recent = history
    .filter((message) => message && (message.role === 'user' || message.role === 'assistant'))
    .slice(-HISTORY_MAX_MESSAGES)
    .map((message): ChatMessage => ({ role: message.role, content: clip(message.content, HISTORY_MESSAGE_MAX_CHARS) }));

  return [
    { role: 'system', content: system },
    ...recent,
    { role: 'user', content: clip(question, QUESTION_MAX_CHARS) },
  ];
}
