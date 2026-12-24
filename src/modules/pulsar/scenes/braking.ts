// Lanjut level: a turning magnet that slows down while it radiates, and radio waves held up by electrons between the stars.
import { BANDS, delayAt, distancePc, later, LY_PER_PC, pulsarAge, pulsarField, PULSARS, spinPower, YEAR } from '../../../core/physics/pulsar';
import { SUN_LUMINOSITY } from '../../../core/physics/stars';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axis, COLORS, curve, direction, duration, frame, stage, star } from './view';

interface Values {
  topic: 'brake' | 'delay';
  source: 'crab' | 'vela' | 'first';
  ahead: number; // characteristic ages from now
  dm: number; // pc/cm^3
  electrons: number; // per cm^3
}

const TILT = 0.7; // rad between the spin axis and the magnet, drawn
const FLIGHT = 4; // s of film for the fastest wave
const STRETCH = 1.2; // s of film per second of delay
const END = { brake: 8, delay: 7.5 };
const TINT = ['#60a5fa', '#4ade80', '#f87171'];
const LENGTH = 176;
const noise = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 146, scale: 1, yaw: 0.25, pitch: 0.45 };
  const { kit, view, svg } = stage(host, 'Magnet berputar yang melambat, atau gelombang radio yang tertunda oleh elektron di antara bintang', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 1.2] });
  let v: Values = { topic: 'brake', source: 'crab', ahead: 3, dm: 57, electrons: 0.03 };
  let played: number | null = null;

  /** Point of a dipole field line of size `reach`, in the plane `plane` rad round the magnet axis. */
  const fieldPoint = (reach: number, theta: number, plane: number, turn: number): Vec3 => {
    const r = reach * Math.sin(theta) ** 2;
    const [a, b, c] = [r * Math.cos(theta), r * Math.sin(theta) * Math.cos(plane), r * Math.sin(theta) * Math.sin(plane)];
    // tilt the magnet axis away from the spin axis, then turn it
    const [x, y] = [a * Math.sin(TILT) + b * Math.cos(TILT), a * Math.cos(TILT) - b * Math.sin(TILT)];
    return [x * Math.cos(turn) + c * Math.sin(turn), y, -x * Math.sin(turn) + c * Math.cos(turn)];
  };

  const drawBrake = (t: number): Omit<Readout, 'done'> => {
    const first = PULSARS[v.source];
    const ages = (v.ahead * t) / END.brake;
    const now = later(first, ages);
    const k = v.ahead / END.brake;
    const speed = 3; // rad/s drawn at the start
    const turn = speed * (k ? (2 * (Math.sqrt(1 + k * t) - 1)) / k : t);
    const slower = now.period / first.period;
    const age = pulsarAge(first) / YEAR;
    const power = spinPower(now);
    kit.clear();
    axis(view, 78);
    star(view, camera, 17, turn);
    for (const reach of [36, 60]) for (let p = 0; p < 6; p += 1) {
      const start = Math.asin(Math.sqrt(17 / reach));
      view.line(Array.from({ length: 19 }, (_, i) => fieldPoint(reach, start + ((Math.PI - 2 * start) * i) / 18, (p * Math.PI) / 3, turn)), COLORS.field, 1.1, { opacity: 0.75 });
    }
    // two-armed wave in the equatorial plane; its spacing grows with the period
    const gap = 30 * slower;
    const strength = Math.max(0.12, 0.85 / slower);
    for (const arm of [0, Math.PI]) for (let r = 62; r < 106; r += 6) {
      const part = Array.from({ length: 5 }, (_, i) => r + (i * 6) / 4).map((q) => direction(Math.PI / 2, turn + arm - (Math.PI * (q - 62)) / gap, q));
      view.line(part, COLORS.beam, 2, { opacity: strength * (1 - (r - 62) / 60) });
    }
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, 8], [0, 3], [[4, '4'], [8, '8']], [[1, '1'], [2, '2'], [3, '3']], 'waktu dari kini (× τ)', 'periode (× kini)');
    kit.path(curve(Array.from({ length: 41 }, (_, i) => i / 5).map((x) => [X(x), Y(Math.sqrt(1 + x))])), COLORS.path, 2);
    kit.circle(X(ages), Y(slower), 4, COLORS.warn, '#0f172a');
    kit.text(326, 240, 'ungu: garis medan', 'k-muted', 'middle', COLORS.field);
    kit.text(326, 253, 'kuning: gelombang keluar', 'k-muted', 'middle', COLORS.beam);

    kit.text(12, 18, first.name, 'k-strong');
    kit.text(388, 18, `periode ${duration(now.period)}`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `umur ciri kini τ = ${formatNumber(Number(age.toPrecision(3)), 0)} tahun`, 'k-text');
    const status = ages < 0.05 ? 'Keadaan sekarang: energi putarnya terus terpancar' : `Setelah ${formatNumber(ages, 1)} τ: ${formatNumber(slower, 2)} kali lebih lambat dari kini`;
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Putaran di gambar jauh diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ = P/(2Ṗ) = ${duration(first.period)} / (2 × ${formatSci(first.slowing, 2)}) = <b>${formatNumber(Number(age.toPrecision(3)), 0)} tahun</b>`,
      items: [
        { label: 'Medan magnet permukaan', value: formatSci(pulsarField(now), 1), unit: 'T' },
        { label: 'Energi putar yang hilang', value: formatSci(power, 1), unit: 'W' },
        { label: 'Dibanding daya Matahari', value: formatNumber(Number((power / SUN_LUMINOSITY).toPrecision(2)), 5), unit: '×' },
      ],
      note: 'Medan dianggap tetap dan pengeremannya murni dari magnet dua kutub di ruang hampa. Dipakai I = 10³⁸ kg m² dan jari-jari 10 km. Ini taksiran, bukan hasil ukur langsung.',
    };
  };

  const drawDelay = (t: number): Omit<Readout, 'done'> => {
    const delays = BANDS.map((band) => delayAt(v.dm, band));
    const longest = delays[delays.length - 1];
    const waited = Math.max(0, (t - FLIGHT) / STRETCH); // s since the 1,400 MHz pulse arrived
    const pc = distancePc(v.dm, v.electrons);
    const at = (share: number, up = 0): Vec3 => [-LENGTH / 2 + LENGTH * share, up, 0];
    kit.clear();
    for (const [y, z] of [[34, 30], [34, -30], [-34, 30], [-34, -30]]) view.line([[-LENGTH / 2, y, z], [LENGTH / 2, y, z]], '#475569', 0.8);
    for (const x of [-LENGTH / 2, LENGTH / 2]) view.line([[x, 34, 30], [x, 34, -30], [x, -34, -30], [x, -34, 30], [x, 34, 30]], '#475569', 0.8);
    for (let i = 0; i < Math.round(v.electrons * 1500); i += 1) view.ball([(noise(i, 1) - 0.5) * LENGTH, (noise(i, 2) - 0.5) * 64, (noise(i, 3) - 0.5) * 56], 1.7, '#94a3b8', { opacity: 0.8 });
    view.ball(at(-0.08), 7, COLORS.star);
    view.ball(at(1.08), 8, COLORS.earth);
    view.label(at(-0.08), 'k-text', 'pulsar', { dy: 21 });
    view.label(at(1.08), 'k-text', 'Bumi', { dy: 22 });
    BANDS.forEach((_, i) => {
      const share = Math.min(1, t / (FLIGHT + STRETCH * delays[i]));
      const up = 16 - 16 * i;
      view.line(Array.from({ length: 21 }, (_, n) => {
        const back = (n / 20) * 26;
        const x = Math.max(-LENGTH / 2, -LENGTH / 2 + LENGTH * share - back);
        return [x, up + 5 * Math.sin((back / 26) * Math.PI) * Math.sin(back * [2.2, 1.3, 0.75][i]), 0] as Vec3;
      }), TINT[i], 1.8, { bias: 100 });
      view.ball(at(share, up), 3.2, TINT[i], { bias: 101 });
    });
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, 2.5], [300, 1500], [[1, '1'], [2, '2']], [[400, '400'], [700, '700'], [1400, '1.400']], 'terlambat (s)', 'frekuensi (MHz)');
    kit.path(curve(Array.from({ length: 41 }, (_, i) => 1400 - 25 * i).map((f) => [X(delayAt(v.dm, f)), Y(f)])), '#64748b', 1.4);
    BANDS.forEach((band, i) => {
      if (t >= FLIGHT && waited >= delays[i] - 1e-9) kit.circle(X(delays[i]), Y(band), 4, TINT[i], '#0f172a');
    });
    kit.text(326, 240, 'titik muncul saat', 'k-muted', 'middle');
    kit.text(326, 253, 'gelombangnya tiba', 'k-muted', 'middle');

    const arrived = t < FLIGHT ? 0 : delays.filter((d) => waited >= d - 1e-9).length;
    kit.text(12, 18, `DM = ${formatNumber(v.dm, 0)} pc/cm³`, 'k-strong');
    kit.text(388, 18, `terlambat ${formatNumber(longest, 2)} s`, 'k-strong', 'end', TINT[2]);
    kit.text(12, 34, `taksiran jarak ${formatNumber(Number(pc.toPrecision(3)), 0)} pc`, 'k-text');
    const status = arrived === 0 ? 'Berangkat bersama, frekuensi rendah mulai tertinggal' : arrived < 3 ? 'Frekuensi tinggi tiba lebih dulu' : 'Semua sudah tiba, 400 MHz paling akhir';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru 1.400, hijau 700, merah 400 MHz. Selisihnya dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `jarak = DM/n = ${formatNumber(v.dm, 0)}/${formatNumber(v.electrons, 2)} = <b>${formatNumber(Number(pc.toPrecision(3)), 0)} pc</b>`,
      items: [
        { label: '700 MHz terlambat', value: formatNumber(delays[1], 2), unit: 's' },
        { label: '400 MHz terlambat', value: formatNumber(delays[2], 2), unit: 's' },
        { label: 'Taksiran jarak', value: formatNumber(Number((pc * LY_PER_PC).toPrecision(3)), 0), unit: 'tahun cahaya' },
      ],
      note: 'Keterlambatan dihitung terhadap gelombang 1.400 MHz. DM diukur langsung, tetapi kerapatan elektron n hanya taksiran rata-rata, jadi jaraknya bisa meleset banyak.',
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const t = played ?? end;
    return { ...(v.topic === 'brake' ? drawBrake(t) : drawDelay(t)), done: played !== null && played >= end };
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
