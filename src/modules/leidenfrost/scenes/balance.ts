// Lanjut level: the film that carries the drop, the largest height, the boiling curve and a drop that runs on a saw-tooth plate.
import { ballVolume, BOIL, boilingFlux, CAPILLARY, CRITICAL_FLUX, floating, PEAK_EXCESS, MINIMUM_EXCESS, ratchet, ratchetLimit, stageAt, type Stage } from '../../../core/physics/leidenfrost';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, disc, drop, hash, logAxes, niceMax, part, pathOf, stage } from './view';

interface Values {
  topic: 'film' | 'height' | 'curve' | 'teeth';
  plate: number; // °C
  size: number; // mm, radius of a ball with the same volume
  excess: number; // K
  tilt: number; // degrees
}

const GRAPH = { x: 280, y: 66, width: 104, height: 130 };
const PLAY = 9; // s
const RUN = 1.5; // s of real time shown for the saw-tooth plate
const WIDEST = 4 * CAPILLARY; // m
const STAGES: Record<Stage, [string, string]> = {
  still: ['Belum ada gelembung, air hanya berputar pelan', COLORS.water],
  bubbles: ['Gelembung mengangkut kalor dengan sangat baik', COLORS.good],
  patchy: ['Selaput uap timbul dan pecah: kalor malah berkurang', COLORS.warn],
  film: ['Selaput uap menutup seluruh pelat', COLORS.other],
};
const STAGE_NAME: Record<Stage, string> = { still: 'tanpa gelembung', bubbles: 'didih gelembung', patchy: 'didih peralihan', film: 'didih selaput' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 176, scale: 1, yaw: 0.3, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Selaput uap di bawah tetes, tinggi genangan, kurva didih, atau tetes di atas pelat bergerigi', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.12, 0.55] });
  let v: Values = { topic: 'film', plate: 300, size: 3, excess: 200, tilt: 0 };
  let played: number | null = null;

  const resting = (time: number): Readout => {
    const now = floating(ballVolume(v.size / 1000), v.plate);
    const { shape } = now;
    const broad = shape.wide > WIDEST;
    const heightTopic = v.topic === 'height';
    const scale = Math.min(28000, 0.084 / shape.wide * 1000, 0.09 / shape.height * 1000);
    const gap = now.film * 1e6 * 0.2;
    view.cylinder([0, -11, 0], 104, 11, COLORS.dark, { bias: -300 });
    drop(view, [0, gap, 0], shape.outline, scale, { pulse: 0.012 * Math.sin(time * 5), bias: 0 });
    const edge = shape.wide * scale;
    for (let k = 0; k < 24; k += 1) {
      const u = part(time * 0.5 + hash(k));
      const a = (k * Math.PI) / 12;
      const far = shape.base * scale * 0.3 + (edge * 1.2 + 6 - shape.base * scale * 0.3) * u;
      view.ball([far * Math.cos(a), 1 + gap * 0.5, far * Math.sin(a)], 2 + u, COLORS.steam, { opacity: 0.75 * (1 - 0.7 * u), bias: -30 });
    }
    if (heightTopic) {
      const x = -edge - 10;
      view.line([[x, gap, 0], [x, gap + shape.height * scale, 0]], COLORS.mark, 2, { bias: 300 });
      for (const y of [gap, gap + shape.height * scale]) view.line([[x - 4, y, 0], [x + 4, y, 0]], COLORS.mark, 2, { bias: 300 });
      if (broad) {
        // steam gathers under the middle and breaks through
        const u = part(time * 0.5);
        const top = gap + shape.height * scale;
        if (u < 0.6) disc(view, [0, top + 0.5, 0], 4 + 26 * u, '#bae6fd', { bias: 200, opacity: 0.8 });
        else for (let k = 0; k < 8; k += 1) view.ball([18 * Math.cos(k * 0.785) * (1 + u), top + 70 * (u - 0.6) * (1 + hash(k)), 18 * Math.sin(k * 0.785)], 3, COLORS.steam, { opacity: 0.8, bias: 220 });
      }
    } else {
      // pressure of the steam: largest in the middle, zero at the rim
      const base = shape.base * scale;
      if (base > 5) for (const f of [-0.75, -0.4, 0, 0.4, 0.75]) view.arrow([f * base, -14, 0], [f * base, -14 + 12 + 34 * (1 - f * f), 0], COLORS.heat, 3, { bias: 500 });
      else view.arrow([0, -14, 0], [0, 32, 0], COLORS.heat, 3, { bias: 500 });
      const top = gap + shape.height * scale;
      view.arrow([0, top + 30, 0], [0, top + 3, 0], COLORS.mark, 4, { bias: 500 });
      view.label([0, top + 30, 0], 'k-text', 'berat', { dx: 10, dy: 8, anchor: 'start', fill: COLORS.mark });
    }
    view.label([0, -11, 104], 'k-text', `pelat ${v.plate} °C`, { dy: 20 });
    view.paint(kit.layer);

    kit.line(14, 244, 14 + scale / 1000, 244, '#ffffff', 2);
    kit.text(20 + scale / 1000, 248, '1 mm', 'k-muted');
    const sizes = Array.from({ length: 31 }, (_, k) => 0.5 + k * 0.25);
    const at = (size: number) => floating(ballVolume(size / 1000), v.plate);
    const [film, height] = [now.film * 1e6, shape.height * 1000];
    if (heightTopic) {
      const { X, Y } = axes(kit, GRAPH, 8, 6, 'ukuran (mm)', 'tinggi (mm)');
      kit.line(X(0), Y(2000 * CAPILLARY), X(8), Y(2000 * CAPILLARY), COLORS.mark, 1.2, '4 3');
      kit.path(pathOf(sizes.map((s) => [X(s), Y(at(s).shape.height * 1000)])), COLORS.water, 2.2);
      kit.circle(X(v.size), Y(height), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'garis: 2 ℓ = 5 mm', 'k-text', 'middle', COLORS.mark);
    } else {
      const { X, Y } = axes(kit, GRAPH, 8, niceMax(at(8).film * 1e6), 'ukuran (mm)', 'tebal selaput (µm)');
      kit.path(pathOf(sizes.map((s) => [X(s), Y(at(s).film * 1e6)])), COLORS.steam, 2.2);
      kit.circle(X(v.size), Y(film), 4.5, '#ffffff', '#0f172a');
      kit.text(332, 240, 'jingga: tekanan uap', 'k-text', 'middle', COLORS.heat);
    }
    kit.text(12, 18, heightTopic ? `Tinggi ${formatNumber(height, 1)} mm, lebar ${formatNumber(2000 * shape.wide, 1)} mm` : `Selaput uap ${formatNumber(film, 0)} µm`, 'k-strong');
    kit.text(388, 18, `volume ${formatNumber(shape.volume * 1e9, shape.volume < 1e-8 ? 1 : 0)} mm³`, 'k-strong', 'end', COLORS.water);
    kit.text(12, 34, `seukuran bola berjari-jari ${formatNumber(v.size, 1)} mm`, 'k-text');
    if (heightTopic) {
      const [text, color] = broad ? ['Terlalu lebar: uap menembus dari tengah', COLORS.hot] : height > 0.75 * 2000 * CAPILLARY ? ['Tinggi hampir mentok, tetes tumbuh ke samping', COLORS.warn] : v.size <= 1 ? ['Kecil: tegangan permukaan membuatnya hampir bulat', COLORS.good] : ['Mulai gepeng oleh beratnya sendiri', COLORS.water];
      kit.text(200, 272, text, 'k-strong', 'middle', color);
    } else kit.text(200, 272, broad ? 'Lebar begini tidak stabil: uap bisa menembus tengahnya' : 'Tekanan uap di celah tepat menahan berat tetes', 'k-strong', 'middle', broad ? COLORS.hot : COLORS.good);
    kit.text(200, 288, 'Bentuk tetes sesuai hitungan. Tebal selaput sangat diperbesar.', 'k-muted', 'middle');
    return {
      formulaHtml: heightTopic
        ? `ℓ = √(σ / ρ g) = 2,50 mm,&nbsp; h → 2 ℓ = 5,0 mm,&nbsp; sekarang <b>${formatNumber(height, 2)} mm</b>`
        : `e⁴ = 3 μ k ΔT a² / (2 ρ<sub>uap</sub> L p),&nbsp; e = <b>${formatNumber(film, 1)} µm</b>`,
      items: [
        { label: 'Jari-jari alas a', value: formatNumber(shape.base * 1000, 2), unit: 'mm' },
        { label: 'Tekanan uap rata-rata p', value: formatNumber(now.pressure, 0), unit: 'Pa' },
        { label: 'Uap di tepi alas', value: formatNumber(now.outflow, 1), unit: 'm/s' },
        { label: 'Kalor lewat selaput', value: formatNumber(now.flux / 1000, 0), unit: 'kW/m²' },
      ],
      note: 'Alas tetes dianggap rata. Pada tetes sungguhan bagian tengahnya melengkung ke atas dan celah paling sempit ada di dekat tepi.',
    };
  };

  const curve = (time: number, moving: boolean): Readout => {
    const excess = moving ? Math.min(v.excess, 2 * (v.excess / 2) ** Math.min(1, time / PLAY)) : v.excess;
    const clock = moving ? time : 1.3;
    const flux = boilingFlux(excess);
    const phase = stageAt(excess);
    const [w, d, h] = [150, 84, 100];
    view.box([0, -7, 0], [w + 16, 14, d + 10], '#7c5a4a', { bias: -400 });
    view.box([0, h / 2, 0], [w, h, d], '#0ea5e9', { opacity: 0.3, bias: -300 });
    const lively = Math.min(1, flux / CRITICAL_FLUX);
    const spot = (k: number): Vec3 => [(hash(k) - 0.5) * (w - 16), 0, (hash(k + 100) - 0.5) * (d - 14)];
    const rising = (count: number, size: number, speed: number, from: number) => {
      for (let k = 0; k < count; k += 1) {
        const u = part(clock * speed + hash(k + 40));
        const [x, , z] = spot(k);
        view.ball([x + 4 * Math.sin(u * 9 + k), from + u * (h - from - size), z], size * (0.45 + 0.75 * u), COLORS.steam, { opacity: 0.75, bias: 20 });
      }
    };
    if (phase === 'still') for (let k = 0; k < 14; k += 1) {
      const a = clock * 0.9 + k * 0.449;
      view.ball([(k % 2 ? 36 : -36) + 28 * Math.cos(k % 2 ? a : -a), h / 2 + 38 * Math.sin(k % 2 ? a : -a), (hash(k) - 0.5) * 50], 2.2, '#7dd3fc', { bias: 10 });
    }
    if (phase === 'bubbles') rising(Math.round(8 + 60 * lively), 3 + 3.5 * lively, 0.5 + 0.7 * lively, 0);
    if (phase === 'patchy') {
      for (let k = 0; k < 9; k += 1) if (Math.sin(clock * 5 + k * 2.1) > -0.2) disc(view, [spot(k)[0] * 0.8, 2, spot(k)[2] * 0.6], 17, COLORS.steam, { opacity: 0.55, bias: -100 });
      rising(Math.round(10 + 26 * lively), 8, 0.6, 4);
    }
    if (phase === 'film') {
      const wave = (x: number) => 9 + 3 * Math.sin(x * 0.12 + clock * 3);
      for (const z of [-d / 2, -d / 4, 0, d / 4, d / 2]) view.face([[-w / 2, 0, z], ...Array.from({ length: 16 }, (_, k): Vec3 => [-w / 2 + (k * w) / 15, wave(k * 10 + z), z]), [w / 2, 0, z]], COLORS.steam, { opacity: 0.3, bias: -60 });
      rising(9, 11, 0.4, 9);
    }
    view.label([0, -7, d / 2], 'k-text', `pelat ${formatNumber(BOIL + excess, 0)} °C`, { dy: 24 });
    view.label([0, h, 0], 'k-text', `air mendidih ${BOIL} °C`, { dy: -26 });
    view.paint(kit.layer);

    const { X, Y } = logAxes(kit, GRAPH, { from: 2, to: 500, marks: [2, 10, 100, 500] }, { from: 1, to: 2000, marks: [1, 10, 100, 1000] }, 'di atas 100 °C (°C)', 'kalor (kW/m²)', true);
    const samples = Array.from({ length: 111 }, (_, k) => 2 * 250 ** (k / 110));
    const line = (list: number[]) => pathOf(list.map((x) => [X(x), Y(boilingFlux(x) / 1000)]));
    kit.path(line(samples), COLORS.metal, 1.2);
    const done = samples.filter((x) => x <= excess);
    if (done.length > 1) kit.path(line(done), COLORS.water, 2.4);
    kit.circle(X(excess), Y(flux / 1000), 4.5, '#ffffff', '#0f172a');
    kit.text(X(PEAK_EXCESS), Y(1500), 'puncak', 'k-text', 'middle', COLORS.hot);
    kit.text(X(MINIMUM_EXCESS) + 2, Y(12), 'lembah', 'k-text', 'middle', COLORS.other);

    kit.text(12, 18, `Aliran kalor ${formatNumber(flux / 1000, flux < 1e4 ? 1 : 0)} kW/m²`, 'k-strong');
    kit.text(388, 18, STAGE_NAME[phase], 'k-strong', 'end', STAGES[phase][1]);
    kit.text(12, 34, `pelat ${formatNumber(excess, 0)} °C di atas titik didih`, 'k-text');
    kit.text(200, 272, phase === 'bubbles' && lively < 0.1 ? 'Gelembung pertama terbentuk di pelat' : STAGES[phase][0], 'k-strong', 'middle', STAGES[phase][1]);
    kit.text(200, 288, 'Air yang banyak, bukan satu tetes. Kedua sumbu berskala log.', 'k-muted', 'middle');
    return {
      formulaHtml: `q<sub>maks</sub> = 0,131 L √ρ<sub>uap</sub> (σ g Δρ)<sup>1/4</sup> = <b>${formatNumber(CRITICAL_FLUX / 1e6, 2)} MW/m²</b>`,
      items: [
        { label: 'Kalor sekarang terhadap puncak', value: formatNumber((100 * flux) / CRITICAL_FLUX, 1), unit: '%' },
        { label: 'Letak puncak (contoh)', value: `${BOIL + PEAK_EXCESS}`, unit: '°C' },
        { label: 'Letak lembah (contoh)', value: `${BOIL + MINIMUM_EXCESS}`, unit: '°C' },
      ],
      note: 'Rumus empiris untuk pelat lebar dan air bersih pada 1 atm. Untuk pelat sungguhan nilainya bisa meleset puluhan persen.',
      done: played !== null && played >= PLAY,
    };
  };

  const teeth = (time: number): Readout => {
    const real = (RUN * Math.min(PLAY, time)) / PLAY;
    const now = ratchet(v.tilt, real);
    const travelled = now.distance * 1000; // mm
    const scale = 9; // px per mm along the plate
    const lean = (v.tilt * 6 * Math.PI) / 180;
    const turn = (x: number, y: number): [number, number] => [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)];
    const [half, deep, pitch, rise] = [104, 74, 1.5 * scale, 6.5];
    const first = Math.ceil((-half + travelled * scale) / pitch);
    for (let k = first; k * pitch - travelled * scale + pitch <= half; k += 1) {
      const x = k * pitch - travelled * scale;
      view.prism([turn(x, 0), turn(x, rise), turn(x + pitch, 0)], 0, deep, COLORS.metal, { bias: -200 });
    }
    view.prism([turn(-half, -10), turn(half, -10), turn(half, 0), turn(-half, 0)], 0, deep, COLORS.dark, { bias: -260 });
    for (let mark = Math.ceil((travelled - half / scale) / 10) * 10; mark <= travelled + (half - 8) / scale; mark += 10) {
      const x = (mark - travelled) * scale;
      const [px, py] = turn(x, -10);
      view.line([[px, py, deep / 2], [...turn(x, -2), deep / 2]], COLORS.mark, 1.6, { bias: 300 });
      view.label([px, py, deep / 2], 'k-muted', `${mark}`, { dy: 14 });
    }
    const shape = floating(8e-8, 325).shape;
    const [dx, dy] = turn(0, rise + 5);
    drop(view, [dx, dy, 0], shape.outline, scale * 1000, { pulse: 0.05 * Math.sin(time * 6), bias: 100 });
    // steam creeps down the gentle slopes under the drop and drags the drop along
    for (let k = -1; k <= 1; k += 1) {
      const from = turn(k * 17 - 6, rise + 3);
      const to = turn(k * 17 + 9, rise - 1);
      view.arrow([from[0], from[1], deep / 2 + 2], [to[0], to[1], deep / 2 + 2], COLORS.heat, 2.5, { bias: 400 });
    }
    const forward = now.net > 0;
    if (Math.abs(now.speed) > 1e-4) {
      const y = rise + shape.height * scale * 1000 + 16;
      const reach = 900 * now.speed;
      const a = turn(-Math.sign(reach) * 8, y);
      const b = turn(reach + Math.sign(reach) * 8, y);
      view.arrow([a[0], a[1], 0], [b[0], b[1], 0], COLORS.good, 4, { bias: 400 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, RUN, 80, 'waktu (detik)', 'jarak (mm)');
    const all = Array.from({ length: 31 }, (_, k) => (k / 30) * RUN);
    const samples = all.filter((t) => t <= real + 1e-9);
    const spotY = (t: number) => Y(Math.max(-8, ratchet(v.tilt, t).distance * 1000));
    kit.path(pathOf(all.map((t) => [X(t), Y(ratchet(0, t).distance * 1000)])), COLORS.metal, 1, 'none');
    if (samples.length > 1) kit.path(pathOf(samples.map((t) => [X(t), spotY(t)])), COLORS.good, 2.4);
    kit.circle(X(real), spotY(real), 4.5, '#ffffff', '#0f172a');
    kit.text(332, 240, 'abu-abu: pelat datar', 'k-muted', 'middle');

    const cm = 100 * now.speed;
    kit.text(12, 18, `Laju ${formatNumber(Math.abs(cm), 1)} cm/s${Math.abs(cm) < 0.05 ? '' : cm > 0 ? ' ke kanan' : ' ke kiri'}`, 'k-strong');
    kit.text(388, 18, `jarak ${formatNumber(Math.abs(travelled), 0)} mm`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, v.tilt === 0 ? 'pelat datar, bergerigi, di atas 200 °C' : `menanjak ${formatNumber(v.tilt, 2)}° ke kanan`, 'k-text');
    kit.text(200, 272, forward ? (v.tilt === 0 ? 'Uap menyeret tetes ke arah lereng yang landai' : 'Dorongan uap masih menang: tetes menanjak') : 'Tanjakan menang: tetes turun ke kiri', 'k-strong', 'middle', forward ? COLORS.good : COLORS.hot);
    kit.text(200, 288, 'Kamera mengikuti tetes. Tinggi gigi dan kemiringan dilebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `a = a₀ − g sin θ = 0,20 − ${formatNumber(0.2 - now.net, 3)} = <b>${formatNumber(now.net, 3)} m/s²</b>`,
      items: [
        { label: 'Laju akhir', value: formatNumber(100 * now.top, 1), unit: 'cm/s' },
        { label: 'Tanjakan terbesar yang bisa didaki', value: formatNumber(ratchetLimit, 2), unit: '°' },
      ],
      note: `Dorongan a₀ dan laju akhir 5 cm/s di pelat datar diambil dari percobaan, bukan dihitung. Waktu di gambar diperlambat ${formatNumber(PLAY / RUN, 0)} kali.`,
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    if (v.topic === 'curve') return curve(played ?? PLAY, played !== null);
    if (v.topic === 'teeth') return teeth(played ?? PLAY);
    return resting(played ?? 1);
  };
  const ends = () => v.topic === 'curve' || v.topic === 'teeth';

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || (ends() && played >= PLAY)) played = 0;
      played = ends() ? Math.min(PLAY, played + dt) : played + dt;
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
