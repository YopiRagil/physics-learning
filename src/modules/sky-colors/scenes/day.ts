// Dasar level: air scatters blue light out of the sunbeam, more so when the sun is low.
import { screenColor } from '../../../core/physics/lamps';
import { airMass, direct, skyLight, sunLight } from '../../../core/physics/sky';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  altitude: number; // degrees
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const WAVES = [450, 550, 650]; // nm
const BANDS = [0, 12, 28, 48, 68, 90]; // degrees
const LOWEST = 6; // degrees; below this ozone keeps the sky blue, which the model leaves out

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 204, scale: 1, yaw: 0.25, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kubah langit di atas pengamat, dengan matahari dan cahayanya yang terhambur di udara', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { altitude: 50 };
  let time = 0;

  const draw = (): Readout => {
    const mass = airMass(v.altitude);
    const sun = screenColor(sunLight(v.altitude));
    const a = (v.altitude * Math.PI) / 180;
    const day = 0.3 + 0.7 * Math.sin(a) ** 0.4;

    kit.clear();
    const R = 92;
    const spot = (up: number, round: number, r = R): Vec3 => [r * Math.cos(up) * Math.cos(round), r * Math.sin(up), r * Math.cos(up) * Math.sin(round)];
    view.face(Array.from({ length: 40 }, (_, i) => spot(0, (i * Math.PI) / 20)), shade(COLORS.ground, 0.5 + 0.7 * day), { bias: -200 });
    const middle = view.at([0, 0, 0]).depth;
    for (let k = 0; k < BANDS.length - 1; k += 1) {
      const [low, high] = [(BANDS[k] * Math.PI) / 180, (BANDS[k + 1] * Math.PI) / 180];
      const fill = shade(screenColor(skyLight(Math.max(LOWEST, v.altitude), (BANDS[k] + BANDS[k + 1]) / 2)), day);
      for (let i = 0; i < 24; i += 1) {
        const [from, to] = [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12];
        // only the far half of the dome, so that the inside stays visible
        if (view.at(spot((low + high) / 2, (from + to) / 2)).depth > middle + 10) continue;
        view.face([spot(low, from), spot(low, to), spot(high, to), spot(high, from)], fill, { bias: -600 });
      }
    }
    const place = spot(a, Math.PI * 0.03, R * 0.97);
    view.line([place, [0, 6, 0]], sun, 3, { opacity: 0.55, bias: 50 });
    view.ball(place, 9, sun, { bias: 100 });
    // light of three colours; what the air scatters leaves the beam on the way
    for (let i = 0; i < 30; i += 1) {
      const kind = i % 3;
      const nm = WAVES[kind];
      const part = (i / 30 + time * 0.3) % 1;
      const lost = scatter(i, 1) > direct(nm, v.altitude);
      const where = 0.15 + 0.75 * scatter(i, 2);
      const point = (p: number): Vec3 => [place[0] * (1 - p), place[1] * (1 - p) + 6 * p, place[2] * (1 - p)];
      const color = [COLORS.blue, COLORS.green, COLORS.red][kind];
      if (!lost || part < where) { const p = point(part); view.ball([p[0], p[1], p[2] + (kind - 1) * 3], 2, color, { bias: 120 }); continue; }
      const p = point(where);
      const out = (part - where) * 80;
      const [turn, up] = [scatter(i, 3) * 2 * Math.PI, scatter(i, 4) * 1.6 - 0.5];
      view.ball([p[0] + out * Math.cos(turn) * Math.cos(up), Math.max(3, p[1] + out * Math.sin(up)), p[2] + out * Math.sin(turn) * Math.cos(up)], 2, color, { opacity: Math.max(0.15, 1 - out / 60), bias: 110 });
    }
    view.cylinder([0, 0, 0], 2.6, 8, '#f97316', { bias: 130 });
    view.ball([0, 11, 0], 3.2, '#fcd9b6', { bias: 140 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 90, 100, 'tinggi Matahari (°)', 'yang sampai (%)');
    WAVES.forEach((nm, k) => kit.path(`M ${Array.from({ length: 46 }, (_, i) => `${X(2 * i).toFixed(1)} ${Y(100 * direct(nm, 2 * i)).toFixed(1)}`).join(' L ')}`, [COLORS.blue, COLORS.green, COLORS.red][k], 2));
    kit.line(X(v.altitude), 66, X(v.altitude), 196, '#f8fafc', 1, '3 3');
    kit.text(326, 240, 'cahaya biru, hijau, merah', 'k-muted', 'middle');

    kit.text(12, 18, `Matahari ${formatNumber(v.altitude, 0)}° di atas ufuk`, 'k-strong', 'start', sun);
    kit.text(388, 18, `udara ${formatNumber(mass, 1)} kali`, 'k-strong', 'end');
    kit.text(12, 34, 'dibanding saat tepat di atas kepala', 'k-muted');
    kit.text(200, 272, v.altitude > 25 ? 'Biru terhambur ke segala arah: langit tampak biru' : v.altitude > 8 ? 'Lintasannya makin panjang: Matahari menguning' : 'Birunya habis di perjalanan: Matahari tampak merah', 'k-strong', 'middle', v.altitude > 25 ? COLORS.blue : COLORS.warn);
    kit.text(200, 288, 'Bola yang keluar dari garis adalah cahaya yang terhambur.', 'k-muted', 'middle');
    return {
      formulaHtml: `yang sampai = e<sup>−τm</sup>: biru <b>${formatNumber(100 * direct(450, v.altitude), 1)}%</b>, merah <b>${formatNumber(100 * direct(650, v.altitude), 1)}%</b>`,
      items: [
        { label: 'Panjang lintasan udara', value: formatNumber(mass, 1), unit: '× tegak' },
        { label: 'Biru dibanding merah', value: formatNumber((100 * direct(450, v.altitude)) / direct(650, v.altitude), 1), unit: '%' },
      ],
      note: 'Dihitung untuk udara bersih tanpa debu dan uap air. Warna langit dihitung dari cahaya yang terhambur satu kali; terang kubahnya digambar kira-kira. Ozon, yang menjaga langit atas tetap biru saat senja, tidak dihitung; karena itu di bawah 6° warna kubah memakai hitungan untuk 6°.',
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
