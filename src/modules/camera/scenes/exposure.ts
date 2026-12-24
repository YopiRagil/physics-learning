// Menengah level: aperture, shutter time and ISO set how bright, how sharp and how noisy a photo is.
import { exposureValue, neededValue } from '../../../core/physics/camera';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, ring, scatter, stage } from './view';

interface Values {
  place: string;
  stop: string;
  shutter: number; // 1/s
  iso: string;
}

const SPEED = 5; // m/s
const PLACES: Record<string, { name: string; ev: number }> = {
  sun: { name: 'siang cerah', ev: 15 },
  cloudy: { name: 'mendung', ev: 12 },
  home: { name: 'di dalam rumah', ev: 6 },
  street: { name: 'jalan, malam', ev: 8 },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.62, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Cahaya melewati bukaan lensa dan rana menuju sensor, dengan foto bola yang bergerak', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { place: 'cloudy', stop: '5.6', shutter: 125, iso: '100' };
  let time = 0;

  const draw = (): Readout => {
    const n = Number(v.stop);
    const iso = Number(v.iso);
    const place = PLACES[v.place];
    const set = exposureValue(n, 1 / v.shutter);
    const need = neededValue(place.ev, iso);
    const over = need - set; // stops too bright
    const smear = (SPEED / v.shutter) * 100; // cm

    kit.clear();
    view.box([70, 0, 0], [5, 46, 66], '#1e293b', { bias: -300 });
    view.face([[67, 20, -30], [67, 20, 30], [67, -20, 30], [67, -20, -30]], '#0ea5e9', { bias: -250, opacity: 0.7 });
    const R = 38;
    const hole = Math.max(1.6, (R * 1.3) / n);
    for (const x of [-70, -60]) view.line(ring(x, 0, 0, R + 4), COLORS.glass, 3, { bias: x + 60 });
    view.face(ring(-65, 0, 0, R + 2).slice(1), COLORS.glass, { opacity: 0.18, bias: 0 });
    // aperture blades: a ring of eight plates around the hole
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      const point = (r: number, turn: number): Vec3 => [-14, r * Math.cos(a + turn), r * Math.sin(a + turn)];
      view.face([point(hole, 0), point(R + 4, 0), point(R + 4, Math.PI / 8), point(R + 4, Math.PI / 4), point(hole, Math.PI / 4)], i % 2 ? '#475569' : '#64748b', { bias: -60 });
    }
    // shutter: a curtain with a slit, slowed down
    const cycle = (time * 0.35) % 1;
    const wide = Math.min(1, 18 / v.shutter + 0.18) * 52;
    const slit = -40 - wide / 2 + cycle * (80 + wide);
    const curtain = (low: number, high: number) => {
      const [a, b] = [Math.max(-34, low), Math.min(34, high)];
      if (b > a) view.face([[34, b, -34], [34, b, 34], [34, a, 34], [34, a, -34]], '#92400e', { opacity: 0.85, bias: -120 });
    };
    curtain(-34, slit - wide / 2);
    curtain(slit + wide / 2, 34);
    for (let i = 0; i < 26; i += 1) {
      const part = (i / 26 + time * 0.45) % 1;
      const x = -98 + 164 * part;
      const [y, z] = [(scatter(i, 1) - 0.5) * 66, (scatter(i, 2) - 0.5) * 66];
      const pass = Math.hypot(y, z) < hole;
      if (x > -15 && !pass) continue;
      if (x > 33 && Math.abs(y - slit) > wide / 2) continue;
      view.ball([x, y, z], 2, COLORS.ray, { bias: x < -15 ? 40 : -100 });
    }
    view.label([-14, -R - 4, 0], 'k-text', 'bukaan', { dy: 16 });
    view.label([34, 34, 0], 'k-text', 'rana', { dy: -14 });
    view.label([70, -24, 0], 'k-text', 'sensor', { dy: 26 });
    view.paint(kit.layer);

    // the photo
    const [x0, y0, w, h] = [268, 78, 114, 86];
    const tone = (base: number) => Math.round(255 * Math.min(1, (base * 2 ** over) ** (1 / 2.2)));
    const color = (r: number, g: number, b: number) => `rgb(${tone(r)},${tone(g)},${tone(b)})`;
    kit.text(x0 + w / 2, 66, 'hasil foto', 'k-muted', 'middle');
    kit.rect(x0, y0, w, h, color(0.16, 0.24, 0.4), 'none', 0);
    kit.rect(x0, y0 + 52, w, h - 52, color(0.12, 0.17, 0.08), 'none', 0);
    const drag = Math.min(70, smear * 0.9); // 22 cm ball drawn 20 px wide
    for (let i = 0; i <= 12; i += 1) layerBall(x0 + 32 - drag / 4 + (drag * i) / 12, drag);
    function layerBall(x: number, length: number) {
      kit.path(`M ${x - 10} ${y0 + 52} a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0`, 'none', 0, `rgba(${tone(0.5)},${tone(0.13)},${tone(0.05)},${length < 2 ? 1 : Math.max(0.14, 1 / (1 + length / 9))})`);
    }
    const grain = Math.min(150, (iso / 6400) * 150);
    for (let i = 0; i < grain; i += 1) kit.rect(x0 + scatter(i, 5) * (w - 2), y0 + scatter(i, 6) * (h - 2), 1.6, 1.6, i % 2 ? '#ffffff66' : '#00000077', 'none', 0);
    kit.rect(x0, y0, w, h, 'none', '#f8fafc', 0);
    // light meter
    kit.line(275, 196, 375, 196, '#94a3b8', 1.2);
    for (let i = -3; i <= 3; i += 1) { kit.line(325 + i * 16, 192, 325 + i * 16, 200, '#94a3b8', 1); kit.text(325 + i * 16, 212, i === 0 ? '0' : i > 0 ? `+${i}` : `−${-i}`, 'k-muted', 'middle'); }
    kit.circle(325 + Math.max(-3.2, Math.min(3.2, over)) * 16, 186, 4, Math.abs(over) < 0.7 ? COLORS.good : COLORS.warn, '#0f172a');
    kit.text(325, 228, 'terlalu gelap / terang (stop)', 'k-muted', 'middle');

    const fine = Math.abs(over) < 0.7;
    kit.text(12, 18, `f/${v.stop.replace('.', ',')}, 1/${formatNumber(v.shutter, 0)} s, ISO ${v.iso}`, 'k-strong');
    kit.text(388, 18, place.name, 'k-strong', 'end');
    kit.text(12, 34, `butuh EV ${formatNumber(need, 1)}, disetel ${formatNumber(set, 1)}`, 'k-text');
    kit.text(200, 272, over >= 0.7 ? 'Terlalu terang: kecilkan bukaan atau percepat rana' : over <= -0.7 ? 'Terlalu gelap: buka lensa, perlambat rana, atau naikkan ISO' : smear > 8 ? 'Terangnya pas, tetapi bolanya kabur karena bergerak' : iso > 1600 ? 'Terangnya pas, tetapi fotonya berbintik' : 'Terangnya pas dan bolanya cukup tajam', 'k-strong', 'middle', fine && smear <= 8 ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Gerak rana diperlambat; bukaan digambar sesuai angka f.', 'k-muted', 'middle');
    return {
      formulaHtml: `EV = log<sub>2</sub>(N² / t) = log<sub>2</sub>(${formatNumber(n * n, 1)} × ${formatNumber(v.shutter, 0)}) = <b>${formatNumber(set, 1)}</b>`,
      items: [
        { label: 'Selisih terang', value: `${over > 0 ? '+' : ''}${formatNumber(over, 1)}`.replace('-', '−'), unit: 'stop' },
        { label: 'Bola bergeser selama rana terbuka', value: formatNumber(smear, 1), unit: 'cm' },
        { label: 'Cahaya yang dibutuhkan dibanding ISO 100', value: formatNumber(10000 / iso, 1), unit: '%' },
      ],
      note: 'Bolanya bergerak 5 m/s sejajar foto. EV tempat adalah nilai khas pada ISO 100. Terang foto dan bintiknya digambar kira-kira.',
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
