// Dasar level: a truck crosses a truss bridge. Every bar is either pulled or pushed, and the triangles share the load.
import { GRAVITY, joint, MEMBERS, PANEL, PANELS, shares, trussResponse } from '../../../core/physics/bridge';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  mass: number; // t
  height: number; // m
  position: number; // m
}

const PLAY = 9;
const SPAN = PANELS * PANEL;
const PX = 6; // px per m
const BOTTOM = 2; // members in the middle of the span
const TOP = PANELS + 2;
const GRAPH = { x: 274, y: 66, width: 110, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 172, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Truk melintasi jembatan rangka, batang yang tertarik biru dan yang tertekan merah, dan grafik gaya batang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mass: 20, height: 4, position: 15 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const unit = trussResponse(v.height);
    const weight = v.mass * GRAVITY; // kN
    /** Force in a bar of one of the two trusses, kN; pull positive. */
    const force = (member: number, x: number) => shares(x).reduce((sum, share, i) => sum + share * unit[member][i], 0) * (weight / 2);
    const at = played === null ? v.position : (played / PLAY) * SPAN;
    const forces = MEMBERS.map((_, i) => force(i, at));
    const largest = Math.max(1, ...MEMBERS.map((_, i) => Math.abs(force(i, SPAN / 2))));

    kit.clear();
    const spot = (index: number, z: number): Vec3 => {
      const [x, y] = joint(index, v.height);
      return [(x - SPAN / 2) * PX, y * PX, z];
    };
    view.face([[-90, 0, -22], [90, 0, -22], [90, 0, 22], [-90, 0, 22]], COLORS.road, { opacity: 0.8, bias: -60 });
    for (const z of [-24, 24]) {
      MEMBERS.forEach(({ from, to }, i) => {
        const f = forces[i];
        const strong = Math.min(1, Math.abs(f) / largest);
        view.line([spot(from, z), spot(to, z)], strong < 0.02 ? COLORS.steel : f > 0 ? COLORS.pull : COLORS.push, 1.6 + 5 * strong, { bias: z > 0 ? 40 : -20, opacity: z > 0 ? 1 : 0.6 });
      });
    }
    for (let i = 0; i < PANELS - 1; i += 1) view.line([spot(PANELS + 1 + i, -24), spot(PANELS + 1 + i, 24)], COLORS.steel, 1.2, { opacity: 0.6 });
    for (const x of [-90, 90]) view.box([x, -14, 0], [14, 28, 58], '#64748b', { bias: -80 });
    const x = (at - SPAN / 2) * PX;
    const size = 0.7 + v.mass / 60;
    view.box([x - 5 * size, 3 + 7 * size, 0], [26 * size, 13 * size, 18], '#facc15', { bias: 6 });
    view.box([x + 13 * size, 3 + 5 * size, 0], [9 * size, 9 * size, 18], '#fb923c', { bias: 7 });
    view.arrow([x, -4, 24], [x, -14 - 22 * (v.mass / 40), 24], '#ffffff', 4, { bias: 120 });
    view.paint(kit.layer);

    const curve = (member: number) => Array.from({ length: 31 }, (_, i) => Math.abs(force(member, i)));
    const [top, bottom] = [curve(TOP), curve(BOTTOM)];
    const { X, Y } = axes(kit, GRAPH, SPAN, niceMax(Math.max(...top, ...bottom)), 'letak truk (m)', 'gaya batang (kN)');
    kit.path(`M ${top.map((f, i) => `${X(i).toFixed(1)} ${Y(f).toFixed(1)}`).join(' L ')}`, COLORS.push, 2.2);
    kit.path(`M ${bottom.map((f, i) => `${X(i).toFixed(1)} ${Y(f).toFixed(1)}`).join(' L ')}`, COLORS.pull, 2.2);
    kit.circle(X(at), Y(Math.abs(forces[TOP])), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Batang atas ditekan ${formatFixed(Math.abs(forces[TOP]), 0)} kN`, 'k-strong', 'start', COLORS.push);
    kit.text(388, 18, `truk ${formatNumber(v.mass, 0)} t`, 'k-strong', 'end');
    kit.text(12, 34, `batang bawah ditarik ${formatFixed(forces[BOTTOM], 0)} kN`, 'k-text', 'start', COLORS.pull);
    const middle = Math.abs(at - SPAN / 2) < 3;
    kit.text(200, 272, middle ? 'Truk di tengah: gaya di batang tengah paling besar' : 'Beban dibagi ke kedua ujung jembatan', 'k-strong', 'middle', middle ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Biru: tertarik. Merah: tertekan. Makin tebal makin kuat.', 'k-muted', 'middle');
    const [left, right] = [weight * (1 - at / SPAN), weight * (at / SPAN)];
    return {
      formulaHtml: `R<sub>kiri</sub> = W (1 − x / L) = ${formatFixed(weight, 0)} × ${formatFixed(1 - at / SPAN, 2)} = <b>${formatFixed(left, 0)} kN</b>`,
      items: [
        { label: 'Berat truk', value: formatFixed(weight, 0), unit: 'kN' },
        { label: 'Tumpuan kiri; kanan', value: `${formatFixed(left, 0)}; ${formatFixed(right, 0)}`, unit: 'kN' },
        { label: 'Batang atas tengah (ditekan)', value: formatFixed(Math.abs(forces[TOP]), 0), unit: 'kN' },
        { label: 'Batang bawah tengah (ditarik)', value: formatFixed(forces[BOTTOM], 0), unit: 'kN' },
      ],
      note: 'Jembatan contoh sepanjang 30 m dengan dua rangka Warren, masing-masing memikul separuh beban. Sambungan dianggap engsel dan truk dianggap satu titik. Berat jembatan sendiri tidak dihitung.',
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
