import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Printer, X, ExternalLink, GraduationCap, Briefcase, Layers } from 'lucide-react';
import ModalDialog from './ModalDialog';
import { EXPERIENCES, PROFILE_INFO } from '../data/profileData';
import {
  HIRING_SUMMARY_DOMAINS,
  getProjectAccessMeta,
  getProjectById,
} from './projectsData';

const HiringSummaryModal = ({ onClose, openerRef }) => {
  const [domainId, setDomainId] = useState(HIRING_SUMMARY_DOMAINS[0].id);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    document.body.classList.add('printing-hiring-summary');
    return () => {
      document.body.classList.remove('printing-hiring-summary');
    };
  }, []);

  const activeDomain =
    HIRING_SUMMARY_DOMAINS.find((d) => d.id === domainId) || HIRING_SUMMARY_DOMAINS[0];

  const matchedProjects = useMemo(
    () =>
      activeDomain.projectIds
        .map((id) => getProjectById(id))
        .filter(Boolean)
        .slice(0, 2),
    [activeDomain]
  );

  return (
    <ModalDialog
      onClose={onClose}
      labelledBy="hiring-summary-title"
      className="hiring-summary-dialog"
      initialFocusRef={closeBtnRef}
      openerRef={openerRef}
    >
      <div className="hiring-summary-sheet surface-panel">
        {/* Interactive controls excluded from print */}
        <div className="hs-toolbar no-print">
          <div className="hs-domain-group" role="group" aria-label="Role focus">
            {HIRING_SUMMARY_DOMAINS.map((domain) => {
              const active = domain.id === activeDomain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  className={`chip ${active ? 'active' : ''}`}
                  aria-pressed={active}
                  onClick={() => setDomainId(domain.id)}
                >
                  {domain.label}
                </button>
              );
            })}
          </div>

          <div className="hs-actions">
            <button
              type="button"
              className="btn-action primary"
              onClick={() => window.print()}
            >
              <Printer size={16} aria-hidden="true" /> Print summary
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              className="hs-close-btn"
              onClick={onClose}
              aria-label="Close hiring summary"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Printable, text-first one-page summary */}
        <div className="hs-body">
          <header className="hs-header">
            <div>
              <p className="hs-eyebrow">HIRING SUMMARY · {activeDomain.label.toUpperCase()} FOCUS</p>
              <h2 id="hiring-summary-title" className="hs-name">
                {PROFILE_INFO.name}
              </h2>
              <p className="hs-role">{PROFILE_INFO.title}</p>
            </div>

            <ul className="hs-contact-list">
              <li>Email: {PROFILE_INFO.email}</li>
              <li>GitHub: {PROFILE_INFO.githubUrl}</li>
              <li>LinkedIn: {PROFILE_INFO.linkedinUrl}</li>
            </ul>
          </header>

          <section className="hs-section" aria-labelledby="hs-projects-heading">
            <h3 id="hs-projects-heading" className="hs-section-title">
              <Layers size={15} aria-hidden="true" /> Selected {activeDomain.label} Projects ({matchedProjects.length})
            </h3>
            <div className="hs-two-col">
              {matchedProjects.map((proj) => {
                const access = getProjectAccessMeta(proj);
                return (
                  <article key={proj.id} className="hs-card">
                    <div className="hs-card-head">
                      <h4>{proj.title}</h4>
                      <span className="hs-badge">{access.badge}</span>
                    </div>
                    <p className="hs-card-summary">{proj.summary}</p>
                    <p className="hs-card-tools">
                      Tools: {proj.tools.slice(0, 6).join(', ')}
                    </p>
                    {access.url && (
                      <p className="hs-card-url">
                        <a href={access.url} target="_blank" rel="noopener noreferrer">
                          {access.url} <ExternalLink size={12} aria-hidden="true" className="no-print" />
                        </a>
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <section className="hs-section" aria-labelledby="hs-exp-heading">
            <h3 id="hs-exp-heading" className="hs-section-title">
              <Briefcase size={15} aria-hidden="true" /> Industry Experience ({EXPERIENCES.length})
            </h3>
            <div className="hs-two-col">
              {EXPERIENCES.map((exp) => (
                <article key={exp.id} className="hs-card">
                  <div className="hs-card-head">
                    <h4>{exp.role}</h4>
                    <span className="hs-date tabular-nums">{exp.date}</span>
                  </div>
                  <div className="hs-company">{exp.company}</div>
                  <p className="hs-card-summary">{exp.desc}</p>
                  <p className="hs-card-tools">Stack: {exp.techs.join(', ')}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="hs-section" aria-labelledby="hs-edu-heading">
            <h3 id="hs-edu-heading" className="hs-section-title">
              <GraduationCap size={15} aria-hidden="true" /> Education
            </h3>
            <div className="hs-edu-row">
              <div>
                <strong>{PROFILE_INFO.institution}</strong>
                <span>
                  {' '}
                  · {PROFILE_INFO.degree} in {PROFILE_INFO.major}
                </span>
              </div>
              <div className="hs-edu-stats tabular-nums">
                <span>CPI {PROFILE_INFO.cpi} / {PROFILE_INFO.cpiScale}</span>
                <span> · {PROFILE_INFO.graduationStatus} {PROFILE_INFO.graduationYear}</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      <style>{`
        .hiring-summary-sheet {
          background: #0d121a !important;
          max-height: 90dvh;
          overflow-y: auto;
          overscroll-behavior: contain;
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: 26px !important;
        }
        .hs-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--card-border);
          position: sticky;
          top: -26px;
          background: #0d121a;
          padding-top: 4px;
          z-index: 2;
        }
        .hs-domain-group {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .hs-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .hs-close-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-primary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          touch-action: manipulation;
        }
        .hs-close-btn:hover {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.1);
        }
        .hs-body {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .hs-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 12px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--card-border);
        }
        .hs-eyebrow {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--accent-green);
          letter-spacing: 0.05em;
          margin-bottom: 4px;
        }
        .hs-name {
          font-family: var(--font-heading);
          font-size: 1.55rem;
          font-weight: 800;
          line-height: 1.15;
          color: var(--text-primary);
        }
        .hs-role {
          color: var(--accent-cyan);
          font-size: 0.94rem;
          font-weight: 600;
          margin-top: 2px;
        }
        .hs-contact-list {
          list-style: none;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          color: var(--text-secondary);
          display: flex;
          flex-direction: column;
          gap: 3px;
          overflow-wrap: anywhere;
        }
        .hs-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .hs-section-title {
          display: flex;
          align-items: center;
          gap: 7px;
          font-family: var(--font-heading);
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .hs-two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }
        .hs-card {
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          break-inside: avoid;
        }
        .hs-card-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 8px;
          flex-wrap: wrap;
        }
        .hs-card-head h4 {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .hs-badge,
        .hs-date {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--text-secondary);
        }
        .hs-company {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--accent-cyan);
          font-weight: 600;
        }
        .hs-card-summary {
          font-size: 0.86rem;
          line-height: 1.48;
          color: #cbd5e1;
        }
        .hs-card-tools {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
        }
        .hs-card-url {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          overflow-wrap: anywhere;
        }
        .hs-card-url a {
          color: var(--accent-cyan);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .hs-edu-row {
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
          padding: 12px 14px;
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 0.88rem;
          color: #cbd5e1;
        }
        .hs-edu-stats {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--accent-green);
        }

        @media (max-width: 700px) {
          .hs-two-col {
            grid-template-columns: 1fr;
          }
          .hiring-summary-sheet {
            padding: 18px !important;
          }
        }

        @media print {
          @page {
            margin: 10mm;
          }
          body.printing-hiring-summary .hs-body {
            gap: 10px;
          }
          body.printing-hiring-summary .hs-header {
            padding-bottom: 8px;
            border-bottom: 1.5px solid #334155;
          }
          body.printing-hiring-summary .hs-eyebrow {
            color: #0f172a;
            font-size: 7.5pt;
          }
          body.printing-hiring-summary .hs-name {
            color: #0f172a;
            font-size: 16pt;
          }
          body.printing-hiring-summary .hs-role {
            color: #1e293b;
            font-size: 10pt;
          }
          body.printing-hiring-summary .hs-contact-list {
            color: #1e293b;
            font-size: 8pt;
          }
          body.printing-hiring-summary .hs-section-title {
            color: #0f172a;
            font-size: 9.5pt;
            border-bottom: 1px solid #cbd5e1;
            padding-bottom: 3px;
          }
          body.printing-hiring-summary .hs-two-col {
            grid-template-columns: 1fr 1fr;
            gap: 8px;
          }
          body.printing-hiring-summary .hs-card,
          body.printing-hiring-summary .hs-edu-row {
            background: #ffffff !important;
            border: 1px solid #94a3b8;
            padding: 8px 10px;
            color: #0f172a;
          }
          body.printing-hiring-summary .hs-card-head h4,
          body.printing-hiring-summary .hs-edu-row strong {
            color: #0f172a;
            font-size: 9.5pt;
          }
          body.printing-hiring-summary .hs-badge,
          body.printing-hiring-summary .hs-date,
          body.printing-hiring-summary .hs-company,
          body.printing-hiring-summary .hs-card-tools,
          body.printing-hiring-summary .hs-edu-stats {
            color: #1e293b;
            font-size: 7.8pt;
          }
          body.printing-hiring-summary .hs-card-summary {
            color: #0f172a;
            font-size: 8.5pt;
            line-height: 1.35;
          }
          body.printing-hiring-summary .hs-card-url a {
            color: #0f172a;
            text-decoration: underline;
            font-size: 7.5pt;
          }
        }
      `}</style>
    </ModalDialog>
  );
};

export default HiringSummaryModal;
