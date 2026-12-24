// Lanjut level: least work of desalination, flux along a membrane channel, and strong salt water where the ideal rule fails.
import { brinePressure, channel, idealSalt, leastWork, leftoverPressure, osmoticCoefficient, PERMEANCE, realSalt, steadyWork, STEPS } from '../../../core/physics/osmosis';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, niceMax, scattered, stage, wander } from './view';

interface Values {
  topic: 'work' | 'flux' | 'strong';
  salinity: number; // g/L
  recovery: number; // %
  pressure: number; // bar
  area: number; // m² for 1 m³/h of feed
  molality: number; // mol per kg of water
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const PLAY = 9; // s
const WATERS = 111; // twice 55.5 mol per kg, so 2 ion pairs per unit of molality

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Kerja memeras air laut, aliran di sepanjang membran, atau larutan garam yang sangat pekat', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.12, 0.55] });
  let v: Values = { topic: 'work', salinity: 35, recovery: 50, pressure: 55, area: 40, molality: 1 };
  let played: number | null = null;

  const work = (time: number): Readout => {
    const r = v.recovery / 100;
    const taken = r * (time / PLAY);
    const now = leftoverPressure(v.salinity, taken);
    const last = leftoverPressure(v.salinity, r);
    const low = -52;
    const [high, deep, long] = [56, 48, 112];
    const wallX = 26;
    const pistonX = wallX - long * (1 - taken);
    view.box([-6, low - 3, 0], [204, 5, deep + 8], COLORS.steel, { bias: -300 });
    view.box([(pistonX + wallX) / 2, low + high / 2, 0], [wallX - pistonX, high, deep], '#0e7490', { bias: -100, opacity: 0.35 + 0.3 * taken });
    view.box([pistonX - 4, low + high / 2, 0], [8, high, deep], COLORS.glass, { bias: 30 });
    view.arrow([pistonX - 10 - 24 * (now / last), low + high + 14, 0], [pistonX - 4, low + high + 14, 0], COLORS.press, 4, { bias: 200 });
    for (let k = 0; k < 6; k += 1) view.box([wallX, low + 5 + k * 9.8, 0], [3, 6, deep], COLORS.membrane, { bias: 10, opacity: 0.85 });
    const level = 3 + taken * high * 1.05;
    view.box([64, low + level / 2, 0], [70, level, deep], '#1d4ed8', { bias: -100, opacity: 0.55 });
    view.line([[99, low, deep / 2], [99, low + high, deep / 2], [99, low + high, -deep / 2], [99, low, -deep / 2]], COLORS.glass, 1, { bias: 5 });
    const ions = Math.round(v.salinity * 0.7);
    for (let k = 0; k < ions; k += 1) {
      const [a, b, c] = wander(k, time);
      view.ball([pistonX + 5 + a * (wallX - pistonX - 10), low + 5 + b * (high - 10), (c - 0.5) * (deep - 10)], 2.8, COLORS.salt, { bias: 60 });
    }
    if (played !== null && time < PLAY) {
      for (let k = 0; k < 8; k += 1) {
        const u = (time * 0.6 + k / 8) % 1;
        view.ball([wallX - 14 + 34 * u, low + 9.8 + 9.8 * (k % 4) * (1 - u), (scattered(k)[2] - 0.5) * 32], 2.8, '#e0f2fe', { bias: 100 });
      }
    }
    view.label([pistonX - 4, low + high + 14, 0], 'k-text', `${formatNumber(now, 0)} bar`, { dx: 5, dy: 4, anchor: 'start', fill: COLORS.press });
    view.label([-30, low, deep / 2], 'k-text', 'air garam', { dy: 22, fill: COLORS.salt });
    view.label([64, low, deep / 2], 'k-text', 'air tawar', { dy: 22, fill: COLORS.water });
    view.paint(kit.layer);

    const right = 100;
    const { X, Y } = axes(kit, GRAPH, right, niceMax(last), 'air yang diambil (%)', 'tekanan (bar)');
    const curve = (to: number) => Array.from({ length: 41 }, (_, i) => (i * to) / 40).map((x) => `${X(100 * x).toFixed(1)} ${Y(leftoverPressure(v.salinity, x)).toFixed(1)}`).join(' L ');
    if (taken > 0) kit.path(`M ${X(0)} ${Y(0)} L ${curve(taken)} L ${X(100 * taken).toFixed(1)} ${Y(0)} Z`, 'none', 0, 'rgba(74,222,128,0.35)');
    kit.path(`M ${curve(r)}`, COLORS.salt, 2.2);
    kit.path(`M ${X(0)} ${Y(last)} H ${X(100 * r)} V ${Y(0)}`, COLORS.press, 1.2);
    kit.circle(X(100 * taken), Y(now), 4, '#ffffff', '#0f172a');
    kit.text(326, 254, 'hijau: kerja terkecil', 'k-text', 'middle', COLORS.good);

    const least = leastWork(v.salinity, r);
    kit.text(12, 18, `Kerja terkecil ${formatNumber(least, 2)} kWh/m³`, 'k-strong');
    kit.text(388, 18, `${formatNumber(100 * taken, 0)}% diambil`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, `air garam ${v.salinity} g/L, target ${v.recovery}%`, 'k-text');
    kit.text(200, 272, time < PLAY ? 'Sisa air makin asin, jadi tekanannya harus naik' : `Untuk tetes terakhir perlu ${formatNumber(last, 0)} bar`, 'k-strong', 'middle', time < PLAY ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Garis merah: memakai satu tekanan tetap sejak awal.', 'k-muted', 'middle');
    return {
      formulaHtml: `w = (Π<sub>0</sub> / r) ln[1 / (1 − r)] = <b>${formatNumber(least, 2)} kWh/m³</b>`,
      items: [
        { label: 'Tekanan osmotik awal', value: formatNumber(brinePressure(v.salinity), 1), unit: 'bar' },
        { label: 'Kerja terkecil', value: formatNumber(least, 2), unit: 'kWh/m³' },
        { label: 'Dengan satu tekanan tetap', value: formatNumber(steadyWork(v.salinity, r), 2), unit: 'kWh/m³' },
      ],
      note: 'Energi per m³ air tawar, rumus ideal pada 25 °C, tanpa gesekan dan tanpa kerugian pompa. Pada tekanan tetap, energi sisa air asin dianggap dipakai lagi seluruhnya.',
      done: played !== null && played >= PLAY,
    };
  };

  const flux = (time: number): Readout => {
    const feed = channel(v.salinity, v.pressure, v.area);
    const own = brinePressure(v.salinity);
    const flows = v.pressure > own;
    const out = 1 - feed[STEPS];
    const end = own / feed[STEPS];
    const local = (k: number) => (flows ? PERMEANCE * Math.max(0, v.pressure - own / feed[k]) : 0);
    const [from, long] = [-98, 196];
    const top = 6;
    view.box([0, top - 38, 0], [long, 26, 44], '#1d4ed8', { bias: -100, opacity: flows ? 0.45 : 0.12 });
    view.box([0, top + 14, 0], [long, 28, 44], '#0e7490', { bias: -40, opacity: 0.4 });
    for (let k = 0; k < 14; k += 1) view.box([from + 7 + k * 14, top - 3, 0], [9, 3, 44], COLORS.membrane, { bias: 10, opacity: 0.85 });
    // place along the channel after a travel time: the stream slows down as water leaves
    const spent = [0];
    for (let k = 0; k < STEPS; k += 1) spent.push(spent[k] + 1 / STEPS / feed[k]);
    const place = (t: number) => {
      const k = Math.max(0, spent.findIndex((s) => s >= t) - 1);
      return Math.min(1, (k + (t - spent[k]) / (spent[k + 1] - spent[k])) / STEPS);
    };
    const speed = 0.16;
    const riders = 60;
    for (let j = 0; j < riders; j += 1) {
      const travel = ((time * speed + j / riders) % 1) * spent[STEPS];
      const at = place(travel);
      const [a, b, c] = scattered(j + 5);
      const x = from + 4 + at * (long - 8);
      if (j % 3 === 0) {
        view.ball([x, top + 5 + b * 18, (c - 0.5) * 34], 3, COLORS.salt, { bias: 60 });
        continue;
      }
      // a water ball leaves where the remaining stream falls below its own mark
      const leave = feed.findIndex((q) => q < a);
      const gone = leave >= 0 ? travel - spent[leave] : -1;
      if (gone <= 0) view.ball([x, top + 4 + b * 20, (c - 0.5) * 34], 2.6, COLORS.water, { bias: 50 });
      else {
        const fall = Math.min(1, gone / 0.12);
        const start = from + 4 + (leave / STEPS) * (long - 8);
        const drift = start + gone * 40;
        if (drift < from + long - 6) view.ball([drift, top + 4 - 38 * fall, (c - 0.5) * 34], 2.6, '#e0f2fe', { bias: 80 });
      }
    }
    if (flows) for (const k of [10, 55, 100, 145, 190]) {
      const length = 0.36 * local(k);
      if (length > 0.6) view.arrow([from + (k / STEPS) * long, top - 6, 24], [from + (k / STEPS) * long, top - 6 - length - 5, 24], COLORS.good, 3, { bias: 200 });
    }
    view.label([from, top + 28, -22], 'k-text', `masuk: Π ${formatNumber(own, 0)} bar`, { dx: -2, dy: -10, anchor: 'start', fill: COLORS.salt });
    view.label([from + long, top + 28, -22], 'k-text', `keluar: Π ${formatNumber(end, 0)} bar`, { dx: 0, dy: -10, anchor: 'end', fill: COLORS.salt });
    view.label([0, top - 51, 22], 'k-text', flows ? 'air tawar' : 'tidak ada air tawar', { dy: 18, fill: COLORS.water });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, niceMax(Math.max(v.pressure, end)), 'letak di membran (%)', 'tekanan (bar)');
    kit.path(`M ${feed.filter((_, k) => k % 5 === 0).map((q, k) => `${X((k * 500) / STEPS).toFixed(1)} ${Y(own / q).toFixed(1)}`).join(' L ')}`, COLORS.salt, 2.2);
    kit.line(X(0), Y(v.pressure), X(100), Y(v.pressure), COLORS.press, 1.6);
    kit.text(326, 240, 'merah: pompa', 'k-text', 'middle', COLORS.press);
    kit.text(326, 254, 'jingga: osmotik', 'k-text', 'middle', COLORS.salt);

    const near = flows && end > 0.95 * v.pressure;
    const mean = (1000 * out) / v.area;
    kit.text(12, 18, `Aliran rata-rata ${formatNumber(mean, 1)} L/m² per jam`, 'k-strong');
    kit.text(388, 18, `air tawar ${formatNumber(100 * out, 0)}%`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, `pompa ${v.pressure} bar, membran ${v.area} m²`, 'k-text');
    kit.text(200, 272, !flows ? 'Pompa di bawah tekanan osmotik: tidak ada hasil' : near ? 'Di ujung, dorongannya hampir habis' : 'Dorongan masih tersisa sampai ke ujung', 'k-strong', 'middle', flows && !near ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Panah hijau: aliran air lewat membran di tempat itu.', 'k-muted', 'middle');
    return {
      formulaHtml: `J = A (P − Π): di awal <b>${formatNumber(local(0), 1)}</b>, di ujung <b>${formatNumber(local(STEPS), 1)}</b> L/m² per jam`,
      items: [
        { label: 'Air tawar yang didapat', value: formatNumber(100 * out, 1), unit: '%' },
        { label: 'Batas pada tekanan ini', value: formatNumber(flows ? 100 * (1 - own / v.pressure) : 0, 1), unit: '%' },
        { label: 'Garam di ujung', value: formatNumber(v.salinity / feed[STEPS], 0), unit: 'g/L' },
      ],
      note: `Untuk 1 m³ air garam per jam. Kemampuan membran A = ${PERMEANCE} L/m² per jam tiap bar hanya nilai contoh. Penumpukan garam di dekat membran dan garam yang bocor tidak dihitung.`,
      done: played !== null && played >= PLAY,
    };
  };

  const strong = (time: number): Readout => {
    const m = v.molality;
    const [ideal, real, phi] = [idealSalt(m), realSalt(m), osmoticCoefficient(m)];
    const side = 118;
    const spot = (k: number): [number, number, number] => {
      const [a, b, c] = wander(k, time, 0.035);
      return [(a - 0.5) * side, (b - 0.5) * side - 4, (c - 0.5) * side];
    };
    view.box([0, -4, 0], [side + 12, side + 12, side + 12], '#1d4ed8', { bias: -400, opacity: 0.25 });
    for (let k = 0; k < WATERS; k += 1) view.ball(spot(k), 3.6, COLORS.water, { opacity: 0.75 });
    const pairs = Math.round(2 * m);
    for (let k = 0; k < 2 * pairs; k += 1) view.ball(spot(k + 400), k % 2 === 0 ? 5 : 6.5, k % 2 === 0 ? COLORS.salt : COLORS.good, { bias: 10 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 6, 400, 'garam (mol per kg air)', 'tekanan osmotik (bar)');
    kit.line(X(0), Y(0), X(6), Y(idealSalt(6)), COLORS.glass, 1.6, '4 3');
    kit.path(`M ${Array.from({ length: 61 }, (_, i) => `${X(i / 10).toFixed(1)} ${Y(i === 0 ? 0 : realSalt(i / 10)).toFixed(1)}`).join(' L ')}`, COLORS.salt, 2.2);
    kit.circle(X(m), Y(real), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: hasil ukur', 'k-text', 'middle', COLORS.salt);
    kit.text(326, 254, 'putus-putus: rumus ideal', 'k-muted', 'middle');

    const off = 100 * (ideal / real - 1);
    kit.text(12, 18, `Tekanan osmotik ${formatNumber(real, 0)} bar`, 'k-strong');
    kit.text(388, 18, `rumus ideal ${formatNumber(ideal, 0)} bar`, 'k-strong', 'end', COLORS.glass);
    kit.text(12, 34, `${formatNumber(WATERS / (2 * pairs), 1)} molekul air untuk tiap ion`, 'k-text');
    kit.text(200, 272, Math.abs(off) < 2 ? 'Rumus ideal kebetulan hampir tepat di sini' : off > 0 ? `Rumus ideal terlalu tinggi ${formatNumber(off, 0)}%` : `Rumus ideal terlalu rendah ${formatNumber(-off, 0)}%`, 'k-strong', 'middle', Math.abs(off) < 2 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, `Biru: ${WATERS} molekul air. Jingga: ${pairs} Na⁺. Hijau: ${pairs} Cl⁻.`, 'k-muted', 'middle');
    return {
      formulaHtml: `Π = φ i m ρ R T = ${formatNumber(phi, 3)} × ${formatNumber(ideal, 1)} bar = <b>${formatNumber(real, 1)} bar</b>`,
      items: [
        { label: 'Koefisien osmotik φ', value: formatNumber(phi, 3) },
        { label: 'Hasil ukur', value: formatNumber(real, 1), unit: 'bar' },
        { label: 'Rumus ideal', value: formatNumber(ideal, 1), unit: 'bar' },
      ],
      note: 'NaCl dalam air pada 25 °C. Kurva hasil ukur memakai rumus Pitzer yang dicocokkan dengan data. Perbandingan banyak ion dan air sesuai, tetapi ukuran dan letaknya tidak.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return { work, flux, strong }[v.topic](played ?? PLAY);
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
