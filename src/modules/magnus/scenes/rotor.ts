// Lanjut level: tall turning cylinders use the wind to push a ship.
import { rotor } from '../../../core/physics/magnus';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  wind: number; // m/s
  rpm: number;
  angle: number; // degrees
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 172, scale: 1, yaw: 0.4, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Kapal dengan dua silinder berputar tertiup angin dari samping, dengan panah gaya dorong', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wind: 10, rpm: 125, angle: 90 };
  let time = 0;

  const draw = (): Readout => {
    const now = rotor(v.wind, v.rpm, v.angle);
    const both = (2 * now.thrust) / 1000; // kN
    const tidy = Math.abs(both) < 0.05 ? 0 : both;

    kit.clear();
    view.face([[-98, -14, -62], [98, -14, -62], [98, -14, 62], [-98, -14, 62]], COLORS.sea, { bias: -600 });
    for (let i = 0; i < 9; i += 1) { const x = 90 - ((i * 22 + time * 9 * Math.sign(tidy || 0)) % 190 + 190) % 190; view.line([[x - 6, -13.5, -48 + ((i * 37) % 96)], [x + 6, -13.5, -48 + ((i * 37) % 96)]], '#38bdf8', 1, { opacity: 0.6, bias: -590 }); }
    const deck: [number, number][] = [[-72, -14], [-72, 14], [48, 14], [82, 0], [48, -14]];
    for (let i = 0; i < 5; i += 1) {
      const [a, b] = [deck[i], deck[(i + 1) % 5]];
      view.face([[a[0], -14, a[1]], [b[0], -14, b[1]], [b[0], 2, b[1]], [a[0], 2, a[1]]], COLORS.hull, { bias: -300 + (a[1] + b[1]) });
    }
    view.face(deck.map(([x, z]): Vec3 => [x, 2, z]), '#b45309', { bias: -200 });
    view.box([-58, 12, 0], [20, 20, 20], '#f8fafc', { bias: -50 });
    const turn = -time * v.rpm * 0.05;
    for (const x of [-22, 40]) {
      view.cylinder([x, 2, 0], 9, 74, COLORS.rotor, { bias: 0 });
      view.cylinder([x, 76, 0], 13, 3, '#94a3b8', { bias: 20 });
      for (let i = 0; i < 3; i += 1) {
        const a = turn + (i * 2 * Math.PI) / 3;
        const p: Vec3 = [x + 9.3 * Math.cos(a), 40, 9.3 * Math.sin(a)];
        if (view.at(p).depth > view.at([x, 40, 0]).depth) view.line([[p[0], 6, p[2]], [p[0], 74, p[2]]], '#ef4444', 2, { bias: 40 });
      }
      if (Math.abs(tidy) > 0.3) view.arrow([x, 60, 0], [x + Math.sign(tidy) * Math.min(46, 10 + Math.abs(tidy) * 0.7), 60, 0], tidy > 0 ? COLORS.force : COLORS.weight, 5.5, { bias: 200 });
    }
    // wind that is felt on board; it blows towards the ship from the chosen side
    const a = (v.angle * Math.PI) / 180;
    const [dx, dz] = [-Math.cos(a), -Math.sin(a)];
    for (let i = 0; i < 5; i += 1) {
      const part = (time * 0.35 + i / 5) % 1;
      const side = (i - 2) * 24;
      const from: Vec3 = [-dx * (96 - 60 * part) - dz * side, 30, -dz * (96 - 60 * part) + dx * side];
      view.arrow(from, [from[0] + dx * 24, 30, from[2] + dz * 24], COLORS.air, 3, { opacity: 0.6 + 0.4 * part, bias: 100 });
    }
    view.paint(kit.layer);

    const list = Array.from({ length: 61 }, (_, i) => i * 3);
    const top = niceMax(Math.max(1, ...list.map((d) => (2 * rotor(v.wind, v.rpm, d).thrust) / 1000)));
    const { X, Y } = axes(kit, GRAPH, 180, top, 'arah angin dari haluan (°)', 'dorongan (kN)');
    kit.path(`M ${list.map((d) => `${X(d).toFixed(1)} ${Y(Math.max(0, (2 * rotor(v.wind, v.rpm, d).thrust) / 1000)).toFixed(1)}`).join(' L ')}`, COLORS.force, 2);
    kit.circle(X(v.angle), Y(Math.max(0, tidy)), 4.5, '#ffffff', '#0f172a');
    kit.text(12, 18, `Angin ${formatNumber(v.wind, 0)} m/s, ${formatNumber(v.rpm, 0)} putaran/menit`, 'k-strong');
    kit.text(388, 18, `${formatNumber(tidy, 1).replace('-', '−')} kN`, 'k-strong', 'end', tidy > 0 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `dari ${formatNumber(v.angle, 0)}° terhadap haluan`, 'k-text');
    kit.text(200, 272, tidy > 0.05 ? 'Kedua rotor mendorong kapal maju' : tidy < -0.05 ? 'Angin ini justru menahan kapal' : 'Tidak ada dorongan ke depan', 'k-strong', 'middle', tidy > 0.05 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Panah biru: angin yang terasa di atas kapal.', 'k-muted', 'middle');
    return {
      formulaHtml: `L = 0,4 ρ v Γ h, Γ = 2π r × ${formatNumber(now.skin, 1)} m/s = ${formatNumber(now.swirl, 0)} m²/s → <b>${formatNumber(now.lift / 1000, 1)} kN</b> tiap rotor`,
      items: [
        { label: 'Laju permukaan dibanding angin', value: formatNumber(now.ratio, 2), unit: 'kali' },
        { label: 'Hambatan tiap rotor', value: formatNumber(now.drag / 1000, 1), unit: 'kN' },
        { label: 'Daya dorong pada laju kapal 5 m/s', value: formatNumber(tidy * 5, 0).replace('-', '−'), unit: 'kW' },
      ],
      note: 'Rotor 15 m × 3 m seperti kapal Buckau. Rumus Kutta–Joukowski untuk udara ideal dikalikan 0,4, dan koefisien hambatan 1: keduanya contoh. Listrik untuk memutar rotor belum dikurangkan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
