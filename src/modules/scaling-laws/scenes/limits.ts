// Menengah level: stress in leg bones, two falling balls, and one warm ball divided into many.
import { BONE, boneDiameter, boneShare, boneStress, divided, fallen, fallTime, SKIN, speedAfter, terminalSpeed, WARM_BALL, type BoneShape } from '../../../core/physics/scaling-laws';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, beast, clamp, COLORS, curve, GRAPH, hash, LENGTH, niceMax, runner, span, stage, wrap } from './view';

interface Values { topic: 'bone' | 'fall' | 'warm'; shape: BoneShape; k: number; size: number; parts: number; air: number }

const TOWER = 100; // m
const SMALL = 0.01; // m
const speed = (x: number) => formatNumber(x, x < 100 ? 1 : 0);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 214, scale: 1, yaw: 0.4, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Hewan yang diperbesar, dua bola jatuh, atau bola hangat yang dibagi, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.25, pitch: [0.08, 0.5] });

  const bone = (v: Values, t: number): Readout => {
    const { k, shape } = v;
    const stress = boneStress(k, shape);
    const broken = stress > BONE.breaking * 1.0001;
    const sink = broken ? clamp((t - 2) / 0.8) : 0;
    const size = 23; // px, small animal
    const leg = 2.4;
    view.box([4, -3, 0], [212, 6, 110], COLORS.ground, { bias: -400 });
    beast(view, [-80, 0, 34], size, leg, COLORS.length, COLORS.bone, t * 7);
    beast(view, [26, 0, -10], size * k, leg * boneDiameter(k, shape), COLORS.body, broken ? COLORS.bad : COLORS.bone, sink > 0 ? 0 : t * (7 / Math.sqrt(k)), sink);
    view.label([-80, 24, 34], 'k-text', 'semula', { dy: -8, fill: COLORS.length });
    view.paint(kit.layer);

    const top = 250;
    const { X, Y } = axes(kit, GRAPH, 5, top, 'panjang (kali)', 'tegangan (juta Pa)');
    kit.line(X(0), Y(BONE.breaking / 1e6), X(5), Y(BONE.breaking / 1e6), COLORS.bad, 1.4, '4 3');
    kit.text(X(5), Y(BONE.breaking / 1e6) - 5, 'patah', 'k-muted', 'end', COLORS.bad);
    kit.path(curve(span(1, 5).map((x) => [X(x), Y(boneStress(x, shape) / 1e6)])), COLORS.bone, 2.2);
    kit.circle(X(k), Y(stress / 1e6), 4, broken ? COLORS.bad : COLORS.good, '#0f172a');
    kit.text(326, 240, 'tegangan terbesar', 'k-muted', 'middle', COLORS.bone);
    kit.text(326, 254, 'di tulang kaki saat lari', 'k-muted', 'middle', COLORS.bone);
    const mega = formatNumber(stress / 1e6, 0);
    kit.text(12, 18, `Hewan ${formatNumber(k, 1)} kali lebih panjang`, 'k-strong');
    kit.text(388, 18, `${mega} juta Pa`, 'k-strong', 'end', broken ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `berat ${formatNumber(k ** 3, 0)} kali, tebal tulang ${formatNumber(boneDiameter(k, shape), 1)} kali`, 'k-text');
    kit.text(200, 272, broken ? 'Tegangannya melewati batas: tulangnya patah' : k === 1 ? 'Ukuran semula: tulangnya cukup kuat' : shape === 'thick' ? 'Tulangnya dipertebal, jadi tegangannya tetap' : 'Tegangannya naik, tetapi tulangnya masih kuat', 'k-strong', 'middle', broken ? COLORS.bad : COLORS.good);
    kit.text(200, 288, 'Bentuk hewannya disederhanakan. Tebal kaki menunjukkan tebal tulang.', 'k-muted', 'middle');
    return {
      formulaHtml: shape === 'similar' ? `σ = 50 × k³ / k² = 50 × ${formatNumber(k, 1)} = <b>${mega} juta Pa</b>` : `d = d₀ k<sup>1,5</sup>, jadi σ = 50 × k³ / k³ = <b>${mega} juta Pa</b>`,
      items: [
        { label: 'Berat tubuh', value: formatNumber(k ** 3, 1), unit: 'kali semula' },
        { label: 'Luas penampang tulang', value: formatNumber(boneDiameter(k, shape) ** 2, 1), unit: 'kali semula' },
        { label: 'Bagian tulang dari massa tubuh', value: formatNumber(boneShare(k, shape), 1), unit: 'kali semula' },
      ],
      note: 'Tegangan awal 50 juta Pa dan batas patah 150 juta Pa adalah angka contoh. Gaya pada tulang dianggap sebanding dengan berat.',
    };
  };

  const fall = (v: Values, t: number): Readout => {
    const big = v.size / 100;
    const end = Math.max(fallTime(SMALL, TOWER), fallTime(big, TOWER));
    const time = (end * Math.min(t, 7)) / 7;
    const px = 1.52; // px per metre
    view.box([0, -3, 0], [190, 6, 90], COLORS.ground, { bias: -400 });
    view.box([-78, (TOWER * px) / 2, -14], [22, TOWER * px, 22], '#475569', { bias: -60 });
    for (let m = 20; m <= 100; m += 20) {
      view.line([[-66, m * px, -3], [-58, m * px, -3]], COLORS.grey, 1);
      if (m % 50 === 0 || m === 60 || m === 20) view.label([-56, m * px, -3], 'k-muted', `${m} m`, { dy: 3, anchor: 'start' });
    }
    // drawn radius follows the cube root of the size, otherwise the small ball could not be seen
    const radius = (d: number) => 4.2 * (d / SMALL) ** (1 / 3);
    for (const [d, x, color, name] of [[SMALL, -4, COLORS.length, '1 cm'], [big, 52, COLORS.volume, `${v.size} cm`]] as const) {
      const own = Math.min(time, fallTime(d, TOWER));
      const height = Math.max(0, TOWER - fallen(d, own));
      const r = radius(d);
      const now = own < time - 1e-9 || t >= 7 ? 0 : speedAfter(d, own);
      view.line([[x, 0, 0], [x, TOWER * px, 0]], COLORS.grey, 0.8, { dash: '2 4', opacity: 0.6, bias: -30 });
      const at: Vec3 = [x, height * px + r, 0];
      view.ball(at, r, color, { bias: 20 });
      if (now > 1) for (const dx of [-0.6, 0, 0.6]) view.line([[x + dx * r, at[1] + r + 3, 0], [x + dx * r, at[1] + r + 3 + now * 0.45, 0]], '#e0f2fe', 1.2, { opacity: 0.7 });
      view.label([x, 0, 20], 'k-text', name, { dy: 20, fill: color });
    }
    view.paint(kit.layer);

    const [slow, fast] = [terminalSpeed(SMALL), terminalSpeed(big)];
    const { X, Y } = axes(kit, GRAPH, 100, 160, 'garis tengah (cm)', 'laju terminal (m/s)');
    kit.path(curve(span(0, 10, 60).map((q) => [X(q * q), Y(terminalSpeed((q * q) / 100))])), COLORS.volume, 2.2);
    kit.circle(X(1), Y(slow), 4, COLORS.length, '#0f172a');
    kit.circle(X(v.size), Y(fast), 4, COLORS.volume, '#0f172a');
    kit.text(326, 240, 'laju terminal', 'k-muted', 'middle', COLORS.volume);
    kit.text(326, 254, 'sebanding √ukuran', 'k-muted', 'middle', COLORS.volume);
    const [hitSmall, hitBig] = [SMALL, big].map((d) => speedAfter(d, fallTime(d, TOWER)));
    const landed = t >= 7;
    const same = v.size === 1;
    kit.text(12, 18, 'Dua bola jatuh dari 100 m', 'k-strong');
    kit.text(388, 18, `${formatNumber(time, 1)} s`, 'k-strong', 'end', COLORS.area);
    kit.text(12, 34, `massa jenisnya sama, ukuran 1 cm dan ${v.size} cm`, 'k-text');
    kit.text(200, 272, !landed ? 'Udara menahan bola kecil lebih kuat, untuk tiap kilogramnya' : same ? `Ukurannya sama, laju mendaratnya sama: ${speed(hitSmall)} m/s` : `Mendarat: yang kecil ${speed(hitSmall)} m/s, yang besar ${speed(hitBig)} m/s`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Ukuran bola digambar tidak sebanding. Bola besar jauh lebih besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `v<sub>t</sub> ∝ √d: √(${v.size} / 1) = <b>${formatNumber(Math.sqrt(v.size), 1)} kali</b>`,
      items: [
        { label: 'Laju terminal bola 1 cm', value: speed(slow), unit: 'm/s' },
        { label: `Laju terminal bola ${v.size} cm`, value: speed(fast), unit: 'm/s' },
        { label: 'Waktu jatuh, kecil / besar', value: `${formatNumber(fallTime(SMALL, TOWER), 1)} / ${formatNumber(fallTime(big, TOWER), 1)}`, unit: 's' },
      ],
      note: 'Koefisien hambat dianggap tetap 0,5. Pada bola besar yang sangat cepat nilai sebenarnya bisa jauh lebih kecil, sehingga lajunya lebih tinggi.',
    };
  };

  const warm = (v: Values, t: number): Readout => {
    const n = v.parts;
    const now = divided(n, v.air);
    const whole = divided(1, v.air);
    const big = 46; // px, radius of the undivided ball
    const r = big / n;
    const spread = n === 1 ? 0 : (2 * big + 34) / n;
    view.box([0, -3, 0], [200, 6, 120], COLORS.ground, { bias: -400 });
    const centres: Vec3[] = [];
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) for (let l = 0; l < n; l += 1) centres.push([(i - (n - 1) / 2) * spread, 10 + r + j * spread, (l - (n - 1) / 2) * spread]);
    centres.forEach((c) => view.ball(c, r, '#f97316'));
    // one dot stands for the same power everywhere, so more dots means more heat lost
    const dots = Math.round(now.power / 5);
    for (let q = 0; q < dots; q += 1) {
      const c = centres[Math.floor(hash(q) * centres.length)];
      const a = 2 * Math.PI * hash(q + 300);
      const up = 2 * hash(q + 600) - 1;
      const flat = Math.sqrt(1 - up * up);
      const part = wrap(hash(q + 900) + t / 2);
      const far = r + 3 + 44 * part;
      const at: Vec3 = [c[0] + far * flat * Math.cos(a), Math.max(2, c[1] + far * up), c[2] + far * flat * Math.sin(a)];
      view.ball(at, 2.4, COLORS.area, { opacity: Number(Math.min(1, 1.6 * (1 - part)).toFixed(2)), bias: 40 });
    }
    view.paint(kit.layer);

    const top = niceMax(Math.max(1, divided(5, v.air).perKg));
    const { X, Y } = axes(kit, GRAPH, 40, top, 'garis tengah (cm)', 'kalor tiap kg (W/kg)');
    kit.path(curve(span(8, 40).map((d) => [X(d), Y((whole.perKg * 40) / d)])), COLORS.volume, 2.2);
    kit.circle(X(now.d * 100), Y(now.perKg), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'jingga: sebanding 1 / d', 'k-muted', 'middle', COLORS.volume);
    const cold = v.air < SKIN;
    kit.text(12, 18, n === 1 ? 'Satu bola hangat' : `${now.count} bola, massanya tetap ${formatNumber(now.mass, 1)} kg`, 'k-strong');
    kit.text(388, 18, `${formatNumber(now.power, 0)} W`, 'k-strong', 'end', COLORS.area);
    kit.text(12, 34, `bola ${formatNumber(now.d * 100, 1)} cm, ${SKIN} °C, udara ${v.air} °C`, 'k-text');
    kit.text(200, 272, !cold ? 'Suhunya sama dengan udara: tidak ada kalor yang lepas' : n === 1 ? 'Satu bola besar: kalor yang lepas paling sedikit' : `Dibagi ${now.count}: kalor yang lepas menjadi ${n} kali`, 'k-strong', 'middle', cold && n > 1 ? COLORS.volume : COLORS.good);
    kit.text(200, 288, 'Satu titik kuning mewakili 5 W.', 'k-muted', 'middle');
    return {
      formulaHtml: `P / m = 6 h ΔT / (ρ d) = 60 × ${SKIN - v.air} / (1.000 × ${formatNumber(now.d, 3)}) = <b>${formatNumber(now.perKg, 1)} W/kg</b>`,
      items: [
        { label: 'Luas permukaan seluruhnya', value: formatNumber(now.area, 2), unit: 'm²' },
        { label: 'Massa seluruhnya', value: formatNumber(now.mass, 1), unit: 'kg' },
        { label: `Kalor yang lepas dari satu bola ${WARM_BALL * 100} cm`, value: formatNumber(whole.power, 0), unit: 'W' },
      ],
      note: 'Suhu permukaan dijaga 37 °C dan h = 10 W/(m² K), angka contoh untuk udara tenang. Bulu, lemak, dan angin tidak dihitung.',
    };
  };

  const run = runner<Values>({ topic: 'bone', shape: 'similar', k: 2, size: 50, parts: 3, air: 20 }, (v, t) => {
    kit.clear();
    return { bone, fall, warm }[v.topic](v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
