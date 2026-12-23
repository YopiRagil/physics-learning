// Menengah level: silica makes lava thick and slow; thin lava runs far and builds broad volcanoes.
import { lavaSpeed, MAGMAS } from '../../../core/physics/tectonics';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  magma: string;
  slope: number; // degrees
  thickness: number; // m
}

const PLAY = 9;
const FAR = 5000; // m
/** Time in the most readable unit. */
const span = (seconds: number): string => {
  const units: [number, string][] = [[31557600, 'tahun'], [86400, 'hari'], [3600, 'jam'], [60, 'menit']];
  const [size, name] = units.find(([length]) => seconds >= length) ?? [1, 'detik'];
  return `${formatNumber(seconds / size, seconds / size < 10 ? 1 : 0)} ${name}`;
};
const pace = (speed: number): string => (speed > 0.003 ? `${formatNumber(speed * 3.6, speed < 0.3 ? 2 : 1)} km/jam` : speed * 86400 > 1 ? `${formatNumber(speed * 86400, 1)} m/hari` : `${formatNumber(speed * 86400 * 100, speed * 8640000 < 10 ? 1 : 0)} cm/hari`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 210, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Lava mengalir menuruni lereng gunung api, dan perbandingan laju tiga jenis lava', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { magma: 'basalt', slope: 5, thickness: 1 };
  let played: number | null = null;

  const draw = (): Readout => {
    const magma = MAGMAS[v.magma];
    const speed = lavaSpeed(magma, v.slope, v.thickness);
    const whole = FAR / speed;
    const share = played === null ? 0.6 : played / PLAY;

    kit.clear();
    const drop = Math.tan((v.slope * Math.PI) / 180) * 160;
    const [x0, x1] = [-72, 88];
    const at = (part: number, z: number, up = 0): Vec3 => [x0 + (x1 - x0) * part, 4 + drop * (1 - part) + up, z];
    view.prism([[-95, 0], [-95, 4 + drop * 0.8], [x0 - 8, 8 + drop], [x0, 4 + drop], [x1, 4], [x1 + 7, 4], [x1 + 7, 0]], 0, 76, COLORS.rock);
    view.ball([x0 - 6, 8 + drop, 0], 9, COLORS.magma, { bias: 60 });
    const n = 24;
    const thick = 2 + 3 * v.thickness;
    for (let i = 0; i < n; i += 1) {
      const [a, b] = [(share * i) / n, (share * (i + 1)) / n];
      const wide = (part: number) => 8 + 12 * part;
      const wave = 0.5 + 0.5 * Math.sin(i * 1.1 - (played ?? 0) * 5);
      view.face([at(a, -wide(a), thick), at(b, -wide(b), thick), at(b, wide(b), thick), at(a, wide(a), thick)], i === n - 1 || wave > 0.8 ? COLORS.hot : magma.color, { bias: 80 });
      view.face([at(a, wide(a), thick), at(b, wide(b), thick), at(b, wide(b), 0), at(a, wide(a), 0)], '#7c2d12', { bias: 90 });
    }
    view.box([x1 - 4, 12, 22], [12, 14, 12], '#f8fafc', { bias: 60 });
    view.prism([[x1 - 12, 19], [x1 - 4, 27], [x1 + 4, 19]], 22, 14, COLORS.bad);
    view.label([x1 - 4, 27, 22], 'k-text', '5 km', { dy: -8 });
    view.paint(kit.layer);

    // logarithmic bars for the three kinds of lava
    const Y = (value: number) => 196 - ((Math.log10(Math.max(1e-8, value)) + 8) / 10) * 130;
    kit.text(250, 54, 'laju (m/s)', 'k-muted');
    kit.path('M 286 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const [value, name] of [[1e-6, '0,000001'], [1e-3, '0,001'], [1, '1']] as const) {
      kit.text(282, Y(value) + 3.5, name, 'k-muted', 'end');
      kit.line(286, Y(value), 384, Y(value), COLORS.muted, 0.5, '2 3');
    }
    Object.entries(MAGMAS).forEach(([id, kind], i) => {
      const x = 301 + i * 35;
      kit.line(x, 196, x, Y(lavaSpeed(kind, v.slope, v.thickness)), kind.color, id === v.magma ? 20 : 11);
      kit.text(x, 210, kind.name, 'k-muted', 'middle', id === v.magma ? '#ffffff' : undefined);
    });
    kit.line(286, Y(1.4), 384, Y(1.4), '#ffffff', 1.2, '4 3');
    kit.text(336, 226, 'putih: orang berjalan', 'k-muted', 'middle');

    kit.text(12, 18, `Laju ${pace(speed)}`, 'k-strong', 'start', magma.color);
    kit.text(388, 18, `kekentalan ${v.magma === 'rhyolite' ? '100 juta' : formatNumber(magma.viscosity, 0)} Pa·s`, 'k-strong', 'end');
    kit.text(12, 34, `${span(whole * share)} untuk ${formatFixed(5 * share, 1)} km`, 'k-text');
    kit.text(200, 272, speed > 1.4 ? 'Lava ini lebih cepat daripada orang berjalan' : speed > 0.003 ? 'Lava ini masih bisa dihindari dengan berjalan' : 'Sangat kental: menumpuk menjadi kubah, hampir tidak mengalir', 'k-strong', 'middle', speed > 1.4 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kemiringan lereng sesuai penggeser; tebal lava dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = ρ g h<sup>2</sup> sin θ / 3η = <b>${pace(speed)}</b>`,
      items: [
        { label: 'Waktu untuk 5 km', value: span(whole) },
        { label: 'Suhu lava', value: formatNumber(magma.temperature, 0), unit: '°C' },
        { label: 'Kadar silika', value: magma.silica },
      ],
      note: 'Suhu dan kekentalan dianggap tetap. Kekentalan andesit diukur pada 1.200 °C, jadi pada 1.000 °C lavanya lebih lambat lagi. Lava sungguhan mendingin, membentuk kerak, dan melambat, sehingga jarang mengalir sejauh 5 km secepat ini. Untuk aliran deras, lajunya dibatasi dengan hambatan aliran bergolak.',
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
