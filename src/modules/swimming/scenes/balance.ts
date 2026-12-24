// Lanjut level: the centre of buoyancy lies nearer the head than the centre of mass, so the legs sink.
import { type Arms, centres, levelKick, moments, type Pose, restTilt, sinking, turn } from '../../../core/physics/swimming';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, drawPool, drawSwimmer, niceMax, stage } from './view';

interface Values {
  arms: string;
  air: number; // L
  kick: number; // N
  foam: number; // L
}

const G = { x: 276, y: 66, width: 108, height: 130 };
const PLAY = 14;
const SCALE = 60;
const SPREAD = 8; // the two centres are drawn this many times further apart
const DEEP = 62; // px from the surface to the centre of mass

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 88, scale: 1, yaw: -0.3, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Perenang di dalam air dengan titik berat dan titik apung, kaki turun bila torsinya tidak seimbang, serta grafik torsi terhadap sudut', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { arms: 'down', air: 4, kick: 5, foam: 0 };
  let played: number | null = null;

  const draw = (): Readout => {
    const pose: Pose = { air: v.air, arms: v.arms as Arms, kick: v.kick, foam: v.foam };
    const c = centres(v.air, pose.arms, 1000);
    const m = moments(pose);
    const rest = restTilt(pose);
    const path = turn(pose, PLAY);
    const tilt = played === null ? 0 : path[Math.min(path.length - 1, Math.floor(played * 20))];
    const now = sinking(pose, tilt);
    const time = played ?? 0;
    const level = rest === 0;

    kit.clear();
    drawPool(view, -140, 0, time);
    const arm = v.arms === 'front' ? 0 : -Math.PI + 0.12;
    const body = drawSwimmer(view, { origin: [v.arms === 'front' ? -14 : 0, -DEEP, 0], at: c.mass, tilt, scale: SCALE, arms: [arm, arm], kick: v.kick > 0 ? (0.03 + v.kick * 0.005) * Math.sin(time * 13 + 0.8) : 0, foam: v.foam });
    const heavy = body.on(c.mass, 0, 10);
    const light = body.on(c.mass - c.arm * SPREAD, 0, 10);
    view.arrow(light, [light[0], light[1] + 42, light[2]], COLORS.lift, 4.5, { bias: 300 });
    view.arrow(heavy, [heavy[0], heavy[1] - 42, heavy[2]], COLORS.weight, 4.5, { bias: 300 });
    view.ball(light, 4, COLORS.lift, { bias: 320 });
    view.ball(heavy, 4, COLORS.weight, { bias: 321 });
    const a = (tilt * Math.PI) / 180;
    const square = (from: Vec3, size: number): Vec3 => [from[0] - size * Math.sin(a), from[1] + size * Math.cos(a), from[2]];
    if (v.kick > 0) { const feet = body.on(1.6, -0.06); view.arrow(feet, square(feet, 12 + v.kick * 1.3), COLORS.push, 4, { bias: 300 }); }
    if (v.foam > 0) { const at = body.on(1.02, 0.08); view.arrow(at, [at[0], at[1] + 9 + v.foam * 6, at[2]], COLORS.foam, 4, { bias: 300 }); }
    view.paint(kit.layer);

    // own axes: the moment goes both ways, zero lies halfway up
    const range = niceMax(Math.max(2, Math.abs(m.still - m.kick), Math.abs(m.kick)));
    const X = (angle: number) => G.x + (Math.min(100, angle) / 100) * G.width;
    const Y = (t: number) => G.y + (G.height / 2) * (1 - t / range);
    kit.path(`M ${G.x} ${G.y} V ${G.y + G.height} H ${G.x + G.width}`, 'var(--c-stage-muted)', 1);
    kit.text(G.x - 20, G.y - 12, 'torsi menurunkan kaki (N m)', 'k-muted');
    for (const mark of [range, 0, -range]) kit.text(G.x - 5, Y(mark) + 3.5, formatNumber(mark, 1).replace('-', '−'), 'k-muted', 'end');
    for (const mark of [45, 90]) kit.text(X(mark), 210, String(mark), 'k-muted', 'middle');
    kit.text(330, 224, 'sudut badan (°)', 'k-muted', 'middle');
    kit.line(G.x, Y(0), G.x + G.width, Y(0), COLORS.muted, 1, '4 3');
    kit.path(`M ${Array.from({ length: 51 }, (_, i) => i * 2).map((angle) => `${X(angle).toFixed(1)} ${Y(sinking(pose, angle)).toFixed(1)}`).join(' L ')}`, COLORS.cap, 2);
    if (!level) kit.circle(X(rest), Y(0), 4, 'none', COLORS.good);
    kit.circle(X(tilt), Y(now), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, level ? 'badan tetap mendatar' : 'lingkaran hijau: berhenti', 'k-muted', 'middle');

    const settled = !level && played !== null && Math.abs(tilt - rest) < 2.5;
    kit.text(12, 18, `Kaki turun ${formatNumber(tilt, 0)}°`, 'k-strong');
    kit.text(388, 18, level ? 'tetap mendatar' : `berhenti di ${formatNumber(rest, 0)}°`, 'k-strong', 'end', level ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `kedua titik terpisah ${formatNumber(c.arm * 100, 1)} cm`, 'k-text');
    kit.text(200, 272, level ? 'Torsi penahan cukup: kaki tidak turun' : settled ? (rest > 89 ? 'Titik apung tepat di atas titik berat: torsinya nol' : 'Tendangan mengimbangi sisa torsinya di sudut ini') : now > 0 ? 'Titik apung lebih dekat ke kepala: kaki terputar turun' : 'Sudutnya terlewat sedikit: badan terputar kembali', 'k-strong', 'middle', level || settled ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: titik apung. Merah: titik berat. Jaraknya digambar 8 kali.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ = F<sub>apung</sub> d cos θ = ${formatNumber(c.buoyancy, 0)} N × ${formatNumber(c.arm, 4)} m = <b>${formatNumber(c.moment, 1)} N m</b> saat mendatar`,
      items: [
        { label: 'Titik berat dari puncak kepala', value: formatNumber(c.mass * 100, 1), unit: 'cm' },
        { label: 'Titik apung dari puncak kepala', value: formatNumber(c.push * 100, 1), unit: 'cm' },
        { label: 'Tendangan agar mendatar', value: formatNumber(levelKick(pose), 1), unit: 'N' },
      ],
      note: 'Badan contoh 1,70 m dan 70 kg, seluruhnya di dalam air, kaku, dan tidak melaju. Naik atau turunnya seluruh badan tidak digambar. Tendangan dirata-rata dan selalu tegak lurus badan. Laju berputarnya memakai hambatan contoh.',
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
