// Menengah level: a siphon runs because the outlet is lower than the tank; the crest may not be higher than the air can push.
import { G, hosePressure, siphon, type Siphon, VAPOUR } from '../../../core/physics/pumps';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  drop: number; // m, outlet below the water
  crest: number; // m, highest point above the water
  diameter: number; // mm
}

const PLAY = 9;
const BUCKET = 10; // litres
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 128, scale: 1, yaw: 0.25, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Selang sifon dari bak atas ke ember bawah, dan grafik tekanan di sepanjang selang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { drop: 1, crest: 1, diameter: 15 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const wide = v.diameter / 1000;
    const now: Siphon = siphon(v.drop, v.crest, wide);
    const whole = now.works ? BUCKET / 1000 / now.flow : 0; // s
    const share = !now.works ? 0 : played === null ? 0.5 : played / PLAY;

    kit.clear();
    const m = Math.min(46, 150 / (v.crest + v.drop + 0.35)); // px per metre
    const sea = 62 - v.crest * m; // height of the tank surface on screen
    const out = sea - v.drop * m;
    const floor = Math.min(out - 26, sea - 40);
    view.box([-54, (sea - 34 + floor) / 2, 0], [58, Math.max(2, sea - 34 - floor), 44], '#475569', { bias: -200 });
    view.box([-54, sea - 17, 0], [54, 34, 40], COLORS.water, { opacity: 0.75, bias: -60 });
    view.box([-54, sea - 14, 0], [58, 40, 44], '#bae6fd', { opacity: 0.18, bias: 60 });
    const [a, b] = [-46, 44];
    const hose: Vec3[] = [[a, sea - 22, 0], [a, 58, 0], [a + 5, 62, 0], [b - 5, 62, 0], [b, 58, 0], [b, out, 0]];
    view.line(hose, now.works ? COLORS.water : COLORS.muted, 3 + v.diameter / 5, { bias: 100 });
    const sizes = hose.slice(1).map((p, i) => Math.hypot(p[0] - hose[i][0], p[1] - hose[i][1]));
    const total = sizes.reduce((sum, size) => sum + size, 0);
    if (now.works) for (let i = 0; i < 12; i += 1) {
      let left = ((i / 12 + time * 0.05 * (0.6 + now.speed)) % 1) * total;
      let k = 0;
      while (k < sizes.length - 1 && left > sizes[k]) { left -= sizes[k]; k += 1; }
      const q = left / sizes[k];
      view.ball([hose[k][0] + q * (hose[k + 1][0] - hose[k][0]), hose[k][1] + q * (hose[k + 1][1] - hose[k][1]), 3], 2, '#f0f9ff', { bias: 130 });
    } else for (let i = 0; i < 9; i += 1) view.ball([-14 + i * 4, 62 + 1.5 * Math.sin(time * 5 + i), 4], 3, '#f8fafc', { bias: 130 });
    view.cylinder([b, floor, 0], 19, 1 + 22 * share, COLORS.water, { bias: 0 });
    view.cylinder([b, floor, 0], 21, 25, COLORS.steel, { opacity: 0.35, bias: 40 });
    if (now.works) view.line([[b, out, 0], [b, floor + 22 * share, 0]], COLORS.water, 2 + v.diameter / 7, { bias: 20 });
    view.line([[-24, sea, 14], [88, sea, 14]], COLORS.air, 1, { dash: '3 3', bias: 10 });
    view.arrow([78, sea, 14], [78, out, 14], COLORS.good, 2, { bias: 140 });
    view.label([78, (sea + out) / 2, 14], 'k-text', `${formatNumber(v.drop, 1)} m`, { dx: 5, dy: 4, anchor: 'start', fill: COLORS.good });
    view.paint(kit.layer);

    const ideal = Math.sqrt(1 / (1.5 + (0.025 * (2 * v.crest + v.drop)) / wide)) * Math.sqrt(2 * G * v.drop);
    const long = 2 * v.crest + v.drop;
    const { X, Y } = axes(kit, GRAPH, long, 120, 'panjang selang (m)', 'tekanan (kPa)');
    kit.line(X(0), Y(101.3), X(long), Y(101.3), COLORS.air, 1, '3 3');
    kit.line(X(0), Y(VAPOUR / 1000), X(long), Y(VAPOUR / 1000), COLORS.bad, 1.2, '4 3');
    const height = (s: number) => (s < v.crest ? s : 2 * v.crest - s);
    kit.path(`M ${Array.from({ length: 81 }, (_, i) => (i * long) / 80).map((s) => `${X(s).toFixed(1)} ${Y(Math.max(0, hosePressure(s, height(s), ideal, wide) / 1000)).toFixed(1)}`).join(' L ')}`, COLORS.water, 2.2);
    kit.circle(X(v.crest), Y(Math.max(0, now.crest / 1000)), 4.5, '#ffffff', '#0f172a');
    kit.text(322, 240, 'merah: air mulai menguap', 'k-muted', 'middle');

    kit.text(12, 18, now.works ? `Mengalir ${formatNumber(now.flow * 60000, 1)} liter/menit` : 'Tidak mengalir', 'k-strong', 'start', now.works ? COLORS.water : COLORS.bad);
    kit.text(388, 18, `di puncak ${formatNumber(Math.max(0, now.crest / 1000), 0)} kPa`, 'k-strong', 'end');
    kit.text(12, 34, now.works ? `${formatNumber(whole * share, 0)} detik, ${formatNumber(BUCKET * share, 1)} liter` : `puncak ${formatNumber(v.crest, 1)} m terlalu tinggi`, 'k-text');
    kit.text(200, 272, now.works ? 'Ujung selang lebih rendah: air mengalir sendiri' : 'Tekanan di puncak habis: air menguap dan kolomnya putus', 'k-strong', 'middle', now.works ? COLORS.good : COLORS.bad);
    kit.text(200, 288, 'Kuning: tinggi permukaan bak dan tekanan udara.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = √[2 g h / (1,5 + f L / D)] = √[2 × 9,81 × ${formatNumber(v.drop, 1)} / ${formatNumber(1.5 + (0.025 * long) / wide, 2)}] = <b>${formatNumber(ideal, 2)} m/s</b>${now.works ? '' : ' (bila kolomnya tidak putus)'}`,
      items: [
        { label: 'Tanpa gesekan, √(2gh)', value: formatNumber(Math.sqrt(2 * G * v.drop), 2), unit: 'm/s' },
        { label: 'Mengisi ember 10 liter', value: now.works ? formatNumber(whole, 0) : '–', unit: now.works ? 'detik' : undefined },
        { label: 'Panjang selang', value: formatNumber(long, 1), unit: 'm' },
      ],
      note: 'Selang dianggap sudah penuh air sejak awal dan permukaan bak tidak turun. Faktor gesekan 0,025 adalah nilai contoh. Air murni tanpa gelembung bisa bertahan lebih tinggi di laboratorium, tetapi air biasa tidak.',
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
