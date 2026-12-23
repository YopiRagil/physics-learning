// Lanjut level: energy and angular momentum decide how near and how far an orbit goes.
import { CIRCULAR, effective, launch, track, type Step } from '../../../core/physics/kepler';
import { formatFixed } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  ratio: number; // times the circular speed
  angle: number; // degrees, outward
}

const PLAY = 12;
const FAR = 6; // au

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.2, pitch: 0.95 };
  const { kit, view, svg } = stage(host, 'Benda dilempar dari jarak 1 au mengelilingi Matahari, dan grafik potensial efektif terhadap jarak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { ratio: 1.2, angle: 0 };
  let path: Step[] = track(v.ratio, v.angle, FAR);
  let played: number | null = null;

  const draw = (): Readout => {
    const shot = launch(v.ratio, v.angle);
    const free = shot.e >= 1 - 1e-6 || shot.energy >= 0;
    const last = path[path.length - 1];
    const goal = ((played ?? 0) / PLAY) * last.t;
    const now = path.find((step) => step.t >= goal) ?? last;

    kit.clear();
    const ringed = shot.farthest > 1.005 && shot.farthest < 3.2 ? [-shot.farthest, shot.farthest] : [];
    const [xs, ys] = [[...path.map((p) => p.x), ...ringed], [...path.map((p) => p.y), ...ringed]];
    const [x0, x1, y0, y1] = [Math.min(-0.3, ...xs), Math.max(1, ...xs), Math.min(-0.3, ...ys), Math.max(0.3, ...ys)];
    const px = Math.min(180 / (x1 - x0), 170 / (y1 - y0), 90);
    const at = (x: number, y: number): Vec3 => [(x - (x0 + x1) / 2) * px, 0, -(y - (y0 + y1) / 2) * px];
    const ring = (r: number, color: string) => view.line(Array.from({ length: 73 }, (_, i) => at(r * Math.cos((i * Math.PI) / 36), r * Math.sin((i * Math.PI) / 36))), color, 1, { dash: '3 4', bias: -100 });
    if (shot.nearest < 0.995) ring(shot.nearest, COLORS.near);
    if (ringed.length) ring(shot.farthest, COLORS.far);
    view.line(path.filter((_, i) => i % 4 === 0 || i === path.length - 1).map((p) => at(p.x, p.y)), COLORS.orbit, 1.8, { bias: -50 });
    view.ball(at(0, 0), 7, COLORS.sun, { bias: 10 });
    view.arrow(at(1, 0), at(1 + (0.4 * v.ratio * Math.sin((v.angle * Math.PI) / 180) * 60) / px, (0.4 * v.ratio * Math.cos((v.angle * Math.PI) / 180) * 60) / px), COLORS.arrow, 2.4, { bias: 20 });
    view.ball(at(now.x, now.y), 5, COLORS.planet, { bias: 40 });
    view.paint(kit.layer);

    const X = (r: number) => 284 + (r / 4) * 100;
    const Y = (energy: number) => 196 - ((Math.max(-1000, Math.min(600, energy)) + 1000) / 1600) * 130;
    kit.path('M 284 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    kit.text(250, 54, 'energi (MJ tiap kg)', 'k-muted');
    for (const energy of [-1000, 0, 500]) kit.text(279, Y(energy) + 3.5, String(energy).replace('-', '−'), 'k-muted', 'end');
    for (const r of [1, 2, 3, 4]) kit.text(X(r), 210, String(r), 'k-muted', 'middle');
    kit.text(334, 224, 'jarak (au)', 'k-muted', 'middle');
    kit.line(284, Y(0), 384, Y(0), COLORS.muted, 0.8, '2 3');
    kit.path(`M ${Array.from({ length: 191 }, (_, i) => 0.1 + (i * 3.9) / 190).filter((r) => effective(r, shot.spin) < 600).map((r) => `${X(r).toFixed(1)} ${Y(effective(r, shot.spin)).toFixed(1)}`).join(' L ')}`, COLORS.planet, 2);
    kit.line(X(Math.min(4, shot.nearest)), Y(shot.energy), X(Math.min(4, shot.farthest)), Y(shot.energy), COLORS.sun, 2);
    if (now.r <= 4) kit.circle(X(now.r), Y(shot.energy), 4.5, '#ffffff', '#0f172a');
    kit.text(334, 240, 'kuning: energi total', 'k-muted', 'middle');

    const shape = free ? 'lepas dari Matahari' : shot.e < 0.01 ? 'lingkaran' : 'elips';
    kit.text(12, 18, `Laju awal ${formatFixed(v.ratio * CIRCULAR, 1)} km/s`, 'k-strong', 'start', COLORS.planet);
    kit.text(388, 18, `orbit: ${shape}`, 'k-strong', 'end', free ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `sekarang ${formatFixed(now.r, 2)} au, ${formatFixed(now.v, 1)} km/s`, 'k-text');
    kit.text(200, 272, free ? 'Energi total tidak negatif: benda tidak kembali' : shot.e < 0.01 ? 'Energi tepat di dasar kurva: jaraknya tetap' : 'Benda berayun di antara dua jarak batas', 'k-strong', 'middle', free ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kurva biru: potensial efektif. Benda tidak bisa berada di bawahnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `E/m = v<sup>2</sup>/2 − GM/r = ${formatFixed((v.ratio * CIRCULAR) ** 2 / 2, 0)} − ${formatFixed(CIRCULAR ** 2, 0)} = <b>${formatFixed(shot.energy, 0).replace('-', '−')} MJ/kg</b>`,
      items: [
        { label: 'Eksentrisitas', value: formatFixed(shot.e, 3) },
        { label: 'Jarak terdekat', value: formatFixed(shot.nearest, 2), unit: 'au' },
        { label: 'Jarak terjauh', value: free ? 'tak terhingga' : formatFixed(shot.farthest, 2), unit: free ? '' : 'au' },
        { label: 'Momentum sudut', value: formatFixed(shot.spin * 100, 0), unit: '% orbit bundar' },
      ],
      note: 'Benda dilempar dari jarak 1 au. Laju orbit bundar di sana 29,8 km/s. Hanya tarikan Matahari yang dihitung. Gambar berhenti pada jarak 6 au.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      path = track(v.ratio, v.angle, FAR);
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
