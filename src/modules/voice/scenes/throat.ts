// Dasar level: a cut-open throat. Air from the lungs pushes the vocal folds open and shut; the mouth shape turns the buzz into a vowel.
import { mouthWave, opening, pitchRange, VOWELS, type VowelId } from '../../../core/physics/voice';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { along, COLORS, GRAPH, sheet, stage, trace } from './view';

interface Values {
  vowel: VowelId;
  pitch: number;
}

const PLAY = 10; // s
const SLOWER = 400;
const WINDOW = 25; // ms, PLAY seconds on screen
const DEPTH = 30;
const FOLD_Y = -42;
/** Drawn mouth shapes: place and height of the tongue, height of the jaw, gap and place of the lips. */
const SHAPES: Record<VowelId, { x: number; hump: number; jaw: number; gap: number; lips: number; words: string }> = {
  a: { x: -8, hump: 20, jaw: -8, gap: 34, lips: 58, words: 'rahang turun, mulut lebar' },
  i: { x: 26, hump: 40, jaw: 10, gap: 13, lips: 54, words: 'lidah naik di depan' },
  u: { x: -8, hump: 40, jaw: 6, gap: 9, lips: 70, words: 'lidah naik di belakang, bibir bulat' },
  e: { x: 24, hump: 32, jaw: 3, gap: 22, lips: 55, words: 'lidah di depan, setengah naik' },
  o: { x: -8, hump: 33, jaw: 0, gap: 17, lips: 66, words: 'lidah di belakang, bibir bulat' },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 141, scale: 1, yaw: 0.35, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Potongan tenggorokan: paru-paru, pita suara, lidah, dan mulut, dengan grafik gelombang bunyi', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.1, 0.32] });
  let v: Values = { vowel: 'a', pitch: 120 };
  let played: number | null = null;
  let known = { key: '', wave: (_: number) => 0 };

  const picture = (cycles: number) => {
    const s = SHAPES[v.vowel];
    const open = opening(cycles);
    // lungs and windpipe
    const breath = played === null ? 0 : played / PLAY;
    for (const x of [-78, -2]) {
      view.ball([x, -88, 0], 20 - 3 * breath, COLORS.lung, { squash: -0.15, bias: -20 });
      view.line([[-40, -74, 0], [x, -88, 0]], '#fda4af', 9, { bias: -10 });
    }
    // side view of the head and neck behind the cut
    const chin = s.jaw - 30;
    const profile: [number, number][] = [[-76, -66], [-74, 10], [-88, 46], [-80, 80], [-48, 98], [2, 96], [28, 86], [36, 76], [54, 62], [46, 50], [s.lips, 42], [s.lips - 4, 42 - s.gap], [48, chin + 12], [38, chin], [4, chin - 8], [-6, -66]];
    view.face(profile.map(([x, y]) => [x, y, -DEPTH / 2 - 2] as const), '#8b5e4b', { bias: -300, opacity: 0.55, stroke: '#c99a80' });
    const wall: [number, number][] = [[-60, -74], [-60, 22], [-54, 46], [-36, 62], [-8, 70], [22, 66], [42, 54], [s.lips - 20, 50]];
    sheet(view, wall, DEPTH, COLORS.flesh, -80);
    view.line(wall.map(([x, y]) => [x, y, DEPTH / 2]), '#fda4af', 3, { bias: 10 });
    // tongue and jaw: a floor with a hump
    const ground = (x: number) => s.jaw + (s.hump - (s.jaw > 0 ? s.jaw * 0.4 : 0)) * Math.exp(-(((x - s.x) / 17) ** 2));
    const upper: [number, number][] = Array.from({ length: 15 }, (_, k) => [-22 + 5 * k, ground(-22 + 5 * k)]);
    const front: [number, number][] = [[-20, -74], [-20, -26], ...upper, [s.lips - 20, 42 - s.gap - 8]];
    sheet(view, front, DEPTH, COLORS.tongue, -10);
    view.face([...upper.map(([x, y]) => [x, y, DEPTH / 2] as const), [s.lips - 20, 42 - s.gap - 8, DEPTH / 2], [36, chin + 6, DEPTH / 2], [8, chin, DEPTH / 2], [-20, -34, DEPTH / 2]], COLORS.tongue, { bias: 20 });
    view.line([[-20, -74, DEPTH / 2], [-20, -30, DEPTH / 2]], '#fda4af', 3, { bias: 12 });
    // lips: the gap between them is the mouth opening
    const lipY = 42 - s.gap / 2 - 4;
    for (const [side, y] of [[1, 42 + 2], [-1, 42 - s.gap - 10]] as const) view.box([s.lips - 9, y + (side > 0 ? 0 : 2), 0], [22, 9, DEPTH], '#fb7185', { bias: 30 });
    // vocal folds: two shelves that leave a slit
    const gap = 18 * open;
    for (const side of [-1, 1]) {
      const inner = -40 + side * (gap / 2);
      const outer = -40 + side * 20;
      view.box([(inner + outer) / 2, FOLD_Y, 0], [Math.abs(outer - inner), 8, DEPTH], COLORS.fold, { bias: 40 });
    }
    // puffs of air: one per cycle, let through while the slit is open
    const height = s.lips - 6;
    const path: [number, number][] = [[-40, FOLD_Y], [-40, 14], [-34, 40], [s.x - 12, Math.max(ground(s.x) + 5, 50)], [s.x + 14, Math.max(ground(s.x + 14) + 5, 46)], [height, lipY + 4], [s.lips + 30, lipY + 4]];
    const travel = 2.2; // cycles from the folds to the far end
    for (let c = Math.floor(cycles - travel); c <= cycles; c += 1) {
      for (let j = 0; j < 5; j += 1) {
        const u = (cycles - (c + 0.16 + 0.08 * j)) / travel;
        if (u <= 0 || u >= 1) continue;
        const [x, y] = along(path, u);
        view.ball([x + 2.4 * Math.sin(7 * j + c), y + 2.4 * Math.cos(5 * j + c), 6 * Math.sin(3 * j + 2 * c)], 2.6, COLORS.air, { bias: 60 });
      }
    }
    for (let j = 0; j < 7; j += 1) {
      const y = -74 + ((j * 4 + 8 * cycles) % 27);
      view.ball([-40 + 8 * Math.sin(4 * j), y, 7 * Math.cos(4 * j)], 2.6, COLORS.air, { bias: 45 });
    }
    view.label([-2, -88, 10], 'k-text', 'paru-paru', { dx: 24, dy: 4, anchor: 'start', fill: COLORS.lung });
    view.label([-20, FOLD_Y, 10], 'k-text', 'pita suara', { dx: 8, dy: 6, anchor: 'start', fill: COLORS.fold });
    view.label([14, s.jaw - 12, DEPTH / 2], 'k-text', 'lidah', { dy: 4, fill: '#ffffff' });
    view.paint(kit.layer);
  };

  const draw = (): Readout => {
    kit.clear();
    const period = 1000 / v.pitch; // ms
    const now = played === null ? 0.3 * period : (played / PLAY) * WINDOW;
    picture(now / period);

    const key = `${v.vowel}${v.pitch}`;
    if (known.key !== key) known = { key, wave: mouthWave(v.pitch, VOWELS[v.vowel]) };
    const X = (ms: number) => GRAPH.x + (ms / WINDOW) * GRAPH.width;
    const Y = (value: number) => 126 - 40 * value;
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'bunyi di depan bibir', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${Y(-1) + 6} M ${GRAPH.x} ${Y(0)} H ${X(WINDOW)}`, 'var(--c-stage-muted)', 1);
    kit.path(trace(Array.from({ length: 501 }, (_, k): [number, number] => [X((k * WINDOW) / 500), Y(known.wave((k * WINDOW) / 500 / period))])), COLORS.wave, 1.4);
    kit.line(X(now), GRAPH.y, X(now), Y(-1) + 6, '#ffffff', 1, '3 3');
    kit.circle(X(now), Y(known.wave(now / period)), 4, '#ffffff', '#0f172a');
    // bracket for one cycle
    kit.path(`M ${X(0)} 180 V 186 H ${X(period).toFixed(1)} V 180`, COLORS.mark, 1.6);
    kit.text(326, 201, `satu ulangan ${formatNumber(period, 1)} ms`, 'k-text', 'middle', COLORS.mark);
    kit.text(326, 216, `waktu 0 sampai ${WINDOW} ms`, 'k-muted', 'middle');

    kit.text(12, 18, `${v.pitch} getaran tiap detik`, 'k-strong');
    kit.text(388, 18, `vokal "${v.vowel}"`, 'k-strong', 'end', COLORS.result);
    kit.text(12, 34, SHAPES[v.vowel].words, 'k-text');
    kit.text(200, 272, pitchRange(v.pitch), 'k-strong', 'middle', COLORS.mark);
    kit.text(200, 288, `Diperlambat ${SLOWER} kali. Bola putih: embusan udara, bukan laju bunyi.`, 'k-muted', 'middle');
    return {
      formulaHtml: `T = 1 / f = 1 / ${v.pitch} = <b>${formatNumber(period, 1)} ms</b>`,
      items: [
        { label: 'Pita suara buka-tutup', value: formatNumber(v.pitch, 0), unit: 'kali tiap detik' },
        { label: 'Bentuk mulut', value: SHAPES[v.vowel].words },
      ],
      note: 'Ukuran paru-paru, bentuk mulut, dan lebar celah pita suara disederhanakan. Bentuk gelombangnya dihitung dari rata-rata vokal bahasa Inggris Amerika sebagai contoh.',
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
