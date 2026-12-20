import React, { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Briefcase, Calendar } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const experiences = [
  {
    role: 'Software Engineer Intern (Microservices)',
    company: 'Equal',
    date: 'July 2025 – Jan 2026',
    desc: 'Built scalable backend infrastructure including PII encryption with hashed lookups, database-backed semaphore concurrency control for consent creation that reduced database write failures by 15%, and centralized microservice logging pipelines.',
    techs: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Docker', 'Microservices'],
  },
  {
    role: 'Product Development Intern',
    company: '10XR',
    date: 'June 2024 – July 2024',
    desc: 'Developed a Ruby on Rails backend with 100+ REST APIs, implementing JWT authentication, Role-Based Access Control (RBAC), Kafka event messaging, and OpenCV pipelines, plus full GitHub Actions CI/CD automation.',
    techs: ['Ruby on Rails', 'Apache Kafka', 'OpenCV', 'PostgreSQL', 'CI/CD', 'GitHub Actions'],
  },
];

const Experience = () => {
  const compRef = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.exp-card-item', {
      y: 14,
      duration: 0.5,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.exp-grid', start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  return (
    <section id="experience" className="section" ref={compRef}>
      <div className="section-header reveal-title-exp">
        <h2 className="section-title">Industry Experience</h2>
        <p className="section-lead">
          Production engineering internships focused on distributed microservices, reliability, and high-volume APIs.
        </p>
      </div>

      <div className="exp-grid">
        {experiences.map((exp) => (
          <article key={exp.company} className="surface-panel exp-card-item" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Briefcase size={16} color="var(--accent-green)" aria-hidden="true" />
                  <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {exp.role}
                  </h3>
                </div>
                <div style={{ color: 'var(--accent-cyan)', fontWeight: 600, marginTop: '6px', fontSize: '0.95rem', fontFamily: 'var(--font-mono)' }}>
                  {exp.company}
                </div>
              </div>

              <div
                className="tabular-nums"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--card-border)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <Calendar size={12} color="var(--accent-amber)" aria-hidden="true" />
                <span>{exp.date}</span>
              </div>
            </div>

            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>
              {exp.desc}
            </p>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '8px' }}>
              {exp.techs.map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Experience;
