// Dasar level: a planet passes in front of its star and the star becomes a little fainter.
import { AU, covered, DAY, sizeRatio, STARS, type StarKey, transit } from '../../../core/physics/exoplanet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, ring, star, stage } from './view';

interface Values {
  star: StarKey;
  size: number; // Earth radii
  period: number; // days
}

const PLAY = 9;
const R = 46; // px, star
const ORBIT = 96; // px
const GRAPH = { x: 280, y: 66, width: 104, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 114, cy: 146, scale: 1, yaw: 0, pitch: 0.06 };
  const { kit, view, svg } = stage(host, 'Planet melintas di depan bintangnya, dan grafik cahaya bintang yang meredup', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { star: 'sun', size: 11.2, period: 365 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const host = STARS[v.star];
    const k = sizeRatio(v.star, v.size);
    const now = transit(v.star, v.period * DAY);
    const span = 1.6; // the picture runs from -span to span star radii
    const place = played === null ? 0 : -span * 1.35 + 2.7 * span * (played / PLAY);
    const dim = covered(k, Math.abs(place));
    const deepest = covered(k, 0);

    kit.clear();
    for (let i = 0; i < 36; i += 1) kit.circle(6 + 232 * ((i * 0.618) % 1), 48 + 208 * ((i * 0.755) % 1), 0.5 + (i % 3) * 0.4, '#cbd5e1');
    view.line(ring(ORBIT), '#475569', 1.2, { dash: '4 5', bias: -200 });
    star(view, [0, 0, 0], R, host.color);
    // the light runs to us: small specks leave the star toward the viewer
    for (let i = 0; i < 10; i += 1) {
      const f = (time * 0.35 + i / 10) % 1;
      const a = i * 2.4;
      view.ball([(R + 40 * f) * Math.cos(a), (R + 40 * f) * Math.sin(a), 10], 1.6, host.color, { opacity: 0.7 * (1 - f), bias: 10 });
    }
    const x = place * R;
    view.ball([x, 0, Math.sqrt(Math.max(0, ORBIT ** 2 - x ** 2))], Math.max(1.6, k * R), '#334155', { bias: 200 });
    view.paint(kit.layer);

    // light curve, with an axis that zooms in on the dip
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 34, GRAPH.y - 12, 'cahaya bintang (%)', 'k-muted');
    const low = deepest * 1.35;
    const yOf = (loss: number) => GRAPH.y + GRAPH.height * (0.12 + (0.88 * loss) / low);
    const xOf = (p: number) => GRAPH.x + (GRAPH.width * (p / (1.35 * span) + 1)) / 2;
    kit.path(`M ${Array.from({ length: 121 }, (_, i) => -1.35 * span + (i * 2.7 * span) / 120).map((p) => `${xOf(p).toFixed(1)} ${yOf(covered(k, Math.abs(p))).toFixed(1)}`).join(' L ')}`, COLORS.light, 2.2);
    kit.circle(xOf(place), yOf(dim), 4.5, '#ffffff', '#0f172a');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 16, 'waktu', 'k-muted', 'middle');
    const digits = deepest < 0.0005 ? 4 : deepest < 0.005 ? 3 : 2;
    kit.text(GRAPH.x - 4, yOf(0) + 3.5, '100', 'k-muted', 'end');
    kit.text(GRAPH.x - 4, yOf(deepest) + 3.5, formatFixed(100 * (1 - deepest), digits), 'k-muted', 'end');

    kit.text(12, 18, `Cahaya turun ${formatFixed(100 * dim, digits)}%`, 'k-strong', 'start', COLORS.light);
    kit.text(388, 18, host.name, 'k-strong', 'end', host.color);
    kit.text(12, 34, `planet ${formatNumber(v.size, 1)} kali Bumi`, 'k-text');
    const middle = dim > 0.98 * deepest;
    kit.text(200, 272, dim === 0 ? 'Planet di samping bintang: cahayanya penuh' : middle ? 'Planet menutupi sebagian cahaya bintang' : 'Planet mulai masuk atau keluar dari piringan bintang', 'k-strong', 'middle', dim === 0 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Ukuran planet terhadap bintang benar; orbitnya tidak berskala.', 'k-muted', 'middle');
    return {
      formulaHtml: `penurunan = (R<sub>p</sub> / R<sub>b</sub>)² = ${formatFixed(k, 4)}² = <b>${formatFixed(100 * k * k, digits)}%</b>`,
      items: [
        { label: 'Penurunan cahaya', value: formatNumber(Math.round(1e6 * k * k), 0), unit: 'per sejuta' },
        { label: 'Lama melintas', value: formatFixed(now.duration / 3600, 1), unit: 'jam' },
        { label: 'Jarak planet ke bintang', value: formatFixed(now.orbit / AU, 3), unit: 'SA' },
        { label: 'Peluang orbitnya terlihat melintas', value: formatFixed(100 * now.chance, now.chance < 0.1 ? 2 : 1), unit: '%' },
      ],
      note: 'Planet dianggap melintas tepat di tengah bintang, pada orbit lingkaran, dan piringan bintang dianggap sama terang. Pada bintang sungguhan tepi piringannya lebih redup, sehingga dasar grafiknya melengkung.',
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
