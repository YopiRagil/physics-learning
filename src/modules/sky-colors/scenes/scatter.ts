// Menengah level: tiny molecules scatter blue best, cloud drops scatter every colour alike.
import { scatterStrength, skyPolarisation } from '../../../core/physics/sky';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, scatter, stage } from './view';

interface Values {
  kind: string;
  wave: number; // nm
  angle: number; // degrees
}

/** Screen colours for wavelengths in nm, light enough to read on the dark stage. */
const HUES: [number, number[]][] = [[400, [167, 120, 250]], [450, [90, 125, 255]], [490, [56, 208, 240]], [530, [74, 222, 128]], [580, [253, 224, 71]], [610, [251, 146, 60]], [650, [248, 80, 80]], [700, [215, 55, 55]]];
const waveColor = (nm: number) => {
  const k = Math.max(1, HUES.findIndex(([edge]) => nm <= edge));
  const [[from, a], [to, b]] = [HUES[k - 1], HUES[k]];
  return `#${a.map((part, i) => Math.round(part + ((b[i] - part) * (nm - from)) / (to - from)).toString(16).padStart(2, '0')).join('')}`;
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 142, scale: 1, yaw: 0.3, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Berkas cahaya mengenai kumpulan molekul atau tetes air dan terhambur ke berbagai arah', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'air', wave: 450, angle: 90 };
  let time = 0;

  const draw = (): Readout => {
    const air = v.kind === 'air';
    const strength = scatterStrength(v.kind, v.wave);
    const color = waveColor(v.wave);
    const polar = skyPolarisation(v.angle);
    const pattern = (angle: number) => { const c = Math.cos(angle); return air ? (1 + c * c) / 2 : (1 - 0.6 ** 2) ** 1.5 / (1 + 0.6 ** 2 - 1.2 * c) ** 1.5 / 8; };

    kit.clear();
    view.face([[-98, -20, -72], [98, -20, -72], [98, -20, 72], [-98, -20, 72]], '#1e293b', { opacity: 0.6, bias: -500 });
    view.box([-94, 0, 0], [12, 16, 16], '#475569', { bias: -100 });
    view.line([[-88, 0, 0], [0, 0, 0]], color, 7, { opacity: 0.75, bias: -50 });
    view.line([[0, 0, 0], [96, 0, 0]], color, Math.max(2, 7 - strength * 1.3), { opacity: 0.6, bias: -50 });
    const shape = Array.from({ length: 61 }, (_, i): Vec3 => { const a = (i * Math.PI) / 30; const r = 50 * pattern(a); return [r * Math.cos(a), 0, r * Math.sin(a)]; });
    view.face(shape, color, { opacity: 0.22, bias: -80 });
    view.line(shape, color, 1.6, { bias: -40 });
    for (let i = 0; i < 16; i += 1) {
      const p: Vec3 = [(scatter(i, 1) - 0.5) * 30, (scatter(i, 2) - 0.5) * 22, (scatter(i, 3) - 0.5) * 24];
      if (air) for (const side of [-1.6, 1.6]) view.ball([p[0] + side, p[1], p[2]], 2, '#cbd5e1', { bias: 20 });
      else if (i < 7) view.ball(p, 7, '#bae6fd', { opacity: 0.75, bias: 20 });
    }
    const many = Math.round(Math.min(46, 13 * strength));
    for (let i = 0; i < many; i += 1) {
      const part = (i / many + time * 0.4) % 1;
      // pick a direction that follows the pattern
      let angle = 0;
      for (let k = 0; k < 12; k += 1) { angle = 2 * Math.PI * scatter(i, 10 + k); if (scatter(i, 30 + k) < pattern(angle) / pattern(0)) break; }
      const r = 10 + 66 * part;
      view.ball([r * Math.cos(angle), (scatter(i, 5) - 0.5) * 18 * part, r * Math.sin(angle)], 2.1, color, { opacity: 1 - 0.7 * part, bias: 60 });
    }
    for (let i = 0; i < 6; i += 1) view.ball([-88 + 80 * ((i / 6 + time * 0.6) % 1), 0, 0], 2.6, color, { bias: 50 });
    const at = (v.angle * Math.PI) / 180;
    const eye: Vec3 = [70 * Math.cos(at), 0, 70 * Math.sin(at)];
    view.line([[0, 0, 0], eye], '#f8fafc', 1, { dash: '4 3', bias: 70 });
    view.ball(eye, 7, '#ffffff', { bias: 80 });
    view.ball([eye[0] * 0.95, 1, eye[2] * 0.95], 3, '#0f172a', { bias: 90 });
    view.label(eye, 'k-text', `${formatNumber(v.angle, 0)}°`, { dy: 20 });
    view.paint(kit.layer);

    const X = (nm: number) => 276 + ((nm - 400) / 300) * 108;
    const Y = (value: number) => 196 - (value / 4) * 130;
    kit.text(256, 54, 'hamburan (550 nm = 1)', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const value of [2, 4]) kit.text(271, Y(value) + 3.5, String(value), 'k-muted', 'end');
    for (const nm of [400, 500, 600, 700]) kit.text(X(nm), 210, String(nm), 'k-muted', 'middle');
    kit.text(330, 224, 'panjang gelombang (nm)', 'k-muted', 'middle');
    for (const id of ['air', 'drop']) kit.path(`M ${Array.from({ length: 31 }, (_, i) => 400 + i * 10).map((nm) => `${X(nm).toFixed(1)} ${Y(scatterStrength(id, nm)).toFixed(1)}`).join(' L ')}`, id === v.kind ? '#f8fafc' : COLORS.muted, id === v.kind ? 2.4 : 1.2);
    kit.circle(X(v.wave), Y(strength), 5, color, '#f8fafc');

    kit.text(12, 18, air ? 'Molekul udara' : 'Tetes air di awan', 'k-strong');
    kit.text(388, 18, `cahaya ${formatNumber(v.wave, 0)} nm`, 'k-strong', 'end', color);
    kit.text(12, 34, `${formatNumber(strength, 2)} kali hamburan cahaya hijau`, 'k-text');
    kit.text(200, 272, air ? 'Molekul jauh lebih kecil daripada gelombang: biru menang' : 'Tetes sebesar gelombang atau lebih: semua warna, jadi putih', 'k-strong', 'middle', air ? COLORS.blue : '#f8fafc');
    kit.text(200, 288, 'Bentuk terang di tengah: kuatnya hamburan ke tiap arah.', 'k-muted', 'middle');
    return {
      formulaHtml: air ? `(550 / ${formatNumber(v.wave, 0)})<sup>4</sup> = <b>${formatNumber(strength, 2)}</b> kali cahaya hijau` : 'tetes awan: kuatnya hampir <b>sama untuk semua warna</b>',
      items: [
        { label: 'Biru 450 nm dibanding merah 650 nm', value: formatNumber(scatterStrength(v.kind, 450) / scatterStrength(v.kind, 650), 1), unit: 'kali' },
        { label: 'Cahaya terpolarisasi ke arah mata', value: air ? formatNumber(100 * polar, 0) : 'tidak dihitung', unit: air ? '%' : '' },
      ],
      note: air ? 'Rumus Rayleigh untuk partikel yang jauh lebih kecil daripada panjang gelombang. Di langit asli polarisasinya lebih kecil dari 100% karena cahaya bisa terhambur berkali-kali.' : 'Hamburan Mie. Bentuk hamburan yang condong ke depan adalah contoh, bukan hitungan untuk satu ukuran tetes.',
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
