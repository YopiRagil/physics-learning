// Lanjut level: a halo bends light; the size of the ring gives the mass, seen or not.
import { brightening, imageEdges, images, lens } from '../../../core/physics/dark-matter';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { svgEl } from '../../../core/svg';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, halo, niceMax, stage } from './view';

interface Values {
  spread: number; // km/s
  lensShift: number;
  sourceShift: number;
  offset: number; // % of the ring radius
  visible: number; // % of the mass
}

const PLAY = 8;
const SOURCE = 0.12; // radius of the source in ring radii
const SKY = { x: 326, y: 126, half: 58 };
const LEFT = -104; // source
const RIGHT = 108; // Earth

const kind = (spread: number) => (spread < 400 ? 'Galaksi besar' : spread < 700 ? 'Kelompok galaksi' : 'Gugus galaksi');

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 150, scale: 1, yaw: 0.45, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Cahaya galaksi jauh dibelokkan oleh halo materi gelap menuju Bumi, serta gambar yang terlihat di langit', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { spread: 1000, lensShift: 0.2, sourceShift: 2, offset: 20, visible: 15 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const l = lens(v.spread, v.lensShift, v.sourceShift);
    const off = v.offset / 100;
    const spots = images(off);

    kit.clear();
    // side view: source, lens and Earth; the size of the ring at the lens is not to scale
    const reach = 14 + v.spread * 0.018;
    const middle = RIGHT - (RIGHT - LEFT) * (0.3 + 0.35 * v.lensShift);
    const from: Vec3 = [LEFT, off * reach * 1.5, 0];
    const earth: Vec3 = [RIGHT, 0, 0];
    view.line([[LEFT, 0, 0], earth], COLORS.muted, 1, { dash: '3 4', bias: -300 });
    halo(kitView(), reach * 1.7, 90);
    const ways: Vec3[] = off === 0 ? Array.from({ length: 8 }, (_, i): Vec3 => [0, Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]) : spots.map((s): Vec3 => [0, s, 0]);
    for (const way of ways) {
      const bend: Vec3 = [middle, way[1] * reach, way[2] * reach];
      view.line([from, bend, earth], '#7dd3fc', 1.5, { bias: 150, opacity: 0.85 });
      for (let k = 0; k < 3; k += 1) {
        const s = played === null ? (k + 0.5) / 3 : time / 4 - k * 0.12;
        if (s < 0 || s > 1) continue;
        const part = (middle - LEFT) / (RIGHT - LEFT);
        const [a, b, t] = s < part ? [from, bend, s / part] : [bend, earth, (s - part) / (1 - part)];
        view.ball([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], 2.6, '#e0f2fe', { bias: 260 });
      }
    }
    view.ball(from, 6, '#38bdf8', { bias: 200 });
    const members = v.spread < 400 ? 1 : v.spread < 700 ? 5 : 11;
    for (let i = 0; i < members; i += 1) {
      const a = i * 2.39996;
      const d = i === 0 ? 0 : reach * (0.25 + (0.8 * i) / members);
      view.ball([middle + d * Math.cos(a) * 0.7, d * Math.sin(a) * 0.8, d * Math.sin(a * 1.7) * 0.8], i === 0 ? 5 : 2.8, COLORS.visible, { bias: 100 });
    }
    view.ball(earth, 5, '#3b82f6', { bias: 200 });
    view.label(from, 'k-text', 'galaksi jauh', { dy: -12 });
    view.label([middle, -reach * 1.7, 0], 'k-text', 'lensa', { dy: 14 });
    view.label(earth, 'k-text', 'Bumi', { dy: 19 });
    view.paint(kit.layer);

    // the sky as seen from Earth, true to scale in arcseconds
    const wide = niceMax(l.ring * (off + 1.25));
    const px = (SKY.half * l.ring) / wide; // px per ring radius
    kit.path(`M ${SKY.x - SKY.half} ${SKY.y - SKY.half} h ${2 * SKY.half} v ${2 * SKY.half} h ${-2 * SKY.half} Z`, 'var(--c-stage-muted)', 1);
    const circle = (radius: number, color: string, dash: string) => {
      kit.layer.append(svgEl('circle', { cx: SKY.x, cy: SKY.y, r: radius, fill: 'none', stroke: color, 'stroke-width': 1.2, 'stroke-dasharray': dash }));
    };
    circle(px, COLORS.halo, '2 4');
    circle((px * v.visible) / 100, COLORS.visible, '3 3');
    const n = 240;
    let d = '';
    for (let i = 0; i < n; i += 1) {
      const [a0, a1] = [(2 * Math.PI * i) / n, (2 * Math.PI * (i + 1)) / n];
      const edges = imageEdges(off, SOURCE, (a0 + a1) / 2);
      if (!edges) continue;
      // the source is shifted upward
      const at = (r: number, a: number) => `${(SKY.x + px * r * Math.sin(a)).toFixed(1)} ${(SKY.y - px * r * Math.cos(a)).toFixed(1)}`;
      d += `M ${at(edges[0], a0)} L ${at(edges[1], a0)} L ${at(edges[1], a1)} L ${at(edges[0], a1)} Z `;
    }
    const arrived = played === null ? 1 : Math.min(1, Math.max(0.12, (time - 4) / 1.2));
    kit.layer.append(svgEl('path', { d, fill: '#7dd3fc', stroke: '#7dd3fc', 'stroke-width': 0.8, opacity: arrived }));
    kit.circle(SKY.x, SKY.y, 3.5, COLORS.visible, '#0f172a');
    kit.text(SKY.x, 60, 'terlihat dari Bumi', 'k-muted', 'middle');
    kit.text(SKY.x, 198, `lebar bingkai ${formatNumber(2 * wide, 1)}″`, 'k-muted', 'middle');
    kit.text(SKY.x, 216, 'ungu: seluruh massa', 'k-text', 'middle', COLORS.halo);
    kit.text(SKY.x, 232, 'kuning: bila hanya', 'k-text', 'middle', COLORS.visible);
    kit.text(SKY.x, 246, 'bintang dan gas', 'k-text', 'middle', COLORS.visible);

    kit.text(12, 18, `Jari-jari cincin ${formatNumber(l.ring, l.ring < 10 ? 2 : 1)}″`, 'k-strong');
    kit.text(388, 18, `massa ${formatSci(l.mass, 1)} M☉`, 'k-strong', 'end', COLORS.halo);
    kit.text(12, 34, `${kind(v.spread)}, laju acak ${formatNumber(v.spread, 0)} km/s`, 'k-text');
    kit.text(200, 272, off === 0 ? 'Tepat segaris: cahayanya membentuk cincin penuh' : off < SOURCE ? 'Hampir segaris: cincinnya lebih tebal di satu sisi' : off < 1 ? 'Dua gambar dari satu galaksi, melengkung di dua sisi' : 'Di luar cincin: hanya satu gambar yang tergeser', 'k-strong', 'middle', off < 1 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Belokan cahaya digambar jauh lebih besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `M = θ<sub>E</sub>² c² D<sub>L</sub> D<sub>S</sub> / (4 G D<sub>LS</sub>) = <b>${formatSci(l.mass, 1)} M<sub>☉</sub></b>`,
      items: [
        { label: 'Letak gambar dari pusat lensa', value: spots.map((s) => formatNumber(Math.abs(s) * l.ring, 1)).join(' dan '), unit: '″' },
        { label: 'Jari-jari cincin di lensa', value: formatNumber(l.radius, 0), unit: 'kpc' },
        { label: 'Bintang dan gas di dalam cincin', value: formatSci((l.mass * v.visible) / 100, 1), unit: 'M☉' },
        { label: 'Cahaya menjadi', value: formatNumber(brightening(off, SOURCE), 1), unit: 'kali' },
      ],
      note: 'Lensa dianggap bulat sempurna dengan kurva rotasi mendatar, di alam semesta datar dengan H₀ = 70 km/s/Mpc dan materi 30%. Ukuran galaksi jauh diambil 12% jari-jari cincin. Persentase bintang dan gas adalah masukan, bukan hasil hitungan.',
      done: played !== null && played >= PLAY,
    };

    /** The same view, moved so that the halo is centred on the lens. */
    function kitView(): typeof view {
      return { ...view, line: (path, color, width, options) => view.line(path.map(([x, y, z]): Vec3 => [x + middle, y, z]), color, width, options) };
    }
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
