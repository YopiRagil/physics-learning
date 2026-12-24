// Menengah level: when matter meets antimatter, the energy can become new and heavier particles.
import { makePair, PAIRS } from '../../../core/physics/elementary-particles';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, ring, stage } from './view';

interface Values {
  kind: string;
  times: number; // % of the threshold
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Elektron dan positron bertumbukan lalu berubah menjadi pasangan partikel baru', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { kind: 'muon', times: 150 };
  let time = 0;

  const draw = (): Readout => {
    const pair = PAIRS[v.kind];
    const now = makePair(v.kind, v.times / 100);
    const unit = (gev: number) => (gev < 1 ? `${formatNumber(gev * 1000, gev < 0.1 ? 1 : 0)} MeV` : gev < 1000 ? `${formatNumber(gev, gev < 10 ? 2 : 1)} GeV` : `${formatNumber(gev / 1000, gev < 1e6 ? 1 : 0)} TeV`);

    kit.clear();
    for (let i = 0; i < 9; i += 1) if (Math.abs(i - 4) > 1) view.line(ring(-96 + i * 24, 0, 0, 13), '#475569', 2.4, { bias: -100 });
    for (const x of [-26, 26]) view.line(ring(x, 0, 0, 52), '#475569', 1.6, { opacity: 0.8, bias: -120 });
    view.line([[-98, 0, 0], [98, 0, 0]], '#334155', 1, { bias: -110 });
    const cycle = (time * 0.42) % 1;
    const meet = 0.42;
    if (cycle < meet) {
      const x = 96 * (1 - cycle / meet);
      view.ball([-x, 0, 0], 5, COLORS.electron, { bias: 40 });
      view.ball([x, 0, 0], 5, COLORS.positron, { bias: 40 });
      view.label([-x, 0, 0], 'k-text', 'e⁻', { dy: -10 });
      view.label([x, 0, 0], 'k-text', 'e⁺', { dy: -10 });
    } else {
      const after = (cycle - meet) / (1 - meet);
      if (after < 0.25) view.ball([0, 0, 0], 8 + 60 * after, COLORS.photon, { opacity: 0.8 - 3 * after, bias: 60 });
      const turn = 0.9 + Math.floor(time * 0.42) * 1.7;
      const way: Vec3 = [0.45, 0.89 * Math.cos(turn), 0.89 * Math.sin(turn)];
      const far = 92 * after * (now.enough ? Math.max(0.08, now.speed) : 1);
      const color = now.enough ? COLORS.product : COLORS.photon;
      for (const side of [1, -1]) {
        const p: Vec3 = [way[0] * far * side, way[1] * far * side, way[2] * far * side];
        view.line([[0, 0, 0], p], color, 1.4, { opacity: 0.6, bias: 30 });
        view.ball(p, now.enough ? 7 : 3.4, now.enough && side < 0 ? COLORS.other : color, { bias: 50 });
      }
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 300, 100, 'energi (% ambang)', 'laju hasil (% c)');
    kit.path(`M ${X(100)} ${Y(0)} L ${Array.from({ length: 67 }, (_, i) => 101 + i * 3).map((p) => `${X(Math.min(300, p)).toFixed(1)} ${Y(100 * Math.sqrt(1 - (100 / p) ** 2)).toFixed(1)}`).join(' L ')}`, COLORS.product, 2);
    kit.circle(X(v.times), Y(100 * now.speed), 4.5, '#ffffff', '#0f172a');
    kit.text(12, 18, pair.name, 'k-strong');
    kit.text(388, 18, `total ${unit(now.total)}`, 'k-strong', 'end', COLORS.photon);
    kit.text(12, 34, `tiap berkas ${unit(now.beam)}`, 'k-text');
    kit.text(200, 272, !now.enough ? 'Energinya kurang untuk pasangan ini; yang keluar dua foton' : now.speed < 0.2 ? 'Tepat di ambang: energinya habis menjadi massa' : 'Energi menjadi massa, dan sisanya menjadi gerak', 'k-strong', 'middle', now.enough ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Kedua hasil selalu berlawanan arah: momentumnya tetap nol.', 'k-muted', 'middle');
    return {
      formulaHtml: `ambang: 2E = 2 m c² = 2 × ${unit(pair.mass)} = <b>${unit(2 * pair.mass)}</b>`,
      items: [
        { label: 'Laju tiap hasil', value: now.enough ? formatNumber(100 * now.speed, 1) : 'tidak terbentuk', unit: now.enough ? '% c' : '' },
        { label: 'Energi gerak tiap hasil', value: now.enough ? unit(now.kinetic) : '0', unit: '' },
        { label: 'Bila elektronnya diam, berkas positron perlu', value: unit(now.still), unit: '' },
      ],
      note: 'Hanya satu kemungkinan hasil yang ditampilkan; dalam tumbukan asli hasilnya bermacam-macam dan muncul dengan peluang tertentu. Laju partikel di gambar diperlambat.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
