// Menengah level: bringing a charged rod near, touching with it, or grounding: three results on the same electroscope.
import { leafAngle, momentOf, type Way } from '../../../core/physics/electroscope';
import { formatFixed } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, sign, signed, stage } from './view';

interface Values {
  way: Way;
  rod: string;
  nearest: number; // cm
}

const PLAY = 11;
const [LEAF, MASS] = [4, 10]; // cm, mg
const STEPS: Record<Way, string[]> = {
  near: ['Batang mendekat: muatan elektroskop terpisah', 'Batang diam di dekat kepala: daun tetap terbuka', 'Batang menjauh: muatan bercampur kembali', 'Batang pergi: daun menutup, elektroskop netral'],
  touch: ['Batang mendekat: muatan terpisah lebih dahulu', 'Batang menyentuh: sebagian muatan pindah', 'Batang menjauh: muatan tertinggal', 'Daun tetap terbuka, sejenis dengan batang'],
  ground: ['Batang mendekat: muatan elektroskop terpisah', 'Dihubungkan ke tanah: muatan daun hilang', 'Kabel tanah dilepas, batang masih dekat', 'Batang pergi: daun membuka, berlawanan jenis'],
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 214, scale: 1, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Elektroskop daun emas dengan batang bermuatan yang mendekat, serta grafik muatan kepala dan daun', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { way: 'near', rod: 'minus', nearest: 2 };
  let played: number | null = null;

  const draw = (): Readout => {
    const u = played === null ? 0.45 : played / PLAY;
    const polarity = v.rod === 'plus' ? 1 : -1;
    const now = momentOf(v.way, polarity, v.nearest, u);
    const angle = leafAngle((now.leaves / 2) * 1e-9, LEAF / 100, MASS * 1e-6);
    const last = momentOf(v.way, polarity, v.nearest, 1);

    kit.clear();
    view.box([0, -5, 0], [92, 10, 70], '#78350f', { bias: -300 });
    const [knob, hinge] = [124, 66];
    // glass case
    for (const x of [-40, 40]) for (const z of [-28, 28]) view.line([[x, 0, z], [x, 88, z]], COLORS.glass, 1.2, { opacity: 0.7, bias: z * 3 });
    for (const y of [0, 88]) view.line([[-40, y, -28], [40, y, -28], [40, y, 28], [-40, y, 28], [-40, y, -28]], COLORS.glass, 1.2, { opacity: 0.7, bias: y === 0 ? -100 : 0 });
    view.box([0, 89, 0], [18, 6, 18], '#1e293b', { bias: 10 });
    view.line([[0, hinge, 0], [0, knob, 0]], COLORS.metal, 4, { bias: 0 });
    view.ball([0, knob, 0], 11, COLORS.metal, { bias: 5 });
    const l = 48;
    for (const side of [-1, 1]) {
      const [dx, dy] = [side * Math.sin(angle) * l, -Math.cos(angle) * l];
      const at = (part: number, z: number): Vec3 => [side * 1.2 + dx * part, hinge + dy * part, z];
      view.face([at(0, -6), at(1, -6), at(1, 6), at(0, 6)], COLORS.gold, { bias: 20, stroke: '#a16207' });
      view.line([at(0, 6), at(1, 6)], '#a16207', 1.6, { bias: 21 });
      const count = Math.round(Math.abs(now.leaves) * 1.5);
      for (let i = 0; i < count; i += 1) sign(view, at((i + 1) / (count + 0.6), 7), now.leaves);
    }
    const onKnob = Math.round(Math.abs(now.knob) * 1.5);
    for (let i = 0; i < onKnob; i += 1) sign(view, [(i - (onKnob - 1) / 2) * 10, knob + 6, 8], now.knob);
    // rod, coming down from the upper left
    const gap = now.distance * 3;
    const [rx, ry] = [-8 - gap * 0.8, knob + 9 + gap * 0.3];
    if (now.distance < 15.8) {
      const thick = 5;
      view.prism([[rx, ry - thick], [rx, ry + thick], [rx - 58, ry + 14 + thick], [rx - 58, ry + 14 - thick]], 0, 10, COLORS.rod, { bias: 40 });
      for (let i = 0; i < 4; i += 1) sign(view, [rx - 7 - i * 12, ry + 1.7 + i * 2.9, 6], polarity, 60);
    }
    if (now.grounded) {
      view.line([[11, knob, 0], [40, knob + 4, 0], [66, 60, 0], [70, 0, 0]], COLORS.good, 2, { bias: 45 });
      for (let i = 0; i < 3; i += 1) {
        const part = (u * 14 + i / 3) % 1;
        const p = polarity < 0 ? part : 1 - part; // electrons leave when the rod is negative
        view.ball([40 + 26 * p, knob + 4 - (knob - 56) * p, 0], 2.6, COLORS.minus, { bias: 70 });
      }
      view.label([70, 0, 0], 'k-text', 'ke tanah', { dy: 14, fill: COLORS.good });
    }
    view.paint(kit.layer);

    const X = (part: number) => 284 + part * 100;
    const Y = (nC: number) => 131 - (nC / 3) * 65;
    kit.path('M 284 66 V 196 M 284 131 H 384', 'var(--c-stage-muted)', 1);
    kit.text(262, 54, 'muatan (nC)', 'k-muted');
    for (const q of [-3, 0, 3]) kit.text(279, Y(q) + 3.5, String(q).replace('-', '−'), 'k-muted', 'end');
    const track = (of: 'knob' | 'leaves') => `M ${Array.from({ length: 101 }, (_, i) => i / 100).map((part) => `${X(part).toFixed(1)} ${Y(momentOf(v.way, polarity, v.nearest, part)[of]).toFixed(1)}`).join(' L ')}`;
    kit.path(track('knob'), COLORS.metal, 1.8);
    kit.path(track('leaves'), COLORS.gold, 2.2);
    kit.line(X(u), 66, X(u), 196, COLORS.muted, 1, '3 3');
    kit.circle(X(u), Y(now.leaves), 4.5, '#ffffff', '#0f172a');
    kit.text(334, 210, 'urutan waktu', 'k-muted', 'middle');
    kit.text(326, 226, 'kuning: daun, putih: kepala', 'k-muted', 'middle');

    kit.text(12, 18, `Daun membuka ${formatFixed((2 * angle * 180) / Math.PI, 0)}°`, 'k-strong', 'start', COLORS.gold);
    kit.text(388, 18, `muatan total ${signed(now.knob + now.leaves)} nC`, 'k-strong', 'end');
    kit.text(12, 34, now.distance < 0.1 ? 'batang menyentuh kepala' : `jarak batang ${formatFixed(now.distance, 1)} cm`, 'k-text');
    kit.text(200, 272, STEPS[v.way][now.step], 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Merah: muatan positif. Biru: muatan negatif.', 'k-muted', 'middle');
    const result = last.knob + last.leaves;
    return {
      formulaHtml: `muatan total = kepala + daun = ${signed(now.knob)} + (${signed(now.leaves)}) = <b>${signed(now.knob + now.leaves)} nC</b>`,
      items: [
        { label: 'Muatan kepala', value: signed(now.knob), unit: 'nC' },
        { label: 'Muatan kedua daun', value: signed(now.leaves), unit: 'nC' },
        { label: 'Setelah batang dijauhkan', value: Math.abs(result) < 0.01 ? 'netral' : result * polarity > 0 ? 'sejenis dengan batang' : 'berlawanan dengan batang' },
      ],
      note: `Banyaknya muatan yang berpindah adalah contoh. Tiap daun dianggap panjangnya ${LEAF} cm dan massanya ${MASS} mg.${v.way === 'touch' ? ' Pada cara ini batang menyentuh kepala, jadi jarak terdekat tidak dipakai.' : ''}`,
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
