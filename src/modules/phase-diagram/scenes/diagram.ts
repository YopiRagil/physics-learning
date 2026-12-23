// Lanjut level: heat water or carbon dioxide at a fixed pressure and see which borders of the phase diagram are crossed.
import { changes, evaporation, meltingPoint, type Phase, phaseOf, sublimation, SUBSTANCES } from '../../../core/physics/phase-diagram';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  substance: string;
  pressure: string; // Pa
  temperature: number; // C
}

const PLAY = 14;
const NAMES: Record<Phase, string> = { solid: 'padat', liquid: 'cair', gas: 'gas', super: 'superkritis' };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 210, scale: 1, yaw: 0.35, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Partikel di dalam silinder berpenghisap yang dipanaskan, dan diagram fase suhu terhadap tekanan', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { substance: 'water', pressure: '101325', temperature: 25 };
  let played: number | null = null;

  const draw = (): Readout => {
    const time = played ?? 0;
    const s = SUBSTANCES[v.substance];
    const p = Number(v.pressure);
    const [cold, warm] = s.range;
    const celsius = played === null ? Math.max(cold, Math.min(warm, v.temperature)) : cold + (played / PLAY) * (warm - cold);
    const phase = phaseOf(s, celsius + 273.15, p);
    const steps = changes(s, p);

    kit.clear();
    const [R, H] = [44, 104];
    view.cylinder([0, -8, 0], R + 6, 8, '#334155', { bias: -300 });
    const spread = { solid: 0.36, liquid: 0.38, gas: 1, super: 0.7 }[phase];
    const lively = Math.sqrt((celsius + 273.15) / 300);
    for (let i = 0; i < 60; i += 1) {
      const [a, b, c] = [(i * 0.7549) % 1, (i * 0.5698) % 1, (i * 0.8192) % 1];
      let spot: Vec3;
      if (phase === 'solid') {
        const wobble = 0.7 * lively;
        spot = [((i % 5) - 2) * 13 + wobble * Math.sin(time * 9 + i), 7 + 13 * Math.floor(i / 20) + wobble * Math.sin(time * 8 + 2 * i), ((Math.floor(i / 5) % 4) - 1.5) * 13];
      } else {
        const pace = phase === 'liquid' ? 0.35 : phase === 'super' ? 0.8 : 1.3;
        const angle = 2 * Math.PI * a + pace * time * (b - 0.5) * 2;
        const far = (R - 6) * Math.sqrt(c);
        const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * b + pace * lively * time * (1 + a));
        spot = [far * Math.cos(angle), 6 + (H * spread - 12) * (phase === 'liquid' ? 0.75 * ((i % 15) / 14) + 0.25 * wave : wave), far * Math.sin(angle)];
      }
      view.ball(spot, 5, COLORS[phase], { bias: 0 });
    }
    view.cylinder([0, 0, 0], R, H + 12, '#bae6fd', { opacity: 0.14, bias: 150 });
    const lid = H * spread + 4;
    view.cylinder([0, lid, 0], R - 2, 6, COLORS.steel, { opacity: 0.85, bias: 100 });
    view.cylinder([0, lid + 6, 0], 5, Math.max(8, H + 24 - lid), COLORS.steel, { bias: 110 });
    view.paint(kit.layer);

    const X = (c: number) => 276 + ((c - cold) / (warm - cold)) * 108;
    const Y = (pascal: number) => 196 - ((Math.log10(pascal) - 2) / 6) * 130;
    kit.text(250, 54, 'tekanan (Pa)', 'k-muted');
    kit.path('M 276 66 V 196 H 384', 'var(--c-stage-muted)', 1);
    for (const [power, name] of [[2, '100'], [4, '10 rb'], [6, '1 jt'], [8, '100 jt']] as const) kit.text(271, Y(10 ** power) + 3.5, name, 'k-muted', 'end');
    kit.text(270, 210, `${formatNumber(cold, 0).replace('-', '−')} °C`, 'k-muted');
    kit.text(390, 210, `${formatNumber(warm, 0)} °C`, 'k-muted', 'end');
    const trace = (list: [number, number][], color: string) => kit.path(`M ${list.filter(([c, y]) => y >= 100 && y <= 1.001e8 && c >= cold).map(([c, y]) => `${X(c).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L ')}`, color, 1.8);
    const [t3, p3] = s.triple;
    const [tc, pc] = s.critical;
    const parts = Array.from({ length: 61 }, (_, i) => i / 60);
    trace(parts.map((q) => cold + q * (t3 - 273.15 - cold)).map((c) => [c, sublimation(s, c + 273.15)]), COLORS.solid);
    trace(parts.map((q) => t3 + q * (tc - t3)).map((k) => [k - 273.15, evaporation(s, k)]), COLORS.liquid);
    trace(parts.map((q) => 10 ** (Math.log10(p3) + q * (8 - Math.log10(p3)))).map((y) => [meltingPoint(s, y) - 273.15, y]), '#f8fafc');
    kit.circle(X(t3 - 273.15), Y(p3), 3, COLORS.good);
    kit.circle(X(tc - 273.15), Y(pc), 3, COLORS.super);
    const names: Record<string, [Phase, number, number][]> = {
      water: [['solid', -84, 1.2e6], ['liquid', 110, 1.2e7], ['gas', 260, 5e3]],
      co2: [['solid', -92, 1.2e7], ['liquid', -18, 2e7], ['gas', 0, 5e3]],
    };
    for (const [name, c, y] of names[v.substance]) kit.text(X(c), Y(y), NAMES[name], 'k-muted', 'middle', COLORS[name]);
    kit.line(X(cold), Y(p), X(warm), Y(p), COLORS.warn, 1.2, '4 3');
    kit.circle(X(celsius), Y(p), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 226, 'hijau: titik tripel', 'k-muted', 'middle', COLORS.good);
    kit.text(326, 240, 'ungu: titik kritis', 'k-muted', 'middle', COLORS.super);

    kit.text(12, 18, `${s.name}: ${NAMES[phase]}`, 'k-strong', 'start', COLORS[phase]);
    kit.text(388, 18, `${formatNumber(celsius, 0).replace('-', '−')} °C, ${p < 1e4 ? '300 Pa' : p < 1e6 ? '1 atm' : `${formatNumber(p / 1e6, 0)} MPa`}`, 'k-strong', 'end');
    const names2 = [phaseOf(s, cold + 273.15, p), ...steps.map((step) => step.to)];
    kit.text(200, 256, `Bila dipanaskan: ${names2.map((name) => NAMES[name]).join(' → ')}`, 'k-text', 'middle');
    kit.text(200, 272, names2[0] === 'solid' && names2[1] === 'gas' ? 'Di bawah titik tripel: padat langsung menjadi gas' : names2.includes('super') ? 'Di atas titik kritis: cair dan gas tidak bisa dibedakan' : names2.length === 1 ? 'Pada tekanan ini tidak ada perubahan wujud' : 'Di antara titik tripel dan kritis: ada tiga wujud', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Garis jingga: jalur pemanasan pada tekanan tetap.', 'k-muted', 'middle');
    return {
      formulaHtml: `dp/dT = L / (T ΔV) &nbsp;→&nbsp; ln(p<sub>2</sub>/p<sub>1</sub>) ≈ (L/R)(1/T<sub>1</sub> − 1/T<sub>2</sub>)`,
      items: [
        ...steps.slice(0, 2).map((step) => ({ label: `Menjadi ${NAMES[step.to]} pada`, value: formatNumber(step.at - 273.15, 0).replace('-', '−'), unit: '°C' })),
        { label: 'Titik tripel', value: `${formatNumber(t3 - 273.15, 2).replace('-', '−')} °C`, unit: p3 < 1e4 ? '612 Pa' : '517 kPa' },
        { label: 'Titik kritis', value: `${formatNumber(tc - 273.15, 0)} °C`, unit: `${formatNumber(pc / 1e6, 1)} MPa` },
      ],
      note: 'Garis dihitung dari persamaan Antoine dan Clausius–Clapeyron, jadi bisa meleset beberapa derajat. Hanya es biasa (es Ih) yang digambar. Volume gas sebenarnya jauh lebih besar daripada di gambar.',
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
