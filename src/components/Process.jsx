import React, { useRef } from 'react';
import { MessageSquare, ClipboardList, Code2, Rocket } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  { icon: MessageSquare, title: 'Discovery Call', desc: 'A focused call to understand your goals, users and technical constraints.' },
  { icon: ClipboardList, title: 'Scope & Estimate', desc: 'Clear milestones, architecture choices and a fixed quote or hourly estimate.' },
  { icon: Code2, title: 'Build & Demo', desc: 'Short iterative sprints with live demos so you can inspect and steer early.' },
  { icon: Rocket, title: 'Launch & Support', desc: 'Deployment, handover documentation and post-launch maintenance.' },
];

const promises = [
  'Clean, documented code you own',
  'Regular milestone demos',
  'Clear communication in English & Hindi',
  'Post-launch bug-fix support',
];

const Process = () => {
  const compRef = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();
    const fillLine = (axis) =>
      gsap.fromTo(
        '.process-line-fill',
        { [axis]: 0 },
        {
          [axis]: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.process-steps', start: 'top 80%', end: 'bottom 55%', scrub: 1 },
        }
      );
    mm.add('(min-width: 901px)', () => fillLine('scaleX'));
    mm.add('(max-width: 900px)', () => fillLine('scaleY'));
  }, { scope: compRef });

  return (
    <section id="process" className="section" ref={compRef}>
      <div className="section-header reveal-title-process">
        <h2 className="section-title">How We Work</h2>
        <p className="section-lead">
          A transparent engineering process — you always know what is shipping, when, and why.
        </p>
      </div>

      <div className="process-steps">
        <div className="process-line" aria-hidden="true">
          <div className="process-line-fill" />
        </div>
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="process-step">
              <div className="process-node">
                <Icon size={20} aria-hidden="true" />
                <span className="process-index tabular-nums">0{i + 1}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="process-promises">
        {promises.map((p) => (
          <span key={p} className="process-promise">
            <span className="status-dot" aria-hidden="true" /> {p}
          </span>
        ))}
      </div>

      <style>{`
        .process-steps {
          position: relative;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 28px;
        }
        .process-line {
          position: absolute;
          top: 28px;
          left: 28px;
          right: 28px;
          height: 2px;
          background: rgba(226, 232, 240, 0.08);
        }
        .process-line-fill {
          height: 100%;
          transform-origin: 0 50%;
          background: linear-gradient(90deg, var(--accent-emerald), var(--accent-cyan), var(--accent-amber));
        }
        .process-step {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .process-node {
          position: relative;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #0d121a;
          color: var(--accent-cyan);
          border: 1px solid rgba(34, 211, 238, 0.35);
          box-shadow: 0 0 0 6px var(--bg-color);
          transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .process-step:hover .process-node {
          color: #05130e;
          background: var(--accent-cyan);
          border-color: var(--accent-cyan);
          box-shadow: 0 0 0 6px var(--bg-color), 0 0 22px rgba(34, 211, 238, 0.35);
        }
        .process-index {
          position: absolute;
          top: -6px;
          right: -10px;
          font-family: var(--font-mono);
          font-size: 0.66rem;
          font-weight: 600;
          color: var(--accent-green);
          background: var(--bg-color);
          padding: 2px 5px;
          border-radius: 4px;
          border: 1px solid var(--card-border);
        }
        .process-step h3 {
          font-family: var(--font-heading);
          font-size: 1.18rem;
          font-weight: 700;
          margin-top: 6px;
          color: var(--text-primary);
        }
        .process-step p {
          color: var(--text-secondary);
          font-size: 0.94rem;
          line-height: 1.6;
        }
        .process-promises {
          margin-top: 3rem;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .process-promise {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.025);
          padding: 10px 16px;
          border-radius: 999px;
          font-size: 0.88rem;
          color: #cbd5e1;
        }
        @media (max-width: 900px) {
          .process-steps {
            grid-template-columns: 1fr;
            gap: 28px;
          }
          .process-line {
            top: 28px;
            bottom: 28px;
            left: 27px;
            right: auto;
            width: 2px;
            height: auto;
          }
          .process-line-fill {
            width: 100%;
            height: 100%;
            transform-origin: 50% 0;
          }
          .process-step {
            padding-left: 78px;
            min-height: 56px;
          }
          .process-node {
            position: absolute;
            left: 0;
            top: 0;
          }
          .process-step h3 {
            margin-top: 0;
          }
        }
      `}</style>
    </section>
  );
};

export default Process;
