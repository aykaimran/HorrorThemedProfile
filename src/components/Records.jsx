import React from 'react';
import Chapter from './Chapter';
import { icons } from './icons';
import { records } from '../data';

const rarityColour = {
  Legendary: 'text-[#d4a24c] border-[#d4a24c]/60',
  Epic: 'text-[#c46a6a] border-[#c46a6a]/50',
  Rare: 'text-bone border-bone/40',
  Uncommon: 'text-ash border-ash/40',
};

/* Chapter V: education as lore, awards as unlocked achievements */
export default function Records() {
  return (
    <Chapter id="records" n={5} title="Records" intro="The paper trail, and the achievements unlocked along the way.">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
        {records.education.map((e) => (
          <div key={e.title} className="reveal paper p-7 -rotate-[0.4deg] odd:rotate-[0.5deg]">
            <p className="font-doc text-xs tracking-[0.2em] uppercase text-ink/60">{e.period}</p>
            <h3 className="mt-2 font-fell text-3xl text-ink">{e.title}</h3>
            <p className="font-doc text-ink/70">{e.place}</p>
            <p className="mt-4 font-doc text-ink text-sm leading-relaxed">{e.detail}</p>
          </div>
        ))}
      </div>

      <ul className="max-w-5xl mx-auto mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {records.achievements.map((a) => {
          const Icon = icons[a.icon];
          return (
            <li key={a.title} className="reveal achievement flex gap-4 items-start p-4">
              <span className={`shrink-0 w-12 h-12 flex items-center justify-center border ${rarityColour[a.rarity]}`}>
                <Icon className="w-6 h-6" strokeWidth={1.5} />
              </span>
              <div className="min-w-0">
                <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ash">Achievement unlocked</p>
                <p className="font-fell text-xl text-bone leading-tight">{a.title}</p>
                <p className="text-sm text-ash leading-snug mt-0.5">{a.detail}</p>
                <p className={`mt-1.5 text-[0.62rem] tracking-[0.2em] uppercase ${rarityColour[a.rarity].split(' ')[0]}`}>{a.rarity}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Chapter>
  );
}
