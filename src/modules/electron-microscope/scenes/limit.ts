// Lanjut level: the aperture that balances diffraction against spherical aberration, and a scanning microscope where tilted
// faces give off more secondary electrons.
import { bestAngle, blur, electronWavelength, secondaryYield, SPECIMENS } from '../../../core/physics/electron-microscope';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, hash, photo, stage } from './view';

interface Values {
  mode: string;
  voltage: number; // kV
  cs: number; // mm
  alpha: number; // mrad
  tilt: number; // degrees
}

const PLAY = 6;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const TOP = 1.5; // nm, height of the graph
const ATOMS = SPECIMENS.atoms.size;

// scanning: a hill with a flat top and four equal slopes
const N = 26;
const BOX = { x: 262, y: 56, size: 126 };
const FIELD = 45; // half width of the scanned square
const BASE = 31;
const CAP = 13;
const FLOOR = -62;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.5, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Lensa elektron dengan bukaan yang bisa diatur, atau berkas yang memindai permukaan, serta hasilnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.1, 1.1] });
  let v: Values = { mode: 'limit', voltage: 100, cs: 1, alpha: 6, tilt: 50 };
  let played: number | null = null;

  const drawLimit = (time: number): Readout => {
    const wavelength = electronWavelength(v.voltage * 1000);
    const cs = v.cs / 1000;
    const find = (mrad: number) => blur(wavelength, cs, mrad / 1000);
    const now = find(v.alpha);
    const best = bestAngle(wavelength, cs) * 1000;
    const least = find(best).total;
    const nm = (value: number) => formatNumber(value * 1e9, 2);
    const apart = now.total * 1e9 < ATOMS;

    const [from, lens, screen] = [-98, -14, 84];
    const high = 8 + v.alpha * 1.7; // drawn beam radius in the lens
    const size = (value: number) => Math.min(36, value * 1e9 * 20);
    const ring = (x: number, r: number): Vec3[] => Array.from({ length: 29 }, (_, i): Vec3 => [x, r * Math.cos((i * Math.PI) / 14), r * Math.sin((i * Math.PI) / 14)]);
    view.ball([from, 0, 0], 5, '#eab308', { bias: 5 });
    view.label([from, 0, 0], 'k-text', 'titik', { dy: 18 });
    for (const x of [lens - 5, lens, lens + 5]) view.line(ring(x, 52), COLORS.copper, 4.5);
    view.label([lens, 52, 0], 'k-text', 'lensa', { dy: -9 });
    // aperture: a plate with a hole as wide as the beam
    const plate = ring(lens - 24, 46);
    const hole = ring(lens - 24, high + 1.5);
    for (let i = 0; i < 28; i += 1) view.face([plate[i], plate[i + 1], hole[i + 1], hole[i]], '#334155', { opacity: 0.75 });
    view.label([lens - 24, -46, 0], 'k-text', 'bukaan', { dy: 13 });
    view.face(ring(screen, 40), '#1e293b', { opacity: 0.9, stroke: '#64748b', bias: -40 });
    view.face(ring(screen - 0.5, Math.max(1.5, size(now.diffraction))), COLORS.electron, { opacity: 0.55, bias: 0 });
    view.label([screen, 40, 0], 'k-text', 'bayangan', { dy: -10 });
    for (const q of [0.4, 0.7, 1]) {
      const miss = size(cs * (q * v.alpha * 1e-3) ** 3); // where this ring of rays lands on the far side
      for (let k = 0; k < 8; k += 1) {
        const a = ((k + q) / 8) * 2 * Math.PI;
        const p = (x: number, r: number): Vec3 => [x, r * Math.cos(a), r * Math.sin(a)];
        view.line([p(from, 0), p(lens, high * q), p(screen, -miss)], q === 1 ? COLORS.warn : COLORS.electron, 0.9, { opacity: 0.6 });
        view.ball(p(screen, -miss), 1.8, COLORS.warn, { bias: 30 });
        const s = (hash(k + q * 10) + time * 0.4) % 1;
        const x = from + (screen - from) * s;
        const r = x < lens ? (high * q * (x - from)) / (lens - from) : high * q + ((-miss - high * q) * (x - lens)) / (screen - lens);
        view.ball(p(x, r), 2, COLORS.electron, { bias: 2 });
      }
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 20, TOP, 'sudut bukaan α (mrad)', 'kabur (nm)');
    const curve = (pick: (b: ReturnType<typeof find>) => number, color: string, width: number) => {
      const pts: string[] = [];
      for (let mrad = 0.4; mrad <= 20; mrad += 0.1) {
        const value = pick(find(mrad)) * 1e9;
        if (value <= TOP) pts.push(`${X(mrad).toFixed(1)} ${Y(value).toFixed(1)}`);
      }
      if (pts.length > 1) kit.path(`M ${pts.join(' L ')}`, color, width);
    };
    curve((b) => b.diffraction, COLORS.electron, 1.4);
    curve((b) => b.aberration, COLORS.warn, 1.4);
    curve((b) => b.total, '#ffffff', 2.2);
    kit.circle(X(best), Y(least * 1e9), 6, 'none', COLORS.good);
    const off = now.total * 1e9 > TOP;
    kit.circle(X(v.alpha), off ? Y(TOP) : Y(now.total * 1e9), 4, off ? 'none' : '#ffffff', off ? '#ffffff' : '#0f172a');
    kit.text(262, 240, 'difraksi', 'k-text', 'start', COLORS.electron);
    kit.text(330, 240, 'aberasi', 'k-text', 'middle', COLORS.warn);
    kit.text(388, 240, 'total', 'k-text', 'end');
    if (off) kit.text(388, 254, 'titiknya di luar grafik', 'k-muted', 'end');

    const near = now.total < 1.05 * least;
    const tint = near ? COLORS.good : COLORS.warn;
    kit.text(12, 18, `Rincian terkecil ${nm(now.total)} nm`, 'k-strong');
    kit.text(388, 18, apart ? 'atom emas terpisah' : 'atom emas belum terpisah', 'k-strong', 'end', apart ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `terbaik ${nm(least)} nm pada ${formatNumber(best, 1)} mrad`, 'k-text');
    kit.text(200, 272, near ? 'Mendekati bukaan terbaik untuk lensa ini' : v.alpha < best ? 'Bukaan terlalu sempit: difraksi mengaburkan' : 'Bukaan terlalu lebar: aberasi mengaburkan', 'k-strong', 'middle', tint);
    kit.text(200, 288, 'Sudut dan bercak dilebihkan. Biru: difraksi, jingga: aberasi.', 'k-muted', 'middle');
    return {
      formulaHtml: `d = √[(0,61 λ/α)² + (C<sub>s</sub> α³)²] = √(${nm(now.diffraction)}² + ${nm(now.aberration)}²) = <b>${nm(now.total)} nm</b>`,
      items: [
        { label: 'Panjang gelombang λ', value: formatNumber(wavelength * 1e12, 2), unit: 'pm' },
        { label: 'Bukaan terbaik', value: formatNumber(best, 1), unit: 'mrad' },
        { label: 'Jarak atom emas bertetangga', value: formatNumber(ATOMS, 2), unit: 'nm' },
      ],
      note: 'Jari-jari kabur dihitung pada benda, di bidang bayangan Gauss. Aberasi warna, getaran, dan kontras tidak dihitung.',
      done: played !== null && played >= PLAY,
    };
  };

  const drawScan = (time: number): Readout => {
    const angle = (v.tilt * Math.PI) / 180;
    const slope = secondaryYield(angle);
    const tall = (BASE - CAP) * Math.tan(angle);
    /** Height and yield of the surface under the beam. */
    const surface = (x: number, z: number) => {
      const far = Math.max(Math.abs(x), Math.abs(z));
      if (far >= BASE) return { y: FLOOR, gain: 1 };
      return far <= CAP ? { y: FLOOR + tall, gain: 1 } : { y: FLOOR + ((BASE - far) / (BASE - CAP)) * tall, gain: slope };
    };
    const place = (i: number) => ((i + 0.5) / N) * 2 * FIELD - FIELD;
    const total = N * N;
    const seen = played === null ? total : Math.min(total, Math.floor((time / (PLAY - 0.4)) * total));
    // at rest the beam points at the front slope
    const spot = played === null ? Math.floor(N * 0.74) * N + Math.floor(N / 2) : Math.min(total - 1, seen);
    const [x, z] = [place(spot % N), place(Math.floor(spot / N))];
    const here = surface(x, z);

    view.box([0, FLOOR - 5, 0], [104, 10, 104], COLORS.plate, { bias: -400 });
    const corner = (half: number, k: number, y: number): Vec3 => [half * [1, 1, -1, -1][k % 4], y, half * [1, -1, -1, 1][k % 4]];
    if (tall > 0.5) {
      ['#7c8ba1', '#64748b', '#8896aa', '#9aa8bb'].forEach((fill, k) => view.face([corner(BASE, k, FLOOR), corner(BASE, k + 1, FLOOR), corner(CAP, k + 1, FLOOR + tall), corner(CAP, k, FLOOR + tall)], fill, { bias: -120 }));
      view.face([0, 1, 2, 3].map((k) => corner(CAP, k, FLOOR + tall)), '#cbd5e1', { bias: -60 });
    }
    view.cylinder([0, 66, 0], 24, 22, COLORS.iron, { bias: 200 });
    view.label([-24, 77, 0], 'k-text', 'lensa', { dx: -6, dy: 4, anchor: 'end' });
    view.line([[0, 66, 0], [x, here.y, z]], COLORS.electron, 2.6, { bias: 150 });
    view.ball([x, here.y, z], 2.6, COLORS.electron, { bias: 160 });
    view.box([84, 22, 0], [12, 26, 26], COLORS.gold, { bias: 60 });
    view.label([84, 35, 0], 'k-text', 'detektor', { dy: -14 });
    // secondary electrons fly to the detector; their number follows the yield
    const count = Math.round(4 * here.gain);
    for (let i = 0; i < count; i += 1) {
      const s = 0.12 + 0.88 * ((i / count + time * 1.3) % 1);
      const lift = 26 * Math.sin(Math.PI * s) + 8 * (hash(i) - 0.5);
      view.ball([x + (78 - x) * s, here.y + (22 - here.y) * s + lift * (1 - s), z * (1 - s) + 16 * (hash(i + 20) - 0.5) * s], 2.3, COLORS.second, { bias: 170 });
    }
    view.paint(kit.layer);

    const values = Array.from({ length: total }, (_, i) => surface(place(i % N), place(Math.floor(i / N))).gain / 3);
    photo(kit, BOX, values, N, (i) => i < seen);
    kit.text(388, 48, 'gambar di layar', 'k-muted', 'end');
    kit.text(325, 200, v.tilt === 0 ? 'tidak ada lereng' : `terang lereng ${formatNumber(slope, 2)} kali`, 'k-text', 'middle');
    kit.text(325, 216, v.tilt === 0 ? 'semua sama terang' : 'terang bagian datar', 'k-text', 'middle');

    kit.text(12, 18, `Lereng miring ${formatNumber(v.tilt, 0)}°`, 'k-strong');
    kit.text(388, 18, `elektron sekunder × ${formatNumber(slope, 2)}`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, 'berkas bergerak baris demi baris', 'k-text');
    kit.text(200, 272, v.tilt === 0 ? 'Permukaan rata: tidak ada beda terang' : slope < 1.1 ? 'Lerengnya landai: beda terangnya hampir tak terlihat' : 'Lereng lebih terang, puncak datar sama dengan lantai', 'k-strong', 'middle', slope < 1.1 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Biru: berkas. Hijau: elektron sekunder, jumlahnya diringkas.', 'k-muted', 'middle');
    return {
      formulaHtml: `terang lereng / terang datar = 1 / cos θ = 1 / cos ${formatNumber(v.tilt, 0)}° = <b>${formatNumber(slope, 2)}</b>`,
      items: [
        { label: 'Kemiringan lereng θ', value: formatNumber(v.tilt, 0), unit: '°' },
        { label: 'Titik pada gambar ini', value: formatNumber(total, 0), unit: 'titik' },
      ],
      note: 'Hukum 1/cos θ hanya pendekatan. Letak detektor, tepi yang tajam, dan jenis bahannya tidak dihitung.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.mode === 'scan' ? drawScan(played ?? 0) : drawLimit(played ?? 0);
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
