// Dasar level: a water drop on a pan that is warm, boiling hot, or hot enough to make the drop float. One pan, or two against the clock.
import { LEIDENFROST_POINT, lifetime, modeAt, shapeOf, type Mode } from '../../../core/physics/leidenfrost';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, disc, drop, hash, logAxes, part, pathOf, puff, span, stage } from './view';

interface Values {
  topic: 'one' | 'two';
  pan: number; // °C
  other: number; // °C
  volume: number; // µL
}

const GRAPH = { x: 282, y: 66, width: 102, height: 130 };
const PLAY = 9; // s
const STATUS: Record<Mode, [string, string]> = {
  quiet: ['Menyebar dan menguap pelan, tanpa mendidih', COLORS.water],
  boil: ['Mendidih ribut: tetes cepat habis', COLORS.hot],
  mixed: ['Kadang menyentuh, kadang terangkat', COLORS.warn],
  float: ['Melayang di atas uapnya sendiri', COLORS.good],
};
const WORD: Record<Mode, string> = { quiet: 'menguap pelan', boil: 'mendidih', mixed: 'peralihan', float: 'melayang' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 172, scale: 1, yaw: 0.3, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Tetes air di atas wajan panas dan grafik lama tetes bertahan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.2, 0.75] });
  let v: Values = { topic: 'one', pan: 200, other: 150, volume: 50 };
  let played: number | null = null;

  /** One pan with its drop after `spent` (0..1) of the drop's life. */
  const pan = (x: number, radius: number, plate: number, spent: number, clock: number, seed: number, handle: 1 | -1 = 1) => {
    const mode = modeAt(plate);
    const top = 0;
    view.cylinder([x, top - 9, 0], radius, 9, COLORS.dark, { bias: -200 });
    disc(view, [x, top + 0.2, 0], radius * 0.88, '#64748b', { bias: -150 });
    view.box([x + handle * (radius + radius * 0.19), top - 4, 0], [radius * 0.42, 5, 10], '#334155', { bias: -210 });
    if (spent >= 1) return;
    const scale = 6000 * (radius / 86); // px per m: the drop is drawn larger than the pan
    const ball = Math.cbrt((3 * v.volume * 1e-9) / (4 * Math.PI)) * scale;
    const lifted = mode === 'float' || (mode === 'mixed' && Math.sin(clock * 7 + seed) > 0.2);
    if (mode === 'float' || mode === 'mixed') {
      const left = (1 - spent) ** 3;
      const shape = shapeOf(v.volume * 1e-9 * Math.max(left, 1e-3));
      const roam = mode === 'float' ? radius * 0.42 : radius * 0.12;
      const [px, pz] = [x + roam * Math.sin(clock * 0.9 + seed), roam * Math.sin(clock * 1.37 + 1 + seed)];
      const gap = lifted ? (mode === 'float' ? 4 : 7) : 0.6;
      if (lifted) disc(view, [px, top + 1, pz], shape.wide * scale * 1.05, COLORS.steam, { opacity: 0.35, bias: -100 });
      drop(view, [px, top + gap, pz], shape.outline, scale, { pulse: 0.06 * Math.sin(clock * 9), bias: 20 });
      if (lifted) for (let k = 0; k < 10; k += 1) {
        const [u, a] = [part(clock * 0.8 + k / 10), k * 0.628 + seed];
        const far = shape.wide * scale * (0.9 + 0.9 * u);
        view.ball([px + far * Math.cos(a), top + 2 + 5 * u, pz + far * Math.sin(a)], 2.2 + 2 * u, COLORS.steam, { opacity: 0.45 * (1 - u), bias: 40 });
      }
      if (mode === 'mixed' && !lifted) for (let k = 0; k < 8; k += 1) puff(view, [px, top + 4, pz], k + seed, part(clock * 1.4 + k / 8), 45, 6, 60);
      return;
    }
    const wet = ball * 2.6 * (mode === 'boil' ? Math.sqrt(1 - 0.75 * spent) : 1);
    const thick = Math.max(0.6, ball * 0.2 * 2 * (1 - spent));
    view.cylinder([x, top, 0], wet, thick, COLORS.water, { top: '#7dd3fc', bias: -60 });
    const power = mode === 'quiet' ? 0.25 : Math.min(1, 0.35 + (plate - 100) / 60);
    for (let k = 0; k < Math.round(14 * power); k += 1) puff(view, [x + (hash(k + seed) - 0.5) * wet * 1.5, top + thick, (hash(k + 9 + seed) - 0.5) * wet * 1.2], k, part(clock * (0.3 + 0.6 * power) + hash(k + 30)), 34 + 50 * power, 4 + 5 * power, 80);
    if (mode !== 'boil') return;
    for (let k = 0; k < 22; k += 1) {
      const u = part(clock * 1.6 + hash(k + 70));
      const [a, far] = [hash(k + seed) * 6.283, wet * Math.sqrt(hash(k + 20)) * 0.9];
      view.ball([x + far * Math.cos(a), top + thick, far * Math.sin(a)], 1 + 4 * u, '#bae6fd', { opacity: 0.9, bias: 10 });
    }
    for (let k = 0; k < Math.round(12 * power); k += 1) {
      const u = part(clock * 1.1 + hash(k + 40));
      const a = hash(k + 5 + seed) * 6.283;
      const far = wet * 0.5 + radius * 0.5 * u;
      view.ball([x + far * Math.cos(a), top + thick + 130 * power * u * (1 - u), far * Math.sin(a)], 2, COLORS.water, { bias: 90 });
    }
  };

  const draw = (): Readout => {
    kit.clear();
    const life = lifetime(v.volume * 1e-9, v.pan);
    const rival = lifetime(v.volume * 1e-9, v.other);
    const mode = modeAt(v.pan);
    const longest = v.topic === 'two' ? Math.max(life, rival) : life;
    const share = played === null ? (v.topic === 'two' ? 0 : 0.25) : played / PLAY;
    const now = share * longest;
    const clock = played ?? 1.2;
    if (v.topic === 'one') {
      pan(0, 86, v.pan, share, clock, 0);
      view.label([0, -9, 86], 'k-text', `wajan ${v.pan} °C`, { dy: 22 });
    } else {
      pan(-52, 46, v.pan, now / life, clock, 0, -1);
      pan(56, 46, v.other, now / rival, clock, 2);
      view.label([-52, -9, 46], 'k-text', `A: ${v.pan} °C`, { dy: 20, fill: COLORS.mark });
      view.label([56, -9, 46], 'k-text', `B: ${v.other} °C`, { dy: 20, fill: COLORS.other });
      if (now >= life) view.label([-52, 0, 0], 'k-text', 'habis', { dy: 4, fill: COLORS.mark });
      if (now >= rival) view.label([56, 0, 0], 'k-text', 'habis', { dy: 4, fill: COLORS.other });
    }
    view.paint(kit.layer);

    const { X, Y } = logAxes(kit, GRAPH, { from: 80, to: 400, marks: [100, 200, 300, 400] }, { from: 0.5, to: 1000, marks: [1, 10, 100, 1000] }, 'suhu wajan (°C)', 'bertahan (detik)');
    const temperatures = [...Array.from({ length: 23 }, (_, k) => 80 + k * 5), LEIDENFROST_POINT, ...Array.from({ length: 21 }, (_, k) => 200 + k * 10)];
    kit.line(X(LEIDENFROST_POINT), GRAPH.y, X(LEIDENFROST_POINT), GRAPH.y + GRAPH.height, COLORS.metal, 1, '4 3');
    kit.path(pathOf(temperatures.map((t) => [X(t), Y(lifetime(v.volume * 1e-9, t))])), COLORS.water, 2.2);
    if (v.topic === 'two') kit.circle(X(v.other), Y(rival), 4.5, COLORS.other, '#0f172a');
    kit.circle(X(v.pan), Y(life), 4.5, v.topic === 'two' ? COLORS.mark : '#ffffff', '#0f172a');
    kit.text(330, 240, 'tiap garis: 10 kali lipat', 'k-muted', 'middle');
    kit.text(330, 254, `putus-putus: ${LEIDENFROST_POINT} °C`, 'k-muted', 'middle');

    if (v.topic === 'one') {
      kit.text(12, 18, `Wajan ${v.pan} °C: ${WORD[mode]}`, 'k-strong');
      kit.text(388, 18, `habis dalam ${span(life)}`, 'k-strong', 'end', COLORS.water);
      kit.text(12, 34, `tetes ${v.volume} mm³, sudah ${span(now)}`, 'k-text');
      const [text, color] = share >= 1 ? ['Tetesnya sudah habis', COLORS.metal] : mode === 'boil' && v.pan < 130 ? ['Mulai bergelembung, makin cepat habis', COLORS.warn] : STATUS[mode];
      kit.text(200, 272, text, 'k-strong', 'middle', color);
      kit.text(200, 288, `Waktu di gambar ${life > PLAY ? `dipercepat ${formatNumber(life / PLAY, life / PLAY < 9.95 ? 1 : 0)} kali` : `diperlambat ${formatNumber(PLAY / life, 1)} kali`}. Tetes digambar terlalu besar.`, 'k-muted', 'middle');
    } else {
      const same = Math.abs(life / rival - 1) < 0.02;
      kit.text(12, 18, 'Lomba dua wajan', 'k-strong');
      kit.text(388, 18, same ? 'sama lama' : `${life > rival ? 'A' : 'B'} bertahan ${formatNumber(Math.max(life, rival) / Math.min(life, rival), Math.max(life, rival) / Math.min(life, rival) < 9.95 ? 1 : 0)} kali lebih lama`, 'k-strong', 'end', life > rival ? COLORS.mark : COLORS.other);
      kit.text(12, 34, `dua tetes ${v.volume} mm³, sudah ${span(now)}`, 'k-text');
      kit.text(200, 272, same ? 'Kedua tetes habis hampir bersamaan' : (v.pan > v.other) === (life > rival) ? 'Tetes di wajan yang lebih panas bertahan lebih lama' : 'Tetes di wajan yang lebih panas habis lebih dulu', 'k-strong', 'middle', same ? COLORS.metal : COLORS.good);
      kit.text(200, 288, 'Kedua wajan memakai jam yang sama. Tetes digambar terlalu besar.', 'k-muted', 'middle');
    }
    return {
      formulaHtml: v.topic === 'one' ? `wajan <b>${v.pan} °C</b> → ${WORD[mode]}, habis dalam <b>${span(life)}</b>` : `A: ${v.pan} °C <b>${span(life)}</b>&nbsp; B: ${v.other} °C <b>${span(rival)}</b>`,
      items: [
        { label: v.topic === 'one' ? 'Keadaan tetes' : 'Keadaan di A', value: WORD[mode] },
        ...(v.topic === 'two' ? [{ label: 'Keadaan di B', value: WORD[modeAt(v.other)] }] : []),
        { label: 'Suhu mulai melayang (contoh)', value: LEIDENFROST_POINT, unit: '°C' },
      ],
      note: 'Di bawah 193 °C grafiknya hanya contoh: bentuknya benar, angkanya bergantung pada wajan, kebersihan, dan cara meneteskan. Di atasnya, lama bertahan dihitung lalu dicocokkan dengan satu pengukuran.',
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
