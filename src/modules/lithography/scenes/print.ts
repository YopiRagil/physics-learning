// Dasar level: light through a mask and a lens prints a pattern in a resist; developing, etching and stripping turn it into a layer,
// and the whole round repeats for the next layer.
import { LINE, NEEDED, REDUCTION, resistLine, softLight, TOLERANCE } from '../../../core/physics/lithography';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, fraction, GRAPH, stage } from './view';

const STEPS = ['coat', 'expose', 'develop', 'etch', 'strip'] as const;
type Step = (typeof STEPS)[number];
interface Values {
  exposure: number; // %
  step: Step;
  layers: number;
  shape: 'lines' | 'posts';
}

const STEP_TIME = 1.5; // s
const NAMES: Record<Step, string> = { coat: 'Lapisi', expose: 'Sinari', develop: 'Kembangkan', etch: 'Etsa', strip: 'Buang sisa' };
const [W, D] = [108, 72]; // drawn patch: 3 x 2 periods of 36
const PERIOD = 36; // drawn length of 200 nm
const [FLOOR, FILM, RESIST] = [-66, 7, 6]; // top of the wafer, film and resist thickness
const [MASK, LENS] = [66, 16]; // heights

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 152, scale: 1, yaw: 0.45, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Cahaya melewati topeng dan lensa, lalu mencetak pola di lapisan peka cahaya di atas wafer', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.2, 0.9] });
  let v: Values = { exposure: 100, step: 'expose', layers: 1, shape: 'lines' };
  let played: number | null = null;

  /** The pattern of one layer as boxes; `width` is the line width in drawn units. Odd layers run across. */
  const pattern = (layer: number, base: number, height: number, width: number, color: string, bias: number) => {
    if (width <= 0 || height <= 0) return;
    if (width >= PERIOD) { view.box([0, base + height / 2, 0], [W, height, D], color, { bias }); return; }
    if (v.shape === 'posts') for (const x of [-36, 0, 36]) for (const z of [-18, 18]) view.box([x, base + height / 2, z], [width, height, width], color, { bias });
    else if (layer % 2) for (const z of [-18, 18]) view.box([0, base + height / 2, z], [W, height, width], color, { bias });
    else for (const x of [-36, 0, 36]) view.box([x, base + height / 2, 0], [width, height, D], color, { bias });
  };

  const draw = (): Readout => {
    const total = v.layers * STEPS.length * STEP_TIME;
    const time = played ?? 0;
    const at = Math.min(v.layers * STEPS.length - 1, Math.floor(time / STEP_TIME));
    const layer = played === null ? v.layers - 1 : Math.floor(at / STEPS.length);
    const step = played === null ? v.step : STEPS[at % STEPS.length];
    const part = played === null ? 1 : clamp(time / STEP_TIME - at);
    const exposure = v.exposure / 100;
    const width = resistLine(exposure);
    const drawn = (width / (2 * LINE)) * PERIOD;
    kit.clear();

    // wafer with the finished layers, each filled up with insulator before the next one
    view.box([0, FLOOR - 5, 0], [W + 14, 10, D + 14], COLORS.wafer, { bias: -400 });
    for (let k = 0; k < layer; k += 1) {
      const base = FLOOR + k * FILM;
      pattern(k, base, FILM, drawn, COLORS.film, 400 * k + 100);
      view.box([0, base + FILM / 2, 0], [W, FILM, D], COLORS.filler, { opacity: 0.22, bias: 400 * k + 220 });
    }
    const base = FLOOR + layer * FILM;
    const order = 400 * layer; // the stack is painted from the bottom up
    const cut = step === 'etch' ? part : step === 'strip' ? 1 : 0;
    if (cut < 1) view.box([0, base + (FILM * (1 - cut)) / 2, 0], [W, FILM * (1 - cut), D], COLORS.film, { bias: order });
    if (cut > 0) pattern(layer, base, FILM, drawn, COLORS.film, order + 100);
    const top = base + FILM;
    if (step === 'coat') view.box([0, top + (RESIST * part) / 2, 0], [W, RESIST * part, D], COLORS.resist, { opacity: 0.85, bias: order + 200 });
    if (step === 'expose') {
      view.box([0, top + RESIST / 2, 0], [W, RESIST, D], '#fcd9a8', { bias: order + 200 });
      pattern(layer, top, RESIST + 0.4, drawn, COLORS.resist, order + 320);
    }
    if (step === 'develop') {
      if (part < 1) view.box([0, top + (RESIST * (1 - part)) / 2, 0], [W, RESIST * (1 - part), D], '#fcd9a8', { bias: order + 200 });
      pattern(layer, top, RESIST, drawn, COLORS.resist, order + 320);
    }
    if (step === 'etch') pattern(layer, top, RESIST, drawn, COLORS.resist, order + 320);
    if (step === 'strip' && part < 1) pattern(layer, top, RESIST * (1 - part), drawn, COLORS.resist, order + 320);

    // mask, lens and light
    const on = step === 'expose';
    const g = 1.25; // the mask is drawn only a little larger
    view.box([0, MASK + 3, 0], [W * g, 3, D * g], COLORS.glass, { opacity: 0.3, bias: 2000 });
    const metal = (x: number, z: number, sx: number, sz: number) => view.box([x * g, MASK, z * g], [sx * g, 2, sz * g], COLORS.chrome, { bias: 2200 });
    if (v.shape === 'posts') for (const x of [-36, 0, 36]) for (const z of [-18, 18]) metal(x, z, 18, 18);
    else if (layer % 2) for (const z of [-18, 18]) metal(0, z, W, 18);
    else for (const x of [-36, 0, 36]) metal(x, 0, 18, D);
    view.cylinder([0, LENS - 4, 0], 30, 8, COLORS.glass, { opacity: 0.55, bias: 1600 });
    if (on) {
      const along = v.shape === 'lines' && layer % 2;
      const open: [number, number][] = along ? [[-30, 0], [0, 0], [30, 0]] : [[-18, -20], [-18, 20], [18, -20], [18, 20]];
      open.forEach(([x, z], k) => {
        for (const spread of [-14, 14]) {
          const path: Vec3[] = [[x * g, MASK + 24, z * g], [x * g, MASK - 2, z * g], [spread, LENS, 0], [-x, top + RESIST, -z]];
          view.line(path, COLORS.light, 1.1, { opacity: 0.6, bias: 1900 });
          if (played === null) continue;
          for (let i = 0; i < 3; i += 1) {
            const u = 3 * fraction(time * 0.9 + i / 3 + k * 0.13);
            const j = Math.min(2, Math.floor(u));
            const [a, b] = [path[j], path[j + 1]];
            view.ball([a[0] + (b[0] - a[0]) * (u - j), a[1] + (b[1] - a[1]) * (u - j), a[2] + (b[2] - a[2]) * (u - j)], 2.2, COLORS.light, { bias: 2500 });
          }
        }
      });
    }
    view.label([-W * g * 0.5, MASK, 0], 'k-muted', 'topeng', { dx: -4, dy: -16 });
    view.label([32, LENS, 0], 'k-muted', 'lensa', { dx: 22, dy: 2 });
    view.label([0, FLOOR - 10, D / 2 + 7], 'k-muted', 'wafer', { dy: 14 });
    view.paint(kit.layer);

    // cross-section: light over one and a half periods, and the resist that stays
    const span = 1.5 * LINE; // each side
    const peak = 1.6;
    const X = (x: number) => GRAPH.x + ((x + span) / (2 * span)) * GRAPH.width;
    const Y = (light: number) => 150 - (light / peak) * 80;
    kit.text(256, 54, 'cahaya di wafer', 'k-muted');
    kit.path(`M ${GRAPH.x} 66 V 150 H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.path(Array.from({ length: 61 }, (_, i) => { const x = -span + (i / 60) * 2 * span; return `${i ? 'L' : 'M'} ${X(x).toFixed(1)} ${Math.max(66, Y(softLight(x + LINE, exposure))).toFixed(1)}`; }).join(' '), COLORS.light, 2.2);
    kit.line(GRAPH.x, Y(NEEDED), GRAPH.x + GRAPH.width, Y(NEEDED), '#ffffff', 1, '4 3');
    kit.text(330, 164, 'putus-putus: batas larut', 'k-muted', 'middle');
    kit.rect(GRAPH.x, 192, GRAPH.width, 8, COLORS.film, 'none', 0);
    const bar = (centre: number) => { const [a, b] = [Math.max(-span, centre - width / 2), Math.min(span, centre + width / 2)]; if (b > a) kit.rect(X(a), 178, X(b) - X(a), 14, COLORS.resist, 'none', 0); };
    if (width >= 2 * LINE) kit.rect(GRAPH.x, 178, GRAPH.width, 14, COLORS.resist, 'none', 0); else for (const c of [-200, 0, 200]) bar(c);
    kit.text(330, 214, width > 0 && width < 2 * LINE ? `garis ${formatNumber(width, 0)} nm` : width ? 'tidak ada yang terbuka' : 'tidak ada garis', 'k-text', 'middle');
    kit.text(330, 228, `yang diminta ${LINE} nm`, 'k-muted', 'middle');

    const off = width - LINE;
    const right = Math.abs(off) <= TOLERANCE;
    const verdict = width >= 2 * LINE ? 'Kurang cahaya: lapisan peka tidak larut, pola gagal'
      : width <= 0 ? 'Terlalu banyak cahaya: semua garis hilang'
        : right ? 'Pas: lebar garis dalam batas ±15 nm' : off > 0 ? 'Kurang cahaya: garis terlalu lebar' : 'Terlalu banyak cahaya: garis terlalu tipis';
    kit.text(12, 18, `Lapis ${layer + 1} dari ${v.layers}: ${NAMES[step].toLowerCase()}`, 'k-strong');
    kit.text(388, 18, `cahaya ${formatNumber(v.exposure, 0)}%`, 'k-strong', 'end', COLORS.light);
    const closed = width >= 2 * LINE;
    const gone = width <= 0;
    kit.text(12, 34, { coat: 'lapisan peka cahaya (jingga) dioleskan', expose: 'bagian yang kena cahaya jadi mudah larut', develop: closed ? 'cahayanya kurang, tidak ada yang larut' : gone ? 'seluruh lapisan peka ikut larut' : 'bagian yang kena cahaya dilarutkan', etch: closed ? 'lapisan biru tertutup semua' : gone ? 'seluruh lapisan biru terkikis' : 'lapisan biru yang terbuka dikikis', strip: closed ? 'sisa jingga dibuang, lapisan biru masih utuh' : gone ? 'tidak ada pola yang tinggal' : 'sisa jingga dibuang, pola biru tinggal' }[step], 'k-text');
    kit.text(200, 272, verdict, 'k-strong', 'middle', right ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Gambar tidak menurut skala. Pola topeng aslinya ${REDUCTION} kali lebih besar.`, 'k-muted', 'middle');
    return {
      formulaHtml: `pola di wafer = pola topeng / ${REDUCTION} = ${LINE * REDUCTION} nm / ${REDUCTION} = <b>${LINE} nm</b>`,
      items: [
        { label: 'Garis yang diminta', value: LINE, unit: 'nm' },
        { label: 'Garis yang jadi', value: width >= 2 * LINE ? 'menyatu' : width <= 0 ? 'hilang' : formatNumber(width, 0), unit: width > 0 && width < 2 * LINE ? 'nm' : undefined },
        { label: 'Lapis selesai', value: step === 'strip' && part >= 1 ? layer + 1 : layer, unit: `dari ${v.layers}` },
      ],
      note: 'Batas larut dan kekaburan cahaya contoh. Semua lapis memakai banyak cahaya yang sama.',
      done: played !== null && played >= total,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const total = v.layers * STEPS.length * STEP_TIME;
      if (played === null || played >= total) played = 0;
      played = Math.min(total, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
