// Lanjut level: pore pressure that builds up in shaken saturated sand, and the safety of a long slope.
import { groundStress, poreRatio, slopeSafety, SOIL, steepest, type Wetness } from '../../../core/physics/granular';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, part, runner, span, stage } from './view';

interface Values { topic: 'quake' | 'slope'; depth: number; cycles: number; limit: number; wet: Wetness; angle: number; thick: number }

const PACE = 3; // cycles per second on screen
const TILT = 3; // s on screen to reach the chosen angle
const WET: Record<Wetness, string> = { dry: 'kering', damp: 'lembap', soaked: 'jenuh, air mengalir' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 222, scale: 1, yaw: 0.3, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Tanah pasir jenuh air yang diguncang, atau lapisan pasir di lereng, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.5, pitch: [0.1, 0.55] });

  const quake = (v: Values, t: number): Readout => {
    const n = Math.min(v.cycles, t * PACE);
    const shaking = n < v.cycles && t > 0;
    const ratio = poreRatio(n, v.limit);
    const liquid = n >= v.limit;
    const now = groundStress(v.depth, ratio);
    const start = groundStress(v.depth, 0);
    const sway = shaking ? 3.5 * Math.sin(2 * Math.PI * n) : 0;
    const [W, H, D] = [184, 78, 60];
    const top = H;
    view.box([sway, H / 2, 0], [W, H, D], '#1d5f8a', { bias: -300 });
    const [cols, rows, gap] = [13, 5, 14];
    // grains lose their contacts: the yellow links fade and the grains drift
    const at = (i: number, j: number): Vec3 => {
      const k = i * 7 + j * 31;
      const loose = 3.2 * ratio ** 2;
      return [sway + (i - (cols - 1) / 2) * gap + (j % 2 ? 3.5 : -3.5) + loose * Math.sin(t * 2.1 + k), 9 + j * 14.5 + loose * Math.cos(t * 1.7 + k * 1.3), D / 2 + 1];
    };
    const force = 1 - ratio;
    if (force > 0.02) for (let i = 0; i < cols; i += 1) for (let j = 0; j < rows - 1; j += 1) for (const next of [i, i + (j % 2 ? 1 : -1)]) {
      if (next >= 0 && next < cols) view.line([at(i, j), at(next, j + 1)], COLORS.mark, 0.6 + 2.6 * force, { opacity: Number((0.25 + 0.75 * force).toFixed(2)), bias: 80 });
    }
    for (let i = 0; i < cols; i += 1) for (let j = 0; j < rows; j += 1) view.ball(at(i, j), 6, COLORS.sand, { bias: 60 });
    // a heavy house sinks and an empty tank rises once the sand has liquefied
    const moved = liquid ? clamp((t - v.limit / PACE) / 2) : 0;
    const tall = 34 - 20 * moved;
    const tilt = 0.16 * moved;
    const foot = sway - 34;
    view.box([foot - tilt * 14, top + tall / 2, -4], [34, tall, 28], '#cbd5e1', { bias: 20, turn: tilt });
    const roof = (dx: number, dy: number): [number, number] => [foot - tilt * 14 + dx * Math.cos(tilt) - (tall / 2 + dy) * Math.sin(tilt), top + tall / 2 + dx * Math.sin(tilt) + (tall / 2 + dy) * Math.cos(tilt)];
    view.prism([roof(-21, 0), roof(21, 0), roof(0, 16)], -4, 32, '#b91c1c', { bias: 30 });
    view.cylinder([sway + 48, top, -4], 13, 1.5 + 18 * moved, '#94a3b8', { bias: 20 });
    view.label([sway + 48, top + 2 + 18 * moved, -4], 'k-text', 'tangki kosong', { dy: -14 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 40, 100, 'guncangan (siklus)', 'tekanan air tambahan (%)');
    kit.path(curve(span(0, 40, 80).map((c) => [X(c), Y(100 * poreRatio(c, v.limit))])), COLORS.water, 2.2);
    kit.line(X(v.cycles), Y(0), X(v.cycles), Y(100), 'var(--c-stage-muted)', 1, '4 3');
    kit.circle(X(n), Y(ratio * 100), 4, liquid ? COLORS.bad : '#ffffff', '#0f172a');
    kit.text(332, 240, 'putus-putus: gempa', 'k-muted', 'middle');
    kit.text(332, 254, 'berhenti di sini', 'k-muted', 'middle');
    const kPa = (x: number) => formatNumber(x / 1000, 1);
    const left = formatNumber(100 * (now.strength / start.strength), 0);
    kit.text(12, 18, `Siklus ${formatNumber(n, 0)} dari ${v.cycles}`, 'k-strong');
    kit.text(388, 18, `kekuatan ${left}%`, 'k-strong', 'end', liquid ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `di kedalaman ${v.depth} m, air tanah setinggi permukaan`, 'k-text');
    kit.text(200, 272, liquid ? 'Pasir mencair: butir tidak lagi saling menekan' : shaking ? 'Guncangan menaikkan tekanan air di sela butir' : n > 0 ? `Gempa berhenti, kekuatan pasir tinggal ${left}%` : 'Butir saling menekan dan menahan rumah', 'k-strong', 'middle', liquid ? COLORS.bad : ratio > 0.5 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Kuning: gaya antarbutir. Gerak rumah dan tangki hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `σ′ = σ − u = ${kPa(now.total)} − ${kPa(now.water)} = <b>${kPa(now.effective)} kPa</b>, τ = σ′ tan φ = <b>${kPa(now.strength)} kPa</b>`,
      items: [
        { label: 'Tekanan total σ', value: kPa(now.total), unit: 'kPa' },
        { label: 'Tekanan air u', value: kPa(now.water), unit: 'kPa' },
        { label: 'Bagian yang sudah diambil air (r_u)', value: formatNumber(ratio * 100, 0), unit: '%' },
      ],
      note: 'Air dianggap tidak sempat keluar selama gempa. Banyaknya siklus sampai cair adalah pilihan contoh; pada tanah sungguhan harus diuji.',
    };
  };

  const slope = (v: Values, t: number): Readout => {
    // Mulai tilts the slope from 10° to the chosen angle; a layer that cannot stand there slips on the way, at its steepest angle
    const chosen = slopeSafety(v.angle, v.thick, v.wet);
    const falls = chosen < 1;
    const end = falls ? steepest(v.thick, v.wet) : v.angle;
    const rise = (v.angle - 10) / TILT;
    const angle = t < 0 ? v.angle : Math.min(end, 10 + rise * t);
    const slipping = falls && t >= 0 ? Math.max(0, t - (end - 10) / rise) : 0;
    const slid = clamp((slipping / 2.5) ** 2);
    const tilting = t >= 0 && angle < end - 1e-9;
    const safety = t < 0 || !falls ? slopeSafety(angle, v.thick, v.wet) : Math.max(1, slopeSafety(angle, v.thick, v.wet));
    const b = (angle * Math.PI) / 180;
    const [sin, cos] = [Math.sin(b), Math.cos(b)];
    const wide = Math.min(150, 112 / Math.tan(b));
    const long = wide / cos;
    const x0 = -wide / 2 - 14;
    const high = wide * Math.tan(b);
    const along = (s: number, up: number): [number, number] => [x0 + s * cos + up * sin, high - s * sin + up * cos];
    view.box([0, -3, 0], [204, 6, 96], COLORS.ground, { bias: -900 });
    view.prism([[x0, 0], [x0 + wide, 0], [x0, high]], 0, 64, COLORS.rock, { bias: -300 });
    const thick = 8 + 6 * v.thick; // px, not to scale
    const color = v.wet === 'dry' ? COLORS.sand : v.wet === 'damp' ? '#b98a35' : '#7a6a3a';
    const from = long * 0.8 * slid;
    view.prism([along(from, 0), along(long, 0), along(long, thick), along(from, thick)], 0, 62, color, { bias: -100 });
    if (slid > 0) view.prism([[x0 + wide - 4, 0], [x0 + wide + 10 + 44 * slid, 0], [x0 + wide, 6 + 24 * slid]], 0, 66, color, { bias: -50 });
    for (let i = 0; i < 40; i += 1) {
      const s = from + (long - from) * part(hash(i) + slid * 0.6);
      const [x, y] = along(s, thick + 0.5);
      view.ball([x, y, (hash(i + 50) - 0.5) * 58], 1.6, COLORS.sand, { bias: 60 });
    }
    if (v.wet === 'soaked') for (let i = 0; i < 16; i += 1) {
      const s = long * part(hash(i + 90) + Math.max(0, t) * 0.35);
      const z = 32;
      const up = 2 + (thick - 4) * hash(i + 130);
      view.line([[...along(Math.max(from, s - 9), up), z] as Vec3, [...along(Math.max(from, s), up), z] as Vec3], COLORS.water, 2, { bias: 120 });
    }
    const middle = (from + long) / 2;
    const pull = 26 * (sin / Math.sin(Math.PI / 6)) ** 0.5;
    const at = (s: number, up: number): Vec3 => [...along(s, up), 32] as Vec3;
    if (slid < 0.4) {
      view.arrow(at(middle + 2, thick + 9), at(middle + 2 + pull, thick + 9), COLORS.bad, 4, { bias: 300 });
      view.arrow(at(middle - 2, thick + 9), at(middle - 2 - Math.min(62, pull * safety), thick + 9), COLORS.hold, 4, { bias: 300 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 60, 4, 'kemiringan (°)', 'angka keamanan');
    kit.path(curve(span(10, 60, 100).map((a): [number, number] => [a, slopeSafety(a, v.thick, v.wet)]).filter(([, f]) => f <= 4).map(([a, f]) => [X(a), Y(f)])), color === COLORS.sand ? color : COLORS.water, 2.2);
    kit.line(X(0), Y(1), X(60), Y(1), COLORS.bad, 1.2, '4 3');
    kit.circle(X(angle), Y(safety), 4, safety < 1 || slid > 0 ? COLORS.bad : COLORS.good, '#0f172a');
    kit.text(332, 240, 'merah: batas longsor, 1', 'k-muted', 'middle', COLORS.bad);
    const two = formatNumber(safety, 2);
    const bad = safety < 1 || slipping > 0;
    const near = !bad && safety < 1.1;
    kit.text(12, 18, `Lereng ${formatNumber(angle, 1)}°, pasir ${WET[v.wet]}`, 'k-strong');
    kit.text(388, 18, `keamanan ${two}`, 'k-strong', 'end', bad ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `tebal lapisan ${formatNumber(v.thick, 1)} m`, 'k-text');
    kit.text(200, 272, slipping > 0 ? `Longsor pada ${formatNumber(end, 1)}°, sebelum mencapai ${v.angle}°` : bad ? 'Penahannya kurang: lapisan pasir longsor' : tilting ? 'Lereng dimiringkan: tarikan ke bawah membesar' : near ? 'Nyaris longsor: penahannya hampir habis terpakai' : 'Penahannya masih lebih besar: lereng diam', 'k-strong', 'middle', bad ? COLORS.bad : near ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Merah: tarikan ke bawah. Hijau: penahan terbesar. Tebal tidak sesuai skala.', 'k-muted', 'middle');
    const tan = formatNumber(Math.tan(b), 3);
    return {
      formulaHtml: v.wet === 'soaked' ? `F = (ρ′/ρ<sub>jenuh</sub>) tan φ / tan β = 0,5 × 0,675 / ${tan} = <b>${two}</b>` : v.wet === 'damp' ? `F = tan φ / tan β + c / (ρ g z sin β cos β) = <b>${two}</b>` : `F = tan φ / tan β = 0,675 / ${tan} = <b>${two}</b>`,
      items: [
        { label: 'Bagian dari gesekan antarbutir', value: formatNumber(slopeSafety(angle, v.thick, v.wet === 'damp' ? 'dry' : v.wet), 2) },
        { label: 'Bagian dari rekatan air', value: formatNumber(v.wet === 'damp' ? safety - slopeSafety(angle, v.thick, 'dry') : 0, 2) },
        { label: 'Sudut gesek dalam φ', value: SOIL.friction, unit: '°' },
      ],
      note: 'φ = 34° dan rekatan c = 1 kPa adalah angka contoh. Lereng dianggap sangat panjang. Bukan untuk menilai lereng sungguhan.',
    };
  };

  const run = runner<Values>({ topic: 'quake', depth: 5, cycles: 20, limit: 15, wet: 'dry', angle: 30, thick: 0.5 }, (v) => (v.topic === 'quake' ? 0 : -1), (v, t) => {
    kit.clear();
    return v.topic === 'quake' ? quake(v, t) : slope(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
