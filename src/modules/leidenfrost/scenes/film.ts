// Menengah level: heat crossing the thin steam film, and the energy budget of a whole drop with the steam it turns into.
import { BOIL, conduction, filmFlux, meltDown, steam, WATER } from '../../../core/physics/leidenfrost';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, hash, niceMax, part, pathOf, span, stage } from './view';

interface Values {
  topic: 'film' | 'energy';
  layer: 'steam' | 'water';
  plate: number; // °C
  film: number; // µm
  volume: number; // µL
  start: number; // °C
}

const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const PLAY = 9; // s
const SLAB = 5e-3; // m, thickness of the example layer of water

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 152, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Kalor melewati selaput uap di bawah tetes, atau anggaran energi satu tetes', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.14, 0.6] });
  let v: Values = { topic: 'film', layer: 'steam', plate: 300, film: 100, volume: 50, start: 20 };
  let played: number | null = null;

  const film = (time: number): Readout => {
    const isSteam = v.layer === 'steam';
    const gas = steam(v.plate);
    const k = isSteam ? gas.conductivity : WATER.conductivity;
    const flux = conduction(k, v.plate - BOIL, v.film * 1e-6);
    const other = isSteam ? conduction(WATER.conductivity, v.plate - BOIL, v.film * 1e-6) : filmFlux(v.plate, v.film * 1e-6);
    const [long, deep] = [150, 70];
    const gap = v.film * 0.28;
    const base = -46;
    view.box([0, base - 13, 0], [long + 24, 26, deep + 8], '#7c5a4a', { bias: -300 });
    view.box([0, base + gap / 2, 0], [long, gap, deep], isSteam ? '#cbd5e1' : COLORS.water, { bias: -150, opacity: isSteam ? 0.16 : 0.55 });
    view.box([0, base + gap + 29, 0], [long, 58, deep], '#0ea5e9', { bias: 0, opacity: 0.75 });
    // heat packets: how many cross follows the heat flux
    const packets = Math.max(3, Math.min(70, Math.round(flux / 9000)));
    for (let j = 0; j < packets; j += 1) {
      const u = part(time * 0.7 + hash(j + 3));
      view.ball([(hash(j) - 0.5) * (long - 14), base + 1 + (gap - 2) * u, (hash(j + 200) - 0.5) * (deep - 12)], 2.6, COLORS.heat, { bias: 200 });
    }
    // new steam leaves sideways
    if (isSteam) for (let j = 0; j < 26; j += 1) {
      const u = part(time * 0.45 + hash(j + 90));
      const side = j % 2 === 0 ? 1 : -1;
      const from = hash(j + 300) * long * 0.45;
      view.ball([side * (from + (long * 0.5 + 18 - from) * u), base + gap * (1 - 0.5 * u) * 0.92, (hash(j + 400) - 0.5) * (deep - 10)], 2.4 + u, COLORS.steam, { opacity: 0.7 * (1 - 0.6 * u), bias: 150 });
    }
    view.label([0, base + gap + 30, deep / 2], 'k-text', `air ${BOIL} °C`, { dy: 4 });
    view.label([0, base - 13, deep / 2], 'k-text', `logam ${v.plate} °C`, { dy: 6 });
    view.line([[-long / 2 - 8, base, deep / 2], [-long / 2 - 8, base + gap, deep / 2]], COLORS.mark, 2, { bias: 400 });
    view.label([-long / 2, base + gap + 58, deep / 2], 'k-text', `celah ${v.film} µm berisi ${isSteam ? 'uap' : 'air'}`, { dx: -14, dy: -26, anchor: 'start', fill: COLORS.mark });
    view.paint(kit.layer);

    const points = Array.from({ length: 31 }, (_, j) => 50 + j * 5);
    const value = (e: number) => conduction(k, v.plate - BOIL, e * 1e-6) / 1000;
    const { X, Y } = axes(kit, GRAPH, 200, niceMax(value(50)), 'tebal celah (µm)', 'kalor (kW/m²)');
    kit.path(pathOf(points.map((e) => [X(e), Y(value(e))])), isSteam ? COLORS.steam : COLORS.water, 2.2);
    kit.circle(X(v.film), Y(value(v.film)), 4.5, '#ffffff', '#0f172a');
    kit.text(330, 240, isSteam ? 'celah berisi uap' : 'celah berisi air', 'k-text', 'middle', isSteam ? COLORS.steam : COLORS.water);

    const ratio = Math.max(flux, other) / Math.min(flux, other);
    const down = meltDown(flux);
    kit.text(12, 18, `Aliran kalor ${formatNumber(flux / 1000, flux < 1e5 ? 1 : 0)} kW/m²`, 'k-strong');
    kit.text(388, 18, `beda suhu ${v.plate - BOIL} °C`, 'k-strong', 'end', COLORS.heat);
    kit.text(12, 34, `air 5 mm habis dalam ${span(SLAB / down)}`, 'k-text');
    kit.text(200, 272, isSteam ? `Uap menahan kalor: ${formatNumber(ratio, 0)} kali lebih kecil daripada lewat air` : `Seandainya air menempel: kalor ${formatNumber(ratio, 0)} kali lebih besar`, 'k-strong', 'middle', isSteam ? COLORS.good : COLORS.hot);
    kit.text(200, 288, 'Jingga: kalor yang menyeberang. Tebal celah diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: `q = k ΔT / e = ${formatNumber(k, 3)} × ${v.plate - BOIL} / ${v.film} µm = <b>${formatNumber(flux / 1000, flux < 1e5 ? 1 : 0)} kW/m²</b>`,
      items: [
        { label: 'Permukaan air menyusut', value: formatNumber(down * 6e4, 2), unit: 'mm/menit' },
        ...(isSteam ? [{ label: 'Uap baru tiap cm²', value: formatNumber((flux / (WATER.latent * gas.density)) * 100, 1), unit: 'cm³/detik' }] : []),
        { label: isSteam ? 'Daya hantar uap k' : 'Daya hantar air k', value: formatNumber(k, 3), unit: 'W/(m K)' },
      ],
      note: isSteam ? 'Hanya kalor hantaran dari bawah yang dihitung, dengan celah rata dan tebal tetap.' : 'Hanya perbandingan. Air sungguhan yang menempel pada logam sepanas ini langsung mendidih dan tidak membentuk lapisan diam.',
    };
  };

  const energy = (time: number): Readout => {
    const mass = v.volume * 1e-6; // kg, 1 g per cm³ when it is measured out
    const warm = mass * WATER.heat * (BOIL - v.start);
    const boil = mass * WATER.latent;
    const total = warm + boil;
    const used = total * Math.min(1, time / PLAY);
    const temperature = warm > 0 ? v.start + (BOIL - v.start) * Math.min(1, used / warm) : BOIL;
    const gone = Math.min(1, Math.max(0, (used - warm) / boil));
    const full = (mass / steam(v.plate).density) * 1e9; // mm³ of steam
    const scale = 1.55; // px per mm, the same for water and steam
    const floor = -58;
    const cube = Math.cbrt(full * gone) * scale;
    const water = Math.cbrt(v.volume * (1 - gone)) * scale;
    view.box([0, floor - 5, 0], [196, 10, 104], COLORS.dark, { bias: -300 });
    if (water > 0.3) view.box([-76, floor + water / 2, 10], [water, water, water], COLORS.water, { bias: 100 });
    const side = Math.cbrt(full) * scale;
    const corner = (dx: number, dy: number, dz: number): [number, number, number] => [22 + (dx * side) / 2, floor + dy * side, (dz * side) / 2];
    for (const [a, b] of [[[-1, 0, 1], [1, 0, 1]], [[-1, 1, 1], [1, 1, 1]], [[-1, 1, -1], [1, 1, -1]], [[-1, 0, 1], [-1, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[-1, 1, 1], [-1, 1, -1]], [[1, 1, 1], [1, 1, -1]], [[1, 0, 1], [1, 0, -1]], [[1, 0, -1], [1, 1, -1]]]) view.line([corner(a[0], a[1], a[2]), corner(b[0], b[1], b[2])], COLORS.metal, 1, { dash: '3 3', bias: -20 });
    if (cube > 0.5) {
      view.box([22, floor + cube / 2, 0], [cube, cube, cube], '#bae6fd', { opacity: 0.4, bias: -60 });
      for (let j = 0; j < 30; j += 1) view.ball([22 + (Math.abs(2 * part(hash(j) + time * 0.11) - 1) - 0.5) * (cube - 4), floor + 2 + Math.abs(2 * part(hash(j + 60) + time * 0.09) - 1) * (cube - 4), (hash(j + 120) - 0.5) * (cube - 4)], Math.min(2.2, cube / 8), COLORS.steam, { opacity: 0.8, bias: 60 });
    }
    view.label([-76, floor, 10], 'k-text', 'air', { dy: 24, fill: COLORS.water });
    view.label([22, floor, side / 2], 'k-text', 'uap', { dy: 18, fill: COLORS.steam });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, niceMax(total), 120, 'energi masuk (J)', 'suhu air (°C)');
    kit.path(pathOf([[X(0), Y(v.start)], [X(warm), Y(BOIL)]]), COLORS.heat, 2.4);
    kit.path(pathOf([[X(warm), Y(BOIL)], [X(total), Y(BOIL)]]), COLORS.water, 2.4);
    kit.circle(X(used), Y(temperature), 4.5, '#ffffff', '#0f172a');
    kit.text(330, 240, 'jingga: menghangat', 'k-text', 'middle', COLORS.heat);
    kit.text(330, 254, 'biru: menguap', 'k-text', 'middle', COLORS.water);

    kit.text(12, 18, `Tetes ${v.volume} mm³ perlu ${formatNumber(total, total < 99.5 ? 1 : 0)} J`, 'k-strong');
    kit.text(388, 18, `suhu ${formatNumber(temperature, 0)} °C`, 'k-strong', 'end', COLORS.heat);
    kit.text(12, 34, `sudah masuk ${formatNumber(used, used < 99.5 ? 1 : 0)} J`, 'k-text');
    kit.text(200, 272, gone >= 1 ? `Habis: uapnya ${formatNumber(full / v.volume, 0)} kali volume air` : used < warm ? 'Air masih menghangat sampai 100 °C' : 'Suhu tetap 100 °C, semua energi untuk menguap', 'k-strong', 'middle', gone >= 1 ? COLORS.good : used < warm ? COLORS.heat : COLORS.water);
    kit.text(200, 288, 'Kubus air dan kubus uap digambar pada skala yang sama.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = m c ΔT + m L = ${formatNumber(warm, 1)} + ${formatNumber(boil, 1)} = <b>${formatNumber(total, 1)} J</b>`,
      items: [
        { label: 'Bagian untuk menguap', value: formatNumber((100 * boil) / total, 0), unit: '%' },
        { label: 'Volume uap', value: formatNumber(full / 1000, 0), unit: 'cm³' },
      ],
      note: `Uap dianggap bersuhu rata-rata selaput, ${formatNumber((v.plate + BOIL) / 2, 0)} °C. Energi untuk memanaskan uap di atas 100 °C tidak dihitung.`,
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'film' ? film(played ?? 1) : energy(played ?? PLAY * 0.5);
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || (v.topic === 'energy' && played >= PLAY)) played = 0;
      played = v.topic === 'energy' ? Math.min(PLAY, played + dt) : played + dt;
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
