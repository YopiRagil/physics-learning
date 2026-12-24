// Menengah level: many waves added together make a packet that travels and spreads.
import { doublingTime, packetParts, packetWave, packetWidth, repeatLength, waveNumber } from '../../../core/physics/wave-function';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, stage } from './view';

interface Values {
  start: number; // nm
  speed: number; // 1000 km/s
  count: number;
}

const PLAY = 9;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const SPAN = 30; // fs
const [LEFT, RIGHT] = [-4, 16]; // nm

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 152, scale: 1, yaw: 0.3, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Beberapa gelombang penyusun di belakang dan jumlahnya di depan, berupa paket yang bergerak dan melebar', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { start: 0.8, speed: 0.4, count: 21 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const fs = (time / PLAY) * SPAN;
    const parts = packetParts(v.start, v.speed, v.count);
    const width = packetWidth(v.start, fs);
    const alone = v.count === 1;
    const repeats = !alone && repeatLength(v.start, v.count) < RIGHT - LEFT;
    const packet = !alone && !repeats;

    kit.clear();
    const X3 = (x: number) => -95 + ((x - LEFT) / (RIGHT - LEFT)) * 190;
    const grid = Array.from({ length: 191 }, (_, i) => LEFT + ((RIGHT - LEFT) * i) / 190);
    // a few of the waves that are added, one behind the other
    const rows = Math.min(7, v.count);
    const most = Math.max(...parts.map((part) => part.weight));
    for (let r = 0; r < rows; r += 1) {
      const part = parts[rows === 1 ? 0 : Math.round((r * (v.count - 1)) / (rows - 1))];
      const z = -62 + r * 10;
      const tall = 1.5 + 4.5 * (part.weight / most);
      view.line(grid.map((x): Vec3 => [X3(x), 26 + tall * packetWave([{ ...part, weight: 1 }], x, fs).re, z]), `hsl(${200 + r * 22} 80% 68%)`, 1.2, { opacity: 0.85, bias: -200 + r });
    }
    // their sum
    const z = 34;
    const low = -26;
    view.face([[-95, low, 14], [95, low, 14], [95, low, 54], [-95, low, 54]], '#1e293b', { bias: -300 });
    const wave = grid.map((x) => ({ x: X3(x), ...packetWave(parts, x, fs) }));
    const H = 40;
    for (let i = 0; i < 190; i += 2) {
      const [a, b] = [wave[i], wave[i + 2]];
      if (a.size > 0.01) view.face([[a.x, low, z], [b.x, low, z], [b.x, low + H * b.size, z], [a.x, low + H * a.size, z]], COLORS.chance, { opacity: 0.28, bias: 20 });
    }
    view.line(wave.map((p): Vec3 => [p.x, low + H * p.size, z]), COLORS.chance, 1.6, { bias: 60 });
    view.line(wave.map((p): Vec3 => [p.x, low - H * p.size, z]), COLORS.chance, 1, { opacity: 0.5, bias: 60 });
    view.line(wave.map((p): Vec3 => [p.x, low + H * p.re, z]), COLORS.wave, 1.8, { bias: 80 });
    const middle = v.speed * fs;
    if (packet) view.arrow([X3(middle), low + H * 1.18, z], [X3(middle) + 6 + 40 * v.speed, low + H * 1.18, z], '#ffffff', 3, { bias: 100 });
    view.paint(kit.layer);

    if (packet) {
      const { X, Y } = axes(kit, GRAPH, SPAN, niceMax(packetWidth(v.start, SPAN)), 'waktu (fs)', 'lebar Δx (nm)');
      kit.path(`M ${Array.from({ length: 31 }, (_, i) => `${X(i).toFixed(1)} ${Y(packetWidth(v.start, i)).toFixed(1)}`).join(' L ')}`, COLORS.chance, 2);
      kit.circle(X(fs), Y(width), 4.5, '#ffffff', '#0f172a');
    } else {
      kit.text(328, 120, alone ? 'lebar: tak hingga' : 'paketnya banyak', 'k-text', 'middle');
      kit.text(328, 138, alone ? 'momentum: pasti' : 'dan berulang', 'k-text', 'middle');
    }
    kit.text(12, 18, `${formatNumber(v.count, 0)} gelombang dijumlahkan`, 'k-strong');
    kit.text(388, 18, packet ? `Δx ${formatNumber(width, 2)} nm` : alone ? 'tidak ada paket' : 'belum satu paket', 'k-strong', 'end', packet ? COLORS.chance : COLORS.warn);
    kit.text(12, 34, `${formatNumber(fs, 1)} fs, laju ${formatNumber(v.speed * 1000, 0)} km/s`, 'k-text');
    kit.text(200, 272, alone ? 'Satu gelombang: elektronnya bisa berada di mana saja' : repeats ? 'Paketnya berulang: tambahkan gelombang penyusunnya' : width > 1.5 * v.start ? 'Paketnya melebar karena laju tiap gelombang berbeda' : 'Gelombang saling menguatkan di satu tempat saja', 'k-strong', 'middle', packet ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Belakang: penyusunnya. Depan: jumlahnya. Hijau: besar Ψ.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δx(t) = Δx<sub>0</sub> √[1 + (ħ t / 2 m Δx<sub>0</sub>²)²] → setelah ${formatNumber(fs, 1)} fs: <b>${packet ? `${formatNumber(width, 2)} nm` : 'belum berlaku'}</b>`,
      items: [
        { label: 'Panjang gelombang di tengah', value: v.speed > 0 ? formatNumber((2 * Math.PI) / waveNumber(v.speed), 2) : 'tak hingga', unit: v.speed > 0 ? 'nm' : '' },
        { label: 'Lebar menjadi dua kali setelah', value: formatNumber(doublingTime(v.start), 1), unit: 'fs' },
        { label: 'Pusat paket sudah menempuh', value: formatNumber(middle, 1), unit: 'nm' },
      ],
      note: 'Elektron bebas tanpa gaya. Paling banyak tujuh gelombang penyusun digambar. Gelombang kuning bagian nyata Ψ; peluang menemukan elektron adalah kuadrat garis hijau.',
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
