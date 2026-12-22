import React from 'react';
import Chapter from './Chapter';
import { logs } from '../data';

/* Chapter II: experience as diary pages from the night shift */
export default function NightLogs() {
  return (
    <Chapter id="logs" n={2} title="Night Shift Logs" intro="Pages torn from a diary. Every one of them ends the same way: I survived the shift.">
      <ol className="relative max-w-3xl mx-auto">
        {/* a thin red thread binds the pages */}
        <span className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-blood/50" aria-hidden="true" />
        {logs.map((l, i) => (
          <li key={l.title} className={`reveal relative pl-10 md:pl-0 mb-12 md:w-1/2 ${i % 2 ? 'md:ml-auto md:pl-10' : 'md:pr-10'}`}>
            <span
              className={`absolute top-8 left-[7px] md:left-auto w-3 h-3 rounded-full bg-blood ring-4 ring-void ${i % 2 ? 'md:-left-1.5' : 'md:-right-1.5'}`}
              aria-hidden="true"
            />
            <div className={`paper paper-torn p-6 ${i % 2 ? 'rotate-[0.8deg]' : '-rotate-[0.8deg]'}`}>
              <p className="font-doc text-xs tracking-[0.2em] uppercase text-ink/60">{l.date}</p>
              <h3 className="mt-2 font-fell text-3xl text-ink leading-tight">{l.title}</h3>
              <p className="font-doc text-ink/70 text-sm">{l.place}</p>
              <p className="mt-4 font-doc text-ink leading-relaxed text-[0.95rem]">{l.entry}</p>
              <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-doc text-xs text-ink/70">
                {l.tags.map((t) => (
                  <li key={t}>#{t.replace(/\s+/g, '')}</li>
                ))}
              </ul>
              <span className="stamp stamp-small absolute -bottom-3 right-4">Survived</span>
            </div>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}
