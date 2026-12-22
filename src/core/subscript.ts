// Our lesson texts and labels write subscripts as V_H or V_{in}. These helpers turn that notation into parts that can be
// drawn as real subscripts, so learners never see the underscore.

const NOTATION = '([A-Za-z\\u0370-\\u03ff]+)_(?:\\{([^}]+)\\}|([A-Za-z0-9\\u0370-\\u03ff]+))';

export interface TextPart {
  text: string;
  sub: boolean;
}

/** Splits plain text into normal and subscript parts: "V_H = 2" gives "V", sub "H", " = 2". */
export function splitSubscripts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(new RegExp(NOTATION, 'g'))) {
    const [whole, base, braced, bare] = match;
    parts.push({ text: text.slice(last, match.index) + base, sub: false }, { text: braced ?? bare, sub: true });
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), sub: false });
  return parts;
}

/** The same for trusted HTML from our own scenes and manifests; tags and their attributes are left alone. */
export function subscriptHtml(html: string): string {
  return html.replace(new RegExp(`<[^>]*>|${NOTATION}`, 'g'), (whole: string, base?: string, braced?: string, bare?: string) =>
    base === undefined ? whole : `${base}<sub>${braced ?? bare}</sub>`,
  );
}
