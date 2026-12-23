// Dasar level: loading a barge. It sinks until the water pushed aside weighs as much as the barge.
import { BARGE, draft, mostCargo, type WaterKey, WATERS } from '../../../core/physics/ship';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  water: WaterKey;
  cargo: number; // t
}

const PLAY = 8;
const PX = 8.4; // per m
const FULL = 450; // t
const BED = -76;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 142, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Tongkang bermuatan peti di air, serta grafik dalamnya lambung terhadap muatan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { water: 'sea', cargo: 200 };
  let played: number | null = null;
  let time = 0;

  const draw = (): Readout => {
    const water = WATERS[v.water];
    const cargo = played === null ? v.cargo : v.cargo * Math.min(1, played / (PLAY * 0.75));
    const deep = draft(cargo * 1000, water.density);
    const sunk = deep > BARGE.height;
    const limit = mostCargo(water.density, 0) / 1000;

    kit.clear();
    const [L, W, H] = [BARGE.length * PX, BARGE.width * PX, BARGE.height * PX];
    const bob = sunk ? 0 : 0.8 * Math.sin(time * 2);
    let keel = -deep * PX + bob;
    if (sunk) {
      // the barge goes down during the last quarter of the film
      const after = played === null ? 1 : Math.min(1, Math.max(0, (played / PLAY - (0.75 * limit) / v.cargo) / 0.25));
      keel = -H + (BED + 1 + H) * after;
    }
    view.box([0, BED - 4, 0], [212, 8, 96], '#a3865a', { bias: -500 });
    view.box([0, BED / 2, 0], [212, -BED, 96], water.color, { opacity: 0.35, bias: -400 });
    view.box([0, keel + H / 2, 0], [L, H, W], COLORS.hull, { bias: 0 });
    view.box([0, keel + H + 0.6, 0], [L - 6, 1.2, W - 6], '#7c2d12', { bias: 1 });
    const boxes = Math.round(cargo / 25);
    for (let i = 0; i < boxes; i += 1) {
      const layer = Math.floor(i / 10);
      const spot = i % 10;
      view.box([-60 + (spot % 5) * 30, keel + H + 8 + layer * 14, spot < 5 ? -16 : 16], [26, 13, 24], ['#2563eb', '#f59e0b', '#16a34a'][(i * 2) % 3], { bias: 5 + layer * 20 + (spot < 5 ? 0 : 6) });
    }
    if (played !== null && cargo < v.cargo && !sunk) {
      const f = (cargo % 25) / 25;
      const x = -60 + ((boxes % 10) % 5) * 30;
      const y = 88 - f * (72 - (keel + H + Math.floor(boxes / 10) * 14));
      view.line([[x, 100, 0], [x, y + 6, 0]], '#cbd5e1', 1.4, { bias: 200 });
      view.box([x, y, 0], [26, 13, 24], '#a78bfa', { bias: 201 });
    }
    view.face([[-106, BED, 48], [106, BED, 48], [106, 0, 48], [-106, 0, 48]], water.color, { opacity: 0.35, bias: 300 });
    view.line(Array.from({ length: 54 }, (_, i): Vec3 => [-106 + i * 4, 1.2 * Math.sin(i * 0.7 + time * 3), 48]), '#e0f2fe', 1.4, { bias: 310 });
    if (!sunk) {
      const force = 14 + ((80 + cargo) / 530) * 26;
      view.arrow([-98, keel + H, 48], [-98, keel + H - force, 48], COLORS.weight, 5, { bias: 400 });
      view.arrow([98, keel - force + 4, 48], [98, keel + 4, 48], COLORS.lift, 5, { bias: 400 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, FULL, 4, 'muatan (ton)', 'lambung di air (m)');
    kit.line(X(0), Y(BARGE.height), X(FULL), Y(BARGE.height), COLORS.bad, 1.2, '4 4');
    kit.text(X(0) + 4, Y(BARGE.height) - 5, 'tinggi lambung', 'k-muted', 'start', COLORS.bad);
    kit.line(X(0), Y(draft(0, water.density)), X(FULL), Y(draft(FULL * 1000, water.density)), COLORS.lift, 2.2);
    kit.circle(X(cargo), Y(deep), 4.5, '#ffffff', '#0f172a');

    const left = BARGE.height - deep;
    kit.text(12, 18, sunk ? 'Tongkang tenggelam' : `Lambung ${formatFixed(deep, 2)} m di dalam air`, 'k-strong', 'start', sunk ? COLORS.bad : COLORS.lift);
    kit.text(388, 18, water.name, 'k-strong', 'end', '#67e8f9');
    kit.text(12, 34, `muatan ${formatFixed(cargo, 0)} ton`, 'k-text');
    kit.text(200, 272, sunk ? 'Air masuk karena lambungnya kurang tinggi' : left < 0.5 ? 'Terlalu penuh: ombak kecil bisa masuk' : 'Gaya apung sama besar dengan berat seluruhnya', 'k-strong', 'middle', sunk ? COLORS.bad : left < 0.5 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: berat. Hijau: gaya apung.', 'k-muted', 'middle');
    return {
      formulaHtml: `d = m / (ρ L B) = ${formatFixed((80 + cargo) * 1000, 0)} / (${formatNumber(water.density, 0)} × 20 × 8) = <b>${formatFixed(deep, 2)} m</b>`,
      items: [
        { label: 'Massa seluruhnya', value: formatFixed(80 + cargo, 0), unit: 'ton' },
        { label: sunk ? 'Lambung yang dibutuhkan' : 'Lambung di dalam air', value: formatFixed(deep, 2), unit: 'm' },
        { label: 'Sisa lambung di atas air', value: formatFixed(Math.max(0, left), 2), unit: 'm' },
        { label: 'Muatan sampai tenggelam', value: formatFixed(limit, 0), unit: 'ton' },
      ],
      note: 'Tongkang contoh berbentuk kotak 20 × 8 × 3 m dengan massa kosong 80 ton. Satu peti mewakili 25 ton.',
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
