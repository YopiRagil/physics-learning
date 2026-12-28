// Lanjut level: two cylinders in a V on one crank pin (alpha engine), isothermal Schmidt analysis, power against speed, and the same
// machine driven backward as a cooler. The angle between the cylinders is the phase angle.
import { ALPHA, alphaEngine, CP, kelvin, shaftPower } from '../../../core/physics/stirling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { clamp, clock, COLORS, hash, mix, niceMax, part, pathOf, stage, tube, axes } from './view';

interface Values {
  topic: 'loop' | 'phase' | 'power' | 'cooler';
  hot: number; // °C
  phase: number; // degrees
  dead: number; // times the swept volume
  effect: number; // %
  rpm: number;
  chill: number; // °C
}

const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const ROOM = 30; // °C, the end that gives heat to the surroundings
const SLOW = 0.25; // turns per second on screen
const TURN = 2 * Math.PI;
const [CRANK, HEAD, BORE] = [13, 92, 14]; // px

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 196, scale: 1.12, yaw: 0.3, pitch: 0.16 };
  const { kit, view, svg } = stage(host, 'Mesin Stirling dua silinder dengan satu engkol, dipakai sebagai mesin atau pendingin', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.08, 0.4] });
  let v: Values = { topic: 'loop', hot: 500, phase: 90, dead: 0.5, effect: 90, rpm: 1000, chill: -100 };
  let played = 0;

  const draw = (): Readout => {
    kit.clear();
    const cooling = v.topic === 'cooler';
    // hot space leads by the phase angle when the machine turns clockwise; the cooler turns the other way
    const warm = cooling ? ROOM : v.hot;
    const cool = cooling ? v.chill : ROOM;
    const [hot, cold] = [kelvin(warm), kelvin(cool)];
    const lead = (v.phase * Math.PI) / 180;
    const cp = cooling ? CP.helium : CP.air;
    const engine = alphaEngine(hot, cold, lead, v.dead, cp);
    const missing = (1 - v.effect / 100) * engine.stored;
    const angle = (cooling ? -1 : 1) * played * SLOW * TURN + Math.PI / 3;
    const now = engine.at(angle);

    // ---- picture
    const tints = [cooling ? '#fbbf24' : mix('#fbbf24', '#f97316', clamp(v.hot / 700)), COLORS.cold];
    const pin = clock(CRANK, angle);
    view.wheel([0, 0, -24], 32, 7, '#64748b', { turn: -angle, bias: -600 });
    view.line([[0, 0, -20], [0, 0, 0], pin], COLORS.rod, 6, { bias: 50 });
    const count = 44;
    const middle = Math.sqrt(hot * cold);
    const amounts = [now.hot / hot, now.cold / cold, (v.dead * ALPHA.swept) / middle];
    const all = amounts[0] + amounts[1] + amounts[2];
    [now.hot, now.cold].forEach((volume, k) => {
      const way = (k === 0 ? -1 : 1) * (lead / 2);
      const face = HEAD - 3 - (volume / ALPHA.swept) * 2 * CRANK;
      const bias = k === 0 ? 0 : 5;
      tube(view, clock(42, way), clock(HEAD, way), BORE + 1.5, tints[k], { side: 'far', ends: false, bias: bias - 300 });
      view.line([pin, clock(face - 9, way)], COLORS.rod, 4, { bias: 40 });
      tube(view, clock(face - 11, way), clock(face, way), BORE, COLORS.metal, { bias });
      tube(view, clock(42, way), clock(HEAD, way), BORE + 1.5, tints[k], { ends: false, bias: 200, opacity: 0.16 });
      tube(view, clock(HEAD, way), clock(HEAD + 5, way), BORE + 3, tints[k], { bias: 250 });
      const balls = Math.round((count * amounts[k]) / all);
      const [s, c] = [Math.sin(way), Math.cos(way)];
      for (let i = 0; i < balls; i += 1) {
        const r = face + 2 + (HEAD - face - 4) * Math.abs(2 * part(hash(i + k * 50) + played * 0.4 * (0.6 + hash(i + 7))) - 1);
        const a = hash(i + 90) * TURN + played * 0.5;
        const q = (BORE - 4) * Math.sqrt(hash(i + 130));
        view.ball([r * s + q * Math.cos(a) * c, r * c - q * Math.cos(a) * s, q * Math.sin(a)], 2, tints[k], { bias: 120 });
      }
    });
    // pipe over the heads with the regenerator in its middle
    const RING = HEAD + 12;
    const bend = lead / 2;
    const piece = (a: number, b: number) => Array.from({ length: 9 }, (_, i) => clock(RING, a + ((b - a) * i) / 8));
    const half = 13 / RING;
    view.line([clock(HEAD + 4, -bend), ...piece(-bend, -half)], tints[0], 6, { bias: -20 });
    view.line([...piece(half, bend), clock(HEAD + 4, bend)], tints[1], 6, { bias: -20 });
    for (let i = 0; i < 6; i += 1) view.box([-11 + i * 4.4, RING - 0.5, 0], [4.4, 15, 15], mix(tints[0], tints[1], (i + 0.5) / 6), { bias: 300 + i * 0.1 });
    view.label([0, RING + 8, 0], 'k-text', 'regenerator', { dy: -8, fill: COLORS.store });
    [warm, cool].forEach((celsius, k) => {
      const [way, side] = k === 0 ? [-bend, -1] : [bend, 1];
      const [x, y] = clock(66, way);
      view.label([x + side * (20 + 22 * Math.cos(bend)) * Math.cos(bend), y - 24 * Math.sin(bend), 0], 'k-text', `${formatNumber(celsius, 0)} °C`, { dy: 8, fill: tints[k] });
    });
    view.paint(kit.layer);

    // ---- graph and texts
    const n1 = (x: number, digits = 2) => formatNumber(x, digits);
    const input = engine.hotHeat + missing;
    const carnot = 1 - cold / hot;
    const note = `Contoh: tiap silinder 100 cm³, tekanan rata-rata 100 kPa, sisi dingin ${ROOM} °C, gas ${cooling ? 'helium' : 'udara'}. Suhu gas di tiap ruang dianggap tetap.`;
    let readout: Readout;
    if (v.topic === 'loop') {
      const points = Array.from({ length: 73 }, (_, i) => engine.at((i / 72) * TURN));
      const { X, Y } = axes(kit, GRAPH, niceMax(Math.max(...points.map((p) => p.volume)) * 1e6), niceMax(Math.max(...points.map((p) => p.pressure)) / 1000), 'volume (cm³)', 'tekanan (kPa)');
      kit.path(`${pathOf(points.map((p) => [X(p.volume * 1e6), Y(p.pressure / 1000)]))} Z`, COLORS.good, 2.2, 'rgba(74,222,128,0.18)');
      kit.circle(X(now.volume * 1e6), Y(now.pressure / 1000), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'luas: usaha tiap putaran', 'k-text', 'middle', COLORS.good);
      kit.text(12, 18, `Usaha ${n1(engine.work)} J tiap putaran`, 'k-strong');
      kit.text(388, 18, `${n1(now.pressure / 1000, 0)} kPa`, 'k-strong', 'end', COLORS.good);
      kit.text(12, 34, `volume gas ${n1(now.volume * 1e6, 0)} cm³`, 'k-text');
      const grows = engine.at(angle + 0.01).volume > now.volume;
      kit.text(200, 272, grows ? 'Gas memuai dan mendorong engkol' : 'Gas ditekan, roda gila yang membantu', 'k-strong', 'middle', grows ? COLORS.hot : COLORS.cold);
      readout = {
        formulaHtml: `p = n R / (V<sub>p</sub>/T<sub>p</sub> + V<sub>r</sub>/T<sub>r</sub> + V<sub>d</sub>/T<sub>d</sub>),&nbsp; W = ∮ p dV = <b>${n1(engine.work)} J</b>`,
        items: [
          { label: 'Kalor untuk memuai', value: n1(engine.hotHeat), unit: 'J' },
          { label: 'Kalor lewat regenerator', value: n1(engine.stored), unit: 'J' },
          { label: 'Efisiensi gas', value: n1((100 * engine.work) / input, 1), unit: '%' },
          { label: 'Batas Carnot', value: n1(100 * carnot, 1), unit: '%' },
        ],
      };
    } else if (v.topic === 'phase') {
      const works = Array.from({ length: 37 }, (_, i) => alphaEngine(hot, cold, (i * 5 * Math.PI) / 180, v.dead, cp).work);
      const best = works.indexOf(Math.max(...works)) * 5;
      const { X, Y } = axes(kit, GRAPH, 180, niceMax(Math.max(...works)), 'beda fase (°)', 'usaha (J)');
      kit.path(pathOf(works.map((w, i) => [X(i * 5), Y(Math.max(0, w))])), COLORS.good, 2.4);
      kit.circle(X(v.phase), Y(engine.work), 4.5, '#ffffff', '#0f172a');
      const near = engine.work >= 0.97 * Math.max(...works);
      kit.text(332, 240, `puncak sekitar ${best}°`, 'k-text', 'middle', COLORS.good);
      kit.text(12, 18, `Beda fase ${v.phase}°`, 'k-strong');
      kit.text(388, 18, `usaha ${n1(engine.work)} J`, 'k-strong', 'end', COLORS.good);
      kit.text(12, 34, 'sama dengan sudut antara kedua silinder', 'k-text');
      kit.text(200, 272, near ? 'Dekat puncak: usahanya hampir terbesar' : `Usahanya tinggal ${n1((100 * engine.work) / Math.max(...works), 0)}% dari yang terbesar`, 'k-strong', 'middle', near ? COLORS.good : COLORS.hot);
      readout = { formulaHtml: `W(${v.phase}°) = <b>${n1(engine.work)} J</b>`, items: [{ label: 'Usaha terbesar', value: n1(Math.max(...works)), unit: 'J' }] };
    } else if (v.topic === 'power') {
      const speed = v.rpm / 60;
      const power = shaftPower(engine.work, speed);
      const bestSpeed = engine.work / (2 * ALPHA.drag);
      const peak = shaftPower(engine.work, bestSpeed);
      const { X, Y } = axes(kit, GRAPH, 3000, niceMax(peak), 'putaran tiap menit', 'daya (W)');
      kit.path(pathOf(Array.from({ length: 61 }, (_, i) => [i * 50, shaftPower(engine.work, (i * 50) / 60)] as [number, number]).filter(([, p]) => p >= 0).concat([[bestSpeed * 120, 0]]).filter(([r]) => r <= 3000).map(([r, p]) => [X(r), Y(p)])), COLORS.good, 2.4);
      if (power >= 0) kit.circle(X(v.rpm), Y(power), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, `puncak ${n1(peak, 1)} W`, 'k-text', 'middle', COLORS.good);
      kit.text(332, 254, `di ${n1(bestSpeed * 60, 0)} putaran/menit`, 'k-text', 'middle', COLORS.good);
      const ideal = engine.work * speed;
      kit.text(12, 18, power > 0 ? `Daya ${n1(power, 1)} W` : 'Tidak sanggup secepat ini', 'k-strong');
      kit.text(388, 18, `${n1(v.rpm, 0)} putaran/menit`, 'k-strong', 'end', COLORS.mark);
      kit.text(12, 34, `daya gas ${n1(ideal, 1)} W, hilang ${n1(ideal - power, 1)} W`, 'k-text');
      kit.text(200, 272, power <= 0 ? 'Hambatan aliran gas melebihi usahanya' : v.rpm < bestSpeed * 60 * 0.9 ? 'Lebih cepat masih menambah daya' : v.rpm <= bestSpeed * 60 * 1.1 ? 'Dekat putaran terbaik' : 'Terlalu cepat: hambatan gas memakan daya', 'k-strong', 'middle', power > 0 && v.rpm <= bestSpeed * 60 * 1.1 ? COLORS.good : COLORS.warn);
      readout = {
        formulaHtml: `P = f (W − b f) = ${n1(speed, 1)} × (${n1(engine.work)} − 0,16 × ${n1(speed, 1)}) = <b>${n1(power, 1)} W</b>`,
        items: [
          ...(power > 0 ? [{ label: 'Efisiensi sampai poros', value: n1((100 * power) / (input * speed), 1), unit: '%' }] : []),
          { label: 'Batas Carnot', value: n1(100 * carnot, 1), unit: '%' },
        ],
      };
    } else {
      const net = (c: number) => {
        const e = alphaEngine(hot, kelvin(c), lead, v.dead, cp);
        return e.coldHeat - (1 - v.effect / 100) * e.stored;
      };
      const got = engine.coldHeat - missing;
      const { X, Y: up } = axes(kit, GRAPH, 200, niceMax(Math.max(0.5, net(0))), 'sisi dingin (°C)', 'kalor diangkat (J)', false);
      const Xc = (c: number) => X(c + 200);
      for (const c of [-200, -100, 0]) kit.text(Xc(c), 210, formatNumber(c, 0), 'k-muted', 'middle');
      const curve = Array.from({ length: 39 }, (_, i) => -190 + i * 5).map((c): [number, number] => [c, net(c)]).filter(([, q]) => q >= 0);
      if (curve.length > 1) kit.path(pathOf(curve.map(([c, q]) => [Xc(c), up(q)])), COLORS.cold, 2.4);
      if (got >= 0) kit.circle(Xc(v.chill), up(got), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'biru: yang tersisa setelah', 'k-text', 'middle', COLORS.cold);
      kit.text(332, 254, 'bocor lewat regenerator', 'k-text', 'middle', COLORS.cold);
      kit.text(12, 18, got > 0 ? `Mengangkat ${n1(got)} J tiap putaran` : 'Tidak bisa sedingin ini', 'k-strong');
      kit.text(388, 18, `sisi dingin ${n1(v.chill, 0)} °C`, 'k-strong', 'end', COLORS.cold);
      kit.text(12, 34, `motor memberi ${n1(engine.work)} J tiap putaran`, 'k-text');
      kit.text(200, 272, got > 0 ? 'Diputar terbalik oleh motor: memindahkan kalor ke luar' : 'Regeneratornya membocorkan lebih banyak kalor', 'k-strong', 'middle', got > 0 ? COLORS.cold : COLORS.warn);
      readout = {
        formulaHtml: `Q = ${n1(engine.coldHeat)} − ${n1(missing)} = <b>${n1(got)} J</b> tiap putaran`,
        items: [
          ...(got > 0 ? [{ label: 'Kalor diangkat tiap joule motor', value: n1(got / engine.work), unit: 'J' }] : []),
          { label: 'Batas terbaik (Carnot)', value: n1(cold / (hot - cold)), unit: 'J' },
        ],
      };
    }
    kit.text(200, 288, 'Putaran di gambar diperlambat. Pipa penghubung tidak sesuai skala.', 'k-muted', 'middle');
    return { ...readout, note };
  };

  return {
    update(values) {
      v = values;
      played = 0;
      return draw();
    },
    tick(dt) {
      played += dt;
      return draw();
    },
    reset() {
      played = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
