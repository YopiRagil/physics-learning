// Menengah level: the stored energy is the area under the draw curve, and arrow and limbs share it according to their masses.
import { efficiency, speedOf } from '../../../core/physics/archery';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, drawArrow, drawBow, drawTarget, niceMax, stage } from './view';

interface Values {
  force: number; // N at full draw
  draw: number; // cm
  arrow: number; // g
  limbs: number; // g
}

const PLAY = 6;
const [PULLED, LOOSE, GONE, LANDED] = [2.4, 2.9, 4.1, 4.9];
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const M = 104;
const BOW = 24;
const LENGTH = 74;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 114, cy: 146, scale: 1, yaw: 0.28, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Busur dari dekat dengan panah gaya tarik, dan grafik gaya terhadap tarikan yang luasnya sama dengan energi', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { force: 150, draw: 50, arrow: 20, limbs: 8 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? LOOSE;
    const full = v.draw / 100;
    const energy = 0.5 * v.force * full;
    const share = efficiency(v.arrow, v.limbs);
    const speed = speedOf(energy * share, v.arrow / 1000);
    const back = time <= LOOSE ? 0 : Math.min(1, (time - LOOSE) / (GONE - LOOSE));
    const pulled = time < PULLED ? full * (time / PULLED) : full * Math.cos((back * Math.PI) / 2);
    const now = speed * Math.sin((back * Math.PI) / 2);
    const force = (v.force * pulled) / full;
    const loose = time > LOOSE;

    kit.clear();
    view.face([[-96, -92, -34], [116, -92, -34], [116, -92, 34], [-96, -92, 34]], '#1e3a2f', { bias: -900 });
    drawTarget(view, 94, 0, 34, -92);
    const nock = drawBow(view, { kind: 'long', x: BOW, y: 0, scale: M, draw: pulled, full });
    const flown = Math.min(1, Math.max(0, (time - GONE) / (LANDED - GONE)));
    const tail = time <= GONE ? nock[0] : nock[0] + (94 - LENGTH - nock[0]) * flown;
    drawArrow(view, [tail, 0, 0], LENGTH, 0, 120, 1.6 + v.arrow / 20);
    if (!loose && force > 1) {
      view.arrow([nock[0], 0, 6], [nock[0] - 8 - force * 0.13, 0, 6], COLORS.force, 5, { bias: 200 });
      view.label([nock[0] - 4 - force * 0.065, 0, 6], 'k-strong', `${formatNumber(force, 0)} N`, { dy: -10, fill: COLORS.force });
    }
    if (loose && now > 0) {
      view.arrow([tail + 24, 16, 0], [tail + 30 + now * 0.45, 16, 0], COLORS.motion, 4, { bias: 200 });
      view.label([tail + 27 + now * 0.22, 16, 0], 'k-strong', `${formatNumber(now, 0)} m/s`, { dy: -8, fill: COLORS.motion });
    }
    // how far the string has been pulled
    const rest = BOW - 0.18 * M;
    if (pulled > 0.02) {
      view.line([[rest, -88, 0], [rest - pulled * M, -88, 0]], COLORS.muted, 1.5, { bias: 50 });
      for (const x of [rest, rest - pulled * M]) view.line([[x, -84, 0], [x, -92, 0]], COLORS.muted, 1.5, { bias: 50 });
      view.label([rest - (pulled * M) / 2, -88, 0], 'k-text', `${formatNumber(pulled * 100, 0)} cm`, { dy: 14 });
    }
    view.paint(kit.layer);

    const top = niceMax(v.force * 1.1);
    const { X, Y } = axes(kit, GRAPH, 60, top, 'tarikan (cm)', 'gaya (N)');
    const at = pulled * 100;
    kit.path(`M ${X(0)} ${Y(0)} L ${X(at).toFixed(1)} ${Y(force).toFixed(1)} V ${Y(0)} Z`, 'none', 0, 'rgba(251,146,60,0.4)');
    kit.line(X(0), Y(0), X(v.draw), Y(v.force), COLORS.force, 2);
    kit.circle(X(at), Y(force), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, `luas jingga: ${formatNumber(0.5 * force * pulled, 1)} J`, 'k-text', 'middle', COLORS.force);

    const status = time < PULLED ? 'Makin jauh ditarik, makin besar gayanya' : !loose ? 'Luas di bawah garis adalah energi yang tersimpan' : back < 1 ? 'Energinya dibagi antara anak panah dan lengan busur' : `${formatNumber(share * 100, 0)}% energinya dibawa anak panah`;
    kit.text(12, 18, `Tersimpan ${formatNumber(energy, 1)} J`, 'k-strong', 'start', COLORS.stored);
    kit.text(388, 18, `laju lepas ${formatNumber(speed, 1)} m/s`, 'k-strong', 'end', COLORS.motion);
    kit.text(12, 34, `anak panah ${formatNumber(energy * share, 1)} J, lengan ${formatNumber(energy * (1 - share), 1)} J`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Sasaran digambar sangat dekat. Gerak sangat diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `v = √[2E / (m + m<sub>s</sub>)] = √[2 × ${formatNumber(energy, 1)} / ${formatNumber((v.arrow + v.limbs) / 1000, 3)}] = <b>${formatNumber(speed, 1)} m/s</b>`,
      items: [
        { label: 'Energi tersimpan (luas segitiga)', value: formatNumber(energy, 1), unit: 'J' },
        { label: 'Efisiensi', value: formatNumber(share * 100, 0), unit: '%' },
        { label: 'Energi gerak anak panah', value: formatNumber(energy * share, 1), unit: 'J' },
        { label: 'Laju lepas', value: formatNumber(speed * 3.6, 0), unit: 'km/jam' },
      ],
      note: 'Gaya dianggap naik lurus dari nol. Massa semu mewakili lengan busur dan tali yang ikut bergerak; nilainya contoh. Gesekan dan getaran sisa tidak dihitung terpisah.',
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
