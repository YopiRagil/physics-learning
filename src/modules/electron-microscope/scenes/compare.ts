// Dasar level: the same specimen seen with light and with electrons. The wavelength decides how much detail survives.
import { LIGHT_APERTURE, picture, rayleigh, SPECIMENS, type Shape } from '../../../core/physics/electron-microscope';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, hash, photo, stage } from './view';

interface Values {
  probe: string;
  shape: Shape;
  wavelength: number; // nm
}

const PLAY = 5;
const N = 30;
const BOX = { x: 262, y: 56, size: 126 };
const FLOOR = -62;

/** nm as text with a sensible unit. */
const length = (nm: number) => (nm >= 1000 ? `${formatNumber(nm / 1000, nm % 1000 === 0 ? 0 : 1)} µm` : `${formatNumber(nm, nm < 1 ? 2 : nm < 10 ? 1 : 0)} nm`);

function model(view: View3d, shape: Shape): void {
  const y = FLOOR + 4;
  if (shape === 'hair') {
    const r = 15;
    const ring = (a: number, z: number): Vec3 => [r * Math.cos(a), y + r + r * Math.sin(a), z];
    for (let i = 0; i < 16; i += 1) {
      const [a, b] = [(i * Math.PI) / 8, ((i + 1) * Math.PI) / 8];
      const tone = Math.round(70 + 50 * Math.max(0, Math.sin(a)));
      view.face([ring(a, -40), ring(b, -40), ring(b, 40), ring(a, 40)], `rgb(${tone + 40},${tone},${Math.round(tone * 0.6)})`);
    }
    view.face(Array.from({ length: 16 }, (_, i) => ring((i * Math.PI) / 8, 40)), '#a16207', { bias: 20 });
  } else if (shape === 'cell') {
    view.cylinder([0, y, 0], 32, 9, '#dc2626');
    const rim = (r: number): Vec3[] => Array.from({ length: 24 }, (_, i): Vec3 => [r * Math.cos((i * Math.PI) / 12), y + 9.2, r * Math.sin((i * Math.PI) / 12)]);
    view.face(rim(17), '#991b1b', { bias: 60 });
  } else if (shape === 'bacterium') {
    for (let i = 0; i <= 10; i += 1) view.ball([-20 + i * 4, y + 12, 0], 12, '#22c55e', { bias: i * 0.1 });
    view.line(Array.from({ length: 12 }, (_, i): Vec3 => [32 + i * 2, y + 12 + 3 * Math.sin(i), 0]), '#86efac', 2);
  } else if (shape === 'virus') {
    const c: Vec3 = [0, y + 24, 0];
    view.ball(c, 17, '#a855f7');
    for (let i = 0; i < 26; i += 1) {
      const up = 1 - (2 * (i + 0.5)) / 26;
      const a = i * 2.39996;
      const flat = Math.sqrt(1 - up * up);
      const dir: Vec3 = [flat * Math.cos(a), up, flat * Math.sin(a)];
      const at = (r: number): Vec3 => [c[0] + dir[0] * r, c[1] + dir[1] * r, c[2] + dir[2] * r];
      view.line([at(16), at(22)], '#d8b4fe', 1.5);
      view.ball(at(23), 2.4, '#e9d5ff');
    }
  } else {
    for (let row = -2; row <= 2; row += 1) {
      for (let col = -2; col <= 2; col += 1) view.ball([col * 15 + (Math.abs(row) % 2) * 7.5, y + 7.5, row * 13], 7.4, '#eab308');
    }
  }
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 120, cy: 156, scale: 1, yaw: 0.5, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Mikroskop yang menyinari benda kecil dengan cahaya atau elektron, dan gambar yang dihasilkannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.9, pitch: [0.15, 1] });
  let v: Values = { probe: 'light', shape: 'virus', wavelength: 550 };
  let played: number | null = null;
  let image: number[] = [];

  const find = () => (v.probe === 'light' ? rayleigh(v.wavelength, LIGHT_APERTURE) : SPECIMENS[v.shape].electron);

  const draw = (): Readout => {
    const time = played ?? 0;
    const light = v.probe === 'light';
    const thing = SPECIMENS[v.shape];
    const smallest = find();
    const ratio = thing.size / smallest;

    kit.clear();
    view.box([0, FLOOR - 4, 0], [112, 8, 96], COLORS.plate, { bias: -300 });
    model(view, v.shape);
    // the tube with its source and lens
    const color = light ? COLORS.light : COLORS.electron;
    view.cylinder([0, 78, 0], 15, 14, COLORS.iron, { bias: 100 });
    view.label([0, 92, 0], 'k-text', light ? 'lampu' : 'penembak elektron', { dy: -10 });
    const ring = (r: number, y: number): Vec3[] => Array.from({ length: 25 }, (_, i): Vec3 => [r * Math.cos((i * Math.PI) / 12), y, r * Math.sin((i * Math.PI) / 12)]);
    if (light) view.face(ring(26, 34), '#bae6fd', { opacity: 0.45, stroke: '#e0f2fe' });
    else {
      view.line(ring(26, 38), COLORS.copper, 5);
      view.line(ring(26, 30), COLORS.copper, 5);
    }
    view.label([26, 34, 0], 'k-muted', light ? 'lensa kaca' : 'lensa magnet', { dx: 6, dy: 4, anchor: 'start' });
    const wide = (y: number) => (y > 34 ? 8 + ((78 - y) / 44) * 12 : 20 - ((34 - y) / 72) * 8);
    if (light) {
      for (let i = 0; i < 9; i += 1) {
        const y = 76 - ((i * 12.5 + time * 26) % 112);
        view.line(ring(wide(y), y), color, 2, { opacity: 0.8 });
      }
    } else {
      for (let i = 0; i < 30; i += 1) {
        const y = 76 - ((hash(i) * 112 + time * 60) % 112);
        const r = wide(y) * Math.sqrt(hash(i + 50));
        const a = hash(i + 99) * 2 * Math.PI;
        view.ball([r * Math.cos(a), y, r * Math.sin(a)], 2.1, color);
      }
    }
    view.label([0, FLOOR, 48], 'k-text', thing.name.toLowerCase(), { dy: 20 });
    view.paint(kit.layer);

    const part = played === null ? 1 : Math.min(1, time / (PLAY - 0.5));
    photo(kit, BOX, image, N, (i) => hash(i + 7) <= part);
    kit.text(388, 48, 'gambar di layar', 'k-muted', 'end');
    kit.text(325, 200, `lebar gambar ${length(thing.field)}`, 'k-text', 'middle');
    kit.text(325, 216, light ? 'mikroskop cahaya' : `mikroskop elektron ${thing.kind}`, 'k-muted', 'middle');
    if (!light) kit.text(325, 232, 'elektron: hitam putih', 'k-muted', 'middle');

    const [word, tint] = ratio < 1 ? ['bentuknya hilang', COLORS.blur] : ratio < 1.8 ? ['baru terpisah', COLORS.warn] : ratio < 10 ? ['bentuk terlihat, kabur', COLORS.warn] : ['terlihat jelas', COLORS.good];
    const status = ratio < 1 ? 'Gelombangnya terlalu panjang: rinciannya hilang' : ratio < 1.8 ? 'Atom yang bersebelahan baru saja bisa dibedakan' : ratio < 10 ? 'Bentuk besarnya terlihat, rincian kecilnya hilang' : 'Bendanya jauh lebih besar daripada batas kaburnya';
    kit.text(12, 18, `${v.shape === 'atoms' ? 'Jarak antaratom' : thing.name} ${length(thing.size)}`, 'k-strong');
    kit.text(388, 18, word, 'k-strong', 'end', tint);
    kit.text(12, 34, `rincian terkecil yang tampak ${length(smallest)}`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tint);
    kit.text(200, 288, 'Benda dan gelombang di kiri tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: light ? `rincian terkecil = 0,61 λ / 1,4 = <b>${length(smallest)}</b>` : `rincian terkecil, mikroskop elektron ${thing.kind} = <b>${length(smallest)}</b>`,
      items: [
        { label: v.shape === 'atoms' ? 'Jarak antaratom' : 'Ukuran benda', value: length(thing.size).split(' ')[0], unit: length(thing.size).split(' ')[1] },
        { label: 'Ukuran benda dibagi rincian terkecil', value: formatNumber(ratio, ratio < 10 ? ratio < 0.1 ? 4 : 2 : 0), unit: 'kali' },
      ],
      note: 'Bentuk benda hanya contoh. Nilai 1 nm (pemindai) dan 0,2 nm (tembus) adalah kemampuan khas alat yang baik, bukan hasil hitungan panjang gelombang saja.',
      done: played !== null && played >= PLAY,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      image = picture(v.shape, find(), N);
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
