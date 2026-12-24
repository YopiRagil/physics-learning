// Dasar level: a closed parcel on a turntable of beams. One shadow hides things behind each other; many shadows give the slice.
import { PARCEL, PARCELS, passed, patches, ramp, shadow, smear, TURNS, TURN_STEP } from '../../../core/physics/tomography';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, panel, photo, place, stage } from './view';

interface Values {
  parcel: string;
  turn: number; // degrees
}

const PLAY = 7;
const N = 42;
const K = 3.9; // px per cm
const HIGH = 18; // half height of the parcel, px
const FAR = 74; // distance of source and detector, px
const PICTURE = { x: 262, y: 56, width: 126, height: 126 };
const STRIP = { x: 262, y: 206, width: 126, height: 18 };
const rad = (degrees: number) => (degrees * Math.PI) / 180;

const PAINT: Record<string, string[]> = { cans: ['#ef4444', '#3b82f6'], three: ['#ef4444', '#f8fafc', '#22c55e'], nested: ['#94a3b8', '', '#f59e0b'] };
const NAMES: Record<string, string> = { cans: 'dua kaleng', three: 'tiga benda', nested: 'kaleng berisi lilin' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.45, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Kotak tertutup yang disinari dari arah yang berputar, bayangannya di detektor, dan irisan yang disusun dari semua bayangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.9, pitch: [0.3, 1.2] });
  let v: Values = { parcel: 'cans', turn: 0 };
  let played: number | null = null;
  /** Slice after 1, 2, 3 ... recorded shadows. */
  let slices: number[][] = [];

  const prepare = () => {
    const { shapes } = PARCELS[v.parcel];
    const image = new Array<number>(N * N).fill(0);
    slices = Array.from({ length: TURNS }, (_, k) => {
      const angle = rad(k * TURN_STEP);
      smear(image, N, PARCEL, ramp(shadow(shapes, angle, PARCEL, N), (2 * PARCEL) / N), angle, Math.PI / TURNS);
      return [...image];
    });
  };
  prepare();

  const draw = (): Readout => {
    const degrees = played === null ? v.turn : Math.min(180 - TURN_STEP, (played / (PLAY - 0.6)) * (180 - TURN_STEP));
    const last = Math.floor(degrees / TURN_STEP + 1e-9);
    const angle = rad(degrees);
    const { shapes, count } = PARCELS[v.parcel];
    const p = shadow(shapes, rad(last * TURN_STEP), PARCEL, N);
    const seen = patches(p);

    kit.clear();
    const half = PARCEL * K;
    view.box([0, -HIGH - 5, 0], [2 * half + 8, 6, 2 * half + 8], COLORS.plate, { bias: -300 });
    shapes.forEach((s, i) => {
      if (s.mu < 0) return;
      const hollow = v.parcel === 'nested' && i === 0;
      const base: Vec3 = [s.x * K, -HIGH, s.y * K];
      if (s.a === s.b) view.cylinder(base, s.a * K, 2 * HIGH - 6, PAINT[v.parcel][i], hollow ? { opacity: 0.35, bias: -40 } : {});
      else {
        const rim = (y: number): Vec3[] => Array.from({ length: 24 }, (_, j): Vec3 => [base[0] + s.a * K * Math.cos((j * Math.PI) / 12), y, base[2] + s.b * K * Math.sin((j * Math.PI) / 12)]);
        const [low, high] = [rim(-HIGH), rim(HIGH - 6)];
        low.forEach((q, j) => view.face([q, low[(j + 1) % 24], high[(j + 1) % 24], high[j]], j % 24 < 12 ? '#15803d' : '#166534'));
        view.face(high, PAINT[v.parcel][i], { bias: 12 });
      }
    });
    // the closed parcel, drawn see-through
    const c = [[-half, -half], [half, -half], [half, half], [-half, half]];
    c.forEach(([x, z], i) => {
      const [x2, z2] = c[(i + 1) % 4];
      view.face([[x, -HIGH, z], [x2, -HIGH, z2], [x2, HIGH, z2], [x, HIGH, z]], '#b45309', { opacity: 0.16, stroke: '#f59e0b', bias: 30 });
    });
    // beams get weaker behind the things they cross
    for (let i = 1; i < 9; i += 1) {
      const across = -half + (i / 9) * 2 * half;
      const share = passed(shadow(shapes, angle, PARCEL, 9)[i - 1]);
      view.line([place(angle, -FAR, across, 0), place(angle, 0, across, 0)], COLORS.beam, 1.3, { opacity: 0.7 });
      view.line([place(angle, 0, across, 0), place(angle, FAR, across, 0)], COLORS.beam, 1.3, { opacity: 0.1 + 0.6 * share });
    }
    panel(view, angle, -FAR, half, -7, 7, [COLORS.source]);
    const strips = shadow(shapes, angle, PARCEL, N).map((line) => {
      const g = Math.round(20 + 225 * passed(line));
      return `rgb(${g},${g},${g})`;
    });
    panel(view, angle, FAR, half, -HIGH, HIGH, strips, 0, 0.92);
    view.label(place(angle, -FAR, 0, 7), 'k-muted', 'sumber', { dy: -8 });
    view.label(place(angle, FAR, 0, HIGH), 'k-muted', 'detektor', { dy: -6 });
    view.paint(kit.layer);

    const top = last === 0 ? Math.max(...slices[0]) : (0.42 * Math.max(4, last + 1)) / TURNS;
    photo(kit, PICTURE, slices[last].map((value) => value / (top || 1)), N);
    kit.text(388, 48, 'irisan dari atas', 'k-muted', 'end');
    photo(kit, STRIP, p.map(passed), N);
    kit.text(325, 199, 'bayangan terakhir', 'k-muted', 'middle');
    kit.text(325, 240, 'gelap: sinar tertahan', 'k-muted', 'middle');

    const full = last === TURNS - 1;
    const status = full ? 'Setengah putaran lengkap: letak semua benda terlihat'
      : v.parcel === 'nested' ? 'Lilin di dalam menumpuk dengan bayangan kalengnya'
      : seen < count ? `Isinya ${count} benda, bayangannya ${seen === 1 ? 'menyatu' : `hanya ${seen}`}`
      : `Dari arah ini ${count} bendanya tampak terpisah`;
    const good = full || (v.parcel !== 'nested' && seen === count);
    kit.text(12, 18, `Arah sinar ${formatNumber(last * TURN_STEP, 0)}°`, 'k-strong');
    kit.text(388, 18, `${seen} bayangan`, 'k-strong', 'end', good ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `${last + 1} bayangan sudah direkam, isi: ${NAMES[v.parcel]}`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kotak digambar tembus pandang. Kardusnya dianggap tidak menahan sinar.', 'k-muted', 'middle');
    const least = Math.min(...p.map(passed));
    return {
      formulaHtml: `${last + 1} arah × ${TURN_STEP}° → <b>${full ? 'irisan lengkap' : 'irisan belum lengkap'}</b>`,
      items: [
        { label: 'Bayangan yang direkam', value: String(last + 1), unit: `dari ${TURNS}` },
        { label: 'Bayangan terpisah dari arah ini', value: String(seen), unit: '' },
        { label: 'Sinar yang lolos di tempat paling gelap', value: formatNumber(least * 100, 0), unit: '%' },
      ],
      note: 'Isi kotak hanya contoh. Sinar dibuat sejajar, dan semua benda berdiri tegak sehingga satu irisan mewakili seluruh tingginya.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      prepare();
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
