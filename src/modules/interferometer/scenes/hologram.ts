// Lanjut level: a plate stores the interference of object light and a reference beam; the same beam brings the image back.
import { fringeSpacing, sight } from '../../../core/physics/interferometer';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, shade, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  stage: string;
  plate: string;
  angle: number; // degrees
  distance: number; // cm
  eye: number; // cm
}

const PLAY = 7;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const CM = 2.6; // px per centimetre

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 148, scale: 1, yaw: 0.85, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Kubus, pelat hologram dengan pola interferensi, berkas acuan, dan mata di balik pelat', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { stage: 'record', plate: 'whole', angle: 30, distance: 15, eye: 5 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const record = v.stage === 'record';
    const half = v.plate === 'half';
    const part = played === null ? 1 : Math.min(1, played / (PLAY - 1));
    const gap = fringeSpacing(v.angle);
    const lines = 1e-3 / gap;
    const look = sight(v.distance / 100, v.eye / 100);
    const seen = !half || look.crossing <= 0;
    const lean = (v.angle * Math.PI) / 180;

    kit.clear();
    const [plateX, size] = [6, 32];
    const far = v.distance * CM;
    view.box([-2, -40, 0], [180, 5, 104], '#1e293b', { bias: -900 });
    // recorded pattern: object light against the slanted reference beam, with a drawn wavelength of 9 px
    const cells = 20;
    const cell = (2 * size) / cells;
    for (let i = 0; i < (half ? cells / 2 : cells); i += 1) for (let k = 0; k < cells; k += 1) {
      const z = -size + (i + 0.5) * cell;
      const y = -size + (k + 0.5) * cell;
      const phase = (Math.hypot(far, y, z) - far - z * Math.sin(lean)) / 9;
      const light = 0.5 + 0.5 * Math.cos(2 * Math.PI * phase) * (record ? part : 1);
      const q = cell / 2 + 0.2;
      view.face([[plateX, y - q, z - q], [plateX, y - q, z + q], [plateX, y + q, z + q], [plateX, y + q, z - q]], shade('#fca5a5', 0.15 + 0.8 * light), { opacity: 0.93, bias: 0 });
    }
    const rim: Vec3[] = [[plateX, -size, -size], [plateX, -size, half ? 0 : size], [plateX, size, half ? 0 : size], [plateX, size, -size], [plateX, -size, -size]];
    view.line(rim, '#e2e8f0', 1.4, { bias: 20 });
    // the reference beam comes in flat waves from the back
    const [ux, uz] = [Math.cos(lean), Math.sin(lean)];
    for (let i = 0; i < 6; i += 1) {
      const back = ((i - time * 1.4) % 6 + 6) % 6 * 13;
      const [x, z] = [plateX - back * ux, -back * uz];
      const [wx, wz] = [-uz * 22, ux * 22];
      if (z - Math.abs(wz) < -62 || x < -94) continue;
      view.line([[x - wx, -22, z - wz], [x - wx, 22, z - wz], [x + wx, 22, z + wz], [x + wx, -22, z + wz], [x - wx, -22, z - wz]], COLORS.red, 1.3, { opacity: 0.8 - back / 130, bias: -60 });
    }
    const start = Math.min(66, 54 / Math.max(0.2, uz));
    view.arrow([plateX - start * ux, 0, -start * uz], [plateX - 8 * ux, 0, -8 * uz], COLORS.red, 3.5, { bias: -50 });
    // the object itself, or its image at the same place
    const ox = plateX - far;
    const shown = record ? 1 : seen ? part : 0;
    if (record) view.box([ox, 0, 0], [15, 15, 15], COLORS.good, { turn: 0.5, bias: 30 });
    else if (shown > 0) {
      const corner = (i: number, y: number): Vec3 => [ox + 10.6 * Math.cos(0.5 + Math.PI / 4 + (i * Math.PI) / 2), y, 10.6 * Math.sin(0.5 + Math.PI / 4 + (i * Math.PI) / 2)];
      for (let i = 0; i < 4; i += 1) {
        view.face([corner(i, -7.5), corner(i + 1, -7.5), corner(i + 1, 7.5), corner(i, 7.5)], COLORS.good, { opacity: 0.22 * shown, bias: 30 });
        view.line([corner(i, -7.5), corner(i + 1, -7.5), corner(i + 1, 7.5), corner(i, 7.5)], COLORS.good, 1.5, { opacity: shown, dash: '3 2', bias: 32 });
      }
    }
    if (record) for (let i = 0; i < 5; i += 1) {
      const r = 10 + ((time * 0.35 + i / 5) % 1) * Math.max(8, far - 8);
      view.line(Array.from({ length: 15 }, (_, k): Vec3 => { const a = -0.8 + (k * 1.6) / 14; return [ox + r * Math.cos(a), 0, r * Math.sin(a)]; }), COLORS.good, 1.5, { opacity: 0.9, bias: 35 });
    }
    const eye: Vec3 = [plateX + 30 * CM, 0, v.eye * CM];
    if (!record) {
      const through: Vec3 = [plateX, 0, look.crossing * 100 * CM];
      if (seen) {
        view.line([[ox, 0, 0], through], COLORS.good, 1.4, { dash: '4 3', opacity: shown, bias: 40 });
        view.line([through, eye], COLORS.good, 2, { opacity: shown, bias: 60 });
        for (let i = 0; i < 4; i += 1) { const p = (time * 0.6 + i / 4) % 1; view.ball([through[0] + (eye[0] - through[0]) * p, 0, through[2] + (eye[2] - through[2]) * p], 2.2, COLORS.good, { opacity: shown, bias: 70 }); }
      }
      view.ball(eye, 7, '#f8fafc', { bias: 80 });
      view.ball([eye[0] - 5, 0, eye[2] - 0.17 * v.eye], 3, '#0f172a', { bias: 90 });
      view.label(eye, 'k-text', 'mata', { dy: 21 });
    }
    view.label([ox, 8, 0], 'k-text', record ? 'benda' : seen ? 'bayangan' : '', { dy: -14 });
    view.label([plateX, size, half ? -size / 2 : 0], 'k-text', 'pelat', { dy: -8 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 60, 1500, 'sudut berkas acuan (°)', 'garis tiap mm');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => `${X(i).toFixed(1)} ${Y(i === 0 ? 0 : 1e-3 / fringeSpacing(i)).toFixed(1)}`).join(' L ')}`, COLORS.red, 2);
    kit.line(276, Y(100), 384, Y(100), COLORS.two, 1.2, '4 3');
    kit.circle(X(v.angle), Y(lines), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'kuning: film foto biasa', 'k-muted', 'middle');
    kit.text(12, 18, record ? 'Merekam hologram' : 'Melihat hologram', 'k-strong');
    kit.text(388, 18, `${formatNumber(lines, 0)} garis tiap mm`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `sudut acuan ${formatNumber(v.angle, 0)}°, benda ${formatNumber(v.distance, 0)} cm`, 'k-text');
    kit.text(200, 272, record ? 'Cahaya benda dan berkas acuan membentuk pola di pelat' : !seen ? 'Garis pandang tidak lewat pelat: geser mata ke sisi lain' : half ? 'Setengah pelat pun masih menampilkan benda utuh' : 'Bendanya sudah tidak ada, tetapi cahayanya terbentuk lagi', 'k-strong', 'middle', record || seen ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah: berkas acuan. Hijau: cahaya dari benda.', 'k-muted', 'middle');
    return {
      formulaHtml: `Λ = λ / sin θ = 632,8 nm / sin ${formatNumber(v.angle, 0)}° = <b>${formatNumber(gap * 1e6, 2)} µm</b>`,
      items: [
        { label: 'Kerapatan pola', value: formatNumber(lines, 0), unit: 'garis/mm' },
        { label: 'Arah pandang ke bayangan', value: formatNumber(look.angle, 1).replace('-', '−'), unit: '°' },
        { label: 'Garis pandang memotong pelat di', value: formatNumber(look.crossing * 100, 1).replace('-', '−'), unit: 'cm' },
      ],
      note: 'Mata 30 cm di belakang pelat. Pola di pelat digambar sekitar 55.000 kali lebih renggang agar terlihat. Λ dihitung di tengah pelat, tempat cahaya benda datang tegak lurus. Batas film biasa 100 garis per mm adalah contoh.',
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
