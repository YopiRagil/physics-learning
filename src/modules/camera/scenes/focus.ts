// Lanjut level: only one distance is truly sharp; the aperture sets how much around it looks sharp.
import { focus, SHARP } from '../../../core/physics/camera';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, ring, stage } from './view';

interface Values {
  f: number; // mm
  stop: string;
  distance: number; // m
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const MOST = 10; // m

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 156, scale: 1, yaw: 0.42, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Kamera dan deretan bola berjarak satu meter, dengan daerah tajam di sekitar jarak fokus', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { f: 50, stop: '1.8', distance: 3 };
  let time = 0;

  const draw = (): Readout => {
    const n = Number(v.stop);
    const lens = focus(v.f, n, v.distance);
    const far = Math.min(MOST, lens.far);

    kit.clear();
    const M = 16.5; // px per metre
    const eye = -82;
    const at = (metres: number) => eye + metres * M;
    const floor = -14;
    view.face([[-98, floor, -34], [94, floor, -34], [94, floor, 34], [-98, floor, 34]], '#1e293b', { bias: -500 });
    if (lens.near < MOST) view.face([[at(lens.near), floor + 0.5, -34], [at(far), floor + 0.5, -34], [at(far), floor + 0.5, 34], [at(lens.near), floor + 0.5, 34]], COLORS.good, { opacity: 0.4, bias: -400 });
    view.line([[at(v.distance), floor + 1, -34], [at(v.distance), floor + 1, 34]], '#f8fafc', 1.6, { bias: -390 });
    view.box([eye - 9, 0, 0], [12, 14, 20], COLORS.body, { bias: 0 });
    for (let i = 0; i < 5; i += 1) view.line(ring(eye - 3 + i * 1.8, 0, 0, 5.5), i === 4 ? COLORS.glass : '#475569', 2.4, { bias: 10 + i });
    // discs that always face the camera
    const [sy, cy, sp, cp] = [Math.sin(camera.yaw), Math.cos(camera.yaw), Math.sin(camera.pitch), Math.cos(camera.pitch)];
    const disc = ([x, y, z]: Vec3, r: number) => Array.from({ length: 20 }, (_, i): Vec3 => {
      const [a, b] = [r * Math.cos((i * Math.PI) / 10), r * Math.sin((i * Math.PI) / 10)];
      return [x + a * cy + b * sy * sp, y + b * cp, z + a * sy - b * cy * sp];
    });
    // balls one metre apart; the blur is drawn as a pale disc that grows with the blur disc on the sensor
    for (let m = 1; m <= MOST; m += 1) {
      const blur = lens.blur(m) / SHARP;
      const z = m % 2 ? 12 : -12;
      const size = Math.min(15, 6 + Math.max(0, blur - 1) * 0.55);
      const sharp = blur <= 1;
      view.line([[at(m), floor, z], [at(m), floor + 9, z]], '#94a3b8', 1.6, { bias: 20, opacity: sharp ? 1 : 0.4 });
      if (sharp) view.ball([at(m), floor + 14, z], 6, COLORS.shirt, { bias: 30 });
      else for (const [grow, opacity] of [[1, 0.28], [0.75, 0.32], [0.5, 0.35]]) view.face(disc([at(m), floor + 14, z], size * grow), COLORS.shirt, { opacity, bias: 30 + opacity });
      if (m % 2) view.label([at(m), floor, 34], 'k-muted', `${m}`, { dy: 12 });
    }
    for (let i = 0; i < 4; i += 1) {
      const part = (time * 0.5 + i / 4) % 1;
      view.ball([at(v.distance) + (eye - at(v.distance)) * part, 0, 0], 1.8, COLORS.ray, { bias: 60 });
    }
    view.label([at(9), floor, 34], 'k-muted', 'm', { dx: 10, dy: 12 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, MOST, 200, 'jarak benda (m)', 'kabur di sensor (µm)');
    const top = (value: number) => Y(Math.min(200, value));
    kit.line(276, Y(SHARP * 1000), 384, Y(SHARP * 1000), COLORS.good, 1, '4 3');
    kit.path(`M ${Array.from({ length: 98 }, (_, i) => 0.3 + i * 0.1).map((m) => `${X(m).toFixed(1)} ${top(lens.blur(m) * 1000).toFixed(1)}`).join(' L ')}`, COLORS.shirt, 2);
    kit.circle(X(v.distance), Y(0), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putus-putus: batas tajam', 'k-muted', 'middle', COLORS.good);

    const deep = lens.far - lens.near;
    const m = (value: number) => (value === Infinity ? 'tak terhingga' : `${formatNumber(value, value < 10 ? 2 : value < 100 ? 1 : 0)} m`);
    kit.text(12, 18, `${formatNumber(v.f, 0)} mm, f/${v.stop.replace('.', ',')}`, 'k-strong');
    kit.text(388, 18, `tajam ${m(lens.near)} sampai ${m(lens.far)}`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `fokus di ${formatNumber(v.distance, 1)} m`, 'k-text');
    kit.text(200, 272, lens.far === Infinity ? 'Semua yang jauh tampak tajam, cocok untuk pemandangan' : deep < 0.5 ? 'Daerah tajamnya tipis: latar belakangnya kabur' : 'Hanya daerah hijau yang tampak tajam', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Angka di lantai adalah jarak dari kamera dalam meter.', 'k-muted', 'middle');
    return {
      formulaHtml: `H = f² / (N c) + f = ${formatNumber(v.f, 0)}² / (${formatNumber(n, 1)} × 0,029) + ${formatNumber(v.f, 0)} mm = <b>${formatNumber(lens.hyperfocal, 1)} m</b>`,
      items: [
        { label: 'Tebal daerah tajam', value: deep === Infinity ? 'tak terhingga' : formatNumber(deep, 2), unit: deep === Infinity ? '' : 'm' },
        { label: 'Diameter bukaan', value: formatNumber(v.f / n, 1), unit: 'mm' },
        { label: 'Kabur karena difraksi', value: formatNumber(lens.airy * 1000, 1), unit: 'µm' },
      ],
      note: 'Untuk sensor 36 × 24 mm dengan batas kabur 0,029 mm dan lensa tipis. H adalah jarak hiperfokal: bila fokusnya di sana, benda sangat jauh masih tampak tajam. Difraksi dihitung untuk cahaya 550 nm. Kabur pada bola digambar diperbesar.',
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
