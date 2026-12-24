// Dasar level: a narrower slit fixes the position better and spreads the sideways momentum more.
import { HBAR, PARTICLES, slit } from '../../../core/physics/wave-function';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  kind: string;
  spread: number; // nm
  speed: number; // 1000 km/s
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const FAR = 100; // nm
const HITS = 420;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 146, scale: 1, yaw: 0.5, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Partikel melewati celah sempit lalu mengenai layar, dan grafik ketidakpastian momentum terhadap posisi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'electron', spread: 0.5, speed: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const now = slit(v.kind, v.spread, v.speed * 1e6, FAR);
    const particle = PARTICLES[v.kind];

    kit.clear();
    const [from, slitAt, wall] = [-94, -16, 84]; // px; behind the slit 1 px is 1 nm
    const half = 2 + v.spread * 3; // drawn larger than it is
    view.box([slitAt, (62 + half) / 2, 0], [5, 62 - half, 56], COLORS.slit, { bias: -20 });
    view.box([slitAt, -(62 + half) / 2, 0], [5, 62 - half, 56], COLORS.slit, { bias: -20 });
    view.box([wall + 2, 0, 0], [3, 124, 60], COLORS.screen, { bias: -200 });
    const edge = Math.min(60, 2 * now.trace);
    for (const z of [-22, 22]) view.face([[slitAt + 3, half, z], [wall, edge, z], [wall, -edge, z], [slitAt + 3, -half, z]], COLORS.electron, { opacity: 0.1, bias: -60 });
    view.line([[slitAt + 3, half, 22], [wall, edge, 22]], COLORS.electron, 1, { opacity: 0.6, dash: '4 3', bias: -50 });
    view.line([[slitAt + 3, -half, 22], [wall, -edge, 22]], COLORS.electron, 1, { opacity: 0.6, dash: '4 3', bias: -50 });
    for (let i = 0; i < HITS; i += 1) {
      const normal = Math.sqrt(-2 * Math.log(1 - 0.9995 * scatter(i, 1))) * Math.cos(2 * Math.PI * scatter(i, 2));
      const y = normal * now.trace;
      const z = 44 * scatter(i, 3) - 22;
      if (Math.abs(y) > 60) continue;
      const lands = 1.4 + ((PLAY - 1.6) * i) / HITS;
      const part = played === null ? 1 : (time - lands + 1.4) / 1.4;
      if (part >= 1) view.ball([wall - 1, y, z], 1.7, COLORS.hit, { bias: 40 });
      else if (part > 0 && i % 3 === 0) {
        const x = from + (wall - from) * part;
        const inside = x < slitAt ? normal * half * 0.4 : normal * half * 0.4 + ((x - slitAt) / (wall - slitAt)) * (y - normal * half * 0.4);
        view.ball([x, inside, z], 2.6, COLORS.electron, { bias: 60 });
      }
    }
    view.label([slitAt, 62, 0], 'k-text', 'celah', { dy: -10 });
    view.label([wall, 62, 0], 'k-text', 'layar', { dy: -10 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 3, 3, 'Δx (nm)', 'Δp (10⁻²⁵ kg m/s)');
    const limit = (x: number) => (HBAR / (2 * x * 1e-9)) * 1e25;
    const curve = Array.from({ length: 57 }, (_, i) => 0.2 + i * 0.05).map((x) => `${X(x).toFixed(1)} ${Y(limit(x)).toFixed(1)}`).join(' L ');
    kit.path(`M ${X(0)} ${Y(0)} L ${X(0)} ${Y(3)} L ${X(0.176)} ${Y(3)} L ${curve} L ${X(3)} ${Y(0)} Z`, 'none', 0, '#fb923c33');
    kit.path(`M ${X(0.176)} ${Y(3)} L ${curve}`, COLORS.warn, 2);
    kit.circle(X(v.spread), Y(now.momentum * 1e25), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: tidak mungkin', 'k-muted', 'middle', COLORS.warn);

    const wide = now.trace > 1.5 * v.spread;
    const angle = (now.turn * 180) / Math.PI;
    kit.text(12, 18, `${particle.name}, Δx ${formatNumber(v.spread, 1)} nm`, 'k-strong');
    kit.text(388, 18, `jejak ± ${formatNumber(now.trace, 1)} nm`, 'k-strong', 'end', wide ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `laju ${formatNumber(v.speed * 1000, 0)} km/s`, 'k-text');
    kit.text(200, 272, v.kind === 'proton' ? 'Proton jauh lebih berat, jadi hampir tidak menyebar' : now.trace > 8 ? 'Celah sempit: arah elektron menjadi sangat tidak pasti' : 'Arah elektron cukup pasti, jadi jejaknya sempit', 'k-strong', 'middle', wide ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Setiap titik di layar: satu partikel. Celah digambar diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δp ≥ ħ / (2 Δx) = 1,055 × 10<sup>−34</sup> / (2 × ${formatNumber(v.spread, 1)} × 10<sup>−9</sup>) = <b>${formatNumber(now.momentum * 1e25, 2)} × 10<sup>−25</sup> kg m/s</b>`,
      items: [
        { label: 'Ketidakpastian laju ke samping', value: formatNumber(now.sideways / 1000, 2), unit: 'km/s' },
        { label: 'Sebaran arah', value: angle < 0.05 ? 'kurang dari 0,05' : `± ${formatNumber(angle, 1)}`, unit: '°' },
        { label: 'Setengah lebar jejak di layar', value: formatNumber(now.trace, 1), unit: 'nm' },
      ],
      note: 'Layar 100 nm di belakang celah. Tepi celah dianggap lembut (berbentuk lonceng) supaya sebarannya tepat sebesar batas terkecil; celah bertepi tajam menyebar lebih lebar. Δ di sini simpangan baku.',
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
