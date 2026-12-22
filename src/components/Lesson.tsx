'use client';

// The "Penjelasan" panel: lesson sections (heading, paragraphs, formulas, derivation steps) and the "Coba ini" list.
// Formula lines are trusted HTML from our own manifests.
import { memo } from 'react';
import { RichText } from './RichText';
import { subscriptHtml } from '@/core/subscript';
import type { LevelConfig } from '@/core/types';

function FormulaLine({ html }: { html: string }) {
  return <div className="lesson-formula" dangerouslySetInnerHTML={{ __html: subscriptHtml(html) }} />;
}

function LessonImpl({ config }: { config: LevelConfig }) {
  return (
    <>
      <h2>Penjelasan</h2>
      <div>
        {(config.lesson ?? []).map((section) => (
          <div key={section.heading}>
            <h3 className="lesson-heading">
              <RichText text={section.heading} />
            </h3>
            {(section.body ?? []).map((text, i) => (
              <p key={`b${i}`}>
                <RichText text={text} />
              </p>
            ))}
            {(section.formulas ?? []).map((html, i) => (
              <FormulaLine key={`f${i}`} html={html} />
            ))}
            {/* Steps keep each sentence next to its own formula, in order (derivations). */}
            {(section.steps ?? []).map((step, i) => (
              <div key={`s${i}`}>
                <p>
                  <RichText text={step.text} />
                </p>
                {step.formula ? <FormulaLine html={step.formula} /> : null}
              </div>
            ))}
          </div>
        ))}
        {(config.explanation ?? []).map((text, i) => (
          <p key={`e${i}`}>
            <RichText text={text} />
          </p>
        ))}
      </div>
      <h3>Coba ini</h3>
      <ol>
        {config.tryThis.map((text) => (
          <li key={text}>
            <RichText text={text} />
          </li>
        ))}
      </ol>
    </>
  );
}

export const Lesson = memo(LessonImpl);
