// Menengah level: an electron and a hole confined in one dot, and the three terms of the Brus formula.
import { brus, chanceInside, excitonRadius, MATERIALS, MEASURED, peakFromSize, swapNmEv, type MaterialId } from '../../../core/physics/quantum-dots';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, curve, frame, GRAPH, niceMax, scattered, stage, visible, waveColor, waveName } from './view';

interface Values {
  graph: 'terms' | 'size' | 'real';
  material: MaterialId;
  size: number;
}

const [ARRIVE, LEAVE, END] = [2, 7, 9]; // s: photon comes in, pair lives, photon goes out
const SCALE = 13.6; // px per nm of radius
const POINTS = 46;

/** Share of the radius below which the particle is found with this chance. */
function radiusOf(chance: number): number {
  let [low, high] = [0, 1];
  for (let i = 0; i < 20; i += 1) {
    const x = (low + high) / 2;
    if (chanceInside(x) < chance) low = x;
    else high = x;
  }
  return low;
}
const CLOUD: Vec3[] = Array.from({ length: POINTS }, (_, k): Vec3 => {
  const r = radiusOf((((k * 17) % POINTS) + 0.5) / POINTS);
  const [a, b] = scattered(k + 40);
  const y = 2 * a - 1;
  return [r * Math.sqrt(1 - y * y) * Math.cos(2 * Math.PI * b), r * y, r * Math.sqrt(1 - y * y) * Math.sin(2 * Math.PI * b)];
});

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Elektron dan lubang terkurung di dalam satu titik kuantum berbentuk bola', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 0.8] });
  let v: Values = { graph: 'terms', material: 'cdse', size: 5 };
  let played: number | null = null;

  const circle = (radius: number, plane: 0 | 1 | 2): Vec3[] => Array.from({ length: 41 }, (_, i): Vec3 => {
    const [a, b] = [radius * Math.cos((i * Math.PI) / 20), radius * Math.sin((i * Math.PI) / 20)];
    return plane === 0 ? [0, a, b] : plane === 1 ? [a, 0, b] : [a, b, 0];
  });

  const draw = (): Readout => {
    const time = played ?? 4;
    const material = MATERIALS[v.material];
    const result = brus(material, v.size);
    const natural = excitonRadius(material);
    const radius = v.size / 2;
    const strong = radius < natural;
    const R = SCALE * radius;
    const nm = result.wavelength;
    const color = waveColor(nm);
    const alive = time >= ARRIVE && time < LEAVE;

    kit.clear();
    const outline = view.at([0, 0, 0]);
    kit.circle(outline.x, outline.y, R, alive ? 'rgba(148,163,184,0.16)' : 'rgba(148,163,184,0.07)', '#94a3b8');
    for (const plane of [0, 1, 2] as const) view.line(circle(R, plane), '#64748b', 1, { bias: plane === 1 ? 0 : -20 });
    if (natural * SCALE < 92) view.line(circle(natural * SCALE, 2), '#f472b6', 1.6, { dash: '5 4', bias: 200 });
    if (alive) {
      CLOUD.forEach(([x, y, z], k) => {
        const electron = k % 2 === 0;
        const beat = 0.35 + 0.65 * Math.sin(time * 5 + k * 2.4) ** 2;
        view.ball([x * R, y * R, z * R], Math.min(3.6, 1.4 + R / 26), electron ? COLORS.electron : COLORS.hole, { opacity: beat, bias: electron ? 4 : 0 });
      });
      // standing wave along the middle line, drawn as height
      const swing = Math.sin(time * 4);
      view.line(Array.from({ length: 41 }, (_, i): Vec3 => {
        const s = (i / 40) * 2 - 1;
        const wave = Math.abs(s) < 1e-6 ? 1 : Math.sin(Math.PI * s) / (Math.PI * s);
        return [s * R, wave * swing * Math.max(9, R * 0.45), 0];
      }), '#ffffff', 2.2, { bias: 260 });
    }
    // the photon that makes the pair and the one that the pair gives back
    const moving = time < ARRIVE ? { u: time / ARRIVE, side: -1, tint: COLORS.invisible, turns: 5 } : time >= LEAVE ? { u: (time - LEAVE) / (END - LEAVE), side: 1, tint: color, turns: 3 } : null;
    if (moving) {
      const middle = moving.side < 0 ? -108 + (108 - R) * moving.u : R + (100 - R) * moving.u;
      const place = outline.x + middle;
      const d = Array.from({ length: 41 }, (_, i) => {
        const s = (i / 40) * 2 - 1;
        return `${i ? 'L' : 'M'} ${Math.min(244, Math.max(6, place + s * 20)).toFixed(1)} ${(outline.y + 7 * Math.sin(s * moving.turns * Math.PI) * Math.cos((s * Math.PI) / 2)).toFixed(1)}`;
      }).join(' ');
      kit.path(d, moving.tint, 2.4);
    }
    view.paint(kit.layer);

    // graphs
    if (v.graph === 'terms') {
      const most = niceMax(material.gap + result.confinement);
      const { Y } = frame(kit, [0, 1], [0, most], [], [most / 2, most], '', 'energi (eV)');
      const bars: [string, number, number, string][] = [['celah', 0, material.gap, COLORS.gap], ['kurung', material.gap, material.gap + result.confinement, COLORS.plus], ['tarik', result.total, material.gap + result.confinement, COLORS.minus], ['foton', 0, result.total, color]];
      bars.forEach(([name, from, to, tint], i) => {
        const x = GRAPH.x + 4 + i * 26;
        kit.rect(x, Y(to), 18, Math.max(1.5, Y(from) - Y(to)), tint, 'none', 1);
        kit.text(x + 9, GRAPH.y + GRAPH.height + (i % 2 ? 26 : 14), name, 'k-muted', 'middle', tint);
      });
      kit.text(321, 240, 'celah + kurung − tarik = foton', 'k-muted', 'middle');
    } else {
      const real = v.graph === 'real';
      const { X, Y } = real ? frame(kit, [2, 7], [1, 5.5], [2, 4, 6], [2, 3, 4, 5], 'garis tengah (nm)', 'energi foton (eV)') : frame(kit, [2, 12], [1, 6], [2, 6, 10], [2, 4, 6], 'garis tengah (nm)', 'energi foton (eV)');
      const last = real ? 7 : 12;
      const points: [number, number][] = [];
      for (let size = 2; size <= last + 0.01; size += 0.1) points.push([X(size), Y(brus(material, size).total)]);
      kit.line(GRAPH.x, Y(material.gap), GRAPH.x + GRAPH.width, Y(material.gap), COLORS.gap, 1.3, '4 3');
      curve(kit, points, COLORS.plus, 2.2);
      if (real && v.material === 'cdse') {
        const seen: [number, number][] = [];
        for (let size = MEASURED.min; size <= MEASURED.max + 0.01; size += 0.1) seen.push([X(size), Y(swapNmEv(peakFromSize(size)))]);
        curve(kit, seen, COLORS.measured, 2.2);
        kit.text(GRAPH.x + GRAPH.width, 84, 'rumus', 'k-muted', 'end', COLORS.plus);
        kit.text(GRAPH.x + GRAPH.width, 98, 'hasil ukur', 'k-muted', 'end', COLORS.measured);
      }
      if (v.size <= last) kit.circle(X(v.size), Math.max(GRAPH.y, Y(result.total)), 4.5, color, '#ffffff');
      kit.text(328, 240, real && v.material === 'inp' ? 'data ukur di sini hanya CdSe' : 'putus-putus: bongkah besar', 'k-muted', 'middle');
    }

    const measured = v.material === 'cdse' && v.size >= MEASURED.min - 1e-9 && v.size <= MEASURED.max + 1e-9 ? swapNmEv(peakFromSize(v.size)) : null;
    const seen = visible(nm) ? `cahaya ${waveName(nm)}` : `${waveName(nm)}, tak terlihat`;
    kit.text(12, 18, `${material.name}, garis tengah ${formatNumber(v.size, 1)} nm`, 'k-strong');
    kit.text(388, 18, `${formatNumber(nm, 0)} nm`, 'k-strong', 'end', color);
    kit.text(12, 34, time < ARRIVE ? 'foton lampu datang' : alive ? 'elektron dan lubang terkurung' : 'keduanya bertemu, foton keluar', 'k-text');
    kit.text(12, 256, `R ${formatNumber(radius, 2)} nm; pasangan alami ${formatFixed(natural, 2)} nm`, 'k-muted', 'start', natural * SCALE < 92 ? '#f472b6' : undefined);
    kit.text(200, 272, strong ? `Terkurung kuat: ${seen}` : 'Titik terlalu besar: rumus ini tidak cocok lagi', 'k-strong', 'middle', strong ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kuning: elektron. Ungu: lubang. Garis putih: gelombangnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = ${formatFixed(material.gap, 2)} + ${formatFixed(result.confinement, 2)} − ${formatFixed(result.attraction, 2)} ≈ <b>${formatFixed(result.total, 2)} eV</b>, λ = ${formatNumber(nm, 0)} nm`,
      items: [
        { label: 'Energi kurungan', value: formatFixed(result.confinement, 2), unit: 'eV' },
        { label: 'Energi tarik elektron dan lubang', value: formatFixed(result.attraction, 2), unit: 'eV' },
        measured === null ? { label: 'Hasil ukur', value: 'tidak ada di sini' } : { label: 'Hasil ukur', value: formatFixed(measured, 2), unit: 'eV' },
      ],
      note: measured !== null && result.total - measured > 0.2 ? `Rumus ini ${formatFixed(result.total - measured, 2)} eV lebih tinggi daripada hasil ukur. Makin kecil titiknya, makin besar melesetnya.` : 'Rumus ini memakai dinding yang tak tertembus dan massa efektif bongkah besar.',
      done: played !== null && played >= END,
    };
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
