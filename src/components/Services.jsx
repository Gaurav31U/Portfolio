import React, { useRef, useState } from 'react';
import { ArrowRight, Check, Layers, X } from 'lucide-react';
import { clientGoals, getServiceById, services } from './servicesData';
import { getProjectById } from './projectsData';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const Services = ({ onRequestService, onOpenProject }) => {
  const compRef = useRef(null);
  const [selectedGoalId, setSelectedGoalId] = useState(null);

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

  const selectedGoal = clientGoals.find((g) => g.id === selectedGoalId) ?? null;
  const matchedService = selectedGoal ? getServiceById(selectedGoal.serviceId) : null;
  const matchedProject = selectedGoal ? getProjectById(selectedGoal.projectId) : null;
  const hasValidMatch = Boolean(selectedGoal && matchedService && matchedProject);

  const handleRequestScope = (serviceTitle) => {
    if (onRequestService) {
      onRequestService(serviceTitle);
    } else {
      window.dispatchEvent(new CustomEvent('select-service', { detail: serviceTitle }));
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="services" className="section" ref={compRef}>
      <div className="section-header reveal-title-services">
        <h2 className="section-title">What I Build</h2>
        <p className="section-lead">
          From an interactive 3D prototype to a production backend — choose what you need and I&apos;ll reply with a clear scope and estimate.
        </p>
      </div>

      {/* PF-18: Client goal selector above service cards */}
      <div className="services-goal-bar surface-panel">
        <div className="services-goal-top">
          <span className="services-goal-label">What are you building?</span>
          <div className="services-goal-options" role="group" aria-label="What are you building?">
            {clientGoals.map((goal) => {
              const active = selectedGoalId === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  className={`chip ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setSelectedGoalId((prev) => (prev === goal.id ? null : goal.id))}
                >
                  {goal.label}
                </button>
              );
            })}
            {selectedGoalId && (
              <button
                type="button"
                className="goal-clear-btn"
                onClick={() => setSelectedGoalId(null)}
              >
                <X size={14} aria-hidden="true" /> Clear
              </button>
            )}
          </div>
        </div>

        {hasValidMatch && (
          <div className="services-goal-match" role="status" aria-live="polite">
            <div className="goal-match-copy">
              <span className="goal-match-tag">MATCHING SERVICE · {matchedService.title}</span>
              <p>{selectedGoal.note}</p>
            </div>
            <button
              type="button"
              className="btn-action"
              onClick={(e) => onOpenProject?.(matchedProject.id, e.currentTarget)}
            >
              <Layers size={15} aria-hidden="true" />
              <span>See {matchedProject.shortTitle || matchedProject.title} example</span>
            </button>
          </div>
        )}
      </div>

      <div className="services-grid">
        {services.map((s) => {
          const Icon = s.icon;
          const isMatched = hasValidMatch && matchedService.id === s.id;
          return (
            <article
              key={s.id}
              className={`surface-panel service-card ${isMatched ? 'service-card-matched' : ''}`}
            >
              <div className="service-card-head">
                <div className="service-icon" style={{ color: s.color, borderColor: s.color }}>
                  <Icon size={22} aria-hidden="true" />
                </div>
                {isMatched && <span className="service-match-badge">Matches your goal</span>}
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

              {isMatched && matchedProject && (
                <div className="service-inline-example">
                  <span className="service-example-label">Real example: {matchedProject.shortTitle || matchedProject.title}</span>
                  <button
                    type="button"
                    className="service-example-btn"
                    onClick={(e) => onOpenProject?.(matchedProject.id, e.currentTarget)}
                  >
                    Inspect {matchedProject.shortTitle || matchedProject.title} case
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="service-footer">
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {s.stack.map((t) => (
                    <span key={t} className="tech-tag">
                      {t}
                    </span>
                  ))}
                </div>
                <button type="button" className="service-cta" onClick={() => handleRequestScope(s.title)}>
                  Request scope <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <style>{`
        .services-goal-bar {
          margin-bottom: 24px;
          padding: 18px 22px !important;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .services-goal-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        .services-goal-label {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .services-goal-options {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }
        .goal-clear-btn {
          min-height: 44px;
          padding: 8px 12px;
          border-radius: 999px;
          border: 1px solid var(--card-border);
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.78rem;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
          touch-action: manipulation;
        }
        .goal-clear-btn:hover {
          color: var(--text-primary);
          border-color: var(--accent-cyan);
        }
        .services-goal-match {
          padding-top: 12px;
          border-top: 1px solid var(--card-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }
        .goal-match-copy {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
          max-width: 62ch;
        }
        .goal-match-tag {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--accent-green);
        }
        .goal-match-copy p {
          font-size: 0.9rem;
          color: #cbd5e1;
          line-height: 1.5;
        }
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
        .service-card-matched {
          border-color: rgba(34, 211, 238, 0.55) !important;
          box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.25), 0 18px 40px -18px rgba(0, 0, 0, 0.8);
        }
        .service-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .service-match-badge {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          color: #05130e;
          background: var(--accent-cyan);
          padding: 4px 10px;
          border-radius: 999px;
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
        .service-inline-example {
          border: 1px solid rgba(34, 211, 238, 0.28);
          background: rgba(34, 211, 238, 0.06);
          border-radius: 10px;
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .service-example-label {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--accent-cyan);
        }
        .service-example-btn {
          background: none;
          border: none;
          padding: 4px 0;
          min-height: 44px;
          color: var(--text-primary);
          font-family: var(--font-heading);
          font-size: 0.88rem;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          text-align: left;
          touch-action: manipulation;
        }
        .service-example-btn:hover {
          color: var(--accent-green);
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
          .services-goal-bar {
            padding: 16px !important;
          }
        }
      `}</style>
    </section>
  );
};

export default Services;
