// Dasar level: a signal in a board track against light and the clock, and what really moves inside the wire.
import { driftSpeed, signalSpeed, C } from '../../../core/physics/chip-wires';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, showSpan, sig, slower, span, stage } from './view';

interface Values {
  topic: 'race' | 'inside';
  frequency: number; // GHz
  distance: number; // cm
  current: number; // mA
}

const EPS = 4; // effective permittivity of the board track: half the speed of light
const NS = 1e-9;
const SECONDS_PER_NS = 3;
const SLOW = SECONDS_PER_NS / NS;
const PX = 9.4; // per cm
const LEFT = -146;
const TRACK = 0.2e-3 * 35e-6; // m2
const INSIDE = 9; // s
const FRONT = 2.5; // s on screen for the field to cross the picture

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 158, scale: 1, yaw: 0.22, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Sinyal di jalur papan berlomba dengan cahaya dan detak prosesor', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.15, 0.8] });
  let v: Values = { topic: 'race', frequency: 3, distance: 15, current: 10 };
  let time = 0;
  const speed = signalSpeed(EPS);
  const oneWay = () => v.distance / 100 / speed;
  const length = () => (v.topic === 'race' ? 2 * oneWay() * SLOW + 0.6 : INSIDE);

  const race = (): Readout => {
    const d = v.distance / 100;
    const tick = 1e-9 / v.frequency;
    const back = 2 * oneWay();
    const t = Math.min(time / SLOW, back);
    const ticks = back / tick;
    const X = (metres: number) => LEFT + 100 * metres * PX;
    const place = (rate: number) => {
      const way = Math.min(rate * t, 2 * d);
      return way > d ? 2 * d - way : way;
    };
    view.box([0, -8, 0], [336, 6, 92], COLORS.board, { bias: -300 });
    const end = X(d);
    for (const x of [LEFT, end]) view.box([x, 1, 6], [22, 10, 44], COLORS.chip, { bias: -10 });
    view.box([(LEFT + end) / 2, -4, 20], [end - LEFT, 1.6, 5], COLORS.copper, { bias: -60 });
    // light runs in empty space above the board
    view.line([[LEFT, 58, -8], [end, 58, -8]], COLORS.light, 1.2, { dash: '4 4', bias: -20 });
    for (const x of [LEFT, end]) view.line([[x, 6, -8], [x, 58, -8]], '#64748b', 1.5, { bias: -30 });
    // one post per tick on the way out
    ([[speed, 20, -3, COLORS.signal], [C, -8, 58, COLORS.light]] as const).forEach(([rate, z, y, color]) => {
      for (let n = 1; n * tick * rate <= d + 1e-9; n += 1) {
        const x = X(n * tick * rate);
        const lit = t >= n * tick - 1e-15;
        view.line([[x, y, z], [x, y + 15, z]], color, 2, { opacity: lit ? 1 : 0.25, bias: 20 });
        if (n <= 3 && rate * tick > 0.02) view.label([x, y + 15, z], 'k-muted', String(n), { dy: -3, fill: color });
      }
    });
    view.ball([X(place(C)), 58, -8], 5, COLORS.light, { bias: 80 });
    view.ball([X(place(speed)), 0, 20], 6, COLORS.signal, { bias: 90 });
    view.label([LEFT, 0, 40], 'k-text', 'prosesor', { dy: 22 });
    view.label([end, 0, 40], 'k-text', `komponen ${v.distance} cm`, v.distance < 12 ? { dy: 22, dx: -18, anchor: 'start' } : { dy: 22 });
    view.label([LEFT, 58, -8], 'k-text', 'cahaya di ruang hampa', { dx: 4, dy: 16, anchor: 'start', fill: COLORS.light });
    view.paint(kit.layer);

    // clock: one cell per tick
    const cells = Math.ceil(ticks - 0.02);
    const cell = Math.min(26, 360 / cells);
    const from = 200 - (cells * cell) / 2;
    for (let n = 0; n < cells; n += 1) {
      const part = Math.min(1, Math.max(0, t / tick - n));
      kit.rect(from + n * cell + 1, 246, cell - 2, 9, '#1e293b', '#64748b', 2);
      if (part > 0.01) kit.rect(from + n * cell + 1, 246, (cell - 2) * part, 9, COLORS.good, 'none', 2);
    }
    const finished = time / SLOW >= back - 1e-15;
    const status = time === 0 ? 'Cahaya dan sinyal berangkat bersama'
      : t < back / 2 ? `Sinyal masih di jalan, detak ke-${Math.min(Math.ceil(ticks / 2 - 0.02), Math.floor(t / tick) + 1)}`
        : !finished ? 'Sinyal sampai, jawabannya sedang kembali'
          : ticks <= 1 + 1e-9 ? 'Jawaban tiba sebelum lewat satu detak' : `Jawaban baru tiba setelah ${sig(ticks)} detak`;
    kit.text(12, 18, `Satu detak = ${showSpan(tick)}`, 'k-strong');
    kit.text(388, 18, `waktu ${formatNumber(t / NS, 2)} ns`, 'k-strong', 'end');
    kit.text(12, 34, `dalam satu detak: cahaya ${sig(100 * C * tick)} cm, sinyal ${sig(100 * speed * tick)} cm`, 'k-text');
    kit.text(200, 272, status, 'k-strong', 'middle', finished ? (ticks <= 1 + 1e-9 ? COLORS.good : COLORS.warn) : undefined);
    kit.text(200, 288, `Kotak hijau: detak yang lewat. Diperlambat ${slower(SLOW)} kali.`, 'k-muted', 'middle');
    return {
      formulaHtml: `waktu = jarak / laju = <b>${sig(v.distance)} cm / ${sig((100 * speed) / 1e9)} cm per ns = ${showSpan(oneWay())}</b>`,
      items: [
        { label: 'Sinyal sampai setelah', ...span(oneWay()) },
        { label: 'Jawaban tiba setelah', ...span(back) },
        { label: 'Banyak detak bolak-balik', value: sig(ticks) },
      ],
      note: 'Tiang bernomor menandai tempat yang dicapai setiap satu detak. Laju di jalur papan contoh ini setengah laju cahaya. Komponen dianggap langsung menjawab.',
      done: time >= length(),
    };
  };

  const inside = (): Readout => {
    const drift = driftSpeed(v.current / 1000, TRACK);
    const d = v.distance / 100;
    const [from, to] = [-150, 150];
    const front = from + (to - from) * Math.min(1, time / FRONT);
    const passed = time >= FRONT;
    view.box([0, 0, 0], [to - from, 56, 56], COLORS.copper, { opacity: 0.22, bias: -200 });
    if (front > from + 2) view.box([(from + front) / 2, 0, 0], [front - from, 57, 57], COLORS.signal, { opacity: 0.16, bias: -190 });
    if (!passed && time > 0) view.box([front, 0, 0], [3, 62, 62], COLORS.signal, { opacity: 0.75, bias: 60 });
    for (let k = 0; k < 24; k += 1) {
      const home = from + 14 + ((k * 73) % 272);
      const reached = Math.max(0, time - (FRONT * (home - from)) / (to - from));
      const shake = (f: number, seed: number) => 3.2 * Math.sin(f * time + seed * k);
      // the drift is drawn far too fast, in proportion to the current
      const drawn = home - from - 8 - reached * (0.6 + 0.16 * v.current);
      const room = to - from - 16; // an electron that leaves on the left is replaced by one entering on the right
      const x = from + 8 + (((drawn % room) + room) % room) + shake(9, 2.1);
      view.ball([x, -20 + ((k * 31) % 41) + shake(11, 3.7), -18 + ((k * 11) % 37)], 4.2, '#60a5fa', { bias: 20 });
    }
    view.arrow([-60, 48, 0], [20, 48, 0], COLORS.signal, 5, { bias: 80 });
    view.label([-20, 48, 0], 'k-text', 'medan listrik: cepat', { dy: -10, fill: COLORS.signal });
    view.arrow([20, -48, 0], [20 - 8 - 0.5 * v.current, -48, 0], '#60a5fa', 4, { bias: 80 });
    view.label([20, -48, 0], 'k-text', 'elektron: pelan sekali', { dx: 8, dy: 4, anchor: 'start', fill: '#60a5fa' });
    view.paint(kit.layer);

    const minutes = d / drift / 60;
    kit.text(12, 18, 'Apa yang bergerak di dalam kabel?', 'k-strong');
    kit.text(388, 18, `${v.current} mA`, 'k-strong', 'end');
    kit.text(12, 34, `laju sinyal ${sig(speed / 1e6)} juta m/s, elektron ${sig(1000 * drift)} mm/s`, 'k-text');
    kit.text(200, 272, time === 0 ? 'Elektron sudah ada di seluruh kabel, hanya bergetar acak' : passed ? 'Semua elektron bergeser, tetapi pelan sekali' : 'Medan merambat, elektron di belakangnya mulai bergeser', 'k-strong', 'middle', passed ? COLORS.good : COLORS.signal);
    kit.text(200, 288, 'Geseran elektron digambar jauh lebih cepat daripada aslinya.', 'k-muted', 'middle');
    return {
      formulaHtml: `v<sub>elektron</sub> = I / (n A e) = <b>${sig(1000 * drift)} mm/s</b>`,
      items: [
        { label: `Sinyal menempuh ${v.distance} cm`, ...span(oneWay()) },
        { label: `Satu elektron menempuh ${v.distance} cm`, value: minutes >= 99.95 ? sig(minutes / 60) : sig(minutes), unit: minutes >= 99.95 ? 'jam' : 'menit' },
      ],
      note: 'Jalur papan contoh: tembaga selebar 0,2 mm dan setebal 35 µm. Elektron bergeser berlawanan dengan arah arus.',
      done: time >= INSIDE,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.topic === 'race' ? race() : inside();
  };
  return {
    update(values) {
      v = values;
      time = 0;
      return draw();
    },
    tick(dt) {
      if (time >= length()) time = 0;
      time = Math.min(length(), time + dt);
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
