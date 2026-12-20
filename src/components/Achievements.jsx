import React, { useRef } from 'react';
import { Target, Trophy, Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MILESTONES } from '../data/profileData';

gsap.registerPlugin(ScrollTrigger);

const ICON_BY_KEY = {
  trophy: Trophy,
  star: Star,
  target: Target,
};

const Achievements = () => {
  const compRef = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.ach-metric-card', {
      y: 14,
      duration: 0.5,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.ach-grid', start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  return (
    <section id="achievements" className="section" ref={compRef}>
      <div className="section-header reveal-title-ach">
        <h2 className="section-title">Competitive Programming &amp; Milestones</h2>
        <p className="section-lead">
          Algorithmic speed and problem-solving rigor tested in global rated competitions.
        </p>
      </div>

      <div className="ach-grid">
        {MILESTONES.map((ach) => {
          const Icon = ICON_BY_KEY[ach.iconKey] || Target;
          return (
            <div
              key={ach.id}
              className="surface-panel ach-metric-card"
              style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '14px', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon size={17} color={ach.accentColor} aria-hidden="true" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {ach.title}
                </span>
              </div>

              <div
                className="ach-count tabular-nums"
                data-value={ach.metric}
                style={{
                  fontSize: 'clamp(2.1rem, 3.6vw, 3.1rem)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 800,
                  color: 'var(--text-primary)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.03em',
                }}
              >
                {ach.metric}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  {ach.desc}
                </p>
                {ach.sourceNote && (
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {ach.sourceNote}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .ach-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }
      `}</style>
    </section>
  );
};

export default Achievements;
