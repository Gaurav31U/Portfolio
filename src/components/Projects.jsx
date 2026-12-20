import React, { Suspense, lazy, useRef, useState, useEffect, useMemo } from 'react';
import { ExternalLink, Atom, GitBranch, X, ArrowUpRight, Layers, Lock } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { projects } from './projectsData';
const AbyssLogicLab = lazy(() => import('./AbyssLogicLab'));

gsap.registerPlugin(ScrollTrigger);

const filters = [
  { id: 'all', label: 'All Work' },
  { id: 'android', label: 'Android' },
  { id: 'web', label: 'Web' },
  { id: 'backend', label: 'Backend' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'games', label: 'Games' },
  { id: '3d', label: '3D / WebGL' },
  { id: 'systems', label: 'Systems' },
];

const linkLabel = (link) =>
  link.includes('play.google.com')
    ? 'Play Store'
    : link.includes('amazonaws.com')
    ? 'Live Demo'
    : 'View Source';

const isLive = (link) => Boolean(link) && (link.includes('play.google.com') || link.includes('amazonaws.com'));

const ProjectModal = ({ project, onClose, onLaunchLab }) => {
  const closeRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const Icon = project.icon;
  return (
    <div className="proj-modal-backdrop" onClick={onClose}>
      <div
        className="proj-modal surface-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="proj-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="proj-modal-close" onClick={onClose} aria-label="Close case study">
          <X size={20} aria-hidden="true" />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px', paddingRight: '48px' }}>
          <div className="proj-icon">{Icon && <Icon size={22} aria-hidden="true" />}</div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-green)' }}>
              CASE STUDY
            </div>
            <h3 id="proj-modal-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', fontWeight: 700, lineHeight: 1.2 }}>
              {project.title}
            </h3>
          </div>
        </div>

        <p style={{ color: '#e2e8f0', fontSize: '1.02rem', margin: '8px 0 18px', lineHeight: 1.6 }}>
          {project.summary}
        </p>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '22px' }}>
          {project.tag.split('/').map((t) => (
            <span key={t} className="tech-tag">
              {t.trim()}
            </span>
          ))}
        </div>

        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '10px', letterSpacing: '0.06em' }}>
          IMPLEMENTATION DETAILS
        </div>
        <ul className="proj-modal-list">
          {project.desc.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}>
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer" className="btn-action primary">
              <ExternalLink size={16} aria-hidden="true" /> {linkLabel(project.link)}
            </a>
          )}
          {project.title.includes('ABYSS') && (
            <button type="button" onClick={onLaunchLab} className="btn-action">
              <Atom size={16} aria-hidden="true" /> Launch 3D Lab
            </button>
          )}
          <a href="#contact" onClick={onClose} className="btn-action">
            Build Something Similar
          </a>
        </div>
      </div>
    </div>
  );
};

const Projects = () => {
  const [labOpen, setLabOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const compRef = useRef(null);
  const gridRef = useRef(null);
  const firstRender = useRef(true);

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category.includes(filter))),
    [filter]
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        filters.map((f) => [
          f.id,
          f.id === 'all' ? projects.length : projects.filter((p) => p.category.includes(f.id)).length,
        ])
      ),
    []
  );

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.project-card-anim', {
      y: 14,
      duration: 0.45,
      stagger: 0.04,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: gridRef.current, start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!gridRef.current) return;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from(gridRef.current.children, {
        y: 10,
        duration: 0.3,
        stagger: 0.025,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }
    ScrollTrigger.refresh();
  }, [filter]);

  return (
    <section id="projects" className="section" ref={compRef}>
      <div className="section-header reveal-title-projects" style={{ marginBottom: '2.2rem' }}>
        <h2 className="section-title">Selected Work</h2>
        <p className="section-lead">
          Live Play Store releases, interactive 3D labs, games, and systems written from scratch. Open any case study to inspect implementation details.
        </p>
      </div>

      <div className="proj-filters" role="tablist" aria-label="Filter projects by domain">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={`chip tabular-nums ${filter === f.id ? 'active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label} <span className="chip-count">{counts[f.id]}</span>
          </button>
        ))}
      </div>

      <div className="proj-grid" ref={gridRef}>
        {visible.map((proj) => {
          const Icon = proj.icon;
          return (
            <article key={proj.title} className="surface-panel project-card-anim proj-card">
              <div className="proj-card-top">
                <div className="proj-icon">{Icon && <Icon size={20} aria-hidden="true" />}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {isLive(proj.link) && (
                    <span className="proj-live">
                      <span className="status-dot" aria-hidden="true" /> LIVE
                    </span>
                  )}
                  <span className="proj-branch">
                    <GitBranch size={12} color="var(--accent-amber)" aria-hidden="true" /> {proj.branch}
                  </span>
                </div>
              </div>

              <h3 className="proj-title">{proj.title}</h3>
              <p className="proj-summary">{proj.summary}</p>

              <div className="proj-tags">
                {proj.tag.split('/').map((t) => (
                  <span key={t} className="tech-tag">
                    {t.trim()}
                  </span>
                ))}
              </div>

              <div className="proj-card-footer">
                <button
                  type="button"
                  className="proj-open"
                  onClick={() => setSelected(proj)}
                >
                  <Layers size={14} aria-hidden="true" /> Read case study
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {proj.title.includes('ABYSS') && (
                    <button
                      type="button"
                      className="proj-link"
                      onClick={() => setLabOpen(true)}
                    >
                      <Atom size={13} aria-hidden="true" /> 3D Lab
                    </button>
                  )}
                  {proj.link ? (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proj-link"
                    >
                      {linkLabel(proj.link)} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="proj-link muted">
                      <Lock size={12} aria-hidden="true" /> Private repo
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <style>{`
        .proj-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 2rem;
        }
        .chip-count {
          opacity: 0.72;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          margin-left: 4px;
        }
        .proj-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 20px;
        }
        .proj-card {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-height: 310px;
        }
        .proj-card:hover {
          transform: translateY(-2px);
        }
        .proj-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
        }
        .proj-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--accent-cyan);
          border: 1px solid rgba(34, 211, 238, 0.28);
          background: rgba(34, 211, 238, 0.06);
        }
        .proj-live {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--accent-green);
          border: 1px solid rgba(52, 211, 153, 0.28);
          background: rgba(16, 185, 129, 0.08);
          padding: 3px 9px;
          border-radius: 999px;
        }
        .proj-branch {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
        }
        .proj-title {
          font-family: var(--font-heading);
          font-size: 1.35rem;
          font-weight: 700;
          line-height: 1.25;
          color: var(--text-primary);
        }
        .proj-summary {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.6;
        }
        .proj-tags {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .proj-card-footer {
          margin-top: auto;
          padding-top: 14px;
          border-top: 1px solid var(--card-border);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .proj-open {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 40px;
          padding: 6px 2px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 0.86rem;
          color: var(--accent-cyan);
          font-family: var(--font-heading);
          font-weight: 600;
          touch-action: manipulation;
          transition: color 0.2s ease;
        }
        .proj-open:hover {
          color: var(--accent-green);
        }
        .proj-link {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 38px;
          text-decoration: none;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: var(--text-secondary);
          padding: 6px 11px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid var(--card-border);
          cursor: pointer;
          touch-action: manipulation;
          transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
        }
        .proj-link:hover {
          color: var(--text-primary);
          border-color: var(--accent-green);
          background: rgba(16, 185, 129, 0.08);
        }
        .proj-link.muted {
          cursor: default;
        }
        .proj-link.muted:hover {
          color: var(--text-secondary);
          border-color: var(--card-border);
          background: rgba(255, 255, 255, 0.025);
        }

        .proj-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 3000;
          background: rgba(4, 6, 10, 0.8);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          overscroll-behavior: contain;
        }
        .proj-modal {
          width: 100%;
          max-width: 760px;
          max-height: 88vh;
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 36px !important;
          background: #0d121a !important;
        }
        .proj-modal-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--card-border);
          color: var(--text-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          touch-action: manipulation;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .proj-modal-close:hover {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.1);
        }
        .proj-modal-list {
          color: #cbd5e1;
          line-height: 1.65;
          font-size: 0.95rem;
          padding-left: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .proj-modal-list li::marker {
          color: var(--accent-green);
        }
        @media (max-width: 480px) {
          .proj-grid {
            grid-template-columns: 1fr;
          }
          .proj-modal {
            padding: 24px 18px !important;
          }
        }
      `}</style>

      {selected && (
        <ProjectModal
          project={selected}
          onClose={() => setSelected(null)}
          onLaunchLab={() => {
            setSelected(null);
            setLabOpen(true);
          }}
        />
      )}
      {labOpen && (
        <Suspense fallback={null}>
          <AbyssLogicLab onClose={() => setLabOpen(false)} />
        </Suspense>
      )}
    </section>
  );
};

export default Projects;
