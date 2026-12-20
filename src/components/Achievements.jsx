import React, { useRef } from 'react';
import { Target, Trophy, Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const achievements = [
  {
    metric: '1775',
    title: 'Codeforces Expert',
    desc: 'Peak competitive programming rating achieved across rated contests.',
    icon: Trophy,
    color: 'var(--accent-green)',
  },
  {
    metric: '#81',
    title: 'Global Contest Rank',
    desc: 'Rank 81 in Codeforces Round 1077 (Div. 2) among thousands of contestants.',
    icon: Star,
    color: 'var(--accent-cyan)',
  },
  {
    metric: '2000+',
    title: 'Algorithmic Problems',
    desc: 'Solved 1,700+ problems on LeetCode and competitive judges with optimal complexity.',
    icon: Target,
    color: 'var(--accent-amber)',
  },
];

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
        {achievements.map((ach) => {
          const Icon = ach.icon;
          return (
            <div
              key={ach.title}
              className="surface-panel ach-metric-card"
              style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '14px', justifyContent: 'space-between' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon size={17} color={ach.color} aria-hidden="true" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {ach.title}
                </span>
              </div>

              <div
                className="ach-count tabular-nums"
                data-value={ach.metric}
                style={{
                  fontSize: 'clamp(2.6rem, 4vw, 3.6rem)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 800,
                  color: 'var(--text-primary)',
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                }}
              >
                {ach.metric}
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                {ach.desc}
              </p>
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
