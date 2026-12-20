import React, { useRef } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { services } from './servicesData';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const requestService = (title) => {
  window.dispatchEvent(new CustomEvent('select-service', { detail: title }));
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
};

const Services = () => {
  const compRef = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.service-card', {
      y: 14,
      duration: 0.5,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.services-grid', start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  return (
    <section id="services" className="section" ref={compRef}>
      <div className="section-header reveal-title-services">
        <h2 className="section-title">What I Build</h2>
        <p className="section-lead">
          From an interactive 3D prototype to a production backend — choose what you need and I&apos;ll reply with a clear scope and estimate.
        </p>
      </div>

      <div className="services-grid">
        {services.map((s) => {
          const Icon = s.icon;
          return (
            <article key={s.id} className="surface-panel service-card">
              <div className="service-icon" style={{ color: s.color, borderColor: s.color }}>
                <Icon size={22} aria-hidden="true" />
              </div>
              <h3 className="service-title">{s.title}</h3>
              <p className="service-pitch">{s.pitch}</p>
              <ul className="service-points">
                {s.points.map((p) => (
                  <li key={p}>
                    <Check size={14} color="var(--accent-green)" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="service-footer">
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {s.stack.map((t) => (
                    <span key={t} className="tech-tag">
                      {t}
                    </span>
                  ))}
                </div>
                <button type="button" className="service-cta" onClick={() => requestService(s.title)}>
                  Request scope <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <style>{`
        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
          gap: 20px;
        }
        .service-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .service-icon {
          width: 46px;
          height: 46px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid;
          background: rgba(255, 255, 255, 0.025);
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .service-card:hover .service-icon {
          transform: scale(1.06);
        }
        .service-title {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .service-pitch {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.6;
        }
        .service-points {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 0.9rem;
          color: #cbd5e1;
        }
        .service-points li {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .service-footer {
          margin-top: auto;
          padding-top: 16px;
          border-top: 1px solid var(--card-border);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .service-cta {
          background: none;
          border: none;
          color: var(--accent-cyan);
          cursor: pointer;
          font-family: var(--font-heading);
          font-size: 0.88rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 44px;
          padding: 4px 2px;
          touch-action: manipulation;
          transition: gap 0.2s ease, color 0.2s ease;
        }
        .service-cta:hover {
          gap: 10px;
          color: var(--accent-green);
        }
        @media (max-width: 480px) {
          .services-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
};

export default Services;
