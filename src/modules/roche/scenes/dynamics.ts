// Lanjut level: shear between neighbouring orbits, the 2:1 resonance with Mimas, and a small moon that keeps a gap open.
import { CLEAR, hillRadius, kickSum, meetingShift, meetingTime, MIMAS, MOONLETS, orbitPeriod, pace, SATURN, shear, wake } from '../../../core/physics/roche';
import { formatNumber } from '../../../core/format';
import { niceMax } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { band, chance, circle, COLORS, dot, frame, onPlane, planetBall, plot, stage, steps } from './view';

interface Values {
  topic: 'shear' | 'resonance' | 'gap';
  radius: number; // thousands of km
  spacing: number; // km
  ring: number; // thousands of km
  moon: keyof typeof MOONLETS;
  edge: number; // km from the small moon
}

const END = { shear: 8, resonance: 24, gap: 10 };
const MEET = 2; // s on screen between two meetings with Mimas
const PART = 0.25; // of one turn, shown by the shear film
const MANY = 40; // meetings on the graph
const YEAR = 31557600;
const HALF = 100; // drawn half length of the strip

const three = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : 2);
const wrap = (x: number) => ((((x + HALF) % (2 * HALF)) + 2 * HALF) % (2 * HALF)) - HALF;
const long = (seconds: number) => (seconds >= YEAR ? `${three(seconds / YEAR)} tahun` : `${three(seconds / 86400)} hari`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.15, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Bongkahan cincin yang saling mendahului, dorongan berulang dari Mimas, atau bulan kecil di celah cincin', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.7, pitch: [0.3, 1.4] });
  let v: Values = { topic: 'shear', radius: 117, spacing: 10, ring: 116.9, moon: 'pan', edge: 160 };
  let played: number | null = null;

  const headline = (title: string, right: string, line: string, status: string, tone: string, caption: string) => {
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, right, 'k-strong', 'end', tone);
    kit.text(12, 34, line, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, caption, 'k-muted', 'middle');
  };

  const drawShear = (t: number): Omit<Readout, 'done'> => {
    const { drift, lap } = shear(v.radius * 1e6, v.spacing * 1e3);
    const period = orbitPeriod(SATURN, v.radius * 1e6);
    const share = (t / END.shear) * PART;
    const wide = 76; // drawn width of the strip
    kit.clear();
    view.face([[-HALF, -3, -wide / 2 - 8], [HALF, -3, -wide / 2 - 8], [HALF, -3, wide / 2 + 8], [-HALF, -3, wide / 2 + 8]], '#1e293b', { bias: -300 });
    const rows = 9;
    for (let i = 0; i < rows; i += 1) {
      const z = (i / (rows - 1) - 0.5) * wide; // front rows are closer to Saturn
      const shift = 3 * Math.PI * share * z; // 3/2 of the angular speed times the time
      for (let j = 0; j < 13; j += 1) dot(view, [wrap(-HALF + (j + chance(i * 13 + j)) * (HALF / 6.5) + shift), 0, z], 2.4, '#94a3b8');
      view.ball([shift, 0, z], i === 0 || i === rows - 1 ? 4.5 : 3, i === 0 ? COLORS.far : i === rows - 1 ? COLORS.piece : COLORS.ice, { bias: 4 });
    }
    view.arrow([-HALF, 0, wide / 2 + 20], [-HALF + 40, 0, wide / 2 + 20], COLORS.path, 3);
    view.label([-HALF + 20, 0, wide / 2 + 20], 'k-muted', 'arah orbit', { dy: 15 });
    view.label([45, 0, wide / 2 + 14], 'k-muted', 'sisi Saturnus', { dy: 10 });
    view.label([0, 0, -wide / 2 - 8], 'k-muted', `lebar jalur ${formatNumber(v.spacing, 0)} km`, { dy: -8 });
    view.paint(kit.layer);

    const map = frame(kit, [1, 100], [0.3, 300], [[1, '1'], [10, '10'], [100, '100']], [[1, '1'], [10, '10'], [100, '100']], 'beda jarak (km)', 'menyusul (tahun)', true);
    plot(kit, map, steps(0, 2).map((p) => 10 ** p), (x) => shear(v.radius * 1e6, x * 1e3).lap / YEAR, COLORS.path);
    kit.circle(map.X(v.spacing), map.Y(lap / YEAR), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'waktu yang dalam untuk', 'k-muted', 'middle');
    kit.text(326, 253, 'menyusul satu putaran', 'k-muted', 'middle');
    headline('Bongkahan bertetangga', `beda laju ${three(drift)} m/s`, `${formatNumber(v.radius, 0)} ribu km, sudah ${formatNumber(share, 2)} putaran`,
      t < 0.05 ? 'Mula-mula bongkahan berwarna berjajar lurus' : 'Yang dekat Saturnus mendahului: jajarannya miring', COLORS.good, `Film ini ${formatNumber((PART * period) / 3600, 1)} jam sungguhan, dilihat ikut mengorbit.`);
    return {
      formulaHtml: `beda laju ≈ (3/2) Ω Δr = <b>${three(drift)}</b> m/s`,
      items: [
        { label: 'Satu putaran', value: formatNumber(period / 3600, 1), unit: 'jam' },
        { label: 'Tergeser dalam sehari', value: three((drift * 86400) / 1000), unit: 'km' },
        { label: 'Menyusul satu putaran penuh setelah', value: long(lap) },
      ],
      note: 'Beda laju ini geseran sepanjang orbit, dilihat dari kerangka yang ikut berputar. Tabrakan dan gravitasi antarbongkahan tidak dihitung.',
    };
  };

  const drawResonance = (time: number): Omit<Readout, 'done'> => {
    const t = time / MEET;
    const a = v.ring * 1e6;
    const shift = meetingShift(a);
    const met = Math.floor(t + 1e-6);
    const k = 0.52;
    const [r, big] = [v.ring * k, (MIMAS / 1e6) * k];
    // between meetings Mimas turns by 2 pi / (pace - 1)
    const step = (2 * Math.PI) / (pace(a) - 1);
    const first = 0.35;
    kit.clear();
    planetBall(view, camera, (SATURN.radius / 1e6) * k, SATURN.color);
    band(view, r - 1.5, r + 1.5, '#e2cda3', 0.35);
    circle(view, big, '#64748b', 0.8);
    for (let i = 0; i <= met; i += 1) {
      const at = first + i * step;
      view.arrow(onPlane(r + 2, at), onPlane(r + 20, at), COLORS.tide, 2.6, { bias: 4, opacity: 0.75 });
    }
    view.ball(onPlane(r, first + t * (step + 2 * Math.PI)), 4.5, COLORS.piece, { bias: 6 });
    view.ball(onPlane(big, first + t * step), 6, COLORS.moon, { bias: 6 });
    view.label(onPlane(big, first + t * step), 'k-text', 'Mimas', { dy: -11 });
    view.paint(kit.layer);

    const sums = steps(0, MANY, MANY).map((n) => kickSum(shift, n));
    const top = Math.max(...sums);
    const map = frame(kit, [0, MANY], [0, MANY], [[20, '20'], [40, '40']], [[20, '20'], [40, '40']], 'pertemuan ke-', 'jumlah dorongan');
    plot(kit, map, steps(0, MANY, MANY), (n) => n, COLORS.dim, 1);
    plot(kit, map, steps(0, MANY, MANY), (n) => kickSum(shift, n), COLORS.path);
    kit.circle(map.X(met), map.Y(kickSum(shift, met)), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: selalu searah', 'k-muted', 'middle');
    const [status, tone] = top >= 30 ? ['Dorongan jatuh di tempat yang sama: terus menumpuk', COLORS.warn]
      : top >= 8 ? ['Menumpuk dulu, lalu bergeser dan saling menghapus', COLORS.piece] : ['Dorongan tersebar ke segala arah: saling menghapus', COLORS.good];
    headline('Resonansi dengan Mimas', `${formatNumber(pace(a), 3)} : 1`, `${formatNumber(v.ring, 1)} ribu km, ${met} pertemuan`, status, tone, 'Jingga: dorongan tiap pertemuan. 2 detik di layar = satu pertemuan.');
    return {
      formulaHtml: `T<sub>Mimas</sub> / T = (a<sub>Mimas</sub> / a)<sup>3/2</sup> = <b>${formatNumber(pace(a), 3)}</b>`,
      items: [
        { label: 'Satu putaran bongkahan', value: formatNumber(orbitPeriod(SATURN, a) / 3600, 2), unit: 'jam' },
        { label: 'Pertemuan setiap', value: formatNumber(meetingTime(a) / 3600, 1), unit: 'jam' },
        { label: 'Tempat bertemu bergeser', value: formatNumber(Math.abs(shift) * (180 / Math.PI), 1), unit: '°' },
        { label: `Jumlah terbesar dalam ${MANY} pertemuan`, value: formatNumber(top, 1), unit: 'dorongan' },
      ],
      note: 'Semua dorongan dianggap sama besar dan orbitnya belum berubah. Saturnus dianggap bulat sempurna. Karena Saturnus pepat, resonansi yang sebenarnya sekitar 700 km lebih jauh, tepat di tepi luar cincin B.',
    };
  };

  const drawGap = (t: number): Omit<Readout, 'done'> => {
    const m = MOONLETS[v.moon];
    const hill = hillRadius(m) / 1000;
    const near = CLEAR * hill;
    const x = v.edge;
    const swept = x < near;
    const swing = wake(m, x * 1e3).swing / 1000;
    const wave = wake(m, x * 1e3).length / 1000;
    const unit = 20 / x; // drawn px per km across the ring
    const along = 95 / wave; // px per km along the ring: one wavelength at the edge is 95 px
    kit.clear();
    view.face([[-HALF, -3, -52], [HALF, -3, -52], [HALF, -3, 52], [-HALF, -3, 52]], '#1e293b', { bias: -300 });
    for (const side of [1, -1]) {
      for (let i = 0; i < 4; i += 1) {
        const far = x * (1 + 0.45 * i); // km from the moon's orbit
        const w = wake(m, far * 1e3);
        const reach = swept && i === 0 ? 9 : Math.min(6, 11 * Math.sqrt((w.swing / 1000) / x) * 5);
        const pace0 = 9 * (far / x);
        for (let j = 0; j < 18; j += 1) {
          const s = wrap(-HALF + (j + 0.6 * chance(40 * i + j)) * (HALF / 9) + pace0 * t); // distance past the moon
          const wiggle = s > 0 ? reach * Math.sin((2 * Math.PI * s) / ((w.length / 1000) * along)) : 0;
          const lost = swept && i === 0;
          const jump = lost && s > 0 ? 14 * (chance(j * 7 + 3 + 50 * side) - 0.5) : 0;
          // front (z > 0) is the Saturn side; it overtakes the moon, the far side falls behind
          const p: Vec3 = [side * s, 0, side * (far * unit + wiggle + jump)];
          dot(view, p, i === 0 ? 3.2 : 2.6, lost ? COLORS.bad : i === 0 ? COLORS.piece : '#cdbd98');
        }
      }
    }
    const ring = Array.from({ length: 37 }, (_, i) => onPlane(hill * unit, (i * Math.PI) / 18));
    view.line(ring, COLORS.own, 1, { dash: '2 2' });
    view.ball([0, 0, 0], Math.max(2.2, Math.min(9, (v.moon === 'pan' ? 14 : 3.8) * unit)), COLORS.moon, { bias: 5 });
    view.label([0, 0, 0], 'k-text', m.name, { dx: 14, dy: 4, anchor: 'start' });
    view.label([-58, 0, 52], 'k-muted', 'sisi Saturnus', { dy: 12 });
    view.arrow([50, 0, 60], [86, 0, 60], COLORS.path, 3);
    view.label([68, 0, 60], 'k-muted', 'arah orbit', { dy: 14 });
    view.paint(kit.layer);

    const top = niceMax(wake(m, near * 1e3).swing / 1000);
    const map = frame(kit, [0, 200], [0, top], [[100, '100'], [200, '200']], [[top / 2, formatNumber(top / 2, 1)], [top, formatNumber(top, 1)]], 'jarak dari bulan (km)', 'goyangan (km)');
    kit.rect(map.X(0), 66, map.X(near) - map.X(0), 130, 'rgba(248,113,113,0.22)', 'none', 0);
    plot(kit, map, steps(near, 200), (s) => wake(m, s * 1e3).swing / 1000, COLORS.path);
    kit.line(map.X(m.half / 1000), 66, map.X(m.half / 1000), 196, COLORS.piece, 1.2, '4 3');
    if (!swept) kit.circle(map.X(x), map.Y(swing), 4, '#ffffff', '#0f172a');
    else kit.circle(map.X(x), 131, 4, COLORS.bad, '#0f172a');
    kit.text(326, 240, 'merah: tersapu', 'k-muted', 'middle', COLORS.bad);
    kit.text(326, 253, 'kuning: tepi celah asli', 'k-muted', 'middle', COLORS.piece);
    const small = (km: number) => (km >= 1 ? `${three(km)} km` : `${formatNumber(km * 1000, 0)} m`);
    headline(`${m.name} di ${m.gapName}`, swept ? 'tersapu' : `goyangan ${small(swing)}`, `aliran ${formatNumber(x, 0)} km dari orbit bulan`,
      swept ? 'Terlalu dekat: orbitnya kacau, jalurnya dikosongkan' : 'Lewat dengan selamat, lalu jalurnya bergoyang', swept ? COLORS.bad : COLORS.good, 'Goyangan sangat diperbesar, arah memanjang dimampatkan.');
    return {
      formulaHtml: `r<sub>H</sub> = a (m / 3M)<sup>1/3</sup> = <b>${formatNumber(hill, 1)}</b> km`,
      items: [
        { label: 'Batas jalur tersapu', value: formatNumber(near, 0), unit: 'km' },
        { label: 'Panjang gelombang tepi', value: swept ? 'tidak teratur' : formatNumber(wave, 0), unit: swept ? '' : 'km' },
        { label: 'Setengah lebar celah sebenarnya', value: formatNumber(m.half / 1000, 0), unit: 'km' },
      ],
      note: 'Lingkaran biru adalah jangkauan gravitasi bulan (jari-jari Hill). Rumus goyangan berlaku untuk orbit bundar yang lewat jauh di luar jangkauan itu, tanpa tabrakan.',
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const t = played ?? (v.topic === 'shear' ? 0 : v.topic === 'gap' ? 3 : 12);
    return { ...{ shear: drawShear, resonance: drawResonance, gap: drawGap }[v.topic](t), done: played !== null && played >= end };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      const end = END[v.topic];
      if (played === null || played >= end) played = 0;
      played = Math.min(end, played + dt);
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
