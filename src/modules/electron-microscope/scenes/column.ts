// Menengah level: a voltage gives the electrons their wavelength, and the current in a coil decides where they meet.
import { COIL, electronBeta, electronWavelength, magneticLens } from '../../../core/physics/electron-microscope';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, hash, stage } from './view';

interface Values {
  voltage: number; // kV
  current: number; // A
  inside: string;
}

const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const GUN = 92;
const LENS = 16; // middle of the coil
const HALF = 12;
const SAMPLE = -76;
const WIDE = 15; // drawn radius of the beam
const EDGE = 38; // drawn radius of the sample holder
const RAYS = 10;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 152, scale: 1, yaw: 0.4, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Kolom mikroskop elektron: penembak elektron, kumparan lensa magnet, dan sampel, serta grafik panjang gelombang', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.1, 0.9] });
  let v: Values = { voltage: 100, current: 0.9, inside: 'vacuum' };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const lens = magneticLens(v.voltage * 1000, v.current);
    const wavelength = electronWavelength(v.voltage * 1000) * 1e12;
    const beta = electronBeta(v.voltage * 1000);
    const vacuum = v.inside === 'vacuum';
    const sharp = lens.spot < 0.1 * COIL.beam;
    const early = lens.focal < COIL.sample;

    /** Place of an electron on ray `k` at height y. */
    const at = (k: number, y: number): Vec3 => {
      const start = (k / RAYS) * 2 * Math.PI;
      const inLens = Math.min(1, Math.max(0, (LENS + HALF - y) / (2 * HALF)));
      const angle = start + lens.turn * inLens;
      const below = Math.max(0, LENS - y) / (LENS - SAMPLE); // 0 at the lens, 1 at the sample
      const r = WIDE * (1 - (below * COIL.sample) / lens.focal);
      if (vacuum) return [r * Math.cos(angle), y, r * Math.sin(angle)];
      const s = (GUN - y) / 60;
      const wander = 26 * s ** 1.5;
      const step = Math.floor(s * 7);
      const f = s * 7 - step;
      const mix = (n: number) => (hash(k * 31 + step * 7 + n) - 0.5) * (1 - f) + (hash(k * 31 + (step + 1) * 7 + n) - 0.5) * f;
      return [WIDE * Math.cos(start) + 2 * wander * mix(1), y, WIDE * Math.sin(start) + 2 * wander * mix(3)];
    };
    // where the electron stops: on the sample, on the wall when the beam has spread too far, or somewhere in the air
    const wall = LENS - (1 + EDGE / WIDE) * (lens.focal / COIL.sample) * (LENS - SAMPLE);
    const end = (k: number) => (vacuum ? Math.max(SAMPLE, wall) : GUN - 70 - 70 * hash(k + 3));

    kit.clear();
    view.cylinder([0, SAMPLE - 8, 0], 40, 6, COLORS.plate, { bias: -300, top: '#1e293b' });
    view.cylinder([0, GUN, 0], 17, 12, COLORS.iron, { bias: 200 });
    view.label([-17, GUN + 6, 0], 'k-text', 'penembak', { dx: -6, dy: 4, anchor: 'end' });
    // the coil: windings around the beam, the near half drawn in front
    const steps = 32;
    for (let row = 0; row < 4; row += 1) {
      const y = LENS - 9 + row * 6;
      for (let i = 0; i < steps; i += 1) {
        const p = (a: number): Vec3 => [36 * Math.cos(a), y, 36 * Math.sin(a)];
        view.line([p((i / steps) * 2 * Math.PI), p(((i + 1) / steps) * 2 * Math.PI)], COLORS.copper, 4.5, { opacity: 0.85 });
      }
    }
    view.label([38, LENS, 0], 'k-text', 'kumparan', { dx: 4, dy: 4, anchor: 'start' });
    for (let k = 0; k < RAYS; k += 1) {
      const low = end(k);
      const path = Array.from({ length: 29 }, (_, i) => at(k, GUN + ((low - GUN) * i) / 28));
      view.line(path, COLORS.electron, 1, { opacity: 0.5 });
      for (let j = 0; j < 4; j += 1) {
        const s = (j / 4 + hash(k) + time * (0.25 + 0.35 * beta)) % 1;
        view.ball(at(k, GUN + (low - GUN) * s), 2.2, COLORS.electron, { bias: 2 });
      }
    }
    if (vacuum) {
      const lands = wall <= SAMPLE;
      const r = Math.min(EDGE, Math.max(1.6, (WIDE * lens.spot) / COIL.beam));
      if (lands) view.face(Array.from({ length: 24 }, (_, i): Vec3 => [r * Math.cos((i * Math.PI) / 12), SAMPLE - 1.5, r * Math.sin((i * Math.PI) / 12)]), sharp ? COLORS.good : COLORS.warn, { opacity: 0.8, bias: -200 });
      const focus = LENS - (lens.focal / COIL.sample) * (LENS - SAMPLE);
      if (focus > SAMPLE + 6) view.label([0, focus, 0], 'k-text', 'fokus', { dx: -44, dy: focus > LENS - 40 ? 14 : 4, anchor: 'end' });
    }
    view.label([0, SAMPLE - 8, 40], 'k-text', 'sampel', { dy: 13 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 200, 10, 'tegangan (kV)', 'panjang gelombang (pm)');
    const pts = Array.from({ length: 93 }, (_, i) => 16 + i * 2).map((kv) => `${X(kv).toFixed(1)} ${Y(electronWavelength(kv * 1000) * 1e12).toFixed(1)}`);
    kit.path(`M ${pts.join(' L ')}`, COLORS.electron, 2);
    kit.circle(X(v.voltage), Y(wavelength), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'cahaya hijau: 550.000 pm', 'k-muted', 'middle');

    const good = vacuum && sharp;
    const tint = good ? COLORS.good : COLORS.warn;
    const status = !vacuum ? 'Elektron menabrak molekul udara dan berkasnya buyar' : sharp ? 'Berkas bertemu tepat di sampel' : early ? 'Arus terlalu besar: berkas bertemu sebelum sampel' : 'Arus terlalu kecil: berkas belum bertemu di sampel';
    const focal = formatNumber(lens.focal * 1000, 1);
    kit.text(12, 18, `λ elektron ${formatNumber(wavelength, 2)} pm`, 'k-strong');
    kit.text(388, 18, !vacuum ? 'tidak ada fokus' : sharp ? 'fokus' : 'belum fokus', 'k-strong', 'end', tint);
    kit.text(12, 34, `laju ${formatNumber(beta * 100, 1)}% laju cahaya`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tint);
    kit.text(200, 288, 'Lebar berkas dilebihkan, gerak elektron sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `λ = h / √(2 m e V*) = <b>${formatNumber(wavelength, 2)} pm</b>, f = 8 m V* / (e B² L) = <b>${focal} mm</b>`,
      items: [
        { label: 'Medan magnet di celah B', value: formatNumber(lens.field, 3), unit: 'T' },
        { label: 'Jarak fokus f (sampel di 40 mm)', value: focal, unit: 'mm' },
        { label: 'Berkas berputar', value: formatNumber((lens.turn * 180) / Math.PI, 0), unit: '°' },
        { label: 'Lebar berkas di sampel', value: vacuum ? formatNumber(lens.spot * 1e6, 0) : 'buyar', unit: vacuum ? 'µm' : '' },
      ],
      note: 'Kumparan contoh: 1.000 lilitan pada inti besi dengan celah 10 mm, dianggap lensa tipis bermedan rata. Lebar berkas mula-mula 400 µm. Bila f lebih pendek daripada celahnya, hasilnya hanya kasar.',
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
