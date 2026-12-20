import React, { Suspense, lazy, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Code, Server, Layout, Database } from 'lucide-react';
import CanvasBoundary from './CanvasBoundary';

const TechGraph = lazy(() => import('./TechGraph'));

gsap.registerPlugin(ScrollTrigger);

const skillGroups = [
  {
    title: 'Languages',
    icon: Code,
    color: 'var(--accent-green)',
    skills: ['C++', 'JavaScript', 'Python', 'Java', 'Kotlin', 'Ruby'],
  },
  {
    title: 'Backend & Systems',
    icon: Server,
    color: 'var(--accent-cyan)',
    skills: ['Node.js', 'Spring Boot', 'Django', 'Ruby on Rails', 'Apache Kafka', 'Redis'],
  },
  {
    title: 'Frontend & 3D WebGL',
    icon: Layout,
    color: 'var(--accent-amber)',
    skills: ['React', 'Three.js', 'React Three Fiber', 'GSAP', 'WebGL', 'HTML / CSS'],
  },
  {
    title: 'Data & Infrastructure',
    icon: Database,
    color: 'var(--accent-green)',
    skills: ['MySQL', 'PostgreSQL', 'Firebase', 'Docker', 'AWS EC2', 'Git / GitHub Actions'],
  },
];

const Skills = ({ onOpenProject }) => {
  const compRef = useRef(null);
  const [graphRetryKey, setGraphRetryKey] = useState(0);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.skills-group-card', {
      y: 14,
      duration: 0.5,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.skills-grid', start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  return (
    <section id="skills" className="section" ref={compRef}>
      <div className="section-header reveal-title-skills">
        <h2 className="section-title">Architecture &amp; Stack Topology</h2>
        <p className="section-lead">
          Explore the interactive map linking technologies to portfolio builds and internships, or browse capabilities by layer.
        </p>
      </div>

      <CanvasBoundary
        resetKey={graphRetryKey}
        onRetry={() => setGraphRetryKey((k) => k + 1)}
        fallback={({ onRetry }) => (
          <div className="surface-panel" style={{ marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Could not load the interactive topology view. Core capability layers remain available below.
            </p>
            <div>
              <button type="button" className="btn-action" onClick={onRetry}>
                Retry topology
              </button>
            </div>
          </div>
        )}
      >
        <Suspense
          fallback={
            <div
              className="surface-panel"
              style={{
                height: '540px',
                marginBottom: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
              }}
            >
              Loading topology…
            </div>
          }
        >
          <TechGraph key={graphRetryKey} onOpenProject={onOpenProject} />
        </Suspense>
      </CanvasBoundary>

      <div className="skills-grid">
        {skillGroups.map((group) => {
          const Icon = group.icon;
          return (
            <div key={group.title} className="surface-panel skills-group-card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon size={18} color={group.color} aria-hidden="true" />
                <h3 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {group.title}
                </h3>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {group.skills.map((skill) => (
                  <span key={skill} className="skill-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }
        .skill-pill {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          padding: 7px 13px;
          border-radius: 6px;
          font-size: 0.85rem;
          color: #e2e8f0;
          font-family: var(--font-main);
          font-weight: 500;
        }
      `}</style>
    </section>
  );
};

export default Skills;
