import React from 'react';

const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export default function Chapter({ id, n, title, intro, children }) {
  return (
    <section id={id} className="relative py-24 md:py-32 scroll-mt-6">
      <header className="reveal mb-12 md:mb-16 text-center">
        <p className="font-fell italic text-blood-bright text-xl">Chapter {numerals[n - 1]}</p>
        <h2 className="mt-2 font-fell text-5xl md:text-7xl text-bone">{title}</h2>
        <svg className="mx-auto mt-4 w-56 h-4 text-blood" viewBox="0 0 220 16" aria-hidden="true">
          {/* a smeared brush stroke with a couple of drips */}
          <path d="M4 7 C40 3, 90 10, 130 6 S 200 4, 216 8" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M72 8 v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M158 6 v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {intro && <p className="mt-6 max-w-xl mx-auto text-ash leading-relaxed">{intro}</p>}
      </header>
      {children}
    </section>
  );
}
