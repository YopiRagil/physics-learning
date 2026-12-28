// Lanjut level: the lens equation with its two images on the sky, and the light curve of a star that a dark lens passes in front of.
import { ARCSEC, AU, brightness, crossingTime, DAY, imageBrightness, imagePlaces, KPC, nearbyAngle, outlines, separation, SOURCE_KPC } from '../../../core/physics/gravitational-lens';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, circle3d, COLORS, fillShapes, GRAPH, headline, niceMax, outlinePath, pathOf, stage } from './view';

interface Values {
  topic: 'images' | 'curve';
  mass: number; // solar masses
  lens: number; // kpc
  offset: number; // Einstein angles
  miss: number; // Einstein angles
  speed: number; // km/s
}

const PX = 34; // px of one Einstein angle on the sky plane
const DISC = 0.1; // drawn radius of the source in Einstein angles
const TURN = 10; // s of one turn of the source
const FILM = 12; // s of the passage
const REACH = 2.5; // the passage runs from -REACH to REACH Einstein times
const EARTH_PER_SUN = 3.0035e-6;

const three = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : 2);
/** Sky plane: first coordinate to the right, second away from the viewer. */
const onSky = ([a, b]: [number, number], y = 0): Vec3 => [a * PX, y, -b * PX];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 144, scale: 1, yaw: 0.2, pitch: 0.85 };
  const { kit, view, svg } = stage(host, 'Dua gambar dari satu bintang di sekitar lensa, atau bintang yang menjadi terang sementara saat lensa lewat', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.4, 1.4] });
  let v: Values = { topic: 'images', mass: 1, lens: 4, offset: 1, miss: 0.3, speed: 200 };
  let played: number | null = null;

  const plane = () => {
    const [w, d] = [3.05 * PX, 2.55 * PX];
    view.face([[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d]], '#14203a', { bias: -400, stroke: '#475569' });
  };
  /** Both images of a round source at `at`, with the lens at `lens`, painted on the plane. */
  const lensed = (at: [number, number], lens: [number, number]) => {
    const shapes = outlines(at[0] - lens[0], at[1] - lens[1], DISC, 36).map((shape) => shape.map(([a, b]) => view.at(onSky([a + lens[0], b + lens[1]], 1))));
    return outlinePath(shapes);
  };

  const drawImages = (): Readout => {
    const u = v.offset;
    const theta = nearbyAngle(v.mass, v.lens) / ARCSEC;
    const [far, near] = imagePlaces(u);
    const ring = u < DISC;
    const spin = 0.5 + ((played ?? 0) * 2 * Math.PI) / TURN;
    const dir: [number, number] = [Math.cos(spin), Math.sin(spin)];
    const at = (r: number): [number, number] => [dir[0] * r, dir[1] * r];
    kit.clear();
    plane();
    circle3d(view, (a) => onSky([Math.cos(a), Math.sin(a)], 0.5), COLORS.good, 1.4, '4 3', -200);
    if (!ring) view.line([onSky(at(near - 0.2)), onSky(at(far + 0.2))], COLORS.dim, 1, { dash: '2 3', bias: -100 });
    view.paint(kit.layer);
    fillShapes(kit, lensed(at(u), [0, 0]), COLORS.image);
    view.ball(onSky([0, 0], 1), 5, COLORS.lens, { bias: 100 });
    if (!ring) view.ball(onSky(at(u), 1), 3.4, COLORS.true, { bias: 120 });
    view.label(onSky([0, 0]), 'k-text', 'lensa', { dy: 17, fill: COLORS.lens });
    view.paint(kit.layer);
    kit.text(12, 241, 'merah muda: letak asli', 'k-text', 'start', COLORS.true);
    kit.text(12, 255, 'biru: dua gambarnya', 'k-text', 'start', COLORS.image);
    kit.text(136, 241, 'hijau: cincin Einstein', 'k-text', 'start', COLORS.good);

    const { X, Y } = axes(kit, GRAPH, 2, 3, 'melenceng u = β/θ_E', 'jarak gambar (θ_E)');
    const us = Array.from({ length: 41 }, (_, i) => i / 20);
    kit.path(pathOf(us.map((x) => [X(x), Y(imagePlaces(x)[0])])), COLORS.image, 2.2);
    kit.path(pathOf(us.map((x) => [X(x), Y(-imagePlaces(x)[1])])), COLORS.true, 2.2);
    kit.circle(X(u), Y(far), 3.8, '#ffffff', '#0f172a');
    kit.circle(X(u), Y(-near), 3.8, '#ffffff', '#0f172a');
    kit.text(326, 240, 'atas: gambar luar', 'k-text', 'middle', COLORS.image);
    kit.text(326, 254, 'bawah: gambar dalam', 'k-text', 'middle', COLORS.true);
    const shares = ring ? null : imageBrightness(u);
    headline(kit, `Cincin Einstein ${three(theta * 1000)} mas`, ring ? 'cincin penuh' : `terang ${three(brightness(u))} kali`, `lensa ${formatNumber(v.mass, 1)} M☉ di ${formatNumber(v.lens, 1)} kpc, sumber di ${SOURCE_KPC} kpc`,
      ring ? 'Segaris: rumus sumber titik tidak berlaku lagi' : u === 1 ? 'Tepat di cincin: jumlah terangnya 1,34 kali' : u < 1 ? 'Di dalam cincin: kedua gambar cukup terang' : 'Di luar cincin: gambar dalam cepat meredup', ring || u > 1 ? COLORS.warn : COLORS.good, 'Sumber digambar terlalu besar dan diputar hanya untuk peragaan.');
    return {
      formulaHtml: `θ = ½(β ± √(β² + 4θ<sub>E</sub>²)) = <b>${three(far * theta * 1000)} dan −${three(-near * theta * 1000)} mas</b>`,
      items: [
        { label: 'Terang gambar luar', value: shares ? three(shares[0]) : 'tak tentu', unit: shares ? 'kali' : undefined },
        { label: 'Terang gambar dalam', value: shares ? three(shares[1]) : 'tak tentu', unit: shares ? 'kali' : undefined },
        { label: 'Jari-jari cincin di tempat lensa', value: three((nearbyAngle(v.mass, v.lens) * v.lens * KPC) / AU), unit: 'SA' },
      ],
      note: 'Lensa dianggap satu titik. 1 mas = seperseribu detik busur, 1 kpc = 1.000 parsek = sekitar 3.260 tahun cahaya, M☉ = massa Matahari.',
    };
  };

  const drawCurve = (): Readout => {
    const time = -REACH + (2 * REACH * Math.min(played ?? 0, FILM)) / FILM; // in Einstein times
    const u = separation(v.miss, time);
    const now = brightness(u);
    const peak = brightness(v.miss);
    const days = crossingTime(v.mass, v.lens, v.speed * 1000) / DAY;
    kit.clear();
    plane();
    view.line([onSky([-REACH - 0.4, v.miss]), onSky([REACH + 0.4, v.miss])], COLORS.dim, 1, { dash: '3 4', bias: -250 });
    circle3d(view, (a) => onSky([time + Math.cos(a), v.miss + Math.sin(a)], 0.5), COLORS.good, 1.4, '4 3', -200);
    view.paint(kit.layer);
    // glow of the background star: its area grows with the total brightness
    const spot = view.at(onSky([0, 0], 1));
    kit.layer.append(...[1, 0.6].map((k) => {
      const glow = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      for (const [name, value] of Object.entries({ cx: spot.x.toFixed(1), cy: spot.y.toFixed(1), r: (k * 7 * Math.sqrt(now)).toFixed(1), fill: '#7dd3fc', opacity: 0.22 })) glow.setAttribute(name, String(value));
      return glow;
    }));
    fillShapes(kit, lensed([0, 0], [time, v.miss]), '#e0f2fe');
    view.ball(onSky([time, v.miss], 1), 5, '#475569', { bias: 100 });
    view.arrow(onSky([time + 0.25, v.miss], 1), onSky([time + 0.85, v.miss], 1), COLORS.warn, 2.6, { bias: 90 });
    view.paint(kit.layer);
    kit.text(12, 241, 'abu-abu: lensa gelap yang lewat', 'k-text');
    kit.text(12, 255, 'putih kebiruan: gambar bintang jauh', 'k-text', 'start', COLORS.source);

    const g = GRAPH;
    const top = Math.max(2, niceMax(peak));
    const X = (t: number) => g.x + ((t + REACH) / (2 * REACH)) * g.width;
    const Y = (a: number) => g.y + g.height * (1 - a / top);
    kit.path(`M ${g.x} ${g.y} V ${g.y + g.height} H ${g.x + g.width}`, 'var(--c-stage-muted)', 1);
    kit.text(g.x - 20, g.y - 12, 'terang (kali semula)', 'k-muted');
    for (const mark of [top / 2, top]) kit.text(g.x - 5, Y(mark) + 3.5, formatNumber(mark, 1), 'k-muted', 'end');
    for (const [t, name] of [[-2, `−${three(2 * days)}`], [0, '0'], [2, three(2 * days)]] as [number, string][]) kit.text(X(t), g.y + g.height + 14, name, 'k-muted', 'middle');
    kit.text(g.x + g.width / 2, g.y + g.height + 28, 'hari dari puncak', 'k-muted', 'middle');
    kit.line(g.x, Y(1), g.x + g.width, Y(1), '#475569', 1, '3 3');
    const line = (until: number) => pathOf(Array.from({ length: 101 }, (_, i) => -REACH + (2 * REACH * i) / 100).filter((t) => t <= until + 1e-9).map((t) => [X(t), Y(brightness(separation(v.miss, t)))]));
    kit.path(line(REACH), '#475569', 1.4);
    if (played !== null) kit.path(line(time), COLORS.good, 2.4);
    kit.circle(X(time), Y(now), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, `puncak ${three(peak)} kali`, 'k-text', 'middle', COLORS.good);
    kit.text(326, 254, `t_E = ${three(days)} hari`, 'k-text', 'middle');
    const state = u < 1 ? 'Sumber di dalam cincin: terangnya naik nyata' : time < 0 ? 'Lensa mendekat: terangnya mulai naik' : 'Lensa menjauh: terangnya kembali ke semula';
    headline(kit, `Terang bintang ${three(now)} kali semula`, `u = ${formatNumber(u, 2)}`, `lensa ${formatNumber(v.mass, 1)} M☉ di ${formatNumber(v.lens, 1)} kpc, laju ${formatNumber(v.speed, 0)} km/s`, state, u < 1 ? COLORS.good : COLORS.warn, 'Dua gambarnya terlalu rapat; yang terukur hanya jumlah terangnya.');
    return {
      formulaHtml: `μ = (u² + 2) / (u √(u² + 4)) = <b>${three(now)}</b>`,
      items: [
        { label: 'Waktu menempuh satu jari-jari cincin, t_E', value: three(days), unit: 'hari' },
        { label: 'Puncak', value: three(peak), unit: 'kali terang semula' },
        { label: 'Lama tanda dari planet semassa Bumi, kira-kira', value: three(days * 24 * Math.sqrt(EARTH_PER_SUN / v.mass)), unit: 'jam' },
      ],
      note: 'Lensa satu titik yang bergerak lurus dan ajek, sumbernya titik. Gerak Bumi mengitari Matahari dan cahaya lensa sendiri tidak dihitung. Tanda dari planet hanya taksiran t_E √(m planet / m bintang).',
      done: played !== null && played >= FILM,
    };
  };

  const draw = (): Readout => (v.topic === 'images' ? drawImages() : drawCurve());

  return {
    update(next) {
      v = next;
      played = null;
      return draw();
    },
    tick(dt) {
      played = (played ?? 0) + dt;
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
