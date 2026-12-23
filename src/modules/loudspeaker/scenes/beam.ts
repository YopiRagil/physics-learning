// Lanjut level: a round cone sends low notes everywhere but high notes in a beam. A listener walks around it.
import { directivity, firstNull, halfAngle, SOUND_SPEED } from '../../../core/physics/loudspeaker';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { shade, attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { circleAt, COLORS, stage } from './view';

interface Values {
  diameter: number; // cm
  frequency: number; // kHz
  angle: number; // degrees
}

const PLAY = 10;
const DEG = Math.PI / 180;
const REACH = 100; // px for full level
const FLOOR = -30; // dB
const GRAPH = { x: 266, y: 66, width: 118, height: 132 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 74, cy: 148, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Pola pancaran bunyi dari corong bulat dan pendengar yang bergeser ke samping, dengan grafik tarafnya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { diameter: 13, frequency: 5, angle: 30 };
  let played: number | null = null;

  const draw = (): Readout => {
    const d = v.diameter / 100;
    const f = v.frequency * 1000;
    const db = (a: number) => Math.max(-60, 20 * Math.log10(Math.max(1e-6, directivity(d, f, a))));
    const long = (a: number) => (REACH * Math.max(0, db(a) - FLOOR)) / -FLOOR;
    // the listener walks from the front to the side and back
    const angle = played === null ? v.angle * DEG : (Math.PI / 4) * (1 - Math.cos((2 * Math.PI * played) / PLAY));
    const here = db(angle);
    const lambda = SOUND_SPEED / f;
    const half = halfAngle(d, f);
    const quiet = firstNull(d, f);

    kit.clear();
    // far half of the beam: distance from the cone shows the level in that direction
    const [rows, parts] = [45, 12];
    const point = (row: number, part: number): Vec3 => {
      const a = (row / rows) * (Math.PI / 2);
      const t = -Math.PI / 2 + (Math.PI * part) / parts;
      const r = long(a);
      return [r * Math.cos(a), r * Math.sin(a) * Math.sin(t), -r * Math.sin(a) * Math.cos(t)];
    };
    for (let row = 0; row < rows; row += 1) {
      const strong = Math.max(0, 1 - db(((row + 0.5) / rows) * (Math.PI / 2)) / FLOOR);
      for (let part = 0; part < parts; part += 1) view.face([point(row, part), point(row + 1, part), point(row + 1, part + 1), point(row, part + 1)], shade('#38bdf8', 0.35 + 0.75 * strong), { opacity: 0.55 });
    }
    const radius = 5 + 1.1 * v.diameter;
    view.face(circleAt(0, radius).slice(0, 40), '#94a3b8', { bias: 20, stroke: '#e2e8f0' });
    view.line([[0, 0, 0], [REACH + 8, 0, 0]], '#94a3b8', 1, { dash: '3 4', bias: 50 });
    // listener in the vertical plane, so that the angle stays easy to see
    const ear: Vec3 = [(REACH + 4) * Math.cos(angle), 0, (REACH + 4) * Math.sin(angle)];
    view.line([[0, 0, 0], ear], COLORS.warn, 1.4, { bias: 90 });
    view.line(Array.from({ length: 31 }, (_, i) => [(REACH + 4) * Math.cos((i * Math.PI) / 60), 0, (REACH + 4) * Math.sin((i * Math.PI) / 60)]), '#475569', 1, { dash: '2 4', bias: 40 });
    view.ball(ear, 7, COLORS.warn, { bias: 100 });
    view.label(ear, 'k-text', 'pendengar', { dy: 20 });
    view.paint(kit.layer);

    const X = (a: number) => GRAPH.x + (a / (Math.PI / 2)) * GRAPH.width;
    const Y = (level: number) => GRAPH.y + GRAPH.height * Math.min(1, level / FLOOR);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 24, GRAPH.y - 12, 'dibanding tepat di depan (dB)', 'k-muted');
    for (const level of [0, -10, -20, -30]) kit.text(GRAPH.x - 5, Y(level) + 3.5, String(level).replace('-', '−'), 'k-muted', 'end');
    for (const a of [0, 45, 90]) kit.text(X(a * DEG), GRAPH.y + GRAPH.height + 14, String(a), 'k-muted', 'middle');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'sudut dari depan (°)', 'k-muted', 'middle');
    kit.path(`M ${Array.from({ length: 181 }, (_, i) => (i * DEG) / 2).map((a) => `${X(a).toFixed(1)} ${Y(db(a)).toFixed(1)}`).join(' L ')}`, COLORS.curve, 2);
    kit.circle(X(angle), Y(here), 4.5, COLORS.warn, '#0f172a');

    const silent = here <= -40;
    const text = silent ? 'di bawah −40 dB' : `${formatFixed(here, 1)} dB`;
    kit.text(12, 18, `Pada ${formatNumber(angle / DEG, 0)}°: ${text}`, 'k-strong', 'start', COLORS.warn);
    kit.text(388, 18, `λ = ${formatNumber(lambda * 100, 1)} cm`, 'k-strong', 'end', COLORS.sound);
    const status = half === null ? 'Hampir sama keras ke segala arah di depan' : half > 35 * DEG ? 'Mulai mengarah ke depan' : 'Seperti lampu senter: hanya keras di depan';
    kit.text(200, 272, status, 'k-strong', 'middle', half === null ? COLORS.force : half > 35 * DEG ? '#facc15' : COLORS.warn);
    kit.text(200, 288, 'Makin panjang bentuk birunya, makin keras. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `p(θ) / p(0) = |2 J₁(x) / x|, x = π d sin θ / λ = <b>${formatFixed((Math.PI * d * Math.sin(v.angle * DEG)) / lambda, 2)}</b> pada ${v.angle}°`,
      items: [
        { label: 'Panjang gelombang', value: formatFixed(lambda * 100, 1), unit: 'cm' },
        { label: 'Garis tengah corong dibagi panjang gelombang', value: formatFixed(d / lambda, 2), unit: '' },
        { label: 'Tekanan bunyi tinggal separuh (−6 dB) pada', value: half === null ? 'tidak pernah' : formatFixed(half / DEG, 0), unit: half === null ? '' : '°' },
        { label: 'Arah senyap pertama', value: quiet === null ? 'tidak ada' : formatFixed(quiet / DEG, 0), unit: quiet === null ? '' : '°' },
      ],
      note: 'Corong dianggap piringan kaku pada dinding luas, didengar dari jauh, tanpa pantulan ruangan. Corong sungguhan melentur pada nada tinggi sehingga pancarannya sedikit lebih lebar.',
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
