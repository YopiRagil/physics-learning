// Lanjut level: a lump of air pushed upward comes back when the air around it cools slowly with height, and runs away when it cools fast.
import { COOLING, parcel, PARCEL_T, stability } from '../../../core/physics/atmosphere';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  lapse: number; // K/km, how fast the surrounding air cools with height
  push: number; // m
  air: string;
}

const PLAY = 10;
const SPAN = 1200; // s shown
const TOP = 2000; // m

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 150, scale: 1, yaw: 0.45, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Gumpalan udara yang didorong naik lalu berayun atau terus naik, dan grafik ketinggiannya terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { lapse: 6.5, push: 200, air: 'dry' };
  let played: number | null = null;

  const draw = (): Readout => {
    const seconds = played === null ? 0 : (SPAN * played) / PLAY;
    const cooling = COOLING[v.air];
    const n2 = stability(cooling, v.lapse);
    const stable = n2 > 1e-6;
    const neutral = Math.abs(n2) <= 1e-5;
    const rise = parcel(cooling, v.lapse, v.push, seconds);
    const gone = rise > TOP;
    const h = Math.min(rise, TOP);
    const difference = ((v.lapse - cooling) * h) / 1000; // lump minus surroundings, K
    const period = stable ? (2 * Math.PI) / Math.sqrt(n2) / 60 : Infinity;

    kit.clear();
    const px = 0.19; // px per metre
    const slices = 12;
    for (let i = 0; i < slices; i += 1) {
      const metres = -480 + (i + 0.5) * (960 / slices);
      const warmth = Math.max(-1, Math.min(1, (-v.lapse * metres) / 1000 / 5)); // against the temperature at the start height
      const hex = (value: number) => Math.round(value).toString(16).padStart(2, '0');
      view.box([0, metres * px, 0], [150, (960 / slices) * px, 56], `#${hex(90 + 80 * warmth)}${hex(90 - 10 * Math.abs(warmth))}${hex(120 - 70 * warmth)}`, { opacity: 0.55, bias: -200 + i });
    }
    view.line([[-75, 0, 28], [75, 0, 28]], '#e2e8f0', 1.2, { dash: '4 4', bias: 10 });
    view.label([75, 0, 28], 'k-muted', 'semula', { dx: -4, dy: -5, anchor: 'end' });
    const y = Math.max(-86, Math.min(86, h * px));
    const warm = difference > 0.02;
    const cold = difference < -0.02;
    view.ball([0, y, 20], 14 + h * 0.004, warm ? '#fb923c' : cold ? '#60a5fa' : '#e2e8f0', { bias: 60, opacity: gone ? 0.5 : 1 });
    const force = Math.max(-34, Math.min(34, difference * 26));
    if (Math.abs(force) > 3) view.arrow([26, y, 20], [26, y + force, 20], COLORS.up, 4, { bias: 70 });
    view.paint(kit.layer);

    const reach = 400;
    const X = (s: number) => 284 + (s / SPAN) * 100;
    const Y = (metres: number) => 131 - (metres / reach) * 65;
    kit.path('M 284 66 V 196 M 284 131 H 384', 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'tinggi dari semula (m)', 'k-muted');
    for (const m of [-400, 0, 400]) kit.text(279, Y(m) + 3.5, String(m).replace('-', '−'), 'k-muted', 'end');
    for (const m of [10, 20]) kit.text(X(m * 60), 210, String(m), 'k-muted', 'middle');
    kit.text(334, 224, 'waktu (menit)', 'k-muted', 'middle');
    const points = Array.from({ length: 121 }, (_, i) => (SPAN * i) / 120).filter((s) => parcel(cooling, v.lapse, v.push, s) <= reach);
    kit.path(`M ${points.map((s) => `${X(s).toFixed(1)} ${Y(parcel(cooling, v.lapse, v.push, s)).toFixed(1)}`).join(' L ')}`, COLORS.up, 2.2);
    if (rise <= reach) kit.circle(X(seconds), Y(rise), 4.5, '#ffffff', '#0f172a');

    kit.text(12, 18, neutral ? 'Udara netral' : stable ? 'Udara stabil' : 'Udara tidak stabil', 'k-strong', 'start', stable || neutral ? COLORS.good : COLORS.warn);
    kit.text(388, 18, `setelah ${formatFixed(seconds / 60, 1)} menit`, 'k-strong', 'end');
    kit.text(12, 34, gone ? 'gumpalan sudah naik lebih dari 2 km' : `gumpalan ${difference >= 0 ? 'lebih hangat' : 'lebih dingin'} ${formatFixed(Math.abs(difference), 1)} °C`, 'k-text');
    kit.text(200, 256, v.lapse < 0 ? 'Inversi: makin tinggi makin hangat, seperti stratosfer' : `Udara sekitar mendingin ${formatNumber(v.lapse, 1)} °C tiap km`, 'k-text', 'middle');
    kit.text(200, 272, neutral ? 'Gumpalan hampir tidak ditarik ke mana pun' : stable ? (Math.abs(difference) < 0.05 ? 'Melewati tempat semula karena masih bergerak' : h > 0 ? 'Gumpalan lebih berat daripada sekitarnya, jadi kembali turun' : 'Gumpalan lebih ringan daripada sekitarnya, jadi kembali naik') : 'Gumpalan lebih ringan daripada sekitarnya, jadi terus naik', 'k-strong', 'middle', stable || neutral ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Panah: gaya bersih pada gumpalan. Latar: merah hangat, biru dingin.', 'k-muted', 'middle');
    return {
      formulaHtml: `N<sup>2</sup> = (g / T) × (Γ<sub>gumpalan</sub> − Γ<sub>sekitar</sub>) = (9,81 / ${PARCEL_T}) × (${formatFixed(cooling, 1)} − ${formatNumber(v.lapse, 1).replace('-', '−')}) / 1.000 = <b>${formatSci(n2)} s⁻²</b>`,
      items: [
        { label: 'Pendinginan gumpalan yang naik', value: formatFixed(cooling, 1), unit: '°C/km' },
        { label: 'Pendinginan udara sekitar', value: formatNumber(v.lapse, 1), unit: '°C/km' },
        { label: 'Lama satu ayunan', value: stable && period < 200 ? formatFixed(period, 1) : 'tidak berayun', unit: stable && period < 200 ? 'menit' : '' },
      ],
      note: 'Gumpalan tidak bercampur dengan sekitarnya dan tidak bergesekan. Udara jenuh mendingin lebih lambat karena uapnya mengembun; nilai 6 °C/km adalah contoh.',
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
