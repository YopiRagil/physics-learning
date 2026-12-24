// Lanjut level: a longbow, a recurve and a compound bow with the same peak force store different amounts of energy.
import { type BowKind, drawArea, drawShape, efficiency, LIMB_MASS, powerStroke, speedOf } from '../../../core/physics/archery';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, drawArrow, drawBow, drawTarget, niceMax, stage } from './view';

interface Values {
  kind: string;
  peak: number; // N
  letOff: number; // %
  arrow: number; // g
}

const PLAY = 6;
const [PULLED, LOOSE, GONE, LANDED] = [2.8, 3.3, 4.3, 5];
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const M = 104;
const BOW = 24;
const LENGTH = 74;
const FULL = 0.5; // m
const KINDS: { id: BowKind; name: string; color: string }[] = [
  { id: 'long', name: 'lurus', color: '#f59e0b' },
  { id: 'recurve', name: 'recurve', color: '#38bdf8' },
  { id: 'compound', name: 'compound', color: '#c084fc' },
];
let kept: { key: string; stroke: ReturnType<typeof powerStroke> } | null = null;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 114, cy: 146, scale: 1, yaw: 0.28, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Busur lurus, recurve, atau compound yang ditarik dan dilepas, dan grafik gaya tarik ketiganya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'compound', peak: 200, letOff: 70, arrow: 25 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? LOOSE;
    const kind = v.kind as BowKind;
    const off = v.letOff / 100;
    const energyOf = (id: BowKind, u = 1) => v.peak * FULL * drawArea(id, u, off);
    const energy = energyOf(kind);
    const limbs = LIMB_MASS[kind];
    const moving = v.arrow / 1000 + limbs;
    const speed = speedOf(energy, moving);
    const hold = v.peak * drawShape(kind, 1, off);
    const key = `${kind} ${v.peak} ${v.letOff} ${v.arrow}`;
    if (kept?.key !== key) kept = { key, stroke: powerStroke(kind, v.peak, FULL, off, moving) };
    const { stroke } = kept;
    const back = time <= LOOSE ? 0 : Math.min(1, (time - LOOSE) / (GONE - LOOSE));
    const state = stroke.states[Math.round(back * (stroke.states.length - 1))];
    const u = time < PULLED ? time / PULLED : state.u;
    const force = v.peak * drawShape(kind, u, off);
    const loose = time > LOOSE;

    kit.clear();
    view.face([[-96, -92, -34], [116, -92, -34], [116, -92, 34], [-96, -92, 34]], '#1e3a2f', { bias: -900 });
    drawTarget(view, 94, 0, 34, -92);
    const nock = drawBow(view, { kind, x: BOW, y: 0, scale: M, draw: u * FULL, full: FULL });
    const flown = Math.min(1, Math.max(0, (time - GONE) / (LANDED - GONE)));
    const tail = time <= GONE ? nock[0] : nock[0] + (94 - LENGTH - nock[0]) * flown;
    drawArrow(view, [tail, 0, 0], LENGTH, 0, 120, 2.6);
    if (!loose && force > 1) {
      view.arrow([nock[0], 0, 6], [nock[0] - 8 - force * 0.13, 0, 6], COLORS.force, 5, { bias: 200 });
      view.label([nock[0] - 4 - force * 0.065, 0, 6], 'k-strong', `${formatNumber(force, 0)} N`, { dy: -10, fill: COLORS.force });
    }
    if (loose && state.speed > 0) {
      view.arrow([tail + 24, 16, 0], [tail + 30 + state.speed * 0.35, 16, 0], COLORS.motion, 4, { bias: 200 });
      view.label([tail + 27 + state.speed * 0.17, 16, 0], 'k-strong', `${formatNumber(state.speed, 0)} m/s`, { dy: -8, fill: COLORS.motion });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 50, niceMax(v.peak * 1.1), 'tarikan (cm)', 'gaya tarik (N)');
    const points = (id: BowKind, to = 1) => Array.from({ length: 41 }, (_, i) => (i / 40) * to).map((p) => `${X(p * 50).toFixed(1)} ${Y(v.peak * drawShape(id, p, off)).toFixed(1)}`);
    const chosen = KINDS.find((k) => k.id === kind) ?? KINDS[0];
    if (u > 0) kit.path(`M ${X(0)} ${Y(0)} L ${points(kind, u).join(' L ')} V ${Y(0)} Z`, 'none', 0, 'rgba(251,146,60,0.35)');
    for (const k of KINDS) kit.path(`M ${points(k.id).join(' L ')}`, k.color, k.id === kind ? 2.6 : 1.1);
    kit.circle(X(u * 50), Y(force), 4.5, '#ffffff', '#0f172a');
    KINDS.forEach((k, i) => kit.text([258, 313, 392][i], 240, k.name, 'k-muted', (['start', 'middle', 'end'] as const)[i], k.color));

    const eased = kind === 'compound' && u > 0.72;
    const status = time < PULLED
      ? eased ? 'Roda sudah berputar: tarikannya menjadi ringan' : kind === 'compound' && u > 0.25 ? 'Gayanya tetap di puncak: energi cepat terkumpul' : kind === 'compound' ? 'Gayanya cepat naik sampai puncak' : 'Gayanya terus naik sampai tarikan penuh'
      : !loose ? (kind === 'compound' ? `Menahan bidikan hanya perlu ${formatNumber(hold, 0)} N` : `Menahan bidikan perlu ${formatNumber(hold, 0)} N, gaya terbesarnya`)
      : back < 1 ? (kind === 'compound' ? 'Dorongan mulai lembut, lalu menguat' : 'Dorongan terkuat di awal, lalu melemah') : `Anak panah membawa ${formatNumber(energy * efficiency(v.arrow / 1000, limbs), 0)} J`;
    kit.text(12, 18, `${kind === 'long' ? 'Busur lurus' : kind === 'recurve' ? 'Recurve' : 'Compound'}: ${formatNumber(energy, 1)} J`, 'k-strong', 'start', chosen.color);
    kit.text(388, 18, `laju lepas ${formatNumber(speed, 1)} m/s`, 'k-strong', 'end', COLORS.motion);
    kit.text(12, 34, `gaya puncak ${formatNumber(v.peak, 0)} N, ditahan ${formatNumber(hold, 0)} N`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Luas jingga: energi tersimpan. Gerak sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ∫ F dx = ${formatNumber(drawArea(kind, 1, off), 2)} × F<sub>puncak</sub> × x = <b>${formatNumber(energy, 1)} J</b>`,
      items: [
        { label: 'Dibanding busur lurus', value: formatNumber(energy / energyOf('long'), 2), unit: 'kali energi' },
        { label: 'Efisiensi', value: formatNumber(efficiency(v.arrow / 1000, limbs) * 100, 0), unit: '%' },
        { label: 'Percepatan di awal', value: formatNumber(hold / moving, 0), unit: 'm/s²' },
        { label: 'Lama didorong tali', value: formatNumber(stroke.time * 1000, 1), unit: 'ms' },
      ],
      note: `Bentuk ketiga kurva dan massa semu (busur lurus 12 g, recurve 8 g, compound 5 g) adalah contoh. Tarikannya 50 cm.${kind === 'compound' ? '' : ' Pengurangan gaya hanya berlaku untuk compound.'}`,
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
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
