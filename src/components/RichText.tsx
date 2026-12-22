import { Fragment } from 'react';
import { splitSubscripts } from '@/core/subscript';

/** Plain text in which V_H and V_{in} are shown with real subscripts. */
export function RichText({ text }: { text: string }) {
  if (!text.includes('_')) return <>{text}</>;
  return (
    <>
      {splitSubscripts(text).map((part, i) => (part.sub ? <sub key={i}>{part.text}</sub> : <Fragment key={i}>{part.text}</Fragment>))}
    </>
  );
}
