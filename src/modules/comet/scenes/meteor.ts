// Lanjut level: a stone enters the air, slows down and burns away. Shown in slow motion.
import { type Glow, meteor, stoneMass } from '../../../core/physics/comet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  size: number; // mm
  speed: number; // km/s
  angle: number; // degrees above the horizon
}

const PLAY = 7;
const KM = 1.3; // px per km
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 236, scale: 1, yaw: 0.4, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Batu kecil memasuki atmosfer dan menyala, serta grafik ketinggian terhadap terang cahayanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { size: 10, speed: 20, angle: 45 };
  let path: Glow[] = meteor(v.size, v.speed, v.angle);
  let played: number | null = null;

  const draw = (): Readout => {
    const peak = path.reduce((best, step) => (step.power > best.power ? step : best), path[0]);
    const lit = path.filter((step) => step.power > 0.02 * peak.power);
    const [first, last] = [lit[0], path[path.length - 1]];
    const index = played === null ? path.indexOf(peak) : Math.min(path.length - 1, Math.floor((path.length * played) / PLAY));
    const now = path[index];
    const whole = stoneMass(v.size);
    const energy = 0.5 * whole * (v.speed * 1000) ** 2;

    kit.clear();
    const slope = 1 / Math.tan((v.angle * Math.PI) / 180);
    const middle = (130 + last.height) / 2;
    const at = (height: number): Vec3 => [(middle - height) * slope * KM, height * KM, 0];
    view.box([0, -4, 0], [190, 8, 60], '#334155', { bias: -310 });
    for (const [height, name] of [[100, '100 km'], [50, '50 km'], [11, 'pesawat 11 km']] as const) {
      view.line([[-95, height * KM, -20], [95, height * KM, -20]], COLORS.muted, 1, { dash: '3 4', bias: -200 });
      view.label([-95, height * KM, -20], 'k-muted', name, { dx: 2, dy: -4, anchor: 'start' });
    }
    for (let i = 0; i < 26; i += 1) view.ball([-92 + ((i * 0.7549) % 1) * 184, 50 + ((i * 0.5698) % 1) * 120, -30], 0.9, '#e2e8f0', { opacity: 0.7, bias: -250 });
    view.line([at(130), at(Math.min(130, first.height))], COLORS.muted, 1, { dash: '2 3', bias: -10 });
    // glowing trail, brighter where more stone burns
    const steps = 40;
    const seen = path.slice(0, index + 1).filter((step) => step.power > 0.02 * peak.power);
    const jump = Math.max(1, Math.floor(seen.length / steps));
    for (let i = 0; i + jump < seen.length; i += jump) {
      const part = seen[i].power / peak.power;
      view.line([at(seen[i].height), at(seen[Math.min(seen.length - 1, i + jump)].height)], part > 0.5 ? '#fef9c3' : COLORS.fire, 1.5 + 5 * Math.sqrt(part), { opacity: 0.35 + 0.65 * part });
    }
    const left = now.mass / whole;
    if (left > 0.002) {
      view.ball(at(now.height), 4 + 9 * (now.power / peak.power), COLORS.fire, { opacity: 0.45, bias: 20 });
      view.ball(at(now.height), 2 + 4 * Math.cbrt(left), '#fef3c7', { bias: 25 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 130, 'terang (% puncak)', 'tinggi (km)');
    kit.path(`M ${path.filter((_, i) => i % 8 === 0).map((step) => `${X((100 * step.power) / peak.power).toFixed(1)} ${Y(step.height).toFixed(1)}`).join(' L ')}`, COLORS.fire, 2.2);
    kit.circle(X((100 * now.power) / peak.power), Y(now.height), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `Laju ${formatFixed(now.speed, 1)} km/s`, 'k-strong', 'start', COLORS.fire);
    kit.text(388, 18, `${formatFixed(now.height, 0)} km`, 'k-strong', 'end');
    kit.text(12, 34, `sisa massa ${formatFixed(100 * left, 0)}%`, 'k-text');
    kit.text(200, 256, `Menyala dari ${formatFixed(first.height, 0)} km sampai ${formatFixed(last.height, 0)} km`, 'k-strong', 'middle', COLORS.fire);
    kit.text(200, 272, left < 0.01 ? 'Batunya sudah habis sebelum mencapai tanah' : now.power < 0.02 * peak.power ? 'Udara masih terlalu tipis' : 'Batu menguap dan udara di sekitarnya berpijar', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Gerak diperlambat. Batu digambar jauh lebih besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ½ m v<sup>2</sup> = ½ × ${formatNumber(whole * 1000, 3)} g × (${formatNumber(v.speed, 0)} km/s)<sup>2</sup> = <b>${formatNumber(energy / 1000, energy < 1e4 ? 2 : 0)} kJ</b>`,
      items: [
        { label: 'Massa batu', value: formatNumber(whole * 1000, 3), unit: 'g' },
        { label: 'Lama menyala', value: formatFixed(last.time - first.time, 1), unit: 's' },
        { label: 'Paling terang pada', value: formatFixed(peak.height, 0), unit: 'km' },
        { label: 'Energi tiap kilogram', value: formatFixed(energy / whole / 1e6, 0), unit: 'MJ' },
      ],
      note: 'Batu bulat bermassa jenis 3.000 kg/m³ dan tidak pecah. Panas untuk menghabiskan 1 kg batu (6 MJ) dan bagian energi yang memanaskannya (50%) adalah contoh. Tarikan gravitasi diabaikan karena berlangsung singkat.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      path = meteor(v.size, v.speed, v.angle);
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
