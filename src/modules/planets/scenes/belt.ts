// Lanjut level: where the asteroid and Jupiter always meet in the same directions, the belt has a gap.
import { between, JUPITER, meetings, pace, resonanceAt, RESONANCES } from '../../../core/physics/planets';
import { periodOf } from '../../../core/physics/kepler';
import { formatFixed } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  a: number; // au
}

const TURN = 16; // s for one turn of Jupiter
const COUNT = 24;
const nearest = (a: number) => RESONANCES.reduce((best, gap) => (Math.abs(gap.a - a) < Math.abs(best.a - a) ? gap : best));
const ROCKS = Array.from({ length: 130 }, (_, i) => 2.1 + 1.14 * ((i * 0.7549) % 1)).filter((a) => RESONANCES.every((gap) => Math.abs(gap.a - a) > 0.03));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.2, pitch: 0.95 };
  const { kit, view, svg } = stage(host, 'Sabuk asteroid di antara Mars dan Jupiter dengan arah pertemuan asteroid dan Jupiter, dan grafik arah tiap pertemuan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { a: 2.77 };
  let time = 0;

  const draw = (): Readout => {
    const gap = resonanceAt(v.a);
    const a = gap?.a ?? v.a;
    const years = (time / TURN) * periodOf(JUPITER);
    const spots = meetings(a, COUNT);

    kit.clear();
    const px = 96 / 5.35;
    const at = (r: number, angle: number): Vec3 => [r * px * Math.cos(angle), 0, -r * px * Math.sin(angle)];
    const ring = (r: number, color: string, width: number, dash?: string) => view.line(Array.from({ length: 91 }, (_, i) => at(r, (i * Math.PI) / 45)), color, width, { bias: -100, ...(dash ? { dash } : {}) });
    ring(1.52366, '#f87171', 0.8);
    ring(JUPITER, COLORS.jupiter, 1.2);
    for (const [i, rock] of ROCKS.entries()) view.ball(at(rock, i * 3.5801 + (2 * Math.PI * years) / periodOf(rock)), 1.1, COLORS.rock, { bias: -40 });
    for (const spot of spots) view.line([at(a, 2 * Math.PI * spot), at(JUPITER, 2 * Math.PI * spot)], COLORS.gap, gap ? 2 : 0.8, { opacity: gap ? 0.9 : 0.55, bias: -60 });
    ring(a, COLORS.own, 1.4);
    view.ball(at(0, 0), 5, COLORS.sun, { bias: 10 });
    view.ball(at(1.52366, 1 + (2 * Math.PI * years) / periodOf(1.52366)), 2.2, '#f87171', { bias: 20 });
    view.ball(at(a, (2 * Math.PI * years) / periodOf(a)), 4, COLORS.own, { bias: 40 });
    view.ball(at(JUPITER, (2 * Math.PI * years) / periodOf(JUPITER)), 7, COLORS.jupiter, { bias: 40 });
    view.paint(kit.layer);

    const X = (n: number) => 276 + (n / COUNT) * 108;
    const Y = (share: number) => 196 - share * 130;
    kit.text(240, 54, 'arah pertemuan (°)', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const angle of [0, 180, 360]) kit.text(271, Y(angle / 360) + 3.5, String(angle), 'k-muted', 'end');
    for (const n of [12, 24]) kit.text(X(n), 210, String(n), 'k-muted', 'middle');
    kit.text(330, 224, 'pertemuan ke-', 'k-muted', 'middle');
    spots.forEach((spot, i) => kit.circle(X(i + 1), Y(spot > 0.9999 ? 0 : spot), 2.8, COLORS.gap));

    const turns = pace(a);
    kit.text(12, 18, `Asteroid ${formatFixed(a, 3)} au`, 'k-strong', 'start', COLORS.own);
    kit.text(388, 18, gap ? `resonansi ${gap.name}` : 'tanpa resonansi', 'k-strong', 'end', gap ? COLORS.gap : COLORS.good);
    kit.text(12, 34, `periode ${formatFixed(periodOf(a), 2)} tahun`, 'k-text');
    kit.text(200, 256, `Berputar ${formatFixed(turns, 2)} kali tiap satu putaran Jupiter`, 'k-text', 'middle');
    kit.text(200, 272, gap ? `Selalu bertemu di ${gap.p - gap.q} arah: tarikannya menumpuk` : 'Arah pertemuan berganti-ganti: tarikannya saling meredam', 'k-strong', 'middle', gap ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis merah muda: arah saat Jupiter paling dekat.', 'k-muted', 'middle');
    return {
      formulaHtml: `T<sub>J</sub> / T = (a<sub>J</sub> / a)<sup>3/2</sup> = (5,203 / ${formatFixed(a, 3)})<sup>3/2</sup> = <b>${formatFixed(turns, 3)}</b>`,
      items: [
        { label: 'Selang antarpertemuan', value: formatFixed(between(a) * periodOf(JUPITER), 1), unit: 'tahun' },
        { label: 'Celah terdekat', value: `${nearest(a).name} di ${formatFixed(nearest(a).a, 3)}`, unit: 'au' },
        { label: 'Jarak terdekat ke Jupiter', value: formatFixed(JUPITER - a, 2), unit: 'au' },
      ],
      note: 'Orbit digambar bundar. Butir abu-abu hanya gambaran, bukan data asteroid sungguhan, dan dikosongkan di dekat celah. Simulasi menunjukkan pola pertemuannya, bukan perubahan orbit yang perlu waktu sangat lama.',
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
