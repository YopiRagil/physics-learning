// Dasar level: electrons fall along the field lines and make the air glow. Faster ones reach deeper, and the colour changes.
import { brightAltitude, electronSpeed, stopAltitude } from '../../../core/physics/aurora';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, lightAt, stage } from './view';

interface Values {
  energy: number; // keV
  strength: number; // 1 to 10
}

const TOP = 320; // km
const PX = 0.56; // px per km
const GRAPH = { x: 304, y: 58, height: TOP * PX };
const ROWS = 16;
const COLUMNS = 26;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 134, cy: 240, scale: 1, yaw: 0.3, pitch: 0.14 };
  const { kit, view, svg } = stage(host, 'Tirai aurora di atas pegunungan, elektron yang jatuh dari atas, dan grafik ketinggian cahayanya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { energy: 5, strength: 6 };
  let time = 0;

  const draw = (): Readout => {
    const peak = brightAltitude(v.energy);
    const stop = stopAltitude(v.energy);
    const thick = 7 + (peak - 90) * 0.3; // km, thinner air spreads the light
    const glow = (km: number) => {
      const y = (km - peak) / thick;
      return km < stop - 4 ? 0 : Math.exp(0.5 * (1 - y - Math.exp(-y)));
    };
    const wave = (u: number) => 20 * Math.sin(u * 5 + time * 0.7) + 11 * Math.sin(u * 11 - time * 1.1);
    const spot = (u: number, km: number): Vec3 => [(u - 0.5) * 190, km * PX, wave(u) - 10];

    kit.clear();
    view.face([[-105, 0, -60], [105, 0, -60], [105, 0, 60], [-105, 0, 60]], '#0f2a1f', { bias: -400 });
    for (let i = 0; i < 7; i += 1) view.prism([[-104 + i * 30, 0], [-74 + i * 30, 0], [-90 + i * 30, 11 + 5 * (i % 3)]], -52, 6, '#334155', { bias: -300 });
    for (let c = 0; c < COLUMNS; c += 1) {
      const [u0, u1] = [c / COLUMNS, (c + 1) / COLUMNS];
      const ray = 0.65 + 0.35 * Math.sin(c * 2.3 + time * 2.1) * Math.sin(c * 0.7 - time * 0.9);
      for (let r = 0; r < ROWS; r += 1) {
        const [k0, k1] = [80 + (r * (TOP - 80)) / ROWS, 80 + ((r + 1) * (TOP - 80)) / ROWS];
        const bright = glow((k0 + k1) / 2) * ray * (0.25 + 0.075 * v.strength);
        if (bright < 0.03) continue;
        view.face([spot(u0, k0), spot(u1, k0), spot(u1, k1), spot(u0, k1)], lightAt((k0 + k1) / 2), { opacity: Math.min(0.9, bright) });
      }
    }
    for (let i = 0; i < 2 * v.strength; i += 1) {
      const u = (i * 0.6180339 + 0.2) % 1;
      const fall = (time * 0.55 + i * 0.37) % 1;
      const km = TOP - (TOP - peak) * fall;
      const [x, y, z] = spot(u, km);
      view.ball([x + 3 * Math.cos(fall * 50), y, z + 3 * Math.sin(fall * 50)], 2.4, COLORS.electron, { bias: 100 });
    }
    view.paint(kit.layer);

    const Y = (km: number) => GRAPH.y + GRAPH.height - km * PX;
    kit.text(GRAPH.x - 30, GRAPH.y - 12, 'ketinggian (km)', 'k-muted');
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + 78}`, 'var(--c-stage-muted)', 1);
    for (const km of [0, 100, 200, 300]) kit.text(GRAPH.x - 5, Y(km) + 3.5, String(km), 'k-muted', 'end');
    kit.text(GRAPH.x + 40, GRAPH.y + GRAPH.height + 14, 'terang', 'k-muted', 'middle');
    let run: number[] = [];
    const flush = (color: string) => {
      if (run.length > 1) kit.path(`M ${run.map((km) => `${(GRAPH.x + 70 * glow(km)).toFixed(1)} ${Y(km).toFixed(1)}`).join(' L ')}`, color, 3);
    };
    for (let km = 80; km <= TOP; km += 2) {
      run.push(km);
      if (km === TOP || lightAt(km + 2) !== lightAt(km)) {
        flush(lightAt(km));
        run = [km];
      }
    }
    kit.line(GRAPH.x, Y(11), GRAPH.x + 8, Y(11), '#ffffff', 2);
    kit.text(GRAPH.x + 12, Y(11) + 3.5, 'pesawat jet', 'k-muted');

    const main = peak < 100 ? 'ungu dan biru' : peak < 190 ? 'hijau' : 'merah';
    kit.text(12, 18, `Elektron ${formatNumber(v.energy, 1)} keV`, 'k-strong', 'start', COLORS.electron);
    kit.text(388, 18, `paling terang ${formatFixed(peak, 0)} km`, 'k-strong', 'end', lightAt(peak));
    kit.text(200, 272, `Warna utamanya ${main}`, 'k-strong', 'middle', lightAt(peak));
    kit.text(200, 288, 'Kuning: elektron. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ${formatNumber(v.energy, 1)} keV → tembus sampai <b>${formatFixed(stop, 0)} km</b>, paling terang di <b>${formatFixed(peak, 0)} km</b>`,
      items: [
        { label: 'Ketinggian paling terang', value: formatFixed(peak, 0), unit: 'km' },
        { label: 'Berhenti pada ketinggian', value: formatFixed(stop, 0), unit: 'km' },
        { label: 'Kelajuan elektron', value: formatNumber(electronSpeed(v.energy) / 1e6, 0), unit: 'juta m/s' },
        { label: 'Dibanding laju cahaya', value: formatNumber((100 * electronSpeed(v.energy)) / 299792458, 0), unit: '%' },
      ],
      note: 'Ketinggian dihitung dari banyaknya udara yang ditembus elektron, dengan atmosfer baku 1976. Batas warna disederhanakan: di alam warnanya bercampur, dan elektron datang dengan banyak energi sekaligus. Lebar tirai tidak berskala.',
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
