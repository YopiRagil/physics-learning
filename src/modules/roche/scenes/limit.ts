// Menengah level: tidal pull against the moon's own gravity, and why small solid things survive inside the limit.
import { coreTension, density, FLUID, liftRatio, LOCKED, PLANETS, RIGID, rocheLimit, surfacePulls } from '../../../core/physics/roche';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { litBall } from '../../../core/globe3d';
import { chance, circle, COLORS, frame, onPlane, planetBall, plot, stage, steps } from './view';

interface Values {
  topic: 'pull' | 'strength';
  planet: keyof typeof PLANETS;
  distance: number; // planet radii
  density: number; // kg/m^3
  spin: 'still' | 'locked';
  size: string; // m, diameter of the solid body
}

const END = 6;
const UNIT = 13; // drawn planet radius on the map
const MAP: Vec3 = [0, 42, 0];
const MOON: Vec3 = [0, -44, 0];
const R = 25; // drawn radius of the close-up
const STRENGTH = 1e6; // Pa, example: cracked rock
const EXAMPLE = 1e5; // m, radius for the two accelerations

const three = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 0.1 ? 2 : 3);
const pressure = (pa: number) => (pa >= 1e6 ? `${three(pa / 1e6)} MPa` : pa >= 1e3 ? `${three(pa / 1e3)} kPa` : pa >= 0.1 ? `${three(pa)} Pa` : `${three(pa * 1e3)} mPa`);
const sizeName = (m: number) => (m >= 1000 ? `${formatNumber(m / 1000, 0)} km` : `${formatNumber(m, 0)} m`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 148, scale: 1, yaw: 0.25, pitch: 0.5 };
  const { kit, view, svg } = stage(host, 'Peta orbit bulan dengan batas Roche, dan bulan dari dekat: gravitasinya sendiri melawan tarikan pasut planet', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.25, 0.95] });
  let v: Values = { topic: 'pull', planet: 'saturn', distance: 2, density: 800, spin: 'still', size: '1000' };
  let played: number | null = null;

  const draw = (): Readout => {
    const t = played ?? 0;
    const planet = PLANETS[v.planet];
    const share = v.spin === 'still' ? 2 : 3;
    const k = v.spin === 'still' ? RIGID : LOCKED;
    const d = v.distance * planet.radius;
    const [rigid, fluid] = [k, FLUID].map((c) => rocheLimit(planet, v.density, c) / planet.radius);
    const ratio = liftRatio(planet, v.density, d, share);
    const lifted = ratio > 1;
    kit.clear();

    // map
    planetBall(view, camera, UNIT, planet.color, MAP);
    for (const [limit, color] of [[rigid, COLORS.warn], [fluid, COLORS.loose]] as const) if (limit > 1.02) circle(view, limit * UNIT, color, 1.2, '4 3', MAP[1]);
    circle(view, v.distance * UNIT, '#64748b', 0.8, undefined, MAP[1]);
    view.ball(onPlane(v.distance * UNIT, Math.PI * 0.12 + t * (2 / v.distance ** 1.5), MAP[1]), 3.6, COLORS.moon, { bias: 2 });

    let title: string;
    let right: string;
    let status: string;
    let good: boolean;
    let result: Omit<Readout, 'done'>;
    if (v.topic === 'pull') {
      litBall(view, camera, MOON, R, 'lamp', COLORS.moon);
      const move = Math.min(1, t / 4) ** 2;
      const gap = Math.max(0, Math.min(34, 12 + 60 * Math.max(-0.5, Math.min(0.6, ratio - 1)) * move));
      const pull = Math.min(58, 26 * ratio);
      for (const s of [-1, 1]) {
        const p: Vec3 = [MOON[0] + s * (R + 4 + gap), MOON[1], 0];
        view.ball(p, 4, COLORS.piece, { bias: 40 });
        view.arrow([p[0], p[1] + 9, 0], [p[0] - s * 26, p[1] + 9, 0], COLORS.own, 3, { bias: 60 });
        const [from, to]: Vec3[] = [[p[0], p[1] - 9, 0], [p[0] + s * pull, p[1] - 9, 0]];
        // an arrow head would be longer than a weak pull, so that one is a plain bar
        if (pull < 14) view.line([from, to], COLORS.tide, 3, { bias: 60 });
        else view.arrow(from, to, COLORS.tide, 3, { bias: 60 });
      }
      view.label([MOON[0] - R - 4, MOON[1], 0], 'k-muted', 'sisi planet', { dy: 34 });
      const { own, tide } = surfacePulls(planet, v.density, d, share, EXAMPLE);
      title = `Orbit ${formatNumber(v.distance, 2)} jari-jari ${planet.name}`;
      right = `pasut ${three(ratio)} kali`;
      good = !lifted;
      status = lifted ? 'Pasut menang: batu terangkat dari permukaan bulan'
        : v.distance < fluid ? 'Batu tetap jatuh, tetapi bulan yang longgar tercerai' : 'Di luar kedua batas: semua jenis bulan bertahan';
      result = {
        formulaHtml: `pasut / gravitasi bulan = ${share} (ρ<sub>p</sub>/ρ<sub>b</sub>) (R/d)³ = <b>${three(ratio)}</b>`,
        items: [
          { label: `Batas bola kaku (k = ${formatNumber(k, 2)})`, value: rigid < 1 ? 'di dalam planet' : formatNumber(rigid, 2), unit: rigid < 1 ? '' : 'jari-jari' },
          { label: 'Batas bulan longgar (k = 2,44)', value: fluid < 1 ? 'di dalam planet' : formatNumber(fluid, 2), unit: fluid < 1 ? '' : 'jari-jari' },
          { label: 'Gravitasi bulan 200 km', value: formatNumber(own * 1000, 1), unit: 'mm/s²' },
          { label: 'Tarikan pasut di sana', value: formatNumber(tide * 1000, 1), unit: 'mm/s²' },
        ],
        note: `Massa jenis rata-rata ${planet.name} ${formatNumber(density(planet), 0)} kg/m³. Batas bola kaku berlaku untuk bola tanpa kekuatan yang bentuknya tidak berubah. Bulan dari dekat tidak sesuai skala.`,
      };
      const map = frame(kit, [1, 4], [0, 2], [[1, '1'], [2, '2'], [3, '3'], [4, '4']], [[1, '1'], [2, '2']], 'orbit (jari-jari planet)', 'pasut / gravitasi');
      kit.line(276, map.Y(1), 384, map.Y(1), COLORS.dim, 1, '2 3');
      for (const [limit, color] of [[rigid, COLORS.warn], [fluid, COLORS.loose]] as const) if (limit > 1 && limit < 4) kit.line(map.X(limit), 66, map.X(limit), 196, color, 1.2, '4 3');
      plot(kit, map, steps(1, 4, 90), (x) => liftRatio(planet, v.density, x * planet.radius, share), COLORS.path);
      kit.circle(map.X(v.distance), Math.max(66, map.Y(ratio)), 4, '#ffffff', '#0f172a');
      kit.text(326, 240, 'jingga: batas bola kaku', 'k-muted', 'middle', COLORS.warn);
      kit.text(326, 253, 'biru: batas longgar', 'k-muted', 'middle', COLORS.loose);
    } else {
      const wide = Number(v.size);
      const tension = coreTension(planet, v.density, d, share, wide / 2);
      const broken = tension > STRENGTH;
      const apart = broken ? 26 * Math.min(1, t / 4) ** 2 : 0;
      // the body is drawn as many stones; when it breaks the two halves part along the line to the planet
      for (let i = 0; i < 150; i += 1) {
        const p = [2 * chance(3 * i) - 1, 2 * chance(3 * i + 1) - 1, 2 * chance(3 * i + 2) - 1];
        if (Math.hypot(...p) > 0.86) continue;
        view.ball([MOON[0] + p[0] * R + Math.sign(p[0]) * apart, MOON[1] + p[1] * R, p[2] * R], 5, broken && apart > 0 ? '#b08968' : '#a8a29e', { bias: 20 });
      }
      if (tension > 0) for (const s of [-1, 1]) view.arrow([MOON[0] + s * (R + 4 + apart), MOON[1], 0], [MOON[0] + s * (R + 26 + apart), MOON[1], 0], COLORS.tide, 3.5, { bias: 60 });
      view.label([MOON[0], MOON[1] - R, 0], 'k-muted', `batu ${sizeName(wide)}`, { dy: 14 });
      title = `Batu padat, garis tengah ${sizeName(wide)}`;
      right = tension > 0 ? `tarikan ${pressure(tension)}` : 'tidak tertarik';
      good = !broken;
      status = tension <= 0 ? 'Gravitasinya sendiri sudah cukup menahannya' : broken ? 'Tarikannya melewati kekuatan batu: pecah' : 'Pasut menang atas gravitasinya, tetapi batunya kuat';
      result = {
        formulaHtml: `S = ½ ρ r (g<sub>pasut</sub> − g<sub>batu</sub>) = <b>${tension > 0 ? pressure(tension) : `−${pressure(-tension)}`}</b>`,
        items: [
          { label: 'Kekuatan batu (contoh)', value: '1', unit: 'MPa' },
          { label: 'Orbit', value: formatNumber(v.distance, 2), unit: 'jari-jari' },
          { label: `Batas tanpa kekuatan (k = ${formatNumber(k, 2)})`, value: rigid < 1 ? 'di dalam planet' : formatNumber(rigid, 2), unit: rigid < 1 ? '' : 'jari-jari' },
        ],
        note: 'S adalah tarikan di tengah kolom sempit yang menghadap planet, jadi hanya taksiran. Nilai negatif berarti batu tertekan. Kekuatan 1 MPa contoh untuk batu yang retak; batu besar biasanya lebih lemah daripada batu kecil.',
      };
      const map = frame(kit, [1, 1e6], [1e-3, 1e9], [[1, '1 m'], [1e3, '1 km'], [1e5, '100 km']], [[1, '1 Pa'], [1e6, '10⁶'], [1e9, '10⁹']], 'garis tengah batu', 'tarikan (Pa)', true);
      kit.line(276, map.Y(STRENGTH), 384, map.Y(STRENGTH), COLORS.bad, 1.2, '4 3');
      if (tension > 0) {
        plot(kit, map, steps(0, 6).map((p) => 10 ** p), (x) => coreTension(planet, v.density, d, share, x / 2), COLORS.path);
        kit.circle(map.X(wide), map.Y(tension), 4, '#ffffff', '#0f172a');
      } else {
        kit.text(330, 140, 'tidak ada tarikan', 'k-muted', 'middle');
        kit.text(330, 153, 'di jarak ini', 'k-muted', 'middle');
      }
      kit.text(326, 240, 'merah: kekuatan batu', 'k-muted', 'middle', COLORS.bad);
    }
    view.paint(kit.layer);
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, right, 'k-strong', 'end', good ? COLORS.good : COLORS.warn);
    kit.text(12, 34, v.topic === 'pull' ? `bulan ${formatNumber(v.density, 0)} kg/m³, ${v.spin === 'still' ? 'tidak berputar' : 'muka tetap ke planet'}` : `orbit ${formatNumber(v.distance, 2)} jari-jari ${planet.name}`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', good ? (v.topic === 'pull' && v.distance < fluid ? COLORS.warn : COLORS.good) : COLORS.bad);
    kit.text(200, 288, v.topic === 'pull' ? 'Biru: gravitasi bulan. Jingga: pasut. Atas: peta orbit.' : 'Jingga: tarikan pasut yang tersisa. Atas: peta orbit.', 'k-muted', 'middle');
    return { ...result, done: played !== null && played >= END };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
