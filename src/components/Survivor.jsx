import React from 'react';
import Chapter from './Chapter';
import { survivor } from '../data';

/* Chapter I: a subject file and a note left behind, as found documents */
export default function Survivor() {
  return (
    <Chapter id="survivor" n={1} title="The Survivor">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-14 items-start max-w-5xl mx-auto">
        <div className="reveal paper paper-torn -rotate-1 p-7 md:p-9">
          <span className="paperclip" aria-hidden="true" />
          <p className="font-doc text-xs tracking-[0.25em] uppercase text-ink/60">Subject file · No. 0001</p>
          <dl className="mt-5 divide-y divide-ink/15 font-doc text-ink">
            {survivor.fields.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 text-[0.95rem]">
                <dt className="text-ink/60">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="stamp mt-6">Alive</p>
        </div>

        <article className="reveal paper p-7 md:p-10 rotate-[0.6deg]">
          <p className="font-hand text-3xl text-ink/80">To whoever finds this,</p>
          <div className="mt-4 space-y-4 font-doc text-ink leading-[1.85] text-[0.98rem]">
            {survivor.note.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <p className="font-hand text-4xl text-blood mt-6 -rotate-2">Ayka</p>
        </article>
      </div>
    </Chapter>
  );
}
