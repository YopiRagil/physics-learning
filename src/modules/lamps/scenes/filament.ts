// Menengah level: a hotter filament gives more and whiter light, but burns out much sooner.
import { planck } from '../../../core/physics/blackbody';
import { BULB, filament, MELTING, screenColor } from '../../../core/physics/lamps';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, scatter, stage } from './view';

interface Values {
  volts: number;
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 148, scale: 1, yaw: 0.3, pitch: 0.12 };
  const { kit, view, svg } = stage(host, 'Lampu pijar dengan kawat yang memancarkan cahaya dan inframerah, serta grafik pancaran terhadap panjang gelombang', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { volts: 220 };
  let time = 0;

  const draw = (): Readout => {
    const now = filament(v.volts);
    const color = screenColor(now.light);
    const share = now.visible;

    kit.clear();
    const bright = Math.min(1, (now.lumens / 720) ** 0.6);
    view.cylinder([0, -84, 0], 17, 30, COLORS.metal, { bias: 0 });
    for (let i = 0; i < 5; i += 1) view.line(Array.from({ length: 25 }, (_, k): Vec3 => [17.4 * Math.cos((k * Math.PI) / 12), -80 + i * 5.4 + k * 0.2, 17.4 * Math.sin((k * Math.PI) / 12)]), COLORS.base, 1.4, { bias: 10 });
    view.cylinder([0, -88, 0], 6, 4, '#1e293b', { bias: 5 });
    for (const side of [-1, 1]) view.line([[side * 5, -54, 0], [side * 6, -20, 0], [side * 27, 12, 0]], COLORS.metal, 2, { bias: 30 });
    const coil = Array.from({ length: 141 }, (_, i): Vec3 => { const p = i / 140; return [-27 + 54 * p, 12 + 7 * Math.sin(Math.PI * p) + 3.4 * Math.sin(i * 0.9), 3.4 * Math.cos(i * 0.9)]; });
    view.ball([0, 14, 0], 30 + 12 * bright, color, { opacity: 0.1 + 0.2 * bright, bias: 40 });
    view.line(coil, color, 3, { bias: 60 });
    view.ball([0, 14, 0], 47, COLORS.glass, { opacity: 0.14, bias: 90 });
    view.cylinder([0, -54, 0], 15, 30, COLORS.glass, { opacity: 0.16, bias: 85 });
    // photons: mostly infrared, some visible
    const n = 40;
    const seen = Math.max(1, Math.round(share * n));
    for (let i = 0; i < n; i += 1) {
      const part = (i / n + time * 0.42) % 1;
      const a = 2 * Math.PI * scatter(i, 1);
      const r = 24 + 66 * part;
      const c = scatter(i, 2) - 0.5;
      const visible = i % Math.max(1, Math.floor(n / seen)) === 0;
      view.ball([r * Math.cos(a) * Math.cos(c), 14 + r * Math.sin(a) * Math.cos(c), r * Math.sin(c)], visible ? 3.2 : 2, visible ? color : '#991b1b', { opacity: 1 - 0.7 * part, bias: 100 });
    }
    view.paint(kit.layer);

    const peak = Math.max(...Array.from({ length: 60 }, (_, i) => planck((400 + i * 40) * 1e-9, filament(260).kelvin)));
    const { X, Y } = axes(kit, GRAPH, 2.5, 100, 'panjang gelombang (µm)', 'pancaran (%)');
    ['#7c3aed', '#2563eb', '#16a34a', '#eab308', '#dc2626'].forEach((shade, i) => { const x = X(0.42 + i * 0.08); kit.line(x, Y(0), x, Y(100), `${shade}66`, X(0.08) - X(0)); });
    const curve = (kelvin: number) => `M ${Array.from({ length: 111 }, (_, i) => 0.3 + i * 0.02).map((um) => `${X(um).toFixed(1)} ${Y((100 * planck(um * 1e-6, kelvin)) / peak).toFixed(1)}`).join(' L ')}`;
    if (v.volts !== BULB.volts) kit.path(curve(BULB.kelvin), COLORS.muted, 1.2);
    kit.path(curve(now.kelvin), '#f8fafc', 2.2);
    kit.text(322, 240, 'warna: cahaya tampak', 'k-muted', 'middle');

    const life = now.life > 87660 ? 'lebih dari 10 tahun' : now.life > 8766 ? `${formatNumber(now.life / 8766, 0)} tahun` : now.life > 48 ? `${formatNumber(now.life, 0)} jam` : `${formatNumber(now.life, 1)} jam`;
    kit.text(12, 18, `Kawat ${formatNumber(now.kelvin, 0)} K`, 'k-strong', 'start', color);
    kit.text(388, 18, `${formatNumber(now.lumens, 0)} lumen`, 'k-strong', 'end');
    kit.text(12, 34, `${formatNumber(v.volts, 0)} V, ${formatNumber(now.watts, 0)} W`, 'k-text');
    kit.text(200, 256, `Umur kira-kira ${life}`, 'k-text', 'middle');
    kit.text(200, 272, v.volts > 230 ? 'Lebih terang dan lebih putih, tetapi cepat putus' : v.volts < 200 ? 'Redup dan kemerahan, tetapi sangat awet' : 'Sebagian besar pancarannya inframerah', 'k-strong', 'middle', v.volts > 230 ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Titik merah tua: inframerah yang tidak terlihat.', 'k-muted', 'middle');
    return {
      formulaHtml: `cahaya ∝ V<sup>3,4</sup>, daya ∝ V<sup>1,6</sup> → ${formatNumber(now.lumens, 0)} lm / ${formatNumber(now.watts, 1)} W = <b>${formatNumber(now.lumens / now.watts, 1)} lm/W</b>`,
      items: [
        { label: 'Pancaran yang terlihat', value: formatNumber(100 * share, 1), unit: '%' },
        { label: 'Puncak pancaran', value: formatNumber(2.898e6 / now.kelvin, 0), unit: 'nm' },
        { label: 'Jarak ke titik leleh', value: formatNumber(MELTING - now.kelvin, 0), unit: 'K' },
      ],
      note: 'Berlaku untuk lampu pijar 220 V, 60 W, 1.000 jam. Pangkatnya adalah aturan praktis yang baik di dekat tegangan normal; jauh dari sana umurnya hanya perkiraan kasar. Pancarannya dihitung seperti benda hitam.',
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
