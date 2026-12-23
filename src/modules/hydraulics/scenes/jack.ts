// Dasar level: many long strokes of a small piston lift a heavy load a little at a time.
import { jack, STROKE } from '../../../core/physics/hydraulics';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  load: number; // kg
  small: number; // cm
  large: number; // cm
}

const PLAY = 12;
const PUMPS = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 214, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Dongkrak hidrolik dengan piston kecil yang dipompa dan piston besar yang mengangkat beban, serta grafik tinggi beban', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { load: 1000, small: 2, large: 12 };
  let played: number | null = null;

  const draw = (): Readout => {
    const { pressure, force, lift } = jack(v.load, v.small, v.large);
    const t = played ?? 0;
    const each = PLAY / PUMPS;
    const done = Math.min(PUMPS, Math.floor(t / each + 1e-9));
    const part = done >= PUMPS ? 0 : (t - done * each) / each;
    const down = part < 0.6 ? part / 0.6 : 1 - (part - 0.6) / 0.4; // push, then draw new oil
    const pushing = part > 0 && part < 0.6;
    const height = lift * (done + (part < 0.6 ? part / 0.6 : 1) * (done >= PUMPS ? 0 : 1));

    kit.clear();
    const PX = 400; // px per metre
    const [xs, xl] = [-62, 34];
    const [rs, rl] = [Math.max(3, v.small * 2), v.large * 2];
    const top = 26 + (1 - down) * STROKE * PX;
    view.box([-10, -5, 0], [190, 8, 90], '#1e293b', { bias: -400 });
    view.box([(xs + xl) / 2, 5, 0], [xl - xs, 7, 7], COLORS.oil, { bias: -60 });
    // small side
    view.cylinder([xs, 0, 0], rs, top, COLORS.oil, { bias: 0 });
    view.cylinder([xs, 0, 0], rs + 2.5, 90, COLORS.steel, { opacity: 0.22, bias: 20 });
    view.cylinder([xs, top, 0], rs, 5, COLORS.metal, { bias: 5 });
    view.line([[xs, top + 5, 0], [xs, top + 44, 0]], COLORS.steel, 4, { bias: 10 });
    view.box([xs, top + 46, 0], [26, 5, 10], COLORS.dark, { bias: 12 });
    if (pushing || played === null) view.arrow([xs - 22, top + 74, 0], [xs - 22, top + 46, 0], COLORS.force, 4, { bias: 60 });
    // large side
    const level = 30 + height * PX;
    view.cylinder([xl, 0, 0], rl, level, COLORS.oil, { bias: 0 });
    view.cylinder([xl, 0, 0], rl + 3, 52, COLORS.steel, { opacity: 0.22, bias: 20 });
    view.cylinder([xl, level, 0], rl, 7, COLORS.metal, { bias: 5 });
    const size = 34 + 10 * Math.cbrt(v.load / 1000);
    view.box([xl, level + 7 + size / 2, 0], [size * 1.3, size, size], COLORS.load, { bias: 30 });
    view.label([xl, level + 7 + size / 2, size / 2], 'k-strong', `${formatNumber(v.load, 0)} kg`, { dy: 4 });
    // the valve lets oil pass to the load only while pushing
    view.ball([-20, 5, 5], 5, pushing ? COLORS.good : COLORS.hot, { bias: 80 });
    view.label([-20, 0, 6], 'k-muted', pushing ? 'katup terbuka' : 'katup tertutup', { dy: 22 });
    view.paint(kit.layer);

    const reach = niceMax(100 * lift * PUMPS);
    const { X, Y } = axes(kit, GRAPH, PUMPS, reach, 'pompaan', 'beban naik (cm)');
    kit.path(`M ${X(0)} ${Y(0)} ${Array.from({ length: PUMPS }, (_, i) => `L ${X(i + 0.6)} ${Y(100 * lift * (i + 1)).toFixed(1)} H ${X(i + 1)}`).join(' ')}`, COLORS.load, 2.2);
    kit.circle(X(done + part), Y(100 * height), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Gaya tekan ${formatNumber(force, 1)} N`, 'k-strong', 'start', COLORS.force);
    kit.text(388, 18, `berat beban ${formatNumber(v.load * 9.81, 0)} N`, 'k-strong', 'end', COLORS.load);
    kit.text(12, 34, `beban naik ${formatNumber(height * 100, 2)} cm`, 'k-text');
    kit.text(200, 272, `Gayanya ${formatNumber((v.large / v.small) ** 2, 1)} kali lebih kecil, geraknya ${formatNumber((v.large / v.small) ** 2, 1)} kali lebih jauh`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Katup menahan minyak supaya beban tidak turun lagi.', 'k-muted', 'middle');
    return {
      formulaHtml: `F<sub>1</sub> = F<sub>2</sub> × (d<sub>1</sub> / d<sub>2</sub>)<sup>2</sup> = ${formatNumber(v.load * 9.81, 0)} × (${formatNumber(v.small, 1)} / ${formatNumber(v.large, 0)})<sup>2</sup> = <b>${formatNumber(force, 1)} N</b>`,
      items: [
        { label: 'Tekanan minyak', value: formatNumber(pressure / 1000, 0), unit: 'kPa' },
        { label: 'Naik tiap pompaan', value: formatNumber(lift * 1000, 2), unit: 'mm' },
        { label: 'Pompaan untuk naik 10 cm', value: formatNumber(Math.ceil(0.1 / lift - 1e-9), 0), unit: 'kali' },
      ],
      note: 'Satu pompaan mendorong piston kecil sejauh 15 cm. Gesekan, berat piston, dan beda tinggi minyak diabaikan. Minyak dianggap tidak bisa dimampatkan.',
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
