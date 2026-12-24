// Lanjut level: how much helium the first minutes left, and how the electrons were bound into the first atoms (Saha equation).
import { freePath, freeShare, frozenRatio, halfTemperature, heliumShare, LIGHT_YEAR, NEUTRON_LIFE, neutronShare, redshift } from '../../../core/physics/big-bang';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, frame, glow, noise, photon, spread, stage, wrap } from './view';

interface Values {
  mode: string;
  freeze: number; // MeV
  wait: number; // s
  heat: number; // K
  eta: number; // nucleons per 10^10 photons
}

const PLAY = 7;
const DECAY = 4; // s of play until fusion
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const HALF = 56;
const SIDE = 4;
const HOT = 5000;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 146, scale: 1, yaw: 0.42, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Kotak berisi proton dan neutron yang menjadi inti helium, atau proton dan elektron yang menjadi atom, serta grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { mode: 'helium', freeze: 0.75, wait: 180, heat: 3750, eta: 6.1 };
  let played: number | null = null;

  function helium(time: number): Readout {
    const running = played !== null;
    const seconds = running ? v.wait * clamp(time / DECAY) : v.wait;
    const joined = running ? clamp((time - DECAY) / 2) : 1;
    const share = neutronShare(v.freeze, seconds);
    const y = heliumShare(neutronShare(v.freeze, v.wait));
    const total = SIDE ** 3;
    const left = Math.round(total * share);
    // The order in which the neutrons decay is fixed; the last pairs left share a helium nucleus with two protons.
    const last = Math.round(total * neutronShare(v.freeze, v.wait));
    const order = Array.from({ length: total }, (_, i) => i).sort((a, b) => noise(a + 5) - noise(b + 5));
    const nuclei = Math.floor(last / 2);
    const rank = new Map(order.map((site, n) => [site, n]));
    const spot = (site: number): Vec3 => {
      const c = [site % SIDE, Math.floor(site / SIDE) % SIDE, Math.floor(site / SIDE ** 2)];
      return c.map((k, n) => ((k + 0.5) / SIDE - 0.5) * 2 * HALF + 5 * Math.sin(time * 1.6 + site * 2.3 + n * 2)) as unknown as Vec3;
    };
    frame(view, HALF);
    const corner = [[1, 1, 1], [-1, -1, 1], [1, -1, -1], [-1, 1, -1]];
    for (let site = 0; site < total; site += 1) {
      const n = rank.get(site) as number;
      let p = spot(site);
      // neutrons 0..last-1 pair up two by two; the protons come from the end of the list
      const group = n < nuclei * 2 ? Math.floor(n / 2) : n >= total - nuclei * 2 ? Math.floor((total - 1 - n) / 2) : -1;
      if (group >= 0 && joined > 0) {
        const centre = spot(order[group * 2]);
        const c = corner[(n < nuclei * 2 ? 0 : 2) + (n < nuclei * 2 ? n % 2 : (total - 1 - n) % 2)];
        p = p.map((x, k) => x + (centre[k] + c[k] * 2.8 - x) * joined) as unknown as Vec3;
      }
      view.ball(p, 3.6, n < left ? COLORS.neutron : COLORS.proton);
      if (joined === 1 && group >= 0 && n < nuclei * 2 && n % 2 === 0) view.ball(spot(order[group * 2]), 10, '#fde047', { opacity: 0.22, bias: 12 });
    }
    view.paint(kit.layer);

    const top = frozenRatio(v.freeze) / (1 + frozenRatio(v.freeze)) > 0.2 ? 30 : 20;
    const { X, Y } = axes(kit, GRAPH, 600, top, 'waktu (s)', 'neutron (%)');
    const line = (to: number) => Array.from({ length: 61 }, (_, i) => `${X((to * i) / 60).toFixed(1)} ${Y(100 * neutronShare(v.freeze, (to * i) / 60)).toFixed(1)}`).join(' L ');
    kit.path(`M ${line(600)}`, COLORS.muted, 1.5);
    kit.path(`M ${line(Math.max(1, seconds))}`, COLORS.curve, 2.4);
    kit.line(X(v.wait), GRAPH.y, X(v.wait), GRAPH.y + GRAPH.height, COLORS.good, 1, '3 3');
    kit.circle(X(seconds), Y(100 * share), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: mulai menyatu', 'k-muted', 'middle');

    kit.text(12, 18, `Neutron ${formatNumber(share * 100, 1)}% dari nukleon`, 'k-strong');
    kit.text(388, 18, joined === 1 ? `helium ${formatNumber(y * 100, 1)}% massa` : `${formatNumber(seconds, 0)} detik`, 'k-strong', 'end', joined === 1 ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `awal 1 neutron tiap ${formatNumber(1 / frozenRatio(v.freeze), 1)} proton`, 'k-text');
    kit.text(200, 272, joined < 1 && seconds < v.wait ? 'Neutron bebas berubah menjadi proton satu per satu' : joined < 1 ? 'Neutron yang tersisa bergabung dengan proton' : Math.abs(y - 0.245) < 0.01 ? 'Hampir semua neutron masuk ke helium: kira-kira 25%' : y > 0.245 ? 'Neutronnya lebih banyak, jadi heliumnya terlalu banyak' : 'Neutronnya lebih sedikit, jadi heliumnya terlalu sedikit', 'k-strong', 'middle', joined === 1 && Math.abs(y - 0.245) < 0.01 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Merah: proton. Abu-abu: neutron. Kotak mewakili 64 nukleon.', 'k-muted', 'middle');
    return {
      formulaHtml: `Y = 2X<sub>n</sub> = 2 × ${formatNumber(neutronShare(v.freeze, v.wait), 3)} = <b>${formatNumber(y * 100, 1)}%</b>`,
      items: [
        { label: 'Perbandingan n/p saat membeku', value: formatNumber(frozenRatio(v.freeze), 3) },
        { label: 'Neutron yang belum meluruh', value: formatNumber(100 * Math.exp(-v.wait / NEUTRON_LIFE), 0), unit: '%' },
        { label: 'Hidrogen', value: formatNumber((1 - y) * 100, 1), unit: '% massa' },
      ],
      note: 'Pertukaran proton dan neutron dianggap berhenti mendadak, lalu semua neutron yang tersisa masuk ke helium-4. Hitungan lengkap mengikuti banyak reaksi sekaligus.',
      done: played !== null && played >= PLAY,
    };
  }

  function atoms(time: number): Readout {
    const eta = v.eta * 1e-10;
    const kelvin = played === null ? v.heat : HOT + (v.heat - HOT) * clamp(time / (PLAY - 1));
    const x = freeShare(kelvin, eta);
    const total = 27;
    const free = Math.round(total * x);
    frame(view, HALF);
    for (let i = 0; i < total; i += 1) {
      const c = [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)];
      const p = c.map((k, n) => (k - 1) * 37 + 10 * (noise(i * 3 + n) - 0.5)) as unknown as Vec3;
      view.ball(p, 3.8, COLORS.proton);
      const loose = ((i * 11) % total) < free;
      const angle = time * 5 + i;
      const e: Vec3 = loose
        ? ([0, 1, 2].map((n) => wrap((noise(i * 3 + n + 50) * 2 - 1) * 50 + 30 * Math.sin(time * 1.4 + i * 1.7 + n * 2), 54)) as unknown as Vec3)
        : [p[0] + 9 * Math.cos(angle), p[1] + 9 * Math.sin(angle) * 0.7, p[2] + 9 * Math.sin(angle) * 0.7];
      if (!loose) view.line(Array.from({ length: 25 }, (_, k): Vec3 => {
        const a = (k * Math.PI) / 12;
        return [p[0] + 9 * Math.cos(a), p[1] + 9 * Math.sin(a) * 0.7, p[2] + 9 * Math.sin(a) * 0.7];
      }), '#4ade80', 1, { opacity: 0.7 });
      view.ball(e, 2.2, COLORS.electron);
    }
    // light: many short pieces that change direction, or long straight ones
    const legs = x > 0.5 ? 5 : x > 0.1 ? 2 : 1;
    for (let ray = 0; ray < 3; ray += 1) {
      let at: Vec3 = [-HALF, -36 + 34 * ray, 30 - 30 * ray];
      const path: Vec3[] = [at];
      if (legs === 1) path.push([HALF, at[1] + 6, at[2]]);
      else for (let k = 0; k < legs * 2; k += 1) {
        const d = spread(Math.floor(noise(ray * 20 + k + 7) * 24), 24);
        const step = legs === 5 ? 24 : 42;
        at = at.map((q, n) => Math.max(-HALF, Math.min(HALF, q + d[n] * step + (n === 0 ? step * 0.25 : 0)))) as unknown as Vec3;
        path.push(at);
      }
      view.line(path, COLORS.photon, 1.2, { opacity: 0.6, bias: 20 });
      const s = ((time * 0.45 + ray * 0.33) % 1) * (path.length - 1);
      const k = Math.floor(s);
      const [a, b] = [path[k], path[k + 1]];
      const size = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
      const head = a.map((q, n) => q + (b[n] - q) * (s - k)) as unknown as Vec3;
      if (size > 4) photon(view, head, a.map((q, n) => (b[n] - q) / size) as unknown as Vec3, 5, Math.min(12, (s - k) * size + 0.5), COLORS.photon);
    }
    if (x > 0.02) view.box([0, 0, 0], [2 * HALF, 2 * HALF, 2 * HALF], glow(kelvin), { opacity: 0.3 * x, bias: 300 });
    view.paint(kit.layer);

    const from = 2500;
    const X = (t: number) => GRAPH.x + ((HOT - t) / (HOT - from)) * GRAPH.width;
    const Y = (value: number) => GRAPH.y + GRAPH.height * (1 - value);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 20, GRAPH.y - 12, 'elektron bebas (%)', 'k-muted');
    for (const part of [0.5, 1]) kit.text(GRAPH.x - 5, Y(part) + 3.5, String(part * 100), 'k-muted', 'end');
    for (const t of [5000, 3750, 2500]) kit.text(Math.min(X(t), 380), GRAPH.y + GRAPH.height + 14, formatNumber(t, 0), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'suhu (K), makin dingin →', 'k-muted', 'middle');
    const half = halfTemperature(eta);
    kit.line(X(half), Y(0.5), X(half), Y(0), COLORS.good, 1, '3 3');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => `${X(HOT - 25 * i).toFixed(1)} ${Y(freeShare(HOT - 25 * i, eta)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2);
    kit.circle(X(kelvin), Y(x), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: separuh terikat', 'k-muted', 'middle');

    const path = freePath(kelvin, eta) / LIGHT_YEAR;
    const percent = x < 1e-4 ? '<0,01' : formatNumber(x * 100, x < 0.1 ? 2 : 0);
    kit.text(12, 18, `Suhu ${formatNumber(kelvin, 0)} K, z = ${formatNumber(redshift(kelvin), 0)}`, 'k-strong');
    kit.text(388, 18, `elektron bebas ${percent}%`, 'k-strong', 'end', x > 0.5 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `cahaya menempuh ${distance(path)} antarhamburan`, 'k-text');
    kit.text(200, 272, x > 0.9 ? 'Hampir semua elektron bebas: cahaya terus dibelokkan' : x > 0.1 ? 'Elektron mulai terikat menjadi atom hidrogen' : 'Hampir semua elektron terikat: cahaya lewat bebas', 'k-strong', 'middle', x > 0.5 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Biru: elektron. Kuning: cahaya. Jarak lintasan tidak berskala.', 'k-muted', 'middle');
    return {
      formulaHtml: `x²/(1 − x) = S(T, η) → x = <b>${percent.replace('<', '&lt;')}%</b>`,
      items: [
        { label: 'Separuh terikat pada', value: formatNumber(half, 0), unit: 'K' },
        { label: 'Jarak rata-rata antarhamburan', value: distance(path) },
        { label: 'Foton tiap nukleon', value: formatNumber(1 / eta / 1e9, 2), unit: 'miliar' },
      ],
      note: 'Dihitung untuk hidrogen saja dalam keadaan setimbang. Pada kenyataannya pembentukan atom tertinggal: sekitar 90% netral baru tercapai pada z ≈ 1.070.',
      done: played !== null && played >= PLAY,
    };
  }

  const draw = (): Readout => {
    kit.clear();
    return v.mode === 'atoms' ? atoms(played ?? 0) : helium(played ?? 0);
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

/** Light-years with a sensible size word. */
function distance(years: number): string {
  if (years >= 1e6) return `${formatNumber(years / 1e6, years < 1e8 ? 1 : 0)} juta tahun cahaya`;
  return `${formatNumber(Number(years.toPrecision(3)), 0)} tahun cahaya`;
}
