// Dasar level: a wind turbine from calm to storm. The power grows with the cube of the wind until the generator is full.
import { CUT_IN, CUT_OUT, operate, ratedWind, windPower } from '../../../core/physics/wind-turbine';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, rotor, stage } from './view';

interface Values {
  wind: number; // m/s
  blade: number; // m
  rated: number; // MW
}

const PLAY = 12;
const FAST = 28; // m/s
const GRAPH = { x: 272, y: 66, width: 112, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 108, cy: 226, scale: 1, yaw: 0.5, pitch: 0.14 };
  const { kit, view, svg } = stage(host, 'Turbin angin berputar di atas bukit, dan grafik daya terhadap laju angin', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { wind: 8, blade: 60, rated: 4 };
  let played: number | null = null;
  let time = 0;
  let before = 0;
  let angle = 0.3;

  const draw = (): Readout => {
    const wind = played === null ? v.wind : FAST * (played / PLAY);
    const now = operate(v.blade, wind, v.rated * 1e6);
    const full = ratedWind(v.blade, v.rated * 1e6);
    angle += Math.min(0.12, now.turn * (time - before));
    before = time;

    kit.clear();
    const length = 24 + v.blade * 0.4;
    const hub = length + 16;
    view.face(Array.from({ length: 30 }, (_, i): Vec3 => [96 * Math.cos((Math.PI * i) / 15), 0, 60 * Math.sin((Math.PI * i) / 15)]), '#14532d', { bias: -300 });
    view.cylinder([0, 0, -6], 3.4, hub, '#cbd5e1', { bias: -10 });
    view.box([0, hub, -5], [8, 8, 18], '#94a3b8', { bias: -4 });
    rotor(view, [0, hub, 6], length, angle, 10);
    // a house and a tree for scale; they shrink when the blades get longer
    const scale = Math.min(1.4, 60 / v.blade);
    view.box([52, 4 * scale, 22], [10 * scale, 8 * scale, 9 * scale], '#fb923c', { bias: 2 });
    view.ball([-54, 9 * scale, 18], 7 * scale, '#22c55e', { bias: 2 });
    for (let i = 0; i < 16; i += 1) {
      const x = -84 + ((i * 53) % 168);
      const y = 18 + ((i * 37) % 130);
      const z = 78 - ((time * (12 + wind * 6) + i * 31) % 156);
      view.line([[x, y, z], [x, y, z + 6 + wind * 0.8]], COLORS.wind, 1.4, { opacity: 0.65 });
    }
    view.paint(kit.layer);

    const mega = (u: number) => operate(v.blade, u, v.rated * 1e6).power / 1e6;
    const { X, Y } = axes(kit, GRAPH, FAST, niceMax(v.rated), 'laju angin (m/s)', 'daya listrik (MW)');
    kit.path(`M ${Array.from({ length: 141 }, (_, i) => i / 5).map((u) => `${X(u).toFixed(1)} ${Y(mega(u)).toFixed(1)}`).join(' L ')}`, COLORS.power, 2.2);
    kit.circle(X(wind), Y(now.power / 1e6), 4.5, '#ffffff', '#0f172a');

    const mw = now.power / 1e6;
    kit.text(12, 18, `Daya ${formatFixed(mw, 2)} MW`, 'k-strong', 'start', COLORS.power);
    kit.text(388, 18, `angin ${formatFixed(wind, 1)} m/s`, 'k-strong', 'end', COLORS.wind);
    const status = { calm: 'Angin terlalu pelan: turbin diam', partial: 'Daya mengikuti pangkat tiga laju angin', full: 'Generator penuh: bilah diputar untuk membuang angin', storm: 'Badai: turbin dihentikan supaya tidak rusak' }[now.state];
    kit.text(200, 272, status, 'k-strong', 'middle', { calm: COLORS.warn, partial: COLORS.good, full: COLORS.power, storm: COLORS.bad }[now.state]);
    kit.text(200, 288, 'Garis biru: angin. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `P = ½ ρ A v³ C<sub>p</sub>; daya angin <b>${formatFixed(windPower(v.blade, wind) / 1e6, 2)} MW</b> → listrik <b>${formatFixed(mw, 2)} MW</b>`,
      items: [
        { label: 'Luas sapuan bilah', value: formatNumber(Math.PI * v.blade ** 2, 0), unit: 'm²' },
        { label: 'Bagian daya angin yang diambil', value: wind > 0.5 ? formatFixed((100 * now.power) / windPower(v.blade, wind), 0) : '0', unit: '%' },
        { label: 'Putaran bilah', value: formatFixed((now.turn * 60) / (2 * Math.PI), 1), unit: 'putaran/menit' },
        { label: 'Generator penuh mulai angin', value: full < CUT_OUT ? formatFixed(full, 1) : 'tidak tercapai', unit: full < CUT_OUT ? 'm/s' : '' },
      ],
      note: `Contoh turbin besar: mengambil 45% daya angin, ujung bilah paling cepat 80 m/s, mulai berputar pada ${CUT_IN} m/s dan berhenti pada ${CUT_OUT} m/s. Kerapatan udara 1,225 kg/m³.`,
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
      time += dt;
      return draw();
    },
    reset() {
      played = null;
      time = 0;
      before = 0;
      angle = 0.3;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
