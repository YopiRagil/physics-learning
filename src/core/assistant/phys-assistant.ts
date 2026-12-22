// <phys-assistant>: floating chat widget for the local learning assistant.
//
// Nothing heavy loads until the learner opts in: the WebLLM library, the worker and the model are only
// requested after "Aktifkan Asisten" is pressed (see engine.ts). Chat history lives in memory only.
//
// Test hooks (properties, normally left unset): engineFactory(onProgress) -> Promise<Engine>,
// isModelCached() -> Promise<boolean>, detect() -> Promise<{ ok, reason }>.
// Engine = { chat(messages, { onToken(textSoFar), signal }) -> Promise<string>, interrupt(), dispose() }.
// When the signal aborts, chat() resolves with the text produced so far.
import { answerForStages, levelWords, type StageAnswer } from '../education';
import { MODULES, moduleHref } from '../registry';
import { LEVELS, LEVEL_LABELS } from '../levels';
import type { PhysContext } from '../types';
import { APPROX_DOWNLOAD_TEXT, LOADED_FLAG_KEY, MODEL_LABEL, QUESTION_MAX_CHARS } from './config';
import type { Engine, EngineErrorReason, EngineProgress } from './engine';
import { getIndex, search, type Hit } from './knowledge';
import { buildMessages, type HistoryMessage } from './prompt';
import { detectSupport, readErrorProp, type SupportReason, type SupportResult } from './support';

/** Why the assistant is unavailable: a WebGPU support reason or a failed load. */
type FallbackReason = SupportReason | EngineErrorReason;

type ViewName = 'intro' | 'confirm' | 'loading' | 'chat' | 'fallback';

/** The elements of the chat view that are touched after it is built. */
interface ChatView {
  root: HTMLDivElement;
  scroll: HTMLDivElement;
  messages: HTMLDivElement;
  input: HTMLInputElement;
  send: HTMLButtonElement;
  stop: HTMLButtonElement;
}

const FALLBACK_REASONS: Record<FallbackReason, string> = {
  'no-webgpu':
    'Browser atau perangkat ini belum mendukung WebGPU, yang dibutuhkan asisten. Coba Chrome atau Edge versi terbaru di komputer, atau Chrome di Android yang baru.',
  'no-adapter':
    'WebGPU tersedia, tetapi browser tidak menemukan kartu grafis yang bisa dipakai. Perbarui browser atau driver kartu grafis, atau coba perangkat lain.',
  'no-shader-f16':
    'Kartu grafis perangkat ini belum mendukung fitur yang dibutuhkan model (shader-f16), jadi asisten tidak bisa dijalankan di sini.',
  'insecure-context': 'Asisten hanya bisa dipakai lewat alamat yang aman (HTTPS atau localhost).',
  'load-failed':
    'Asisten gagal dimuat. Penyebab yang umum: koneksi terputus saat mengunduh, penyimpanan browser penuh, atau memori kartu grafis tidak cukup.',
};

const STYLE = `
:host { position: fixed; right: 0; bottom: 0; z-index: 1000; font-family: var(--font-body, system-ui, sans-serif); }
* { box-sizing: border-box; }
button { font: inherit; cursor: pointer; }
:focus-visible { outline: 2px solid var(--c-accent, #2563eb); outline-offset: 2px; }
.fab { position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom));
  display: inline-flex; align-items: center; gap: 8px; min-width: 52px; height: 52px; padding: 0 16px;
  color: var(--c-accent-text, #fff); background: var(--c-accent, #2563eb); border: 0; border-radius: 26px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35); font-weight: 600; }
.fab svg { width: 22px; height: 22px; flex: none; }
.panel { position: fixed; right: max(16px, env(safe-area-inset-right)); bottom: calc(max(16px, env(safe-area-inset-bottom)) + 64px);
  display: flex; flex-direction: column; width: min(380px, calc(100vw - 32px)); height: min(560px, calc(100vh - 110px)); height: min(560px, calc(100dvh - 110px));
  color: var(--c-text, #0f172a); background: var(--c-surface, #fff); border: 1px solid var(--c-border, #d3dae6);
  border-radius: var(--radius-md, 12px); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4); overflow: hidden; }
.panel[hidden] { display: none; }
header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px;
  border-bottom: 1px solid var(--c-border, #d3dae6); }
h2 { margin: 0; font-size: 1rem; }
.actions { display: flex; gap: 6px; }
.icon-btn { padding: 4px 10px; color: inherit; background: transparent; border: 1px solid var(--c-border, #d3dae6); border-radius: 6px; font-size: 0.85rem; }
.icon-btn[hidden] { display: none; }
.body { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 12px; }
.scroll p { margin: 0 0 10px; line-height: 1.5; font-size: 0.92rem; }
.muted { color: var(--c-muted, #475569); font-size: 0.85rem; }
.primary { display: block; width: 100%; margin-top: 10px; padding: 10px 14px; font-weight: 600;
  color: var(--c-accent-text, #fff); background: var(--c-accent, #2563eb); border: 0; border-radius: 8px; }
.secondary { display: block; width: 100%; margin-top: 8px; padding: 8px 14px; color: inherit; background: transparent;
  border: 1px solid var(--c-border, #d3dae6); border-radius: 8px; }
progress { width: 100%; height: 14px; accent-color: var(--c-accent, #2563eb); }
.messages { display: flex; flex-direction: column; gap: 8px; }
.bubble { max-width: 92%; padding: 8px 12px; border-radius: 12px; font-size: 0.92rem; line-height: 1.5;
  white-space: pre-wrap; overflow-wrap: anywhere; }
.bubble.user { align-self: flex-end; color: var(--c-accent-text, #fff); background: var(--c-accent, #2563eb); }
.bubble.assistant { align-self: flex-start; background: var(--c-bg, #f4f6fb); border: 1px solid var(--c-border, #d3dae6); }
.bubble.error { color: var(--c-warn, #b45309); }
.sources { align-self: flex-start; display: flex; flex-wrap: wrap; gap: 6px; margin-top: -2px; }
.sources a { padding: 2px 8px; font-size: 0.78rem; color: var(--c-accent, #2563eb); border: 1px solid var(--c-border, #d3dae6); border-radius: 999px; text-decoration: none; }
form { display: flex; gap: 6px; padding: 8px 12px 4px; border-top: 1px solid var(--c-border, #d3dae6); }
input[type="text"] { flex: 1; min-width: 0; padding: 8px 10px; font: inherit; font-size: 0.92rem; color: inherit;
  background: var(--c-bg, #f4f6fb); border: 1px solid var(--c-border, #d3dae6); border-radius: 8px; }
.send { padding: 8px 14px; font-weight: 600; color: var(--c-accent-text, #fff); background: var(--c-accent, #2563eb); border: 0; border-radius: 8px; }
.send[hidden], .stop[hidden] { display: none; }
.stop { padding: 8px 12px; color: inherit; background: transparent; border: 1px solid var(--c-border, #d3dae6); border-radius: 8px; }
.note { padding: 0 12px 8px; }
ul { margin: 0 0 10px; padding-left: 1.2rem; font-size: 0.9rem; line-height: 1.5; }
.modules li { margin-bottom: 6px; }
.levels a { margin-right: 8px; color: var(--c-accent, #2563eb); }
@media (max-width: 719px) {
  .fab-label { display: none; }
  .fab { width: 52px; padding: 0; justify-content: center; }
  .panel { left: 8px; right: 8px; bottom: 8px; width: auto; height: min(78vh, 600px); height: min(78dvh, 600px); }
}
/* iOS zooms the page when a field with text smaller than 16px gets focus. */
@media (pointer: coarse) { input[type="text"] { font-size: 1rem; } }
`;

const CHAT_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function isFallbackReason(value: unknown): value is FallbackReason {
  return typeof value === 'string' && Object.hasOwn(FALLBACK_REASONS, value);
}

/** Looks up an element of the shadow root that the constructor's template always contains. */
function byId<T extends HTMLElement>(root: ShadowRoot, id: string): T {
  const found = root.getElementById(id);
  if (!found) throw new Error(`phys-assistant: missing #${id} in the template`);
  return found as T; // the template above fixes each id's element type
}

/**
 * Links to a level of the module that is already open only change the #level, so the page, the loaded model
 * and the chat stay. Links to other pages navigate normally.
 */
function keepOnSamePage(link: HTMLAnchorElement): HTMLAnchorElement {
  link.addEventListener('click', (event) => {
    const target = new URL(link.href);
    const here = new URL(location.href);
    const normalize = (path: string) => path.replace(/index\.html$/, '');
    if (target.hash && normalize(target.pathname) === normalize(here.pathname) && target.search === here.search) {
      event.preventDefault();
      location.hash = target.hash;
    }
  });
  return link;
}


/** The stage list as plain text for the conversation history (titles only, so a follow-up question has the context). */
function stageSummary(result: StageAnswer): string {
  return result.groups.map((group) => `${group.label}: ${group.items.map((item) => item.title).join(', ')}.`).join(' ');
}

export class PhysAssistant extends HTMLElement {
  /** Test hooks. Leave unset in production. */
  engineFactory: ((onProgress: (progress: EngineProgress) => void) => Promise<Engine>) | null = null;
  isModelCached: (() => Promise<boolean>) | null = null;
  detect: (() => Promise<SupportResult>) | null = null;

  #page: PhysContext | null = null;
  #engine: Engine | null = null;
  #history: HistoryMessage[] = [];
  #busy = false;
  #abort: AbortController | null = null;
  #started = false;
  #fab: HTMLButtonElement;
  #panel: HTMLElement;
  #body: HTMLElement;
  #resetBtn: HTMLButtonElement;
  #chat: ChatView | null = null;
  #view: ViewName = 'intro';
  #activating = false; // a load is in progress (also while the cache is being checked)
  #generation = 0; // bumped by Reset so an answer that finishes later cannot touch the new conversation

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>${STYLE}</style>
      <button class="fab" id="fab" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="panel" aria-label="Buka Asisten Fisika">
        ${CHAT_ICON}<span class="fab-label">Asisten</span>
      </button>
      <section class="panel" id="panel" role="dialog" aria-label="Asisten Fisika" hidden>
        <header>
          <h2>Asisten Fisika</h2>
          <div class="actions">
            <button class="icon-btn" id="reset" type="button" hidden>Reset</button>
            <button class="icon-btn" id="close" type="button" aria-label="Tutup asisten">Tutup</button>
          </div>
        </header>
        <div class="body" id="body"></div>
      </section>`;
    this.#fab = byId<HTMLButtonElement>(root, 'fab');
    this.#panel = byId<HTMLElement>(root, 'panel');
    this.#body = byId<HTMLElement>(root, 'body');
    this.#resetBtn = byId<HTMLButtonElement>(root, 'reset');
    this.#fab.addEventListener('click', () => (this.#panel.hidden ? this.#open() : this.#close()));
    byId<HTMLButtonElement>(root, 'close').addEventListener('click', () => this.#close());
    this.#resetBtn.addEventListener('click', () => this.#reset());
    // On the shadow root so Escape also works when the floating button has focus.
    root.addEventListener('keydown', (event: Event) => {
      if ((event as KeyboardEvent).key === 'Escape' && !this.#panel.hidden) this.#close();
    });
  }

  #onContext = (event: Event): void => {
    this.#page = (event as CustomEvent<PhysContext>).detail; // 'phys-context' is always dispatched as a CustomEvent
  };

  connectedCallback(): void {
    document.addEventListener('phys-context', this.#onContext);
    document.dispatchEvent(new CustomEvent('phys-context-request'));
  }

  disconnectedCallback(): void {
    document.removeEventListener('phys-context', this.#onContext);
    if (this.#abort) this.#abort.abort();
    if (this.#engine) this.#engine.dispose();
  }

  // ---- open and close -------------------------------------------------------------------------

  async #open(): Promise<void> {
    this.#panel.hidden = false;
    this.#fab.setAttribute('aria-expanded', 'true');
    this.#fab.setAttribute('aria-label', 'Tutup Asisten Fisika');
    if (!this.#started) {
      this.#started = true;
      await this.#begin();
    }
    this.#focusFirst();
  }

  #close(): void {
    this.#panel.hidden = true;
    this.#fab.setAttribute('aria-expanded', 'false');
    this.#fab.setAttribute('aria-label', 'Buka Asisten Fisika');
    this.#fab.focus();
  }

  #focusFirst(): void {
    const target = this.#body.querySelector<HTMLElement>('input[type="text"], button.primary, button.secondary, a');
    if (target) target.focus();
  }

  /** Checks WebGPU support, then shows the activation screen or the no-AI fallback. */
  async #begin(): Promise<void> {
    let support: SupportResult;
    try {
      support = await (this.detect ?? detectSupport)();
    } catch {
      support = { ok: false, reason: 'no-webgpu' };
    }
    if (!support.ok) this.#showFallback(support.reason);
    else this.#showIntro();
  }

  // ---- views ----------------------------------------------------------------------------------

  #setView(name: ViewName, node: HTMLElement): void {
    // If the focused button is about to be replaced, keep focus inside the panel instead of dropping it to <body>.
    const hadFocus = this.#body.contains(this.shadowRoot?.activeElement ?? null);
    this.#view = name;
    node.tabIndex = -1;
    this.#body.replaceChildren(node);
    this.#resetBtn.hidden = name !== 'chat';
    if (hadFocus) node.focus();
  }

  #modelWasLoaded(): boolean {
    try {
      return localStorage.getItem(LOADED_FLAG_KEY) === '1';
    } catch {
      return false;
    }
  }

  #showIntro(): void {
    const remembered = this.#modelWasLoaded();
    const scroll = el('div', { className: 'scroll' });
    scroll.append(
      el('p', {}, 'Asisten ini membantu kamu belajar dari materi di website ini. Ia berjalan di browsermu sendiri: percakapanmu tidak dikirim ke server mana pun.'),
      el(
        'p',
        { className: 'muted' },
        remembered
          ? `Model AI (${MODEL_LABEL}) pernah dimuat dan tersimpan di browser ini, jadi tidak perlu diunduh lagi.`
          : `Pertama kali, model AI (${MODEL_LABEL}, ${APPROX_DOWNLOAD_TEXT}) perlu diunduh sekali dan disimpan di browser. Sebaiknya lewat Wi-Fi.`,
      ),
    );
    const button = el('button', { className: 'primary', type: 'button' }, remembered ? 'Muat Asisten (model tersimpan)' : 'Aktifkan Asisten');
    button.addEventListener('click', () => {
      button.disabled = true; // a second click must not start a second load
      this.#activate(false);
    });
    scroll.append(button);
    this.#setView('intro', scroll);
  }

  #showConfirmDownload(): void {
    const scroll = el('div', { className: 'scroll' });
    scroll.append(
      el('p', {}, `Model sudah tidak ada di penyimpanan browser (mungkin dihapus otomatis). Model perlu diunduh lagi: ${APPROX_DOWNLOAD_TEXT}.`),
    );
    const download = el('button', { className: 'primary', type: 'button' }, `Unduh ${APPROX_DOWNLOAD_TEXT}`);
    download.addEventListener('click', () => {
      download.disabled = true;
      this.#activate(true);
    });
    const cancel = el('button', { className: 'secondary', type: 'button' }, 'Batal');
    cancel.addEventListener('click', () => this.#showIntro());
    scroll.append(download, cancel);
    this.#setView('confirm', scroll);
  }

  #showLoading(): void {
    const scroll = el('div', { className: 'scroll' });
    const text = el('p', { id: 'progress-text' }, 'Menyiapkan asisten…');
    const bar = el('progress', { id: 'progress-bar', max: 1, value: 0 });
    bar.setAttribute('aria-label', 'Kemajuan memuat asisten');
    scroll.append(text, bar, el('p', { className: 'muted' }, 'Jangan tutup halaman ini sampai selesai. Unduhan hanya terjadi sekali.'));
    this.#setView('loading', scroll);
  }

  #setProgress(progress: Partial<EngineProgress> | null | undefined): void {
    const bar = this.#body.querySelector<HTMLProgressElement>('#progress-bar');
    const text = this.#body.querySelector<HTMLElement>('#progress-text');
    if (!bar || !text) return;
    const raw = progress?.fraction;
    const fraction = typeof raw === 'number' && Number.isFinite(raw) ? Math.min(1, Math.max(0, raw)) : 0;
    bar.value = fraction;
    // WebLLM's own progress text is English, so learners get an Indonesian label with the percentage.
    text.textContent =
      fraction < 1 ? `Mengunduh dan menyiapkan model… ${Math.round(fraction * 100)}%` : 'Memuat model ke kartu grafis…';
  }

  /** No-AI guide: why the assistant is unavailable, plus module and level links and short navigation tips. */
  #showFallback(reason: FallbackReason, detail = ''): void {
    const scroll = el('div', { className: 'scroll' });
    const message = el('p', {}, FALLBACK_REASONS[reason] ?? FALLBACK_REASONS['load-failed']);
    message.setAttribute('role', 'alert'); // screen readers hear why the assistant is unavailable
    scroll.append(el('p', {}, 'Asisten AI tidak tersedia saat ini.'), message);
    if (detail) scroll.append(el('p', { className: 'muted' }, `Keterangan teknis: ${detail}`));
    scroll.append(el('p', {}, el('strong', {}, 'Kamu tetap bisa belajar tanpa asisten:')));

    const list = el('ul', { className: 'modules' });
    for (const module of MODULES) {
      const levelLinks = el('div', { className: 'levels' });
      for (const level of LEVELS) {
        levelLinks.append(keepOnSamePage(el('a', { href: `${moduleHref(module.id)}#${level}` }, LEVEL_LABELS[level])));
      }
      list.append(el('li', {}, el('strong', {}, module.title), el('br'), module.summary, levelLinks));
    }
    scroll.append(
      list,
      el('p', {}, el('strong', {}, 'Petunjuk:')),
      el(
        'ul',
        {},
        el('li', {}, 'Pilih tingkat Dasar, Menengah, atau Lanjut di bagian atas halaman modul.'),
        el('li', {}, 'Geser slider untuk mengubah nilai dan lihat akibatnya langsung di simulasi.'),
        el('li', {}, 'Tekan Mulai untuk menjalankan simulasi. Di gerak parabola kamu juga bisa menggeser waktu dan menekan "Putar cerita".'),
        el('li', {}, 'Baca bagian Penjelasan dan "Coba ini" di bawah simulasi.'),
      ),
    );
    if (reason === 'load-failed') {
      const retry = el('button', { className: 'secondary', type: 'button' }, 'Coba lagi');
      retry.addEventListener('click', () => this.#showIntro());
      scroll.append(retry);
    }
    this.#setView('fallback', scroll);
  }

  // ---- activation -----------------------------------------------------------------------------

  async #activate(confirmed: boolean): Promise<void> {
    if (this.#activating) return; // already loading (a double click must not start a second load)
    if (this.#engine) {
      this.#showChat();
      this.#focusFirst();
      return;
    }
    this.#activating = true;
    try {
      if (!confirmed && this.#modelWasLoaded()) {
        // The flag can be stale (the browser may evict the model). Check before downloading anything.
        const cached = await (this.isModelCached ?? this.#defaultIsModelCached)();
        if (!cached) {
          this.#showConfirmDownload();
          this.#focusFirst();
          return;
        }
      }
      this.#showLoading();
      const factory = this.engineFactory ?? this.#defaultEngineFactory;
      this.#engine = await factory((progress) => this.#setProgress(progress));
      this.#showChat();
      this.#focusFirst();
    } catch (error) {
      console.warn('Assistant failed to load:', error);
      const errorReason = readErrorProp(error, 'reason');
      const reason: FallbackReason = isFallbackReason(errorReason) ? errorReason : 'load-failed';
      this.#showFallback(reason, String(readErrorProp(error, 'message') ?? error).slice(0, 200));
    } finally {
      this.#activating = false;
    }
  }

  async #defaultEngineFactory(onProgress: (progress: EngineProgress) => void): Promise<Engine> {
    const module = await import('./engine');
    return module.createEngine(onProgress);
  }

  async #defaultIsModelCached(): Promise<boolean> {
    const module = await import('./engine');
    return module.isModelCached();
  }

  // ---- chat -----------------------------------------------------------------------------------

  #showChat(): void {
    if (!this.#chat) this.#chat = this.#buildChat();
    this.#setView('chat', this.#chat.root);
  }

  #buildChat(): ChatView {
    const root = el('div', { className: 'body' });
    root.style.cssText = 'display:flex;flex-direction:column;flex:1;min-height:0;';
    const scroll = el('div', { className: 'scroll' });
    const messages = el('div', { className: 'messages', role: 'log' });
    messages.setAttribute('aria-live', 'polite');
    messages.setAttribute('aria-label', 'Percakapan dengan asisten');
    messages.append(
      el('div', { className: 'bubble assistant' }, 'Halo! Aku Asisten Fisika. Tanyakan apa saja tentang materi di website ini, misalnya "kenapa sudut 45° memberi jangkauan terjauh?"'),
    );
    scroll.append(messages);

    const form = el('form');
    const input = el('input', { type: 'text', maxLength: QUESTION_MAX_CHARS, placeholder: 'Tulis pertanyaanmu…', autocomplete: 'off', enterKeyHint: 'send' });
    input.setAttribute('aria-label', 'Pertanyaanmu');
    const send = el('button', { className: 'send', type: 'submit' }, 'Kirim');
    const stop = el('button', { className: 'stop', type: 'button', hidden: true }, 'Hentikan');
    stop.addEventListener('click', () => {
      if (this.#abort) this.#abort.abort();
    });
    form.append(input, send, stop);
    form.addEventListener('submit', (event: SubmitEvent) => {
      event.preventDefault();
      const question = input.value.trim();
      if (!question || this.#busy) return;
      input.value = '';
      this.#ask(question);
    });
    const note = el('p', { className: 'note muted' }, 'Asisten bisa keliru. Cek materi di halaman.');
    root.append(scroll, form, note);
    return { root, scroll, messages, input, send, stop };
  }

  #setBusy(busy: boolean): void {
    this.#busy = busy;
    const chat = this.#chat;
    if (!chat) return;
    chat.send.hidden = busy;
    chat.stop.hidden = !busy;
    chat.input.disabled = busy;
    chat.messages.setAttribute('aria-busy', String(busy));
  }

  #scrollToEnd(): void {
    if (!this.#chat) return;
    const { scroll } = this.#chat;
    scroll.scrollTop = scroll.scrollHeight;
  }

  /** Links to the material the answer was based on (one per module and level). */
  #sourceLinks(hits: Hit[]): HTMLAnchorElement[] {
    const seen = new Set<string>();
    const links: HTMLAnchorElement[] = [];
    for (const { chunk } of hits) {
      const key = `${chunk.moduleId}/${chunk.level}`;
      if (seen.has(key) || links.length >= 3) continue;
      seen.add(key);
      const module = MODULES.find((m) => m.id === chunk.moduleId);
      if (!module) continue;
      const base = moduleHref(module.id);
      const label = [chunk.moduleTitle, chunk.levelLabel, chunk.heading].filter(Boolean).join(' · ');
      links.push(keepOnSamePage(el('a', { href: chunk.level ? `${base}#${chunk.level}` : base, textContent: label, title: label })));
    }
    return links;
  }

  /** Shows a stage list: one heading per stage and a link to every module with the learning levels that fit it. */
  #renderStageAnswer(answer: HTMLElement, result: StageAnswer): void {
    answer.textContent = '';
    answer.append(`Materi di Physic menurut jenjang yang kamu sebut:\n`);
    for (const group of result.groups) {
      answer.append(`\n${group.label}\n`);
      if (group.items.length === 0) answer.append('Belum ada materi yang kami kelompokkan di sini.\n');
      for (const item of group.items) {
        const link = keepOnSamePage(el('a', { href: `${moduleHref(item.id)}#${item.levels[0]}`, textContent: item.title, title: item.title }));
        answer.append('• ', link, ` (tingkat ${levelWords(item.levels)})\n`);
      }
    }
    answer.append(`\n${result.caveat}`);
    this.#scrollToEnd();
  }

  async #ask(question: string): Promise<void> {
    const chat = this.#chat;
    if (!chat) return;
    this.#setBusy(true);
    chat.messages.append(el('div', { className: 'bubble user' }, question));
    const answer = el('div', { className: 'bubble assistant' }, '…');
    chat.messages.append(answer);
    this.#scrollToEnd();

    const abort = new AbortController();
    this.#abort = abort;
    const generation = this.#generation;
    const stale = () => generation !== this.#generation; // Reset happened while this answer was running
    let hits: Hit[] = [];
    try {
      // "Which material is for SMA kelas X?" is answered from the stage list directly: a list is exact and instant.
      const stageAnswer = answerForStages(question, MODULES);
      if (stageAnswer) {
        this.#renderStageAnswer(answer, stageAnswer);
        this.#history.push({ role: 'user', content: question }, { role: 'assistant', content: stageSummary(stageAnswer) });
        return;
      }
      try {
        const index = await getIndex();
        hits = search(index, question, this.#page ?? {});
      } catch (error) {
        console.warn('Course material index unavailable:', error);
      }
      const messages = buildMessages({ question, history: this.#history, page: this.#page, hits, modules: MODULES });
      const engine = this.#engine;
      if (!engine) throw new Error('Assistant engine is not loaded.');
      const text = await engine.chat(messages, {
        signal: abort.signal,
        onToken: (soFar) => {
          answer.textContent = soFar;
          this.#scrollToEnd();
        },
      });
      if (stale()) return; // the conversation was reset: leave the new one untouched
      const final = (text ?? answer.textContent ?? '').trim();
      answer.textContent = abort.signal.aborted ? `${final || '…'} (dihentikan)` : final || 'Maaf, aku tidak punya jawaban untuk itu.';
      if (final) this.#history.push({ role: 'user', content: question }, { role: 'assistant', content: final });
      if (!abort.signal.aborted && hits.length) {
        const sources = this.#sourceLinks(hits);
        if (sources.length) chat.messages.append(el('div', { className: 'sources' }, ...sources));
      }
    } catch (error) {
      if (stale()) return;
      console.warn('Assistant answer failed:', error);
      if (readErrorProp(error, 'fatal')) {
        // The worker died: this engine cannot answer any more. Drop it and offer the no-AI guide with a retry.
        this.#engine?.dispose();
        this.#engine = null;
        answer.classList.add('error');
        answer.textContent = 'Maaf, asisten berhenti bekerja.';
        this.#showFallback('load-failed', String(readErrorProp(error, 'message') ?? error).slice(0, 200));
        return;
      }
      answer.classList.add('error');
      answer.textContent = 'Maaf, terjadi kesalahan saat menjawab. Coba kirim lagi. Kalau terus gagal, muat ulang halaman.';
    } finally {
      if (!stale()) {
        this.#abort = null;
        if (this.#chat) this.#setBusy(false);
        this.#scrollToEnd();
      }
    }
  }

  #reset(): void {
    this.#generation += 1;
    if (this.#abort) this.#abort.abort();
    this.#abort = null;
    this.#busy = false;
    this.#history = [];
    this.#chat = null;
    this.#showChat();
    this.#focusFirst();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'phys-assistant': PhysAssistant;
  }
}

// Guarded so that importing this module outside a browser (or twice) never throws.
if (typeof customElements !== 'undefined' && !customElements.get('phys-assistant')) {
  customElements.define('phys-assistant', PhysAssistant);
}
