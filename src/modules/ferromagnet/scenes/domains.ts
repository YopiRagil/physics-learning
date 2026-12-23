// Dasar level: a field from a coil turns the domains of iron or steel. When it is switched off, steel stays a magnet.
import { follow, MATERIALS } from '../../../core/physics/ferromagnet';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, coil, COLORS, domainBar, HALF, stage } from './view';

interface Values {
  material: 'iron' | 'steel';
  field: number; // kA/m
}

const RISE = 3;
const HOLD = 1.5;
const PLAY = 9;
const STEPS = 120;
const GRAPH = { x: 272, y: 66, width: 110, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 128, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Batang logam di dalam kumparan dengan panah domain magnet, paku yang tertarik, dan grafik kemagnetan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { material: 'steel', field: 20 };
  let played: number | null = null; // null: field fully on
  let time = 0;

  const draw = (): Readout => {
    const { name, full } = MATERIALS[v.material];
    const up = Array.from({ length: STEPS + 1 }, (_, i) => (v.field * 1000 * i) / STEPS);
    const path = [...up, ...up.slice(0, -1).reverse()];
    const m = follow(v.material, path);
    const s = played ?? RISE;
    const index = Math.round(s <= RISE ? (s / RISE) * STEPS : s <= RISE + HOLD ? STEPS : STEPS + Math.min(1, (s - RISE - HOLD) / RISE) * STEPS);
    const h = path[index] / 1000;
    const now = m[index];
    const left = m[2 * STEPS];
    const off = played !== null && index === 2 * STEPS;

    kit.clear();
    coil(view, h / 20);
    domainBar(view, now, v.material === 'iron' ? '#94a3b8' : '#64748b');
    // nails hang from the end in a chain, more of them on a stronger magnet
    const nails = Math.round(6 * now);
    for (let i = 0; i < 6; i += 1) {
      const row = i % 2;
      const col = Math.floor(i / 2);
      const hang = i < nails;
      const x = HALF - 4 - col * 9;
      const y = hang ? -36 - row * 22 : -104;
      if (hang) view.line([[x, y + 10, 6], [x, y - 9, 6]], '#e2e8f0', 3, { bias: 120 });
      else view.line([[x - 12 + 5 * row, y, 14 * row], [x + 7 + 5 * row, y, 14 * row + 6]], '#94a3b8', 3, { bias: 120 });
    }
    view.label([-HALF, 0, 0], 'k-strong', 'S', { dx: -14, dy: 4, fill: Math.abs(now) > 0.1 ? COLORS.south : '#475569' });
    view.label([HALF, 0, 0], 'k-strong', 'U', { dx: 16, dy: 4, fill: Math.abs(now) > 0.1 ? COLORS.north : '#475569' });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 20, 100, 'medan kumparan (kA/m)', 'domain searah (%)');
    const pen = (from: number, to: number) => path.slice(from, to + 1).map((value, i) => `${X(value / 1000).toFixed(1)} ${Y(100 * m[from + i]).toFixed(1)}`).join(' L ');
    kit.path(`M ${pen(0, STEPS)}`, COLORS.curve, 2.2);
    if (played === null || s > RISE + HOLD) kit.path(`M ${pen(STEPS, played === null ? 2 * STEPS : Math.max(STEPS + 1, index))}`, COLORS.field, 2.2);
    kit.circle(X(h), Y(100 * now), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, `${name}: ${formatFixed(100 * now, 0)}% searah`, 'k-strong', 'start', COLORS.curve);
    kit.text(388, 18, `medan ${formatFixed(h, 1)} kA/m`, 'k-strong', 'end', COLORS.coil);
    const kept = left > 0.5 ? 'Arus mati: batangnya tetap menjadi magnet' : 'Arus mati: hampir semua kemagnetannya hilang';
    const status = off ? kept : now > 0.9 ? 'Hampir semua domain searah: jenuh' : now > 0.1 ? 'Sebagian domain sudah berbalik searah' : 'Domainnya acak: belum menjadi magnet';
    kit.text(200, 272, status, 'k-strong', 'middle', off ? (left > 0.5 ? COLORS.good : COLORS.warn) : undefined);
    kit.text(200, 288, 'Kuning: medan naik. Biru: medan diturunkan. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `J = J<sub>jenuh</sub> × bagian searah = ${formatNumber(full, 1)} × ${formatFixed(now, 2)} = <b>${formatFixed(full * now, 2)} T</b>`,
      items: [
        { label: 'Searah saat medan penuh', value: formatFixed(100 * m[STEPS], 0), unit: '%' },
        { label: 'Tersisa setelah arus mati', value: formatFixed(100 * left, 0), unit: '%' },
        { label: 'Koersivitas bahan', value: formatNumber(MATERIALS[v.material].coercivity / 1000, 2), unit: 'kA/m' },
        { label: 'Kemagnetan yang tersisa', value: formatFixed(full * left, 2), unit: 'T' },
      ],
      note: 'Bentuk kurva berasal dari model sederhana dengan banyak pengait kecil, dan medan yang dimaksud adalah medan di dalam batang. Batang pendek melawan medannya sendiri, sehingga sisa kemagnetannya lebih kecil. Domain sungguhan jauh lebih kecil, sekitar 0,001–0,1 mm.',
      done: played !== null && played >= PLAY,
    };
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
