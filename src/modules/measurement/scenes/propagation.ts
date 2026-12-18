// Lanjut level: propagation of uncertainty for a rectangle with sides p and l (mm) measured with uncertainties dp and dl.
// Operations: the sum p + l (absolute uncertainties add), the product p l (relative uncertainties add) and the square p^2
// (relative uncertainty doubles). Each is shown worst case and in quadrature. The drawing keeps a fixed scale for the sides;
// the uncertainties are drawn magnified by a stated factor (1, 2 or 5 times a power of ten) chosen per setting so the
// shaded worst-case ring is visible but the inner rectangle never vanishes. Static scene.
import { formatFixed, formatNumber } from '../../../core/format';
import { powerRelative, productRelative, sumUncertainty } from '../../../core/physics/measurement';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fmt, mountSvg, niceFloor, roundResult, sig3 } from './view';

const X0 = 42;
const Y0 = 36;
const MM = 1.3; // px per mm for the sides
const COL = 222;
const BAR_MAX = 170;

export type Operation = 'sum' | 'product' | 'square';

export interface PropagationValues {
  /** 'sum', 'product' or 'square' */
  operation: string;
  /** mm */
  p: number;
  /** mm */
  dp: number;
  /** mm */
  l: number;
  /** mm */
  dl: number;
}

/** Pure physics for this scene: value and absolute uncertainties in mm (sum) or mm² (product, square), relative as fractions. */
export function computePropagation({ operation, p, dp, l, dl }: PropagationValues) {
  if (operation === 'sum') {
    const value = p + l;
    const u = sumUncertainty(dp, dl);
    return { operation, value, worst: u.worst, quadrature: u.quadrature, relWorst: u.worst / value, relQuad: u.quadrature / value, relP: dp / p, relL: dl / l };
  }
  if (operation === 'product') {
    const value = p * l;
    const rel = productRelative(p, dp, l, dl);
    return { operation, value, worst: rel.worst * value, quadrature: rel.quadrature * value, relWorst: rel.worst, relQuad: rel.quadrature, relP: dp / p, relL: dl / l };
  }
  if (operation === 'square') {
    const value = p * p;
    const rel = powerRelative(p, dp, 2);
    return { operation, value, worst: rel * value, quadrature: rel * value, relWorst: rel, relQuad: rel, relP: dp / p, relL: dl / l };
  }
  throw new RangeError(`unknown operation ${operation}`);
}

const pct = (fraction: number) => formatFixed(fraction * 100, 2);

export function createScene(host: HTMLElement): Scene<PropagationValues> {
  const { root, svg } = mountSvg(host, 'Persegi panjang p kali l dengan rentang ketidakpastian, dan batang perbandingan ketidakpastian');
  const title = svgEl('text', { class: 'ms-muted', x: 10, y: 14 });
  const ring = svgEl('path', { fill: COLORS.band, 'fill-opacity': 0.3, 'fill-rule': 'evenodd' });
  const outer = svgEl('rect', { x: X0, y: Y0, class: 'ms-dash', stroke: COLORS.band });
  const inner = svgEl('rect', { x: X0, y: Y0, class: 'ms-dash', stroke: COLORS.band });
  const nominal = svgEl('rect', { x: X0, y: Y0, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.5 });
  const sideP = svgEl('line', { x1: X0, y2: 0, stroke: COLORS.a, 'stroke-width': 3.5 });
  const sideL = svgEl('line', { y1: Y0, stroke: COLORS.b, 'stroke-width': 3.5 });
  const barP = svgEl('path', { stroke: COLORS.a, 'stroke-width': 1.5, fill: 'none' });
  const barL = svgEl('path', { stroke: COLORS.b, 'stroke-width': 1.5, fill: 'none' });
  const labelP = svgEl('text', { class: 'ms-text', x: X0 });
  const labelL = svgEl('text', { class: 'ms-text', x: X0 });
  labelP.style.fill = COLORS.a;
  labelL.style.fill = COLORS.b;
  svg.append(title, ring, outer, inner, nominal, sideP, sideL, barP, barL, labelP, labelL);

  const opText = svgEl('text', { class: 'ms-strong', x: COL, y: 40 });
  const valueText = svgEl('text', { class: 'ms-text', x: COL, y: 58 });
  const worstText = svgEl('text', { class: 'ms-text', x: COL, y: 76 });
  const quadText = svgEl('text', { class: 'ms-text', x: COL, y: 92 });
  svg.append(opText, valueText, worstText, quadText);
  const bars = [0, 1, 2, 3].map((i) => {
    const y = 116 + 26 * i;
    const label = svgEl('text', { class: 'ms-muted', x: COL, y });
    const rect = svgEl('rect', { x: COL, y: y + 4, height: 8, rx: 2 });
    svg.append(label, rect);
    return { label, rect };
  });
  const resultWorst = svgEl('text', { class: 'ms-strong', x: COL, y: 230 });
  const resultQuad = svgEl('text', { class: 'ms-strong', x: COL, y: 246 });
  const note1 = svgEl('text', { class: 'ms-muted', x: 10, y: 272 });
  const note2 = svgEl('text', { class: 'ms-muted', x: 10, y: 288 });
  svg.append(resultWorst, resultQuad, note1, note2);

  let readout: Readout;

  function update(values: PropagationValues): Readout {
    const { operation, p, dp } = values;
    const square = operation === 'square';
    const l = square ? p : values.l;
    const dl = square ? dp : values.dl;
    const r = computePropagation(values);
    const mag = niceFloor(0.25 / Math.max(dp / p, dl / l));

    // rectangle: the top-left corner is fixed, the far edges carry the (magnified) uncertainty
    const w = p * MM, h = l * MM;
    const ew = mag * dp * MM, eh = mag * dl * MM;
    nominal.setAttribute('width', fmt(w));
    nominal.setAttribute('height', fmt(h));
    const showRing = operation !== 'sum';
    for (const el of [ring, outer, inner]) el.setAttribute('visibility', showRing ? 'visible' : 'hidden');
    outer.setAttribute('width', fmt(w + ew));
    outer.setAttribute('height', fmt(h + eh));
    inner.setAttribute('width', fmt(w - ew));
    inner.setAttribute('height', fmt(h - eh));
    ring.setAttribute(
      'd',
      `M ${X0} ${Y0} h ${fmt(w + ew)} v ${fmt(h + eh)} h ${fmt(-(w + ew))} Z M ${X0} ${Y0} h ${fmt(w - ew)} v ${fmt(h - eh)} h ${fmt(-(w - ew))} Z`,
    );
    const bottom = Y0 + h;
    const right = X0 + w;
    sideP.setAttribute('x2', fmt(right));
    sideP.setAttribute('y1', fmt(bottom));
    sideP.setAttribute('y2', fmt(bottom));
    sideL.setAttribute('x1', fmt(right));
    sideL.setAttribute('x2', fmt(right));
    sideL.setAttribute('y2', fmt(bottom));
    // error bars: p's under the bottom edge at the right end, l's beside the right edge at the bottom end
    const yb = bottom + Math.max(8, eh + 6);
    barP.setAttribute('d', `M ${fmt(right - ew)} ${fmt(yb)} H ${fmt(right + ew)} M ${fmt(right - ew)} ${fmt(yb - 4)} V ${fmt(yb + 4)} M ${fmt(right + ew)} ${fmt(yb - 4)} V ${fmt(yb + 4)}`);
    const xb = right + Math.max(8, ew + 6);
    barL.setAttribute('d', `M ${fmt(xb)} ${fmt(bottom - eh)} V ${fmt(bottom + eh)} M ${fmt(xb - 4)} ${fmt(bottom - eh)} H ${fmt(xb + 4)} M ${fmt(xb - 4)} ${fmt(bottom + eh)} H ${fmt(xb + 4)}`);
    // side labels under the drawing, one per line
    labelP.setAttribute('y', fmt(yb + 18));
    labelP.textContent = `p = ${formatNumber(p, 0)} ± ${formatFixed(dp, 1)} mm (sisi bawah)`;
    labelL.setAttribute('y', fmt(yb + 33));
    labelL.textContent = square ? 'sisi kanan juga p' : `l = ${formatNumber(l, 0)} ± ${formatFixed(dl, 1)} mm (sisi kanan)`;
    title.textContent = `${square ? 'Persegi p × p' : 'Persegi panjang p × l'}; ketidakpastian digambar ×${formatNumber(mag, 0)}`;

    const unit = operation === 'sum' ? 'mm' : 'mm²';
    const valueShown = formatNumber(r.value, 0);
    const absShown = (v: number) => (operation === 'sum' ? formatFixed(v, 2) : sig3(v));
    const worst = roundResult(r.value, r.worst);
    const quad = roundResult(r.value, r.quadrature);
    const name = operation === 'sum' ? 'Jumlah S = p + l' : operation === 'product' ? 'Hasil kali A = p × l' : 'Kuadrat A = p²';
    const symbol = operation === 'sum' ? 'S' : 'A';
    opText.textContent = name;
    valueText.textContent = `${symbol} = ${valueShown} ${unit}`;
    worstText.textContent = `Terburuk: ±${absShown(r.worst)} ${unit} (${pct(r.relWorst)} %)`;
    quadText.textContent = `Kuadratur: ±${absShown(r.quadrature)} ${unit} (${pct(r.relQuad)} %)`;
    resultWorst.textContent = `${symbol} = (${worst.value} ± ${worst.uncertainty}) ${unit}`;
    resultQuad.textContent = square ? '(kedua cara sama untuk p²)' : `${symbol} = (${quad.value} ± ${quad.uncertainty}) ${unit}`;
    resultQuad.setAttribute('class', square ? 'ms-muted' : 'ms-strong');

    // comparison bars, scaled to the largest bar
    const entries: [string, number, string][] =
      operation === 'sum'
        ? [
            [`Δp = ${formatFixed(dp, 2)} mm`, dp, COLORS.a],
            [`Δl = ${formatFixed(dl, 2)} mm`, dl, COLORS.b],
            [`Terburuk Δp + Δl = ${formatFixed(r.worst, 2)} mm`, r.worst, COLORS.band],
            [`Kuadratur √(Δp² + Δl²) = ${formatFixed(r.quadrature, 2)} mm`, r.quadrature, COLORS.result],
          ]
        : operation === 'product'
          ? [
              [`Δp/p = ${pct(r.relP)} %`, r.relP, COLORS.a],
              [`Δl/l = ${pct(r.relL)} %`, r.relL, COLORS.b],
              [`Terburuk Δp/p + Δl/l = ${pct(r.relWorst)} %`, r.relWorst, COLORS.band],
              [`Kuadratur = ${pct(r.relQuad)} %`, r.relQuad, COLORS.result],
            ]
          : [
              [`Δp/p = ${pct(r.relP)} %`, r.relP, COLORS.a],
              [`2 Δp/p = ${pct(r.relWorst)} %`, r.relWorst, COLORS.band],
            ];
    const largest = Math.max(...entries.map((e) => e[1]));
    bars.forEach((bar, i) => {
      const entry = entries[i];
      bar.label.setAttribute('visibility', entry ? 'visible' : 'hidden');
      bar.rect.setAttribute('visibility', entry ? 'visible' : 'hidden');
      if (!entry) return;
      bar.label.textContent = entry[0];
      bar.rect.setAttribute('width', fmt(Math.max(1, (entry[1] / largest) * BAR_MAX)));
      bar.rect.setAttribute('fill', entry[2]);
    });

    if (operation === 'sum') {
      note1.textContent = 'Pada jumlah, ketidakpastian mutlak (mm) yang digabung.';
      note2.textContent = 'Kuadratur lebih kecil: galat p dan l jarang searah bersamaan.';
    } else if (operation === 'product') {
      note1.textContent = 'Pada hasil kali, ketidakpastian relatif (%) yang digabung.';
      note2.textContent = 'Daerah ungu: rentang luas kasus terburuk.';
    } else {
      note1.textContent = 'p dikali dirinya sendiri: galat kedua faktor selalu searah,';
      note2.textContent = 'jadi Δ(p²)/p² = 2 Δp/p. Penggeser l dan Δl tidak dipakai.';
    }

    const items =
      operation === 'square'
        ? [
            { label: 'Operasi', value: 'Kuadrat (A = p²)' },
            { label: 'p', value: `${formatNumber(p, 0)} ± ${formatFixed(dp, 1)}`, unit: 'mm' },
            { label: 'Ketidakpastian relatif p (Δp/p)', value: pct(r.relP), unit: '%' },
          ]
        : [
            { label: 'Operasi', value: operation === 'sum' ? 'Jumlah (S = p + l)' : 'Hasil kali (A = p × l)' },
            { label: 'p', value: `${formatNumber(p, 0)} ± ${formatFixed(dp, 1)}`, unit: 'mm' },
            { label: 'l', value: `${formatNumber(l, 0)} ± ${formatFixed(dl, 1)}`, unit: 'mm' },
            { label: 'Ketidakpastian relatif p (Δp/p)', value: pct(r.relP), unit: '%' },
            { label: 'Ketidakpastian relatif l (Δl/l)', value: pct(r.relL), unit: '%' },
          ];
    items.push(
      { label: operation === 'sum' ? 'Hasil (S)' : 'Hasil (A)', value: valueShown, unit },
      { label: 'Ketidakpastian terburuk', value: absShown(r.worst), unit },
      { label: 'Ketidakpastian terburuk relatif', value: pct(r.relWorst), unit: '%' },
      { label: 'Ketidakpastian kuadratur', value: absShown(r.quadrature), unit },
      { label: 'Ketidakpastian kuadratur relatif', value: pct(r.relQuad), unit: '%' },
      { label: 'Hasil (terburuk)', value: `(${worst.value} ± ${worst.uncertainty})`, unit },
    );
    if (!square) items.push({ label: 'Hasil (kuadratur)', value: `(${quad.value} ± ${quad.uncertainty})`, unit });

    const formulaHtml =
      operation === 'sum'
        ? `S = p + l = ${formatNumber(p, 0)} + ${formatNumber(l, 0)} = <b>${valueShown}</b> mm<br>` +
          `ΔS<sub>terburuk</sub> = Δp + Δl = <b>${formatFixed(r.worst, 2)}</b> mm, ΔS<sub>kuadratur</sub> = √(Δp² + Δl²) = <b>${formatFixed(r.quadrature, 2)}</b> mm`
        : operation === 'product'
          ? `A = p × l = ${formatNumber(p, 0)} × ${formatNumber(l, 0)} = <b>${valueShown}</b> mm²<br>` +
            `ΔA/A<sub>terburuk</sub> = Δp/p + Δl/l = ${pct(r.relP)} % + ${pct(r.relL)} % = <b>${pct(r.relWorst)}</b> %, ΔA = <b>${sig3(r.worst)}</b> mm²<br>` +
            `ΔA/A<sub>kuadratur</sub> = √[(Δp/p)² + (Δl/l)²] = <b>${pct(r.relQuad)}</b> %, ΔA = <b>${sig3(r.quadrature)}</b> mm²`
          : `A = p² = ${formatNumber(p, 0)}² = <b>${valueShown}</b> mm²<br>` +
            `ΔA/A = 2 Δp/p = 2 × ${pct(r.relP)} % = <b>${pct(r.relWorst)}</b> %, ΔA = <b>${sig3(r.worst)}</b> mm²`;

    readout = {
      formulaHtml,
      items,
      note:
        `Gambar memperbesar ketidakpastian ×${formatNumber(mag, 0)}; ukuran sisi tidak diperbesar. ` +
        (operation === 'sum'
          ? 'Pada penjumlahan (dan pengurangan) ketidakpastian mutlak yang digabung. Kasus terburuk menganggap kedua galat searah; kuadratur menganggap galat p dan l bebas dan acak, sehingga hasilnya lebih kecil.'
          : operation === 'product'
            ? 'Pada perkalian (dan pembagian) ketidakpastian relatif yang digabung, bukan ketidakpastian mutlak. Kasus terburuk menganggap kedua galat searah; kuadratur menganggap galat p dan l bebas dan acak, sehingga hasilnya lebih kecil.'
            : 'Pada p² kedua faktor adalah pengukuran yang sama, jadi galatnya selalu searah: ketidakpastian relatif menjadi 2 Δp/p, baik dengan cara terburuk maupun kuadratur. Penggeser l dan Δl tidak dipakai.'),
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
