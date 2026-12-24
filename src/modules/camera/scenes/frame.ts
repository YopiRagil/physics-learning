// Dasar level: a longer lens or a smaller sensor sees a narrower slice of the world.
import { imageSize, SENSORS, viewAngle } from '../../../core/physics/camera';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ring, stage } from './view';

interface Values {
  f: number; // mm
  sensor: string;
  distance: number; // m
}

const PERSON = 1.7; // m
const TREE_AT = 12; // m

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 172, scale: 1.12, yaw: 0.3, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Kamera memotret orang di depan pohon, dengan sudut pandang kamera dan hasil fotonya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { f: 50, sensor: 'full', distance: 4 };
  let time = 0;

  const draw = (): Readout => {
    const sensor = SENSORS[v.sensor];
    const angle = viewAngle(sensor.w, v.f);
    const tall = imageSize(PERSON, v.distance, v.f); // mm on the sensor

    kit.clear();
    const M = 11.5; // px per metre
    const eye = -76;
    const at = (metres: number) => eye + metres * M;
    const floor = -14;
    view.face([[-98, floor, -52], [98, floor, -52], [98, floor, 52], [-98, floor, 52]], COLORS.ground, { bias: -500 });
    const spread = (metres: number, side: number) => (metres * M * side) / 2 / v.f;
    const reachTo = Math.min(TREE_AT, (50 * 2 * v.f) / sensor.w / M);
    const corner = (y: number, z: number): Vec3 => [at(reachTo), y * spread(reachTo, sensor.h), z * spread(reachTo, sensor.w)];
    view.face([[eye, floor + 0.5, 0], [at(reachTo), floor + 0.5, -spread(reachTo, sensor.w)], [at(reachTo), floor + 0.5, spread(reachTo, sensor.w)]], COLORS.ray, { opacity: 0.28, bias: -400 });
    if (spread(reachTo, sensor.h) < 40) for (const [y, z] of [[1, 1], [1, -1]]) view.line([[eye, 0, 0], corner(y, z)], COLORS.ray, 0.9, { opacity: 0.6, bias: 20 });
    // camera
    view.box([eye - 10, 0, 0], [12, 14, 20], COLORS.body, { bias: 0 });
    const barrel = 4 + v.f / 14;
    for (let i = 0; i < 6; i += 1) view.line(ring(eye - 4 + (barrel * i) / 5, 0, 0, 5.5), i === 5 ? COLORS.glass : '#475569', 2.6, { bias: 10 + i });
    // tree and person, true to scale
    view.cylinder([at(TREE_AT), floor, 0], 2, 2 * M, COLORS.trunk, { bias: -50 });
    view.ball([at(TREE_AT), floor + 3 * M, 0], 1.35 * M, COLORS.leaf, { bias: -40 });
    const spot = at(v.distance);
    view.cylinder([spot, floor, 0], 2.6, 1.3 * M, COLORS.shirt, { bias: 60 });
    view.ball([spot, floor + 1.5 * M, 0], 0.24 * M, COLORS.skin, { bias: 70 });
    for (let i = 0; i < 5; i += 1) {
      const part = (time * 0.5 + i / 5) % 1;
      view.ball([spot + (eye - spot) * part, (floor + 1.5 * M) * (1 - part), 0], 1.8, COLORS.ray, { bias: 90 });
    }
    view.label([spot, floor + 1.7 * M, 0], 'k-text', `${formatNumber(v.distance, 1)} m`, { dy: -8 });
    view.paint(kit.layer);

    // the picture: everything scales as f / distance
    const [x0, y0, w] = [264, 74, 122];
    const h = (w * sensor.h) / sensor.w;
    const px = w / sensor.w;
    const mid = [x0 + w / 2, y0 + h / 2];
    const clip = (x: number, y: number, a: number, b: number, fill: string, rx = 1) => {
      const [l, t] = [Math.max(x0, x), Math.max(y0, y)];
      kit.rect(l, t, Math.min(x0 + w, x + a) - l, Math.min(y0 + h, y + b) - t, fill, 'none', rx);
    };
    kit.text(x0 + w / 2, 64, 'hasil foto', 'k-muted', 'middle');
    kit.rect(x0, y0, w, h, '#7dd3fc', 'none', 0);
    clip(x0, mid[1], w, h / 2, '#4d7c0f', 0);
    const eyeHeight = -floor / M;
    const part = (distance: number, low: number, high: number, wide: number, fill: string, rx = 1) => {
      const m = imageSize(1, distance, v.f) * px; // px per metre
      clip(mid[0] - (wide * m) / 2, mid[1] - (high - eyeHeight) * m, wide * m, (high - low) * m, fill, Math.min(rx * m, 60));
    };
    const round = (distance: number, up: number, r: number, fill: string) => {
      const m = imageSize(1, distance, v.f) * px;
      const points = Array.from({ length: 40 }, (_, i) => [mid[0] + r * m * Math.cos((i * Math.PI) / 20), mid[1] - (up - eyeHeight) * m + r * m * Math.sin((i * Math.PI) / 20)]);
      kit.path(`M ${points.map(([x, y]) => `${Math.max(x0, Math.min(x0 + w, x)).toFixed(1)} ${Math.max(y0, Math.min(y0 + h, y)).toFixed(1)}`).join(' L ')} Z`, 'none', 0, fill);
    };
    part(TREE_AT, 0, 2, 0.35, COLORS.trunk);
    round(TREE_AT, 3, 1.35, COLORS.leaf);
    part(v.distance, 0, 1.36, 0.45, COLORS.shirt, 0.1);
    round(v.distance, PERSON - 0.2, 0.2, COLORS.skin);
    kit.rect(x0, y0, w, h, 'none', '#f8fafc', 0);
    kit.text(x0 + w / 2, y0 + h + 16, `sensor ${formatNumber(sensor.w, 1)} × ${formatNumber(sensor.h, 1)} mm`, 'k-muted', 'middle');

    const share = tall / sensor.h;
    kit.text(12, 18, `Lensa ${formatNumber(v.f, 0)} mm`, 'k-strong');
    kit.text(388, 18, `sudut pandang ${formatNumber(angle, 0)}°`, 'k-strong', 'end', COLORS.ray);
    kit.text(12, 34, sensor.name, 'k-text');
    kit.text(200, 272, share > 1 ? 'Orangnya tidak muat di dalam foto' : angle > 60 ? 'Lensa lebar: banyak yang terlihat, tetapi kecil' : angle < 25 ? 'Lensa tele: sempit, dan pohonnya tampak dekat' : 'Sudut pandang sedang, sering dipakai sehari-hari', 'k-strong', 'middle', share > 1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Segitiga kuning adalah bagian yang masuk ke foto.', 'k-muted', 'middle');
    return {
      formulaHtml: `sudut = 2 arctan(lebar sensor / 2f) = 2 arctan(${formatNumber(sensor.w, 1)} / ${formatNumber(2 * v.f, 0)}) = <b>${formatNumber(angle, 1)}°</b>`,
      items: [
        { label: 'Tinggi bayangan orang di sensor', value: formatNumber(tall, 1), unit: 'mm' },
        { label: 'Bagian tinggi foto yang terisi', value: formatNumber(100 * share, 0), unit: '%' },
        { label: 'Lebar pemandangan di tempat orang', value: formatNumber((sensor.w / v.f) * v.distance, 1), unit: 'm' },
      ],
      note: 'Orangnya 1,7 m dan pohonnya 12 m dari kamera. Sudut dihitung untuk lebar foto dan lensa yang difokuskan jauh. Ukuran sensor APS-C dan ponsel adalah nilai khas; bayangan di sensor sebenarnya terbalik.',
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
