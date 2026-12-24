// Dasar level: a pulse runs along a nerve fibre from the foot to the brain; too weak a stimulus dies out.
import { delay, FIBRES, fires, PEAK, REST, THRESHOLD } from '../../../core/physics/neuron';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, signed, smooth, stage, tube } from './view';

interface Values {
  fibre: string;
  rise: number; // mV
  length: number; // m
}

const TRAVEL = 4; // s on screen
const PLAY = 5;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const [X0, X1] = [-88, 78]; // ends of the fibre, px
const AXON = 30; // height of the fibre, px
const BODY = -56;

/** Drawn shape of the pulse; `behind` is the distance behind its front as a part of the whole path. */
function shape(behind: number): number {
  const width = behind < 0 ? 0.03 : 0.05;
  return REST + (PEAK - REST) * Math.exp(-((behind / width) ** 2)) - (behind > 0 ? 8 * Math.exp(-(((behind - 0.15) / 0.05) ** 2)) : 0);
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.2, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Serabut saraf dari kaki ke otak dengan denyut listrik yang berjalan, dan grafik tegangannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 0.9] });
  let v: Values = { fibre: 'myelin', rise: 20, length: 1.5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const fibre = FIBRES[v.fibre] ?? FIBRES.myelin;
    const wrapped = v.fibre === 'myelin';
    const goes = fires(v.rise);
    const total = delay(v.length, fibre.speed);
    const time = played ?? (goes ? 0.45 * TRAVEL : 0);
    const part = clamp(time / TRAVEL);
    const sites = wrapped ? 5 : 9;
    const siteX = (k: number) => X0 + ((X1 - X0) * k) / (sites - 1);
    // with myelin the pulse is renewed at the gaps only: it waits there and hurries in between
    const step = part * (sites - 1);
    const front = wrapped ? (Math.floor(step) + smooth((step % 1) * 1.6 - 0.5)) / (sites - 1) : part;
    const pulseX = X0 + (X1 - X0) * front;
    const arrived = goes && part >= 1;
    const fade = goes ? 1 : Math.exp(-0.9 * time);

    kit.clear();
    // a person lying down, drawn small, with the same path inside
    const skin = '#475569';
    for (const z of [-8, 8]) view.box([-48, BODY, z], [80, 9, 9], skin, { bias: -60 });
    for (const z of [-8, 8]) view.box([-86, BODY + 5, z], [6, 18, 8], skin, { bias: -60 });
    view.box([22, BODY, 0], [60, 14, 30], skin, { bias: -60 });
    for (const z of [-20, 20]) view.box([20, BODY - 1, z], [58, 7, 6], skin, { bias: -61 });
    view.ball([68, BODY + 1, 0], 13, arrived ? COLORS.pulse : '#94a3b8', { bias: -50 });
    const inside: Vec3[] = [[X0 + 2, BODY + 10, 8], [-10, BODY + 9, 8], [4, BODY + 10, 0], [66, BODY + 10, 0]];
    view.line(inside, COLORS.axon, 2, { bias: 60 });
    if (goes) {
      const at = X0 + 2 + front * (66 - X0 - 2);
      view.ball([at, BODY + 10, at < -10 ? 8 : at < 4 ? 8 - (8 * (at + 10)) / 14 : 0], 4.5, COLORS.pulse, { bias: 90 });
    }

    // the fibre, cut into pieces so the active part can glow
    const pieces = 28;
    for (let i = 0; i < pieces; i += 1) {
      const a = X0 + ((X1 - X0) * i) / pieces;
      const b = X0 + ((X1 - X0) * (i + 1)) / pieces;
      const mid = (a + b) / 2;
      const glow = goes ? Math.abs(mid - pulseX) < 11 && !arrived : mid - X0 < 22 * fade * clamp(v.rise / 15) && fade > 0.12;
      tube(view, camera, a, b, AXON, 0, 9, glow ? COLORS.pulse : COLORS.axon, { opacity: glow ? 0.75 : 0.32, bias: -10 });
    }
    if (wrapped) for (let k = 0; k < sites - 1; k += 1) tube(view, camera, siteX(k) + 7, siteX(k + 1) - 7, AXON, 0, 15, COLORS.sheath, { bias: 30 });

    // sodium enters first, then potassium leaves
    for (let k = 0; k < sites; k += 1) {
      const x = siteX(k);
      const since = goes ? pulseX - x + (arrived ? 40 : 0) : -100;
      const inward = smooth((since + 4) / 10);
      const outward = smooth((since - 8) / 14);
      view.ball([x - 3, AXON + 24 - 21 * inward, 6], 3.6, COLORS.sodium, { bias: 70 });
      view.ball([x + 3, AXON - 3 - 21 * outward, 6], 3.6, COLORS.potassium, { bias: 70 });
    }
    view.arrow([X0 - 2, AXON + 50, 0], [X0 - 2, AXON + 50 - 6 - 0.45 * v.rise, 0], goes ? COLORS.good : COLORS.warn, 4, { bias: 120 });
    view.label([X0, AXON + 50, 0], 'k-text', 'rangsang', { dx: -10, dy: -5, anchor: 'start' });
    view.label([X1, AXON, 0], 'k-text', 'ke otak', { dy: -30 });
    if (wrapped) view.label([siteX(2) + 20, AXON, 0], 'k-text', 'mielin', { dy: 34 });
    view.label([-50, BODY, 0], 'k-text', 'kaki', { dy: 28 });
    view.label([68, BODY, 0], 'k-text', 'otak', { dy: 30 });
    view.paint(kit.layer);

    // voltage along the path
    const X = (s: number) => GRAPH.x + s * GRAPH.width;
    const Y = (mv: number) => GRAPH.y + ((50 - mv) / 150) * GRAPH.height;
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'tegangan (mV)', 'k-muted');
    for (const mv of [PEAK, 0, REST]) kit.text(GRAPH.x - 5, Y(mv) + 3.5, signed(mv, 0), 'k-muted', 'end');
    for (const s of [0.5, 1]) kit.text(X(s), GRAPH.y + GRAPH.height + 14, formatNumber(v.length * s, 2), 'k-muted', 'middle');
    kit.text(330, 224, 'jarak dari kaki (m)', 'k-muted', 'middle');
    kit.line(X(0), Y(THRESHOLD), X(1), Y(THRESHOLD), '#fde047', 1.2, '4 3');
    kit.text(326, 240, 'kuning: ambang −55 mV', 'k-muted', 'middle');
    const level = (s: number) => (goes ? shape(front - s) : REST + v.rise * fade * Math.exp(-s / 0.09));
    kit.path(`M ${Array.from({ length: 151 }, (_, i) => `${X(i / 150).toFixed(1)} ${Y(level(i / 150)).toFixed(1)}`).join(' L ')}`, goes ? COLORS.good : COLORS.warn, 2);

    const shown = total * part;
    const say = (ms: number) => (total >= 1000 ? `${formatNumber(ms / 1000, 2)} s` : `${formatNumber(ms, 1)} ms`);
    const slow = (TRAVEL * 1000) / total;
    kit.text(12, 18, goes ? `Waktu ${say(shown)}` : `Rangsang ${formatNumber(v.rise, 0)} mV`, 'k-strong');
    kit.text(388, 18, goes ? `sampai dalam ${say(total)}` : 'tidak ada denyut', 'k-strong', 'end', goes ? COLORS.good : COLORS.warn);
    kit.text(12, 34, goes ? `serabut ${fibre.name}, ${formatNumber(fibre.speed, 0)} m/s` : 'perlu paling sedikit 15 mV', 'k-text');
    kit.text(200, 272, !goes ? 'Rangsangnya terlalu lemah: tegangannya cepat pudar' : arrived ? 'Denyut sampai di otak dengan tinggi yang sama' : wrapped ? 'Denyut melompat dari celah ke celah mielin' : 'Denyut merambat pelan, setitik demi setitik', 'k-strong', 'middle', goes ? COLORS.good : COLORS.warn);
    kit.text(200, 288, goes ? `Merah: Na⁺, biru: K⁺. Gerak diperlambat ${formatNumber(slow, slow < 10 ? 1 : 0)} kali.` : 'Merah: Na⁺, biru: K⁺. Ukuran tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: goes
        ? `waktu = jarak / laju = ${formatNumber(v.length, 1)} m / ${formatNumber(fibre.speed, 0)} m/s = <b>${say(total)}</b>`
        : `${signed(REST, 0)} mV + ${formatNumber(v.rise, 0)} mV = <b>${signed(REST + v.rise, 0)} mV</b>, masih di bawah ambang ${signed(THRESHOLD, 0)} mV`,
      items: [
        { label: 'Tegangan setelah dirangsang', value: signed(REST + v.rise, 0), unit: 'mV' },
        { label: 'Puncak denyut', value: goes ? `+${PEAK}` : 'tidak ada', unit: goes ? 'mV' : undefined },
      ],
      note: 'Laju 50 m/s dan 1 m/s adalah contoh untuk serabut peraba dan serabut tanpa mielin. Lebar denyut, banyak celah, dan ukuran ion tidak sesuai skala.',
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
