import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Chapter from './Chapter';
import { links, resumeUrl } from '../data';

/* Chapter VI: the safe room with a typewriter, i.e. the contact form */
export default function SaveRoom() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState('idle'); // idle | sending | sent | error

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setState('sending');
    const data = new FormData();
    data.append('name', form.name);
    data.append('email', form.email);
    data.append('message', form.message);
    data.append('_subject', `Portfolio message from ${form.name}`);
    data.append('_replyto', form.email);
    try {
      // FormSubmit.co works on static hosts like GitHub Pages
      const res = await fetch(`https://formsubmit.co/ajax/${links.email}`, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState('sent');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      console.error(err);
      setState('error');
    }
  };

  const field =
    'w-full bg-transparent border-0 border-b border-ink/40 px-0 py-2 font-doc text-ink placeholder:text-ink/40 focus:outline-none focus:border-blood transition-colors';

  return (
    <Chapter
      id="save-room"
      n={6}
      title="The Save Room"
      intro="The only room in the house with a lock on the inside. There's a typewriter in the corner. Leave a message: I read every one."
    >
      <div className="max-w-5xl mx-auto grid lg:grid-cols-[1fr_1.2fr] gap-10 items-start">
        <div className="reveal">
          <p className="font-fell text-3xl text-bone leading-snug">
            Hiring? Building something? Just want to say you made it this far?
          </p>
          <ul className="mt-8 divide-y divide-bone/10 border-y border-bone/10">
            {[
              ['Email', links.email, `mailto:${links.email}`],
              ['LinkedIn', 'in/ayka-imran', links.linkedin],
              ['GitHub', 'github.com/aykaimran', links.github],
              ['Phone', links.phone, links.phoneHref],
              ['Résumé', 'Download the PDF', resumeUrl],
            ].map(([k, v, href]) => (
              <li key={k}>
                <a
                  href={href}
                  {...(href.startsWith('http') || href.endsWith('.pdf') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group grid grid-cols-[6rem_1fr_auto] items-center gap-3 py-4 hover:bg-bone/[0.03] transition-colors"
                >
                  <span className="text-xs tracking-[0.2em] uppercase text-ash">{k}</span>
                  <span className="text-bone truncate">{v}</span>
                  <ArrowUpRight className="w-4 h-4 text-ash group-hover:text-blood-bright transition-colors" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="reveal paper typewriter-paper p-7 md:p-10 rotate-[0.4deg]">
          {state === 'sent' ? (
            <div className="py-14 text-center">
              <p className="font-fell text-4xl text-ink">Progress saved.</p>
              <p className="mt-3 font-doc text-ink/80">Your message made it out of the house. I'll reply soon.</p>
              <button onClick={() => setState('idle')} className="mt-8 font-doc text-sm underline underline-offset-4 text-ink cursor-pointer">
                Write another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6">
              <p className="font-doc text-ink">Dear Ayka,</p>
              <label className="block">
                <span className="sr-only">Message</span>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={onChange}
                  placeholder="Type your message here…"
                  className={`${field} resize-none leading-8`}
                />
              </label>
              <div className="grid sm:grid-cols-2 gap-6">
                <label className="block">
                  <span className="font-doc text-xs tracking-[0.2em] uppercase text-ink/60">Signed</span>
                  <input name="name" required value={form.name} onChange={onChange} placeholder="Your name" className={field} />
                </label>
                <label className="block">
                  <span className="font-doc text-xs tracking-[0.2em] uppercase text-ink/60">Reply to</span>
                  <input type="email" name="email" required value={form.email} onChange={onChange} placeholder="you@company.com" className={field} />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={state === 'sending'}
                  className="bg-ink text-paper px-6 py-3 font-doc tracking-widest uppercase text-sm hover:bg-blood transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {state === 'sending' ? 'Typing…' : 'Save & send'}
                </button>
                {state === 'error' && <p className="font-doc text-sm text-blood">The line went dead. Please email me directly.</p>}
              </div>
            </form>
          )}
        </div>
      </div>
    </Chapter>
  );
}
