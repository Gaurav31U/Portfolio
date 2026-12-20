import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ExternalLink,
  Atom,
  GitBranch,
  X,
  ArrowUpRight,
  Layers,
  Lock,
  Link2,
  Check,
  LayoutGrid,
  List,
  Compass,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ACCESS_FILTER_OPTIONS,
  PROJECT_DOMAIN_FILTERS,
  getProjectAccessMeta,
  projects,
} from './projectsData';
import { buildAbsolutePortfolioUrl, projectMatchesFilters } from '../utils/portfolioUrl';
import ModalDialog from './ModalDialog';
import CurveCrafterConcept from './CurveCrafterConcept';

gsap.registerPlugin(ScrollTrigger);

export const ProjectModal = ({
  project,
  filter,
  accessFilter,
  openerRef,
  shouldRestoreFocus,
  onClose,
  onLaunchLab,
  onBuildSimilar,
}) => {
  const closeRef = useRef(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState('');
  const fallbackInputRef = useRef(null);

  const Icon = project.icon;
  const access = getProjectAccessMeta(project);

  const handleCopyCaseLink = async () => {
    const matchesCurrentFilters = projectMatchesFilters(project, filter, accessFilter);
    const shareUrl = buildAbsolutePortfolioUrl({
      work: matchesCurrentFilters ? filter : 'all',
      access: matchesCurrentFilters ? accessFilter : 'all',
      caseId: project.id,
      hash: '#projects',
    });
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFallbackUrl('');
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      setLinkCopied(false);
      setFallbackUrl(shareUrl);
      requestAnimationFrame(() => {
        fallbackInputRef.current?.focus();
        fallbackInputRef.current?.select();
      });
    }
  };

  return (
    <ModalDialog
      onClose={onClose}
      labelledBy="proj-modal-title"
      initialFocusRef={closeRef}
      openerRef={openerRef}
      shouldRestoreFocus={shouldRestoreFocus}
    >
      <div className="proj-modal surface-panel">
        <div className="proj-modal-sticky-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
            <div className="proj-icon">{Icon && <Icon size={22} aria-hidden="true" />}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-green)' }}>
                CASE STUDY · {access.badge.toUpperCase()}
              </div>
              <h3
                id="proj-modal-title"
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)',
                  fontWeight: 700,
                  lineHeight: 1.2,
                }}
              >
                {project.title}
              </h3>
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            className="proj-modal-close"
            onClick={onClose}
            aria-label="Close case study"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <p style={{ color: '#e2e8f0', fontSize: '1.02rem', margin: '10px 0 16px', lineHeight: 1.6 }}>
          {project.summary}
        </p>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {project.tag.split('/').map((t) => (
            <span key={t} className="tech-tag">
              {t.trim()}
            </span>
          ))}
        </div>

        {/* PF-06: CurveCrafter interactive SVG concept */}
        {project.interactiveConcept === 'curvecrafter-road' && <CurveCrafterConcept />}

        {/* PF-08: Pilot Problem / Decision / Evidence story layout for selected projects */}
        {project.story ? (
          <div className="story-layout">
            <div className="story-block">
              <span className="story-kicker">PROBLEM</span>
              <p className="story-problem">{project.story.problem}</p>
            </div>

            <div className="story-block story-block-decision">
              <span className="story-kicker">ENGINEERING DECISION</span>
              <p className="story-decision">{project.story.decision}</p>
            </div>

            {project.story.diagramSteps && (
              <div className="story-diagram-wrap">
                <span className="story-kicker">LESSON DELIVERY FLOW</span>
                <ol className="story-diagram">
                  {project.story.diagramSteps.map((step, idx) => (
                    <li
                      key={step.title}
                      className={`story-diagram-step ${step.highlight === 'cache' ? 'cache-step' : ''}`}
                    >
                      <span className="story-step-index tabular-nums">0{idx + 1}</span>
                      <div className="story-step-text">
                        <strong>
                          {step.title}
                          {step.highlight === 'cache' && (
                            <span className="story-cache-badge">LOCAL CACHE</span>
                          )}
                        </strong>
                        <span>{step.detail}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="story-block">
              <span className="story-kicker">EVIDENCE &amp; SCOPE</span>
              <p className="story-evidence">{project.story.evidence}</p>
            </div>

            <details className="proj-details-disclosure">
              <summary>Implementation details ({project.desc.length})</summary>
              <ul className="proj-modal-list" style={{ marginTop: '12px' }}>
                {project.desc.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </details>
          </div>
        ) : (
          <>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                color: 'var(--text-secondary)',
                marginBottom: '10px',
                letterSpacing: '0.06em',
              }}
            >
              IMPLEMENTATION DETAILS
            </div>
            <ul className="proj-modal-list">
              {project.desc.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </>
        )}

        <div className="proj-modal-actions">
          {access.url ? (
            <a href={access.url} target="_blank" rel="noopener noreferrer" className="btn-action primary">
              <ExternalLink size={16} aria-hidden="true" /> {access.label}
            </a>
          ) : (
            <span className="proj-private-note">
              <Lock size={14} aria-hidden="true" /> Private repository
            </span>
          )}

          {project.id === 'abyss' && (
            <>
              <button
                type="button"
                onClick={() => onLaunchLab?.({ initialTab: 'wave', challengeMode: false })}
                className="btn-action"
              >
                <Atom size={16} aria-hidden="true" /> Launch 3D Lab
              </button>
              <button
                type="button"
                onClick={() => onLaunchLab?.({ initialTab: 'montecarlo', challengeMode: true })}
                className="btn-action"
              >
                <Compass size={16} aria-hidden="true" /> Estimate π
              </button>
            </>
          )}

          <button type="button" onClick={handleCopyCaseLink} className="btn-action">
            {linkCopied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
            <span>{linkCopied ? 'Case link copied' : 'Copy case link'}</span>
          </button>

          <button
            type="button"
            onClick={() => onBuildSimilar?.(project.id)}
            className="btn-action"
          >
            Build Something Similar
          </button>
        </div>

        {fallbackUrl && (
          <div className="proj-copy-fallback">
            <label htmlFor="proj-share-url-input">Copy case URL manually:</label>
            <input
              ref={fallbackInputRef}
              id="proj-share-url-input"
              type="text"
              readOnly
              value={fallbackUrl}
              onFocus={(e) => e.target.select()}
            />
          </div>
        )}
      </div>
    </ModalDialog>
  );
};

const Projects = ({
  filter,
  accessFilter,
  onFilterChange,
  onAccessChange,
  onOpenProject,
  onLaunchLab,
}) => {
  const [manualLayout, setManualLayout] = useState(null);
  const [isSmallScreen, setIsSmallScreen] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 599px)').matches : false
  );

  const compRef = useRef(null);
  const gridRef = useRef(null);
  const clearAccessBtnRef = useRef(null);
  const accessSelectRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 599px)');
    const sync = (e) => setIsSmallScreen(e.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const viewMode = manualLayout || (isSmallScreen ? 'list' : 'cards');

  const visible = useMemo(
    () => projects.filter((p) => projectMatchesFilters(p, filter, accessFilter)),
    [filter, accessFilter]
  );

  const counts = useMemo(
    () =>
      Object.fromEntries(
        PROJECT_DOMAIN_FILTERS.map((f) => [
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
    if (!gridRef.current || !gridRef.current.children.length) {
      ScrollTrigger.refresh();
      return;
    }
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
  }, [filter, accessFilter, viewMode]);

  const activeDomainLabel =
    PROJECT_DOMAIN_FILTERS.find((f) => f.id === filter)?.label || 'All Work';
  const activeAccessLabel =
    ACCESS_FILTER_OPTIONS.find((a) => a.id === accessFilter)?.label || 'Any access';

  return (
    <section id="projects" className="section" ref={compRef}>
      <div className="section-header reveal-title-projects" style={{ marginBottom: '2rem' }}>
        <h2 className="section-title">Selected Work</h2>
        <p className="section-lead">
          Play Store builds, interactive 3D labs, games, and systems written from scratch. Open any case study to inspect implementation details.
        </p>
      </div>

      {/* PF-09: Ordinary pressed filter buttons instead of incomplete tabs */}
      <div className="proj-controls-stack">
        <div className="proj-filters" role="group" aria-label="Filter projects by domain">
          {PROJECT_DOMAIN_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              className={`chip tabular-nums ${filter === f.id ? 'active' : ''}`}
              onClick={() => onFilterChange(f.id)}
            >
              {f.label} <span className="chip-count">{counts[f.id]}</span>
            </button>
          ))}
        </div>

        {/* PF-03 + PF-09: Access filter + single live count + List/Cards view toggle */}
        <div className="proj-subcontrols">
          <div className="proj-access-wrap">
            <label htmlFor="proj-access-select" className="proj-access-label">
              Access
            </label>
            <select
              ref={accessSelectRef}
              id="proj-access-select"
              className="proj-access-select"
              value={accessFilter}
              onChange={(e) => onAccessChange(e.target.value)}
            >
              {ACCESS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="proj-meta-and-view">
            <span className="proj-live-count tabular-nums" role="status" aria-live="polite">
              {visible.length} of {projects.length} {visible.length === 1 ? 'project' : 'projects'}
              {filter !== 'all' ? ` · ${activeDomainLabel}` : ''}
              {accessFilter !== 'all' ? ` · ${activeAccessLabel}` : ''}
            </span>

            <div className="proj-view-toggle" role="group" aria-label="Project layout">
              <button
                type="button"
                className={`proj-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                aria-pressed={viewMode === 'list'}
                onClick={() => setManualLayout('list')}
              >
                <List size={14} aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                className={`proj-view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                aria-pressed={viewMode === 'cards'}
                onClick={() => setManualLayout('cards')}
              >
                <LayoutGrid size={14} aria-hidden="true" />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="surface-panel proj-empty-state">
          <p>
            No {activeDomainLabel === 'All Work' ? '' : `${activeDomainLabel} `}projects match{' '}
            <strong>{activeAccessLabel}</strong>.
          </p>
          {accessFilter !== 'all' && (
            <button
              ref={clearAccessBtnRef}
              type="button"
              className="btn-action primary"
              onClick={() => {
                onAccessChange('all');
                requestAnimationFrame(() => accessSelectRef.current?.focus());
              }}
            >
              Clear access filter
            </button>
          )}
        </div>
      ) : viewMode === 'list' ? (
        <div className="proj-list" ref={gridRef}>
          {visible.map((proj) => {
            const access = getProjectAccessMeta(proj);
            return (
              <article key={proj.id} className="surface-panel project-card-anim proj-list-row">
                <div className="proj-list-main">
                  <div className="proj-list-title-row">
                    <h3 className="proj-list-title">{proj.title}</h3>
                    {access.isPublicHighlight && (
                      <span className="proj-live">{access.badge}</span>
                    )}
                  </div>
                  <p className="proj-list-cap">{proj.shortCapability || proj.summary}</p>
                </div>

                <div className="proj-list-actions">
                  {proj.id === 'abyss' && (
                    <button
                      type="button"
                      className="proj-link"
                      onClick={(e) =>
                        onLaunchLab?.({ initialTab: 'wave', challengeMode: false }, e.currentTarget)
                      }
                    >
                      <Atom size={14} aria-hidden="true" /> 3D Lab
                    </button>
                  )}
                  {access.url ? (
                    <a
                      href={access.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proj-link"
                    >
                      {access.label} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="proj-link muted">
                      <Lock size={12} aria-hidden="true" /> Private repo
                    </span>
                  )}
                  <button
                    type="button"
                    className="proj-open proj-list-case-btn"
                    onClick={(e) => onOpenProject(proj.id, e.currentTarget)}
                  >
                    <Layers size={14} aria-hidden="true" /> Read case study
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="proj-grid" ref={gridRef}>
          {visible.map((proj) => {
            const Icon = proj.icon;
            const access = getProjectAccessMeta(proj);
            return (
              <article key={proj.id} className="surface-panel project-card-anim proj-card">
                <div className="proj-card-top">
                  <div className="proj-icon">{Icon && <Icon size={20} aria-hidden="true" />}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {access.isPublicHighlight && (
                      <span className="proj-live">{access.badge}</span>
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
                    onClick={(e) => onOpenProject(proj.id, e.currentTarget)}
                  >
                    <Layers size={14} aria-hidden="true" /> Read case study
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    {proj.id === 'abyss' && (
                      <button
                        type="button"
                        className="proj-link"
                        onClick={(e) =>
                          onLaunchLab?.({ initialTab: 'wave', challengeMode: false }, e.currentTarget)
                        }
                      >
                        <Atom size={13} aria-hidden="true" /> 3D Lab
                      </button>
                    )}
                    {access.url ? (
                      <a
                        href={access.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="proj-link"
                      >
                        {access.label} <ArrowUpRight size={14} aria-hidden="true" />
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
      )}

      <style>{`
        .proj-controls-stack {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 1.75rem;
        }
        .proj-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .chip-count {
          opacity: 0.72;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          margin-left: 4px;
        }
        .proj-subcontrols {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--card-border);
        }
        .proj-access-wrap {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .proj-access-label {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .proj-access-select {
          min-height: 44px;
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid var(--card-border);
          background-color: #0e121a;
          color: var(--text-primary);
          font-family: var(--font-heading);
          font-size: 0.88rem;
          cursor: pointer;
        }
        .proj-access-select option {
          background-color: #0e121a;
          color: #f4f7fb;
        }
        .proj-meta-and-view {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-left: auto;
        }
        .proj-live-count {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--text-secondary);
        }
        .proj-view-toggle {
          display: inline-flex;
          border: 1px solid var(--card-border);
          border-radius: 8px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.02);
        }
        .proj-view-btn {
          min-height: 44px;
          padding: 8px 13px;
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-heading);
          font-size: 0.82rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          touch-action: manipulation;
        }
        .proj-view-btn + .proj-view-btn {
          border-left: 1px solid var(--card-border);
        }
        .proj-view-btn.active {
          background: var(--accent-cyan);
          color: #05130e;
          font-weight: 700;
        }
        .proj-empty-state {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }
        .proj-empty-state p {
          color: var(--text-secondary);
          font-size: 0.96rem;
        }
        .proj-empty-state strong {
          color: var(--text-primary);
        }

        /* Compact List view (PF-03) */
        .proj-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .proj-list-row {
          padding: 14px 16px !important;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .proj-list-main {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
          flex: 1 1 260px;
        }
        .proj-list-title-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .proj-list-title {
          font-family: var(--font-heading);
          font-size: 1.05rem;
          font-weight: 700;
          line-height: 1.3;
          color: var(--text-primary);
          overflow-wrap: anywhere;
        }
        .proj-list-cap {
          color: var(--text-secondary);
          font-size: 0.86rem;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }
        .proj-list-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .proj-list-case-btn {
          border: 1px solid rgba(34, 211, 238, 0.35);
          border-radius: 7px;
          padding: 8px 12px;
          min-height: 44px;
          background: rgba(34, 211, 238, 0.08);
        }

        /* Card Grid view */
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
          min-height: 44px;
          padding: 6px 8px;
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
          min-height: 44px;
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

        /* Case study modal */
        .proj-modal {
          width: 100%;
          max-height: 88dvh;
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: 0 32px 32px !important;
          background: #0d121a !important;
        }
        .proj-modal-sticky-head {
          position: sticky;
          top: 0;
          z-index: 3;
          background: #0d121a;
          padding: 24px 0 12px;
          border-bottom: 1px solid var(--card-border);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }
        .proj-modal-close {
          flex-shrink: 0;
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
        .proj-modal-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          align-items: center;
          margin-top: 24px;
        }
        .proj-private-note {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          min-height: 44px;
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid var(--card-border);
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--text-secondary);
        }
        .proj-copy-fallback {
          margin-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--text-secondary);
        }
        .proj-copy-fallback input {
          width: 100%;
          padding: 10px 12px;
          border-radius: 8px;
          border: 1px solid var(--accent-cyan);
          background: #080c13;
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.8rem;
        }

        /* PF-08: Problem / Decision / Evidence story layout */
        .story-layout {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .story-block {
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .story-block-decision {
          border-color: rgba(34, 211, 238, 0.42);
          background: rgba(34, 211, 238, 0.06);
        }
        .story-kicker {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: var(--accent-green);
        }
        .story-problem,
        .story-evidence {
          font-size: 0.94rem;
          color: #cbd5e1;
          line-height: 1.55;
        }
        .story-decision {
          font-family: var(--font-heading);
          font-size: 1.12rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.45;
        }
        .story-diagram-wrap {
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .story-diagram {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }
        .story-diagram-step {
          border: 1px solid var(--card-border);
          background: #080c13;
          border-radius: 8px;
          padding: 10px 12px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }
        .story-diagram-step.cache-step {
          border-color: rgba(52, 211, 153, 0.48);
          background: rgba(16, 185, 129, 0.08);
        }
        .story-step-index {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--accent-cyan);
          flex-shrink: 0;
        }
        .story-step-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .story-step-text strong {
          font-family: var(--font-heading);
          font-size: 0.88rem;
          color: var(--text-primary);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
        }
        .story-step-text span {
          font-size: 0.8rem;
          color: var(--text-secondary);
          line-height: 1.45;
        }
        .story-cache-badge {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: #05130e;
          background: var(--accent-green);
          padding: 2px 6px;
          border-radius: 999px;
        }
        .proj-details-disclosure {
          border: 1px solid var(--card-border);
          border-radius: 10px;
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.015);
        }
        .proj-details-disclosure summary {
          cursor: pointer;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--accent-cyan);
          min-height: 36px;
          display: flex;
          align-items: center;
        }

        @media (max-width: 680px) {
          .story-diagram {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 600px) {
          .proj-meta-and-view {
            margin-left: 0;
            width: 100%;
            justify-content: space-between;
          }
          .proj-filters .chip {
            padding: 7px 11px;
            font-size: 0.8rem;
          }
        }
        @media (max-width: 480px) {
          .proj-grid {
            grid-template-columns: 1fr;
          }
          .proj-modal {
            padding: 0 18px 22px !important;
          }
          .proj-modal-sticky-head {
            padding: 18px 0 10px;
          }
        }
      `}</style>
    </section>
  );
};

export default Projects;
