// Dasar level: neutrinos from the Sun crossing a hand (day and night), the whole Earth, or light years of lead; almost none hit anything.
import { EARTH_RATE, EARTH_SHARE, HAND_RATE, LEAD_RANGE, passLead, SOLAR_FLUX, YEAR } from '../../../core/physics/neutrino';
import { formatNumber, formatSci } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, curve, events, flash, fraction, GRAPH, hash, niceMax, percent, runner, stage, texts } from './view';

interface Values {
  target: 'hand' | 'earth' | 'lead';
  hour: 'day' | 'night';
  years: number;
  area: number; // cm2
  thickness: number; // light years
}

const END = 10; // s
const FIRST: Values = { target: 'hand', hour: 'day', years: 20, area: 2, thickness: 1 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.45, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Neutrino dari Matahari menembus tangan, Bumi, atau timbal', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.4, pitch: [0.1, 0.8] });

  const sun = () => { view.ball([-98, 0, 0], 17, COLORS.sun, { bias: -50 }); view.label([-98, -17, 0], 'k-muted', 'Matahari', { dy: 16 }); };
  const beam = (time: number, count: number, spread: number) => {
    for (let k = 0; k < count; k += 1) {
      const x = -80 + 195 * fraction(time * 0.22 + hash(k + 0.2));
      view.ball([x, (hash(k + 40) - 0.5) * spread, (hash(k + 80) - 0.5) * spread], 2, COLORS.electron, { bias: 90 });
    }
  };
  const hand = (x: number) => {
    view.box([x, -8, 0], [7, 22, 24], COLORS.skin);
    for (let i = 0; i < 4; i += 1) view.box([x, 3 + [8, 10, 9.5, 7][i], -9 + i * 6], [6, [16, 20, 19, 14][i], 4.6], COLORS.skin, { bias: 1 });
    view.box([x, -2, 15], [6, 14, 5], COLORS.skin, { bias: 1 });
  };

  /** Graph of hits so far: a straight line for the average and steps for the fixed example. */
  const counting = (progress: number, hits: number[], mean: number, xMax: number, xName: string) => {
    const top = niceMax(Math.max(mean, hits.length, 1) * 1.05);
    const { X, Y } = axes(kit, GRAPH, xMax, top, xName, 'banyak tabrakan');
    kit.line(X(0), Y(0), X(xMax), Y(mean), 'var(--c-stage-muted)', 1.2, '4 3');
    const seen = hits.filter((t) => t <= progress);
    let path = `M ${X(0).toFixed(1)} ${Y(0).toFixed(1)}`;
    seen.forEach((t, i) => { path += ` H ${X(t * xMax).toFixed(1)} V ${Y(i + 1).toFixed(1)}`; });
    kit.path(`${path} H ${X(progress * xMax).toFixed(1)}`, COLORS.hit, 2.2);
    kit.circle(X(progress * xMax), Y(seen.length), 4, '#ffffff', '#0f172a');
    kit.text(332, 238, 'kuning: contoh acak', 'k-muted', 'middle', COLORS.hit);
    kit.text(332, 251, 'putus-putus: rata-rata', 'k-muted', 'middle');
    return seen.length;
  };

  const drawHand = (v: Values, time: number): Readout => {
    const night = v.hour === 'night';
    const mean = HAND_RATE * YEAR * v.years;
    const hits = events(mean, 3);
    const at = night ? 88 : -34;
    sun();
    litBall(view, camera, [28, 0, 0], 36, [-1, 0, 0], COLORS.earth);
    hand(at);
    beam(time, 46, 46);
    for (const [i, t] of hits.entries()) flash(view, camera, [at, (hash(i + 5) - 0.5) * 24, (hash(i + 9) - 0.5) * 20], time - t * END);
    view.label([28, -36, 0], 'k-muted', 'Bumi', { dy: 16 });
    view.label([at, 34, 0], 'k-text', 'tangan', { dy: -8 });
    view.paint(kit.layer);
    const count = counting(time / END, hits, mean, v.years, 'lama menunggu (tahun)');
    texts(kit, `Tangan di ${night ? 'malam' : 'siang'} hari`, `${count} tabrakan`, `tahun ke-${formatNumber((time / END) * v.years, 0)} dari ${v.years}; rata-rata nanti ${formatNumber(mean, 1)}`,
      night ? 'Malam pun sama: datangnya menembus Bumi dulu' : 'Triliunan lewat tiap detik, hampir tak ada yang menabrak', 'Ukuran dan jarak tidak sebanding. Sebutir mewakili triliunan.', true);
    return {
      formulaHtml: `lewat tangan: 65 miliar × 100 cm² = <b>6,5 triliun tiap detik</b>`,
      items: [
        { label: 'Rata-rata satu tabrakan tiap', value: formatNumber(1 / HAND_RATE / YEAR, 1), unit: 'tahun' },
        { label: 'Contoh sampai saat ini', value: count, unit: 'tabrakan' },
      ],
      note: 'Tangan dianggap air setebal 2 cm seluas 100 cm². Yang dihitung: tabrakan dengan elektron dan dengan inti atom. Waktu tabrakan memakai urutan acak yang tetap, sebagai contoh.',
    };
  };

  const drawEarth = (v: Values, time: number): Readout => {
    const mean = EARTH_RATE * v.area * END;
    const hits = events(mean, 11);
    sun();
    litBall(view, camera, [28, 0, 0], 50, [-1, 0, 0], COLORS.earth);
    beam(time, 46, 40);
    for (const [i, t] of hits.entries()) flash(view, camera, [28 + (hash(i + 5) - 0.5) * 80, (hash(i + 9) - 0.5) * 30, 20], time - t * END);
    view.label([28, -50, 0], 'k-muted', 'Bumi, 12.742 km', { dy: 18 });
    view.paint(kit.layer);
    const count = counting(time / END, hits, mean, END, 'waktu (detik)');
    texts(kit, 'Menembus seluruh Bumi', `${count} tabrakan`, `lewat bidang ${v.area} cm², detik ke-${formatNumber(time, 0)}`, 'Bumi hampir tidak terasa bagi neutrino', 'Ukuran tidak sebanding. Sebutir mewakili miliaran.', true);
    return {
      formulaHtml: `menabrak = ${formatNumber(SOLAR_FLUX / 1e9, 0)} miliar × ${formatSci(EARTH_SHARE, 1)} = <b>${formatNumber(EARTH_RATE, 2)} tiap detik tiap cm²</b>`,
      items: [
        { label: 'Datang ke bidang ini', value: formatNumber((SOLAR_FLUX * v.area) / 1e9, 0), unit: 'miliar per detik' },
        { label: 'Menabrak, rata-rata', value: formatNumber(EARTH_RATE * v.area, 2), unit: 'per detik' },
        { label: 'Satu yang menabrak dari', value: formatNumber(1 / EARTH_SHARE / 1e9, 0), unit: 'miliar' },
      ],
      note: 'Bumi dianggap terdiri dari inti besi, mantel, dan kulit batuan. Hitungan untuk neutrino yang paling banyak (0,27 MeV). Yang menabrak umumnya hanya berbelok, tidak lenyap.',
    };
  };

  const COUNT = 40;
  const LENGTH = 168;
  const drawLead = (v: Values, time: number): Readout => {
    const share = passLead(v.thickness);
    view.box([8, 0, 0], [LENGTH, 56, 56], COLORS.lead, { opacity: 0.42, bias: -200 });
    let [passed, stopped] = [0, 0];
    for (let k = 0; k < COUNT; k += 1) {
      // every neutrino gets its own depth; together they follow the law exactly
      const reach = (-Math.log((((k * 17) % COUNT) + 0.5) / COUNT) * LEAD_RANGE) / v.thickness;
      const u = (time - 0.1 * k) / 5;
      if (u < 0) continue;
      const stop = Math.min(reach, 1);
      const inside = (u * 215 - 30) / LENGTH;
      const x = -76 + LENGTH * (reach < 1 ? Math.min(inside, stop) : inside);
      const spot: Vec3 = [x, (hash(k + 40) - 0.5) * 44, (hash(k + 80) - 0.5) * 44];
      if (reach < 1 && inside >= stop) { stopped += 1; view.ball(spot, 3, COLORS.hit, { bias: 200 }); }
      else { if (inside >= 1) passed += 1; if (u <= 1.05) view.ball(spot, 2.4, COLORS.electron, { bias: 200 }); }
    }
    view.label([8, -28, 28], 'k-text', `timbal setebal ${formatNumber(v.thickness, 1)} tahun cahaya`, { dy: 18 });
    view.paint(kit.layer);
    const { X, Y } = axes(kit, GRAPH, 20, 100, 'tebal (tahun cahaya)', 'tanpa tabrakan (%)');
    kit.path(curve(Array.from({ length: 41 }, (_, i) => [X(i / 2), Y(100 * passLead(i / 2))])), COLORS.electron, 2.2);
    kit.circle(X(v.thickness), Y(100 * share), 4, '#ffffff', '#0f172a');
    kit.text(332, 238, `kuning: menabrak ${stopped}`, 'k-muted', 'middle', COLORS.hit);
    kit.text(332, 251, `sudah lolos ${passed}`, 'k-muted', 'middle', COLORS.electron);
    texts(kit, 'Menembus timbal', `lolos ${percent(share)}`, '40 neutrino sebagai contoh', Math.abs(share - 0.5) < 0.01 ? 'Setebal ini, separuh menabrak' : share > 0.5 ? 'Lebih dari separuh lolos tanpa menabrak' : 'Lebih dari separuh akhirnya menabrak', 'Perjalanan bertahun-tahun ditayangkan dalam 10 detik.', share >= 0.5, COLORS.electron);
    return {
      formulaHtml: `lolos = e<sup>−tebal / ${formatNumber(LEAD_RANGE, 1)} tahun cahaya</sup> = <b>${percent(share)}</b>`,
      items: [
        { label: 'Lolos tanpa tabrakan', value: percent(share) },
        { label: 'Tebal agar separuh menabrak', value: formatNumber(LEAD_RANGE * Math.LN2, 1), unit: 'tahun cahaya' },
      ],
      note: 'Satu tahun cahaya sekitar 9,5 triliun km. Hitungan untuk neutrino 0,27 MeV. Bola kuning berhenti di tempat tabrakan pertamanya; sebenarnya kebanyakan hanya berbelok.',
    };
  };

  const { scene, redraw } = runner(FIRST, 6, END, (v, time) => {
    kit.clear();
    return v.target === 'hand' ? drawHand(v, time) : v.target === 'earth' ? drawEarth(v, time) : drawLead(v, time);
  }, orbit.reset, kit.destroy);
  return scene;
}
