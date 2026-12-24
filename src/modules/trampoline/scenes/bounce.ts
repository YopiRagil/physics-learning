// Dasar level: the energy of a jumper moves between height, motion and stretched springs.
import { bounceTrack, deepestSag, MAT_STIFFNESS } from '../../../core/physics/trampoline';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  height: number; // m
  mass: number; // kg
  loss: number; // %
  legs: string;
}

const PLAY = 8;
const STEP = 0.01; // s between stored states
const circle = (r: number, y: number, count: number): Vec3[] => Array.from({ length: count }, (_, i) => [r * Math.cos((2 * Math.PI * i) / count), y, r * Math.sin((2 * Math.PI * i) / count)]);
let kept: { key: string; track: ReturnType<typeof bounceTrack>; deepest: number } = { key: '', track: [], deepest: 0 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 184, scale: 1, yaw: 0.2, pitch: 0.27 };
  const { kit, view, svg } = stage(host, 'Anak melompat di trampolin bundar, dengan batang energi tinggi, gerak, pegas, dan energi yang hilang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { height: 1, mass: 40, loss: 20, legs: 'still' };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const pushing = v.legs === 'push';
    const loss = v.loss / 100;
    const key = `${v.height} ${v.mass} ${v.loss} ${v.legs}`;
    if (key !== kept.key) {
      const track = bounceTrack(v.mass, v.height, pushing ? 0 : loss, PLAY, STEP);
      kept = { key, track, deepest: -Math.min(...track.map((s) => s.y)) };
    }
    const { track, deepest } = kept;
    const index = Math.min(track.length - 1, Math.round(time / STEP));
    const { y, speed } = track[index];
    const weight = v.mass * STANDARD_GRAVITY;
    const sag = Math.max(0, -y);
    const total = weight * (v.height + deepest);
    const parts = [weight * (y + deepest), 0.5 * v.mass * speed * speed, 0.5 * MAT_STIFFNESS * sag * sag];
    const lost = Math.max(0, total - parts[0] - parts[1] - parts[2]);

    kit.clear();
    const m = 47; // px per metre
    const low = -0.98 * m;
    view.face(circle(92, low, 32), '#1e293b', { bias: -900 });
    // the mat hangs between the springs; its middle follows the feet
    const inner = 66 - 5 * sag;
    const level = (r: number) => -sag * m * (1 - 0.86 * (r / inner) ** 0.8);
    const rims = [0.2, 0.6, 1].map((part) => part * inner);
    const at = (r: number, i: number): Vec3 => [r * Math.cos((i * Math.PI) / 12), level(r), r * Math.sin((i * Math.PI) / 12)];
    view.face(Array.from({ length: 24 }, (_, i) => at(rims[0], i)), '#475569', { bias: -30 });
    for (let i = 0; i < 24; i += 1) {
      for (let j = 0; j < 2; j += 1) view.face([at(rims[j], i), at(rims[j + 1], i), at(rims[j + 1], i + 1), at(rims[j], i + 1)], shade('#475569', (i + j) % 2 ? 0.85 : 1), { opacity: 0.9, bias: -20 });
      const a = at(inner, i);
      const b: Vec3 = [80 * Math.cos((i * Math.PI) / 12), 0, 80 * Math.sin((i * Math.PI) / 12)];
      const zig = Array.from({ length: 7 }, (_, n): Vec3 => {
        const p = n / 6;
        const side = n === 0 || n === 6 ? 0 : (n % 2 ? 1.8 : -1.8);
        return [a[0] + (b[0] - a[0]) * p - side * Math.sin((i * Math.PI) / 12), a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p + side * Math.cos((i * Math.PI) / 12)];
      });
      view.line(zig, COLORS.spring, 1.4, { bias: 5 });
      view.line([b, [80 * Math.cos(((i + 1) * Math.PI) / 12), 0, 80 * Math.sin(((i + 1) * Math.PI) / 12)]], '#94a3b8', 5, { bias: 6 });
    }
    for (let i = 0; i < 6; i += 1) {
      const angle = ((i + 0.5) * Math.PI) / 3;
      view.line([[80 * Math.cos(angle), 0, 80 * Math.sin(angle)], [84 * Math.cos(angle), low, 84 * Math.sin(angle)]], COLORS.frame, 5, { bias: Math.sin(angle) > 0 ? 4 : -200 });
    }
    // the jumper; the knees bend while the mat pushes in the pushing mode
    const feet = y * m;
    const bend = pushing && sag > 0 ? Math.sin(Math.PI * Math.min(1, sag / deepest)) * 0.12 : 0;
    const hip = feet + (0.58 - bend) * m;
    const neck = hip + 0.42 * m;
    const arms = Math.max(-1, Math.min(1, -speed / 4)) * 0.25 * m;
    const thick = 0.8 + v.mass / 200;
    for (const side of [-1, 1]) {
      view.line([[side * 5, feet, 0], [side * (5 + bend * 40), (feet + hip) / 2, bend * 60], [side * 4, hip, 0]], COLORS.trousers, 7 * thick, { bias: 60 });
      view.line([[side * 6, neck - 2, 0], [side * 22, neck - 4 + arms, 2]], COLORS.skin, 5 * thick, { bias: 62 });
    }
    view.line([[0, hip, 0], [0, neck - 3, 0]], COLORS.shirt, 15 * thick, { bias: 64 });
    view.ball([0, neck + 9, 0], 8.5, COLORS.skin, { bias: 66 });
    // measuring stick with the top of the present and the next bounce
    view.line([[-97, 0, 0], [-97, 1.5 * m, 0]], '#94a3b8', 2, { bias: -100 });
    for (const h of [0, 0.5, 1, 1.5]) {
      view.line([[-97, h * m, 0], [-91, h * m, 0]], '#94a3b8', 1.5, { bias: -100 });
      if (h > 0) view.label([-90, h * m, 0], 'k-muted', formatNumber(h, 1), { dx: 3, dy: 3, anchor: 'start' });
    }
    const mark = view.at([0, v.height * m, 0]);
    kit.line(mark.x - 62, mark.y, mark.x + 62, mark.y, COLORS.mark, 1.2, '4 3');
    view.paint(kit.layer);

    // energy bars
    const names = ['tinggi', 'gerak', 'pegas', 'hilang'];
    const colors = [COLORS.height, COLORS.motion, COLORS.stretch, COLORS.lost];
    kit.text(388, 48, 'energi (J)', 'k-muted', 'end');
    [...parts, lost].forEach((energy, i) => {
      const x = 262 + i * 32;
      const size = Math.min(1, Math.max(0, energy / total)) * 130;
      kit.rect(x, 76, 24, 130, 'rgba(148,163,184,0.14)', 'none', 2);
      kit.rect(x, 206 - size, 24, size, colors[i], 'none', 2);
      kit.text(x + 12, 70, formatNumber(energy, 0).replace('-', '−'), 'k-muted', 'middle');
      kit.text(x + 12, 220, names[i], 'k-muted', 'middle');
    });
    kit.text(322, 240, `jumlahnya selalu ${formatNumber(total, 0)} J`, 'k-muted', 'middle');

    const contact = sag > 0.001;
    const phase = contact
      ? speed < -0.15 ? 'Matras melendut: pegas meregang dan menyimpan energi' : speed > 0.15 ? 'Pegas menyusut dan melempar pelompat ke atas' : 'Titik terendah: energinya tersimpan di pegas'
      : Math.abs(speed) < 0.15 ? 'Puncak: berhenti sesaat, tidak ada energi gerak' : speed < 0 ? 'Turun: energi tinggi berubah menjadi energi gerak' : 'Naik: energi gerak berubah menjadi energi tinggi';
    kit.text(12, 18, contact ? `Lendutan ${formatNumber(sag * 100, 0)} cm` : `Tinggi kaki ${formatFixed(Math.max(0, y), 2)} m`, 'k-strong');
    kit.text(388, 18, `laju ${formatFixed(Math.abs(speed), 1)} m/s`, 'k-strong', 'end');
    kit.text(12, 34, `massa ${formatNumber(v.mass, 0)} kg`, 'k-text');
    kit.text(200, 272, phase, 'k-strong', 'middle', contact ? COLORS.stretch : speed > 0.15 ? COLORS.motion : COLORS.height);
    kit.text(200, 288, 'Garis kuning: tinggi lompatan awal. Energi tinggi dihitung dari titik terendah.', 'k-muted', 'middle');
    return {
      formulaHtml: `m g h = ${formatNumber(v.mass, 0)} × 9,8 × ${formatNumber(v.height, 1)} = <b>${formatNumber(weight * v.height, 0)} J</b>`,
      items: [
        { label: 'Laju saat menyentuh matras', value: formatNumber(Math.sqrt(2 * STANDARD_GRAVITY * v.height), 1), unit: 'm/s' },
        { label: 'Lendutan terdalam bila tidak ada yang hilang', value: formatNumber(deepestSag(v.mass, v.height) * 100, 0), unit: 'cm' },
        pushing ? { label: 'Energi dari kaki tiap pantulan', value: formatNumber(weight * v.height * loss, 0), unit: 'J' } : { label: 'Energi hilang di pantulan pertama', value: formatNumber(weight * v.height * loss, 0), unit: 'J' },
        { label: 'Tinggi lompatan berikutnya', value: formatNumber(v.height * (pushing ? 1 : 1 - loss), 2), unit: 'm' },
      ],
      note: 'Kekakuan matras 5.000 N/m adalah contoh. Pelompat dianggap satu titik di kakinya. Saat kaki mendorong, tambahannya dianggap tepat menutup energi yang hilang.',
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
