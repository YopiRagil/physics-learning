// Dasar level: a pulling magnet cannot hover by itself; a controller has to correct it all the time.
import { escapeTime, gapAfter, hold } from '../../../core/physics/maglev';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  control: string;
  gap: number; // mm
  error: number; // mm
  load: number; // t
}

const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SPAN = 200; // ms

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 138, scale: 1, yaw: 0.2, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Penampang kereta maglev yang memeluk jalurnya, dengan magnet di bawah rel, dan grafik celah terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { control: 'on', gap: 10, error: 1, load: 20 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const on = v.control === 'on';
    const need = hold(v.load * 1000, v.gap / 1000);
    const list = gapAfter(v.gap / 1000, v.error / 1000, on, SPAN);
    const ms = played === null ? 0 : (played / PLAY) * SPAN;
    const gap = list[Math.round(ms)] * 1000;
    const last = list[SPAN] * 1000;

    kit.clear();
    const k = 1.35; // px per mm of gap
    view.box([0, -66, 0], [26, 72, 110], COLORS.beam, { bias: -300 });
    view.box([0, -24, 0], [96, 12, 110], COLORS.beam, { bias: -200 });
    for (const side of [-1, 1]) view.box([side * 40, -33, 0], [16, 6, 110], COLORS.rail, { bias: -150 });
    const foot = -36 - gap * k - 5; // centre of the magnets
    const floor = -18 + (2 * v.gap - gap) * k;
    for (const side of [-1, 1]) {
      view.box([side * 40, foot, 0], [16, 10, 104], COLORS.magnet, { bias: side > 0 ? 90 : 20 });
      view.box([side * 55, (foot - 7 + floor) / 2, 0], [10, floor - foot + 14, 104], COLORS.train, { bias: 40 });
      view.box([side * 47, foot - 8, 0], [26, 5, 104], COLORS.train, { bias: side > 0 ? 80 : 10 });
      const wave = 0.6 + 0.4 * Math.sin(time * 9);
      for (let i = 0; i < 3; i += 1) view.line([[side * 40 - 4 + i * 4, foot + 5, 52], [side * 40 - 4 + i * 4, -36, 52]], COLORS.lift, 1.6, { opacity: wave, bias: 120 });
    }
    view.box([0, floor + 5, 0], [120, 10, 104], COLORS.train, { bias: 60 });
    view.prism([[-60, floor + 10], [60, floor + 10], [56, floor + 44], [38, floor + 58], [-38, floor + 58], [-56, floor + 44]], 0, 104, COLORS.train, { bias: 70 });
    view.face([[-44, floor + 28, 52.5], [44, floor + 28, 52.5], [38, floor + 48, 52.5], [-38, floor + 48, 52.5]], '#0f172a', { bias: 200 });
    view.face([[-58, floor + 14, 52.5], [58, floor + 14, 52.5], [58, floor + 19, 52.5], [-58, floor + 19, 52.5]], COLORS.stripe, { bias: 200 });
    view.label([64, foot, 52], 'k-text', 'magnet', { dx: 2, dy: 12, anchor: 'start', fill: '#fdba74' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, SPAN, 2 * v.gap, 'waktu (ms)', 'celah (mm)');
    kit.line(276, Y(v.gap), 384, Y(v.gap), COLORS.muted, 1, '4 3');
    const shown = played === null ? SPAN : Math.round(ms);
    if (shown > 0) kit.path(`M ${list.slice(0, shown + 1).map((g, i) => `${X(i).toFixed(1)} ${Y(g * 1000).toFixed(1)}`).join(' L ')}`, on ? COLORS.good : COLORS.warn, 2);
    kit.circle(X(ms), Y(gap), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: celah tujuan', 'k-muted', 'middle');

    const steady = Math.abs(last - v.gap) < 0.05;
    kit.text(12, 18, `Celah ${formatNumber(gap, 1)} mm`, 'k-strong');
    kit.text(388, 18, on ? 'kendali menyala' : 'arus tetap, tanpa kendali', 'k-strong', 'end', on ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `beban ${formatNumber(v.load, 0)} ton`, 'k-text');
    kit.text(200, 272, on ? 'Arus diatur terus sehingga celahnya kembali ke tujuan' : steady ? 'Tepat seimbang, tetapi sentuhan sekecil apa pun merusaknya' : last > v.gap ? 'Celah melebar, tarikan melemah: keretanya jatuh' : 'Celah menyempit, tarikan menguat: magnetnya menempel', 'k-strong', 'middle', on ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Celah digambar diperbesar; geraknya diperlambat 30 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `m g = B² A / (2 μ<sub>0</sub>) → B = <b>${formatNumber(need.field, 2)} T</b>, N I = 2 d B / μ<sub>0</sub> = <b>${formatNumber(need.turns, 0)} A</b>`,
      items: [
        { label: 'Celah setelah 200 ms', value: formatNumber(last, 1), unit: 'mm' },
        { label: 'Tanpa kendali, simpangan menjadi 2,7 kali tiap', value: formatNumber(escapeTime(v.gap / 1000) * 1000, 0), unit: 'ms' },
      ],
      note: 'Luas kutub 1 m² untuk satu kereta dan kecepatan kendalinya adalah contoh. Magnet dan rel dianggap tidak jenuh.',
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
