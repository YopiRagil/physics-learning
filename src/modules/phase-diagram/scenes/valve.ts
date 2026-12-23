// Menengah level: once the valve hisses, extra heat only makes more steam, so the flame can be turned down.
import { ATM, boiling, cooker, POT } from '../../../core/physics/phase-diagram';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  strong: number; // W until the valve opens
  weak: number; // W afterwards
  gauge: number; // kPa at which the valve opens
  water: number; // litres
}

const PLAY = 12;
const LONG = 40; // min
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 214, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Panci presto dengan katup yang mengeluarkan uap, dan grafik suhu terhadap waktu', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { strong: 1500, weak: 400, gauge: 80, water: 2 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const limit = boiling(ATM + v.gauge * 1000);
    const minute = played === null ? 25 : (played / PLAY) * LONG;
    const at = (m: number) => cooker(m * 60, v.water, v.strong, v.weak, limit);
    const now = at(minute);
    const hold = POT.loss * (limit - POT.room);
    const open = minute * 60 >= now.hiss;
    const heat = open ? v.weak : v.strong;
    const left = v.water - now.lost;
    const end = at(LONG);

    kit.clear();
    view.box([0, -6, 0], [180, 8, 90], '#1e293b', { bias: -500 });
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      const up = 3 + heat / 130 + 2 * Math.sin(time * 9 + i * 2);
      view.face([[34 * Math.cos(a) - 4, 0, 34 * Math.sin(a)], [34 * Math.cos(a) + 4, 0, 34 * Math.sin(a)], [32 * Math.cos(a), up, 32 * Math.sin(a)]], COLORS.fire, { opacity: 0.9, bias: -50 });
    }
    const level = Math.max(0.5, 13 * left);
    view.cylinder([0, 22, 0], 40, level, COLORS.water, { bias: 0 });
    if (now.temperature > 99) for (let i = 0; i < 14; i += 1) {
      const part = (i * 0.618 + time * (0.2 + heat / 1200)) % 1;
      view.ball([64 * (((i * 0.7549) % 1) - 0.5), 22 + level * part, 20 * (((i * 0.5698) % 1) - 0.5)], 1.2 + 1.4 * part, '#f0f9ff', { bias: 70 });
    }
    view.cylinder([0, 20, 0], 43, 64, COLORS.steel, { opacity: 0.3, bias: 120 });
    for (const side of [-1, 1]) view.box([side * 52, 68, 0], [18, 6, 10], '#334155', { bias: 130 });
    view.cylinder([0, 84, 0], 45, 7, COLORS.lid, { bias: 140 });
    const grams = now.steam * 60000;
    view.cylinder([0, 91, 0], 5, grams > 0 ? 11 + 1.5 * Math.sin(time * 16) : 8, '#475569', { bias: 160 });
    const puffs = Math.min(22, Math.ceil(grams * 0.7));
    for (let i = 0; i < puffs; i += 1) {
      const part = (i * 0.618 + time * 1.2) % 1;
      view.ball([(4 + grams * 0.35) * part * Math.sin(i * 2.3), 102 + 34 * part, 0], 2 + 4 * part, COLORS.steam, { opacity: 0.6 * (1 - part) + 0.05, bias: 170 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, LONG, 140, 'waktu (menit)', 'suhu (°C)');
    kit.line(X(0), Y(limit), X(LONG), Y(limit), COLORS.good, 1, '3 3');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => (i * LONG) / 100).map((m) => `${X(m).toFixed(1)} ${Y(at(m).temperature).toFixed(1)}`).join(' L ')}`, COLORS.hot, 2.2);
    if (now.hiss < LONG * 60) kit.line(X(now.hiss / 60), Y(0), X(now.hiss / 60), Y(limit), COLORS.muted, 1, '3 3');
    kit.circle(X(minute), Y(now.temperature), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: katup terbuka', 'k-muted', 'middle');

    const dry = left < 0.02;
    kit.text(12, 18, `Suhu ${formatFixed(now.temperature, 0)} °C`, 'k-strong', 'start', COLORS.hot);
    kit.text(388, 18, `uap keluar ${formatNumber(grams, 1)} g/menit`, 'k-strong', 'end', COLORS.steam);
    kit.text(12, 34, `menit ke-${formatNumber(minute, 0)}, api ${formatNumber(heat, 0)} W`, 'k-text');
    kit.text(200, 272, dry ? 'Airnya habis: panci bisa gosong dan rusak' : !open ? 'Tekanan sedang naik, katup masih tertutup' : grams === 0 ? 'Api terlalu kecil: suhu dan tekanan turun lagi' : v.weak > 3 * hold ? 'Api terlalu besar: suhunya tetap, uapnya terbuang' : 'Pas: suhu bertahan, uap yang terbuang sedikit', 'k-strong', 'middle', dry || (open && (grams === 0 || v.weak > 3 * hold)) ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Katup membatasi tekanan, jadi juga membatasi suhu.', 'k-muted', 'middle');
    return {
      formulaHtml: `uap = (P − K ΔT) / L = (${formatNumber(v.weak, 0)} − ${formatNumber(hold, 0)}) / 2.200.000 J/kg → <b>${formatNumber(Math.max(0, (v.weak - hold) / POT.latent) * 60000, 1)} g/menit</b>`,
      items: [
        { label: 'Katup mulai mendesis', value: Number.isFinite(now.hiss) ? formatNumber(now.hiss / 60, 1) : 'tidak pernah', unit: Number.isFinite(now.hiss) ? 'menit' : undefined },
        { label: 'Daya untuk bertahan', value: formatNumber(hold, 0), unit: 'W' },
        { label: 'Air yang hilang dalam 40 menit', value: formatNumber(end.lost, 2), unit: 'liter' },
      ],
      note: 'Daya di sini adalah kalor yang masuk ke panci. Kebocoran kalor panci (2,5 W/°C) dan kapasitas kalornya adalah nilai contoh. Jangan pernah membuka panci presto sebelum tekanannya habis, dan jangan menutup lubang katupnya.',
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
