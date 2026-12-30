// Lanjut level: neutrinos that change type on the way from a reactor, through the Earth from the air, and out of the Sun.
import { AIR_MIX, airPath, BIRTH_KM, depth, EARTH_KM, firstDip, halfPhase, solarSurvive, SUN_MIX, survive } from '../../../core/physics/neutrino';
import { formatNumber } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, disc, fraction, GRAPH, hash, mix, percent, runner, stage, texts } from './view';

interface Values {
  topic: 'reactor' | 'air' | 'sun';
  distance: number; // km
  energy: number; // MeV
  spread: number; // %
  angle: number; // degrees from straight above
  airEnergy: number; // GeV
  sunEnergy: number; // MeV
}

const END = 10; // s
const AIR_SPREAD = 0.2;
const FIRST: Values = { topic: 'reactor', distance: 65, energy: 4, spread: 0, angle: 180, airEnergy: 25, sunEnergy: 10 };
const span = (from: number, to: number, count: number) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
/** Colour for the chance to be found with the first type. */
const tint = (p: number) => mix(COLORS.other, COLORS.electron, p);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Neutrino berganti jenis di perjalanan dari reaktor, udara, atau Matahari ke detektor', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.4, pitch: [0.1, 0.8] });
  const key = (y: number, first: string, second: string) => {
    kit.text(332, y, `biru: ${first}`, 'k-muted', 'middle', COLORS.electron);
    kit.text(332, y + 13, `jingga: ${second}`, 'k-muted', 'middle', COLORS.other);
  };

  const reactor = (v: Values, time: number): Readout => {
    const [GeV, s] = [v.energy / 1000, v.spread / 100];
    const chance = (km: number) => survive(SUN_MIX, km, GeV, s);
    const p = chance(v.distance);
    view.box([0, -42, 0], [220, 6, 60], '#334155', { bias: -300 });
    view.cylinder([-88, -39, 0], 15, 34, '#94a3b8', { bias: -20 });
    view.box([90, -24, 0], [22, 30, 30], '#475569', { bias: -20 });
    for (let k = 0; k < 16; k += 1) {
      const u = fraction(time / 5 + k / 16);
      view.ball([-72 + 150 * u, -20 + (hash(k + 3) - 0.5) * 16, (hash(k + 30) - 0.5) * 22], 4, tint(chance(v.distance * u)), { bias: 100 });
    }
    view.label([-88, -39, 0], 'k-muted', 'reaktor', { dy: 28 });
    view.label([90, -39, 0], 'k-muted', 'detektor', { dy: 28 });
    view.paint(kit.layer);
    // the two mass waves as two hands of a clock, for one energy
    const u = clamp(time / (END - 1));
    const phase = 2 * halfPhase(SUN_MIX, v.distance * u, GeV);
    const [cx, cy, r] = [46, 78, 17];
    kit.circle(cx, cy, r + 2, 'none', '#475569');
    kit.line(cx, cy, cx, cy - r, '#f8fafc', 2);
    kit.line(cx, cy, cx + r * Math.sin(phase), cy - r * Math.cos(phase), '#f472b6', 2);
    kit.text(72, 70, 'dua gelombang massa', 'k-muted');
    kit.text(72, 83, `di km ${formatNumber(v.distance * u, 0)}: beda ${formatNumber(phase / Math.PI / 2, 2)} putaran`, 'k-muted', 'start', '#f472b6');

    const { X, Y } = axes(kit, GRAPH, 300, 100, 'jarak (km)', 'tetap jenis elektron (%)');
    kit.path(curve(span(0, 300, 150).map((km) => [X(km), Y(100 * chance(km))])), COLORS.electron, 2);
    kit.circle(X(v.distance), Y(100 * p), 4, '#ffffff', '#0f172a');
    key(240, 'jenis elektron', 'jenis lain');
    const flat = Math.abs(p - (1 - depth(SUN_MIX) / 2)) < 0.03 && v.spread > 0 && Math.exp(-((2 * halfPhase(SUN_MIX, v.distance, GeV) * s) ** 2) / 2) < 0.2;
    const status = flat ? 'Energi beragam: naik turunnya saling menghapus' : p < 0.25 ? 'Kebanyakan sedang tampak sebagai jenis lain' : p > 0.9 ? 'Hampir semua tampak seperti saat berangkat' : 'Sebagian tampak sebagai jenis lain';
    texts(kit, `Reaktor sejauh ${v.distance} km`, `tetap ${percent(p)}`, `antineutrino ${formatNumber(v.energy, 1)} MeV${v.spread ? `, sebaran energi ${v.spread}%` : ', satu energi'}`, status, 'Warna bola: peluang jenisnya, bukan warna sungguhan.', !flat && p >= 0.25, COLORS.electron);
    return {
      formulaHtml: `P = 1 − sin²2θ sin²(1,267 Δm² L/E) = <b>${percent(p)}</b>${v.spread ? ' (dirata-ratakan)' : ''}`,
      items: [
        { label: 'L/E', value: formatNumber(v.distance / v.energy, 1), unit: 'km/MeV' },
        { label: 'Titik terendah pertama', value: formatNumber(firstDip(SUN_MIX, GeV), 0), unit: 'km' },
        { label: 'Paling sedikit yang tetap', value: percent(1 - depth(SUN_MIX)) },
      ],
      note: 'Hitungan dua jenis dengan sin²2θ = 0,851 dan Δm² = 7,49 × 10⁻⁵ eV². Riak kecil yang cepat dari sudut campur ketiga diabaikan. Yang tampak sebagai jenis lain tidak tertangkap detektor reaktor.',
    };
  };

  const R = 50;
  const air = (v: Values, time: number): Readout => {
    const length = airPath(v.angle);
    const chance = (km: number) => survive(AIR_MIX, km, v.airEnergy, AIR_SPREAD);
    const p = chance(length);
    const c: Vec3 = [0, -4, 0];
    const a = (v.angle * Math.PI) / 180;
    const drawn = (km: number) => (km / EARTH_KM) * R;
    // the height of birth is drawn larger than it is, so the shortest paths stay visible
    const far = Math.max(drawn(length), 22);
    const place = (u: number): Vec3 => [c[0] + Math.sin(a) * far * u, c[1] + R + 3 + Math.cos(a) * far * u, 0];
    disc(view, camera, c, R, COLORS.earth, 0.42, -200);
    view.line([place(0), place(1)], '#94a3b8', 1, { dash: '3 3', bias: 40 });
    view.box([c[0], c[1] + R + 1, 0], [14, 9, 14], '#cbd5e1', { bias: 60 });
    const n = far < 40 ? 4 : 11;
    for (let k = 0; k < n; k += 1) { const u = fraction(time / 5 + k / n); view.ball(place(1 - u), 4, tint(chance(length * u)), { bias: 120 }); }
    view.label([c[0], c[1] + R + 8, 0], 'k-text', 'detektor', { dx: v.angle < 60 ? -40 : 0, dy: -8 });
    view.label([c[0], c[1] - R, 0], 'k-muted', 'Bumi', { dy: 18 });
    view.paint(kit.layer);
    const { X, Y } = axes(kit, GRAPH, 180, 100, 'arah datang (°)', 'tetap jenis muon (%)');
    kit.path(curve([...span(0, 85, 17), ...span(86, 110, 100), ...span(111, 180, 69)].map((q) => [X(q), Y(100 * chance(airPath(q)))])), COLORS.electron, 2);
    kit.circle(X(v.angle), Y(100 * p), 4, '#ffffff', '#0f172a');
    key(240, 'jenis muon', 'jenis tau');
    const status = p > 0.9 ? 'Jalannya terlalu pendek untuk berganti jenis' : p < 0.25 ? 'Kebanyakan sudah tampak sebagai jenis tau' : p > 0.45 && p < 0.55 ? 'Kira-kira separuh hilang dari hitungan muon' : 'Sebagian sudah tampak sebagai jenis tau';
    texts(kit, v.angle === 0 ? 'Datang tepat dari atas' : v.angle === 180 ? 'Datang tepat dari bawah' : `Datang ${v.angle}° dari arah atas`, `tetap ${percent(p)}`, `jalan ${formatNumber(length, 0)} km, energi ${v.airEnergy} GeV`, status, 'Lahir 15 km di atas tanah (tinggi itu dilebihkan di gambar).', p > 0.25, COLORS.electron);
    return {
      formulaHtml: `P = 1 − sin²2θ sin²(1,267 Δm² L/E), dirata-ratakan = <b>${percent(p)}</b>`,
      items: [
        { label: 'L/E', value: formatNumber(length / v.airEnergy, 1), unit: 'km/GeV' },
        { label: 'Titik terendah pertama untuk energi ini', value: formatNumber(firstDip(AIR_MIX, v.airEnergy), 0), unit: 'km' },
      ],
      note: `Hitungan dua jenis, sin²2θ = 0,996 dan Δm² = 2,5 × 10⁻³ eV², dengan sebaran energi 20% (contoh). Neutrino dianggap lahir ${BIRTH_KM} km di atas tanah. Pengaruh materi Bumi diabaikan.`,
    };
  };

  const COUNT = 25;
  const sun = (v: Values, time: number): Readout => {
    const p = solarSurvive(v.sunEnergy);
    const whole = Math.round(p * COUNT);
    let [blue, all] = [0, 0];
    disc(view, camera, [-66, 0, 0], 42, COLORS.sun, 0.45, -200);
    disc(view, camera, [-66, 0, 0], 12, '#fef3c7', 0.8, -150);
    litBall(view, camera, [96, 0, 0], 13, [-1, 0, 0], COLORS.earth);
    for (let k = 0; k < COUNT; k += 1) {
      const u = (time - k * 0.24) / 4;
      if (u < 0) continue;
      const stays = (k * 7) % COUNT < whole;
      if (u >= 1) { all += 1; if (stays) blue += 1; continue; }
      const x = -66 + 160 * u;
      const change = clamp((x + 56) / 34); // the mixture settles while leaving the Sun
      const close = 1 - clamp((u - 0.7) / 0.3) * 0.6;
      view.ball([x, (hash(k + 3) - 0.5) * 34 * close, (hash(k + 30) - 0.5) * 34 * close], 4, tint(1 - change * (1 - p)), { bias: 120 });
    }
    view.label([-66, -42, 0], 'k-muted', 'Matahari', { dy: 18 });
    view.label([96, -13, 0], 'k-muted', 'Bumi', { dy: 18 });
    view.paint(kit.layer);
    kit.text(122, 240, all ? `tiba: ${blue} jenis elektron, ${all - blue} jenis lain` : 'belum ada yang tiba', 'k-text', 'middle');
    const { X, Y } = axes(kit, GRAPH, 15, 100, 'energi neutrino (MeV)', 'tetap jenis elektron (%)');
    kit.path(curve(span(0.1, 15, 75).map((E) => [X(E), Y(100 * solarSurvive(E))])), COLORS.electron, 2);
    kit.circle(X(v.sunEnergy), Y(100 * p), 4, '#ffffff', '#0f172a');
    key(240, 'jenis elektron', 'jenis lain');
    const status = Math.abs(p - 0.5) < 0.01 ? 'Kira-kira separuh tetap jenis elektron' : p > 0.5 ? 'Sedikit lebih dari separuh tetap jenis elektron' : p > 0.37 ? 'Kurang dari separuh tetap jenis elektron' : 'Hanya sekitar sepertiga yang tetap jenis elektron';
    texts(kit, 'Neutrino Matahari yang "hilang"', `tetap ${percent(p)}`, `lahir di inti sebagai jenis elektron, ${formatNumber(v.sunEnergy, 1)} MeV`, status, 'Jarak tidak sebanding. Warna bola: peluang jenisnya.', p > 0.4, COLORS.electron);
    return {
      formulaHtml: `P = ½ (1 + cos 2θ cos 2θ<sub>inti</sub>) = <b>${percent(p)}</b>`,
      items: [
        { label: 'Batas energi rendah, 1 − ½ sin²2θ', value: percent(1 - depth(SUN_MIX) / 2) },
        { label: 'Batas energi tinggi, sin²θ', value: percent(SUN_MIX.sin2) },
      ],
      note: 'Hitungan dua jenis dengan perubahan perlahan di dalam Matahari. Semua neutrino dianggap lahir di pusat, dengan 100 mol elektron tiap cm³ (nilai contoh). Sudut campur ketiga diabaikan.',
    };
  };

  const { scene, redraw } = runner(FIRST, 7, END, (v, time) => {
    kit.clear();
    return v.topic === 'reactor' ? reactor(v, time) : v.topic === 'air' ? air(v, time) : sun(v, time);
  }, orbit.reset, kit.destroy);
  return scene;
}
