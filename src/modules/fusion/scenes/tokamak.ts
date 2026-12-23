// Menengah level: charged particles circle around the field lines of a ring-shaped magnetic field and do not reach the wall.
import { gyration, PARTICLES, TORUS, type ParticleKey } from '../../../core/physics/fusion';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, niceMax, ring, ringPoint, stage } from './view';

interface Values {
  particle: ParticleKey;
  field: number;
  temperature: number; // keV
}

const PX = 12.5; // px per metre
const TWIST = 2; // laps the long way for one the short way
const GRAPH = { x: 270, y: 66, width: 114, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 148, scale: 1, yaw: 0.2, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Partikel bermuatan berputar mengikuti garis medan di dalam ruang berbentuk donat, dan grafik jari-jari putarannya', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { particle: 'deuteron', field: 5, temperature: 10 };
  let time = 0;

  const major = TORUS.major * PX;
  const minor = TORUS.minor * PX;

  const draw = (): Readout => {
    const p = PARTICLES[v.particle];
    const g = gyration(v.particle, v.temperature, v.field);
    const mm = g.radius * 1000;
    // drawn radius: larger than real, but it still grows with the real one
    const drawn = Math.min(9, 2 + 2.6 * Math.log10(1 + mm * 3));
    const turnSign = p.charge > 0 ? -1 : 1;
    const around = time * 0.7;
    const line = (a: number) => ringPoint(major, minor * 0.6, a, a / TWIST);
    const place = (a: number): Vec3 => {
      const phase = turnSign * a * 26;
      const c = line(a);
      const out: Vec3 = [Math.cos(a), 0, Math.sin(a)];
      return [c[0] + drawn * Math.cos(phase) * out[0], c[1] + drawn * Math.sin(phase), c[2] + drawn * Math.cos(phase) * out[2]];
    };

    kit.clear();
    ring(view, major, minor, COLORS.plasma, 0.07);
    // field coils
    for (let i = 0; i < 12; i += 1) {
      const a = (Math.PI * i) / 6 + 0.13;
      view.line(Array.from({ length: 25 }, (_, k) => ringPoint(major, minor + 7, a, (Math.PI * k) / 12)), '#b45309', 3, { opacity: 0.55 });
    }
    view.line(Array.from({ length: 201 }, (_, i) => line((4 * Math.PI * i) / 200)), COLORS.field, 1.1, { opacity: 0.7 });
    const back = 1.5;
    const trail = Array.from({ length: 181 }, (_, i) => place(around - back + (back * i) / 180));
    view.line(trail, COLORS.particle, 1.6, { bias: 60 });
    view.ball(place(around), 4.5, p.charge > 0 ? COLORS.proton : '#38bdf8', { bias: 70 });
    view.paint(kit.layer);

    const yMax = niceMax(gyration(v.particle, v.temperature, 1).radius * 1000);
    const { X, Y } = axes(kit, GRAPH, 8, yMax, 'medan magnet (T)', 'jari-jari putar (mm)');
    const curve = Array.from({ length: 57 }, (_, i) => 1 + i / 8).map((b) => `${X(b).toFixed(1)} ${Y(gyration(v.particle, v.temperature, b).radius * 1000).toFixed(1)}`);
    kit.path(`M ${curve.join(' L ')}`, COLORS.particle, 2.2);
    kit.circle(X(v.field), Y(mm), 4.5, '#ffffff', '#0f172a');

    const show = formatNumber(mm, mm < 1 ? 3 : 1);
    kit.text(12, 18, `${p.name}: jari-jari putar ${show} mm`, 'k-strong');
    kit.text(388, 18, `${formatNumber(v.field, 1)} T`, 'k-strong', 'end', COLORS.field);
    kit.text(200, 272, `Jari-jari tabung ${formatNumber((TORUS.minor * 1000) / mm, 0)} kali jari-jari putarnya`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Biru: garis medan. Putaran diperbesar. Geser untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `r = m v / (q B) = <b>${show} mm</b>; f = q B / (2π m) = <b>${formatNumber(g.frequency / 1e6, g.frequency > 1e9 ? 0 : 1)} MHz</b>`,
      items: [
        { label: 'Kelajuan', value: formatNumber(g.speed / 1000, 0), unit: 'km/s' },
        { label: 'Jari-jari putar', value: show, unit: 'mm' },
        { label: 'Waktu sekali mengelilingi donat', value: formatFixed(((2 * Math.PI * TORUS.major) / g.speed) * 1e6, 1), unit: 'µs' },
        { label: 'Putaran kecil selama itu', value: formatSci((g.frequency * 2 * Math.PI * TORUS.major) / g.speed, 1), unit: '' },
      ],
      note: `Donat contoh berjari-jari besar ${formatNumber(TORUS.major, 1)} m dan jari-jari tabung ${formatNumber(TORUS.minor, 1)} m, seukuran ITER. Kelajuan dari E = kT; inti helium hasil fusi selalu 3,5 MeV. Pergeseran pelan menuju dinding, tumbukan, dan turbulensi tidak digambar.`,
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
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
