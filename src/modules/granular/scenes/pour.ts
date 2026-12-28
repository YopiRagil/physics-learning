// Dasar level: a poured heap that keeps its slope, and a sand tube beside a water tube.
import { BEVERLOO, heap, levelLeft, REPOSE, tubes, type Grain } from '../../../core/physics/granular';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, cone, curve, GRAPH, hash, part, runner, span, stage, stream } from './view';

interface Values { topic: 'heap' | 'tube'; grain: Grain; litres: number; hole: number; height: number }

const NAMES: Record<Grain, string> = { sand: 'Pasir kering', rice: 'Beras', marble: 'Kelereng' };
const DOT: Record<Grain, number> = { sand: 1.4, rice: 2, marble: 3.4 };
const POUR = 6; // s on screen
const EMPTY = 8; // s on screen
export const TUBE = 0.08; // m, inner diameter
export const SAND_GRAIN = 0.0005; // m

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 220, scale: 1, yaw: 0.35, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Butiran yang dituang menjadi gundukan, atau tabung pasir dan tabung air yang mengosongkan diri, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.6, pitch: [0.1, 0.6] });

  const pile = (v: Values, t: number): Readout => {
    const angle = REPOSE[v.grain];
    const color = COLORS[v.grain];
    const poured = v.litres * clamp(t / POUR, 0.004, 1);
    const pouring = t < POUR;
    const now = heap(poured / 1000, angle);
    const scale = 225; // px per metre
    const [r, h] = [now.radius * scale, now.height * scale];
    view.box([0, -3, 0], [204, 6, 150], COLORS.ground, { bias: -900 });
    cone(view, [0, 0, 0], r, h, color, -200);
    const lying = 60;
    for (let i = 0; i < lying; i += 1) {
      const a = 2 * Math.PI * hash(i);
      // while pouring, grains roll from the tip to the foot; afterwards they lie still
      const q = Math.sqrt(part(hash(i + 100) + (pouring ? t * 0.5 : POUR * 0.5)));
      view.ball([q * r * Math.cos(a), (1 - q) * h + 0.5, q * r * Math.sin(a)], DOT[v.grain], color, { bias: Math.sin(a - camera.yaw) > -0.35 ? 60 : -300 });
    }
    if (pouring) stream(view, [0, 142, 0], h, t, 14, DOT[v.grain], color, 3);
    view.box([0, 149, 0], [26, 12, 26], '#64748b', { bias: 60 });
    view.line([[r, 0, 0], [r - 46, 0, 0]], COLORS.mark, 1.6, { bias: 400 });
    view.line([[r, 0, 0], [0, h, 0]], COLORS.mark, 1.6, { bias: 400 });
    view.label([r, 0, 0], 'k-text', `${angle}°`, { dx: 6, dy: -8, anchor: 'start', fill: COLORS.mark });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 20, 60, 'dituang (liter)', 'sudut lereng (°)');
    kit.path(curve([[X(0), Y(angle)], [X(20), Y(angle)]]), color, 2.2);
    kit.circle(X(poured), Y(angle), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'garisnya datar:', 'k-muted', 'middle');
    kit.text(332, 254, 'sudutnya tetap', 'k-muted', 'middle');
    const cm = (x: number) => formatNumber(x * 100, 1);
    kit.text(12, 18, `${NAMES[v.grain]}: ${formatNumber(poured, 1)} liter`, 'k-strong');
    kit.text(388, 18, `lereng ${angle}°`, 'k-strong', 'end', COLORS.mark);
    kit.text(12, 34, `tinggi ${cm(now.height)} cm, lebar ${cm(2 * now.radius)} cm`, 'k-text');
    kit.text(200, 272, pouring ? 'Lereng yang terlalu curam longsor, lalu melebar' : 'Gundukan selesai: lerengnya berhenti di sudut diam', 'k-strong', 'middle', pouring ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Butir yang digambar hanya gambaran, bukan hitungan tiap butir.', 'k-muted', 'middle');
    return {
      formulaHtml: `tinggi / jari-jari = tan ${angle}° = <b>${formatNumber(Math.tan((angle * Math.PI) / 180), 2)}</b>`,
      items: [
        { label: 'Tinggi gundukan', value: cm(now.height), unit: 'cm' },
        { label: 'Lebar gundukan', value: cm(2 * now.radius), unit: 'cm' },
        { label: 'Sudut lereng', value: angle, unit: '°' },
      ],
      note: 'Sudut diam adalah angka contoh. Nilainya berubah menurut bentuk butir, kelembapan, dan cara menuang.',
    };
  };

  const race = (v: Values, t: number): Readout => {
    const all = tubes(v.height / 100, TUBE, v.hole / 1000, SAND_GRAIN);
    const s = clamp(t / EMPTY);
    const scale = 4.6; // px per cm
    const [R, H, foot] = [28, v.height * scale, 38];
    view.box([0, -3, 0], [204, 6, 110], COLORS.ground, { bias: -900 });
    for (const [kind, x, color, name] of [['sand', -52, COLORS.sand, 'pasir'], ['water', 46, COLORS.water, 'air']] as const) {
      const left = levelLeft[kind](s);
      const base: Vec3 = [x, foot, 0];
      for (const dx of [-R, R]) view.line([[x + dx, 0, 0], [x + dx, foot, 0]], COLORS.glass, 2.5, { bias: -60 });
      if (left > 0.002) view.cylinder(base, R - 2, H * left, color);
      view.cylinder(base, R, H, COLORS.glass, { opacity: 0.2, bias: 40, top: 'none' });
      const fallen = 1 - left;
      if (kind === 'sand') cone(view, [x, 0, 0], 34 * Math.cbrt(fallen), 20 * Math.cbrt(fallen), color, -20);
      else view.cylinder([x, 0, 0], 34, 0.5 + 12 * fallen, color, { opacity: 0.85, bias: -20 });
      // the sand stream keeps its width; the water stream thins out with the level
      if (s < 1) {
        const width = (0.8 + v.hole * 0.25) * (kind === 'sand' ? 1 : left ** 0.25);
        view.cylinder([x, 4, 0], width, foot - 4, color, { bias: 90 });
        stream(view, [x, foot, 0], 8, t, 3, width + 0.8, color, 0.6);
      }
      view.label([x, foot + H, 0], 'k-text', name, { dy: -14, fill: color });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 100, 'waktu (% sampai habis)', 'sisa isi (%)');
    for (const [kind, color] of [['sand', COLORS.sand], ['water', COLORS.water]] as const) {
      kit.path(curve(span(0, 1).map((q) => [X(q * 100), Y(levelLeft[kind](q) * 100)])), color, 2.2);
      kit.circle(X(s * 100), Y(levelLeft[kind](s) * 100), 4, color, '#0f172a');
    }
    kit.text(332, 240, 'kuning: pasir', 'k-muted', 'middle', COLORS.sand);
    kit.text(332, 254, 'biru: air', 'k-muted', 'middle', COLORS.water);
    const seconds = (x: number) => (x < 100 ? `${formatNumber(x, 1)} detik` : `${formatNumber(x / 60, 1)} menit`);
    kit.text(12, 18, `Pasir habis dalam ${seconds(all.sandTime)}`, 'k-strong');
    kit.text(388, 18, `air ${seconds(all.waterTime)}`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, `sisa pasir ${formatNumber(levelLeft.sand(s) * 100, 0)}%, sisa air ${formatNumber(levelLeft.water(s) * 100, 0)}%`, 'k-text');
    kit.text(200, 272, s >= 1 ? 'Keduanya habis' : s < 0.05 ? 'Keduanya mulai mengalir' : 'Pasir turun ajek, air makin pelan', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Tiap tabung diputar menurut waktu habisnya sendiri.', 'k-muted', 'middle');
    const ml = (x: number) => formatNumber(x * 1e6, 1);
    return {
      formulaHtml: `waktu pasir = isi / aliran = ${formatNumber(all.volume * 1e6, 0)} mL ÷ ${ml(all.sandFlow)} mL/s = <b>${seconds(all.sandTime)}</b>`,
      items: [
        { label: 'Aliran pasir, dari awal sampai akhir', value: ml(all.sandFlow), unit: 'mL/s' },
        { label: 'Aliran air saat penuh', value: ml(all.waterFlow), unit: 'mL/s' },
        { label: 'Aliran air saat tinggal seperempat', value: ml(all.waterFlow / 2), unit: 'mL/s' },
      ],
      note: `Pasir halus 0,5 mm, tabung selebar 8 cm. Aliran pasir memakai rumus Beverloo dengan k = ${formatNumber(BEVERLOO.k, 1)}. Menjelang habis, aliran pasir sungguhan sedikit berubah.`,
    };
  };

  const run = runner<Values>({ topic: 'heap', grain: 'sand', litres: 10, hole: 8, height: 20 }, (v) => (v.topic === 'heap' ? POUR : EMPTY * 0.4), (v, t) => {
    kit.clear();
    return v.topic === 'heap' ? pile(v, t) : race(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
