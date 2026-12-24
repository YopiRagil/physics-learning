// Dasar level: moving one mirror by a fraction of a wavelength shifts the ring pattern.
import { brightness, fringes, LASERS } from '../../../core/physics/interferometer';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, bench, COLORS, stage } from './view';

interface Values {
  color: string;
  shift: number; // nm
}

const PLAY = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 0.92, yaw: 0.42, pitch: 0.6 };
  const { kit, view, svg } = stage(host, 'Interferometer Michelson di atas meja: laser, pembagi berkas, dua cermin, dan layar dengan pola cincin', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { color: 'green', shift: 1330 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const laser = LASERS[v.color];
    const now = played === null ? v.shift : v.shift * Math.min(1, played / (PLAY - 0.5));
    const count = fringes(now * 1e-9, laser.wave);
    const light = brightness(count);
    const nm = laser.wave * 1e9;

    kit.clear();
    bench(view, time, COLORS[v.color as 'red' | 'green' | 'blue'], count, 1, (now / 2000) * 16);
    view.label([-80, 0, 0], 'k-text', 'laser', { dy: -10 });
    view.label([72 + (now / 2000) * 16, 12, 0], 'k-text', 'cermin geser', { dy: -10 });
    view.label([0, 12, -60], 'k-text', 'cermin tetap', { dy: -9 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 2000, 100, 'geseran cermin (nm)', 'terang di pusat (%)');
    kit.path(`M ${Array.from({ length: 201 }, (_, i) => i * 10).map((d) => `${X(d).toFixed(1)} ${Y(100 * brightness(fringes(d * 1e-9, laser.wave))).toFixed(1)}`).join(' L ')}`, COLORS[v.color as 'red' | 'green' | 'blue'], 1.8);
    kit.circle(X(now), Y(100 * light), 4.5, '#ffffff', '#0f172a');
    kit.text(12, 18, `Cermin bergeser ${formatNumber(now, 0)} nm`, 'k-strong');
    kit.text(388, 18, `${formatNumber(count, 2)} cincin lewat`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `cahaya ${laser.name.toLowerCase()}, ${formatNumber(nm, 1)} nm`, 'k-text');
    kit.text(200, 272, light > 0.8 ? 'Kedua gelombang seirama: pusat pola terang' : light < 0.2 ? 'Kedua gelombang berlawanan: pusat pola gelap' : 'Kedua gelombang seirama sebagian: pusat pola redup', 'k-strong', 'middle', light > 0.8 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Putih dan kuning: cahaya dari dua cermin yang berbeda.', 'k-muted', 'middle');
    return {
      formulaHtml: `m = 2 d / λ = 2 × ${formatNumber(now, 0)} / ${formatNumber(nm, 1)} = <b>${formatNumber(count, 2)}</b>`,
      items: [
        { label: 'Tambahan jalan cahaya, 2d', value: formatNumber(2 * now, 0), unit: 'nm' },
        { label: 'Geseran untuk satu cincin, λ/2', value: formatNumber(nm / 2, 1), unit: 'nm' },
        { label: 'Terang di pusat', value: formatNumber(100 * light, 0), unit: '%' },
      ],
      note: 'Saat geseran nol, kedua jalan dianggap sama panjang sehingga pusatnya terang. Geseran cermin dan gelombang digambar jauh lebih besar daripada sebenarnya, dan jarak antarcincin tidak menurut skala.',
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
