import React, { useRef } from 'react';
import { Terminal, Cpu, Award, GraduationCap, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ABOUT_PRACTICE_LINE, PROFILE_INFO } from '../data/profileData';

gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const compRef = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.about-bento-item', {
      y: 14,
      duration: 0.5,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.about-bento-grid', start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  return (
    <section id="about" className="section" ref={compRef}>
      <div className="section-header reveal-title-about">
        <h2 className="section-title">Engineering Background</h2>
        <p className="section-lead">
          {PROFILE_INFO.major} foundations paired with production backend, mobile, and 3D WebGL delivery.
        </p>
      </div>

      <div className="bento-grid about-bento-grid">
        {/* Terminal Profile (Left, span 2) */}
        <div className="surface-panel span-2 about-bento-item" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="terminal-window" style={{ flex: 1 }}>
            <div className="terminal-header">
              <div className="terminal-buttons" aria-hidden="true">
                <span className="terminal-btn term-red" />
                <span className="terminal-btn term-yellow" />
                <span className="terminal-btn term-green" />
              </div>
              <span className="terminal-title">gaurav@iitbhu-node:~</span>
              <Terminal size={14} color="var(--text-secondary)" aria-hidden="true" />
            </div>

            <div className="terminal-body">
              <div className="terminal-line">
                <span className="terminal-prompt">$</span> whoami
              </div>
              <div className="terminal-line" style={{ color: 'var(--accent-green)', marginBottom: '16px' }}>
                gaurav_kumar (CS&amp;E IDD Graduate, IIT BHU)
              </div>

              <div className="terminal-line">
                <span className="terminal-prompt">$</span> cat profile.json
              </div>
              <pre
                className="terminal-line"
                style={{
                  color: 'var(--text-secondary)',
                  whiteSpace: 'pre-wrap',
                  marginBottom: '16px',
                  fontFamily: 'inherit',
                  overflowWrap: 'anywhere',
                }}
              >
{`{
  "name": "${PROFILE_INFO.name}",
  "education": "${PROFILE_INFO.institution}",
  "degree": "${PROFILE_INFO.degree}",
  "major": "${PROFILE_INFO.major}",
  "status": "${PROFILE_INFO.graduationStatus}",
  "cpi": "${PROFILE_INFO.cpi} / ${PROFILE_INFO.cpiScale}",
  "focus": ["Scalable Systems", "Android & Games", "3D Simulations"]
}`}
              </pre>

              <div className="terminal-line">
                <span className="terminal-prompt">$</span> grep -i "focus" about.txt
              </div>
              <div className="terminal-line" style={{ color: 'var(--text-primary)' }}>
                &ldquo;Solving intricate backend complexities and crafting interactive, latency-critical applications.&rdquo;
              </div>
            </div>
          </div>
        </div>

        {/* Academics Highlight */}
        <div className="surface-panel about-bento-item" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-green)', marginBottom: '14px' }}>
              <GraduationCap size={20} aria-hidden="true" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', fontWeight: 600 }}>ACADEMICS</span>
            </div>
            <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-heading)', marginBottom: '12px', fontWeight: 700 }}>
              {PROFILE_INFO.shortInstitution}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65 }}>
              {PROFILE_INFO.graduationStatus} with an {PROFILE_INFO.degree} in {PROFILE_INFO.major}, grounded in systems engineering, distributed architectures, and algorithms.
            </p>
          </div>
          <dl
            className="tabular-nums"
            style={{
              borderTop: '1px solid var(--card-border)',
              paddingTop: '16px',
              marginTop: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div>
              <dd style={{ fontSize: '1.45rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)' }}>
                {PROFILE_INFO.cpi}
              </dd>
              <dt style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>CPI / CGPA</dt>
            </div>
            <div>
              <dd style={{ fontSize: '1.45rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)' }}>IDD</dd>
              <dt style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>B.TECH + M.TECH</dt>
            </div>
            <div>
              <dd style={{ fontSize: '1.45rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--accent-green)' }}>
                {PROFILE_INFO.graduationYear}
              </dd>
              <dt style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>GRADUATED</dt>
            </div>
          </dl>
        </div>

        {/* Systems Philosophy */}
        <div className="surface-panel span-2 about-bento-item" style={{ display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-cyan)', marginBottom: '10px' }}>
              <Cpu size={20} aria-hidden="true" />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', fontWeight: 600 }}>ENGINEERING APPROACH</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem', lineHeight: 1.7 }}>
              I specialize in high-throughput backend services, custom network &amp; storage protocols, native Android apps, and interactive 3D visualizations. {ABOUT_PRACTICE_LINE}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['SYSTEMS ENGINEER', 'COMPETITIVE PROGRAMMER', 'BACKEND ARCHITECT', '3D & WEBGL'].map((tag) => (
              <span key={tag} className="tech-tag">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Core Competencies */}
        <div className="surface-panel about-bento-item" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--accent-amber)' }}>
            <Award size={20} aria-hidden="true" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', fontWeight: 600 }}>CORE COMPETENCIES</span>
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              'Algorithms & Complexity Optimization',
              'Scalable Microservices & Concurrency',
              'Native Android & Offline AI',
              'CI/CD & Observability Pipelines',
              'Interactive 3D Simulations & WebGL',
            ].map((comp) => (
              <li key={comp} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.95rem' }}>
                <ChevronRight size={16} color="var(--accent-green)" aria-hidden="true" />
                <span style={{ color: 'var(--text-primary)' }}>{comp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default About;
