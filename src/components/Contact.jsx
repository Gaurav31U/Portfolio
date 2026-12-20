import React, { useEffect, useRef, useState } from 'react';
import {
  Mail,
  Copy,
  Check,
  Send,
  Clock,
  MapPin,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { getServiceById, services } from './servicesData';
import { getProjectById } from './projectsData';
import { isGoogleFormConfigured, submitToGoogleForm } from './googleFormConfig';
import { PROFILE_INFO } from '../data/profileData';
import { formatOutgoingMessage, navigateToMailto } from '../utils/contactHelpers';

gsap.registerPlugin(ScrollTrigger);

const EMAIL = PROFILE_INFO.email;
const projectTypes = [...services.map((s) => s.title), 'Something else'];
const budgets = ['< $500', '$500 – $2k', '$2k – $5k', '$5k+', 'Not sure yet'];
const timelines = ['ASAP', '2–4 weeks', '1–3 months', 'Flexible'];

const useIstClock = () => {
  const fmt = () =>
    new Date().toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    });
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 30000);
    return () => clearInterval(id);
  }, []);
  return time;
};

const Contact = ({
  inspiredProjectId = null,
  onClearInspiredProject = null,
  focusTriggerKey = 0,
}) => {
  const compRef = useRef(null);
  const [types, setTypes] = useState([]);
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [copied, setCopied] = useState(false);
  const [briefCopied, setBriefCopied] = useState(false);
  const [copyFallbackText, setCopyFallbackText] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'sending' | 'unconfirmed' | 'error' | 'email-draft' | 'confirmed'

  const honeypot = useRef(null);
  const submittingRef = useRef(false);
  const referenceBoxRef = useRef(null);
  const messageInputRef = useRef(null);
  const copyFallbackRef = useRef(null);
  const istTime = useIstClock();

  const inspiredProject = getProjectById(inspiredProjectId);
  const suggestedService = inspiredProject
    ? getServiceById(inspiredProject.suggestedServiceId)
    : null;

  useEffect(() => {
    const onSelect = (e) => {
      const title = e.detail;
      if (!title) return;
      setTypes((prev) => (prev.includes(title) ? prev : [...prev, title]));
    };
    window.addEventListener('select-service', onSelect);
    return () => window.removeEventListener('select-service', onSelect);
  }, []);

  useEffect(() => {
    if (!focusTriggerKey) return;
    requestAnimationFrame(() => {
      if (referenceBoxRef.current) {
        referenceBoxRef.current.focus({ preventScroll: true });
      } else {
        messageInputRef.current?.focus({ preventScroll: true });
      }
    });
  }, [focusTriggerKey]);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.contact-col', {
      y: 14,
      duration: 0.5,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.contact-grid', start: 'top 88%', once: true },
    });
  }, { scope: compRef });

  const toggleType = (t) =>
    setTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      navigateToMailto(`mailto:${EMAIL}`);
    }
  };

  const buildBriefPayload = () => {
    const fullMessage = formatOutgoingMessage(inspiredProject, form.message);
    const subject = `Project inquiry${types.length ? ` — ${types.join(', ')}` : ''}${
      form.name ? ` from ${form.name}` : ''
    }`;
    const body = [
      'Hi Gaurav,',
      '',
      fullMessage,
      '',
      '---',
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      `Project type: ${types.join(', ') || 'Not specified'}`,
      `Budget: ${budget || 'Not specified'}`,
      `Timeline: ${timeline || 'Not specified'}`,
    ].join('\n');

    return { fullMessage, subject, body };
  };

  const openMailto = () => {
    const { subject, body } = buildBriefPayload();
    navigateToMailto(`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const copyBriefText = async () => {
    const { body } = buildBriefPayload();
    try {
      await navigator.clipboard.writeText(body);
      setCopyFallbackText('');
      setBriefCopied(true);
      setTimeout(() => setBriefCopied(false), 2500);
    } catch {
      setBriefCopied(false);
      setCopyFallbackText(body);
      requestAnimationFrame(() => {
        copyFallbackRef.current?.focus();
        copyFallbackRef.current?.select();
      });
    }
  };

  const resetForm = () => {
    submittingRef.current = false;
    setForm({ name: '', email: '', message: '' });
    setTypes([]);
    setBudget('');
    setTimeline('');
    setStatus('idle');
    setBriefCopied(false);
    setCopyFallbackText('');
    onClearInspiredProject?.();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || status === 'sending') return;
    if (honeypot.current?.value) return;

    if (!isGoogleFormConfigured()) {
      openMailto();
      setStatus('email-draft');
      return;
    }

    submittingRef.current = true;
    setStatus('sending');
    setCopyFallbackText('');
    const { fullMessage } = buildBriefPayload();

    try {
      const result = await submitToGoogleForm({
        name: form.name,
        email: form.email,
        projectType: types.join(', ') || 'Not specified',
        budget: budget || 'Not specified',
        timeline: timeline || 'Not specified',
        message: fullMessage,
      });
      setStatus(result?.confirmed ? 'confirmed' : 'unconfirmed');
    } catch {
      setStatus('error');
    } finally {
      submittingRef.current = false;
    }
  };

  const renderStatusText = () => {
    if (status === 'sending') {
      return 'Sending your brief…';
    }
    if (status === 'unconfirmed') {
      return 'Submission attempted. Delivery could not be confirmed.';
    }
    if (status === 'error') {
      return 'Submission failed — check your connection, or use Copy brief / Open email draft below.';
    }
    if (status === 'email-draft') {
      return 'Direct form endpoint is unconfigured, so an email draft has been opened for your brief.';
    }
    return isGoogleFormConfigured()
      ? 'Submits to Google Forms. Your draft stays editable below until you start over.'
      : 'Opens your email client with everything pre-filled.';
  };

  return (
    <section id="contact" className="section" ref={compRef}>
      <div className="section-header reveal-title-contact">
        <h2 className="section-title">Start a Project</h2>
        <p className="section-lead">
          Share a brief overview of what you&apos;re building. You&apos;ll get a reply with technical questions, a practical plan, and an estimate.
        </p>
      </div>

      <div className="contact-grid">
        <aside className="contact-col surface-panel contact-info">
          <div>
            <div className="availability-badge" style={{ marginBottom: '20px' }}>
              <span className="status-dot" aria-hidden="true" /> Taking new projects
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.25, marginBottom: '12px' }}>
              Have a product roadmap, a 3D concept, or a performance bottleneck?
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              I partner with founders, teams, and startups worldwide across web, Android, backend microservices, and WebGL simulations.
            </p>
          </div>

          <ul className="contact-facts">
            <li>
              <Clock size={16} color="var(--accent-green)" aria-hidden="true" />
              <span>Replies within 24 hours</span>
            </li>
            <li className="tabular-nums">
              <MapPin size={16} color="var(--accent-cyan)" aria-hidden="true" />
              <span>India · IST (UTC+5:30) · {istTime} local</span>
            </li>
          </ul>

          <div className="contact-email">
            <Mail size={18} color="var(--accent-cyan)" aria-hidden="true" />
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <button type="button" onClick={copyEmail} aria-label="Copy email address" className="contact-copy">
              {copied ? (
                <>
                  <Check size={14} aria-hidden="true" /> Copied
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" /> Copy
                </>
              )}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <a href={PROFILE_INFO.githubUrl} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="GitHub">
              <FaGithub size={18} aria-hidden="true" />
            </a>
            <a href={PROFILE_INFO.linkedinUrl} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="LinkedIn">
              <FaLinkedin size={18} aria-hidden="true" />
            </a>
          </div>
        </aside>

        {status === 'confirmed' ? (
          <div className="contact-col surface-panel contact-form contact-success" role="status" aria-live="polite">
            <div className="success-icon">
              <CheckCircle2 size={32} aria-hidden="true" />
            </div>
            <h3>Brief received{form.name ? `, ${form.name.split(' ')[0]}` : ''}.</h3>
            <p>
              Thanks for reaching out. I&apos;ll review your project details and reply to <strong>{form.email}</strong> within 24 hours.
            </p>
            <button type="button" className="btn-action" onClick={resetForm}>
              Send Another Brief
            </button>
          </div>
        ) : (
          <form className="contact-col surface-panel contact-form" onSubmit={onSubmit}>
            <input ref={honeypot} type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp-field" />

            <fieldset>
              <legend>What do you need?</legend>
              <div className="chip-row">
                {projectTypes.map((t) => (
                  <button
                    type="button"
                    key={t}
                    className={`chip ${types.includes(t) ? 'active' : ''}`}
                    aria-pressed={types.includes(t)}
                    onClick={() => toggleType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="form-row">
              <fieldset>
                <legend>Budget</legend>
                <div className="chip-row">
                  {budgets.map((b) => (
                    <button
                      type="button"
                      key={b}
                      className={`chip ${budget === b ? 'active' : ''}`}
                      aria-pressed={budget === b}
                      onClick={() => setBudget(budget === b ? '' : b)}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend>Timeline</legend>
                <div className="chip-row">
                  {timelines.map((t) => (
                    <button
                      type="button"
                      key={t}
                      className={`chip ${timeline === t ? 'active' : ''}`}
                      aria-pressed={timeline === t}
                      onClick={() => setTimeline(timeline === t ? '' : t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="form-row">
              <label className="field" htmlFor="contact-name">
                <span>Your name</span>
                <input
                  id="contact-name"
                  name="name"
                  required
                  value={form.name}
                  onChange={update('name')}
                  placeholder="Jane Doe…"
                  autoComplete="name"
                />
              </label>
              <label className="field" htmlFor="contact-email">
                <span>Your email</span>
                <input
                  id="contact-email"
                  name="email"
                  required
                  type="email"
                  inputMode="email"
                  spellCheck={false}
                  value={form.email}
                  onChange={update('email')}
                  placeholder="jane@company.com…"
                  autoComplete="email"
                />
              </label>
            </div>

            {/* PF-02: Removable case-study reference + optional suggested service above visitor's own message */}
            {inspiredProject && (
              <div
                ref={referenceBoxRef}
                tabIndex={-1}
                data-focus-target="true"
                className="contact-inspired-box"
              >
                <div className="contact-inspired-row">
                  <span className="contact-inspired-label">
                    Inspired by <strong>{inspiredProject.title}</strong>
                  </span>
                  <button
                    type="button"
                    className="contact-inspired-remove"
                    onClick={() => {
                      onClearInspiredProject?.();
                      requestAnimationFrame(() => messageInputRef.current?.focus());
                    }}
                  >
                    <X size={14} aria-hidden="true" /> Remove reference
                  </button>
                </div>

                {suggestedService && (
                  <div className="contact-inspired-suggestion">
                    <span>Suggested service:</span>
                    <button
                      type="button"
                      className={`chip ${types.includes(suggestedService.title) ? 'active' : ''}`}
                      aria-pressed={types.includes(suggestedService.title)}
                      onClick={() => toggleType(suggestedService.title)}
                    >
                      {types.includes(suggestedService.title)
                        ? `✓ ${suggestedService.title}`
                        : `+ ${suggestedService.title}`}
                    </button>
                  </div>
                )}
              </div>
            )}

            <label className="field" htmlFor="contact-message">
              <span>Project details</span>
              <textarea
                ref={messageInputRef}
                id="contact-message"
                name="message"
                required
                rows={5}
                value={form.message}
                onChange={update('message')}
                placeholder="What are you building, who is it for, and what does success look like?…"
              />
            </label>

            <div className="contact-submit-row">
              <button
                type="submit"
                className="btn-action primary"
                style={{ padding: '12px 26px' }}
                disabled={status === 'sending'}
              >
                {status === 'sending' ? (
                  <>
                    <Loader2 size={16} className="spin" aria-hidden="true" /> Sending…
                  </>
                ) : (
                  <>
                    <Send size={16} aria-hidden="true" /> Send Project Brief
                  </>
                )}
              </button>

              {(status === 'unconfirmed' || status === 'error' || status === 'email-draft') && (
                <button type="button" className="btn-action" onClick={resetForm}>
                  Start over
                </button>
              )}
            </div>

            {/* PF-05: Single polite status region with honest delivery feedback & recovery */}
            <div
              className={`contact-status-box ${status === 'error' ? 'is-error' : status === 'unconfirmed' || status === 'email-draft' ? 'is-warn' : ''}`}
              role="status"
              aria-live="polite"
            >
              <p className="contact-status-msg">
                {(status === 'error' || status === 'unconfirmed') && (
                  <AlertCircle size={16} aria-hidden="true" style={{ flexShrink: 0 }} />
                )}
                <span>{renderStatusText()}</span>
              </p>

              {(status === 'unconfirmed' || status === 'error' || status === 'email-draft') && (
                <div className="contact-recovery-actions">
                  <button type="button" className="btn-action" onClick={copyBriefText}>
                    {briefCopied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                    <span>{briefCopied ? 'Brief copied' : 'Copy brief'}</span>
                  </button>
                  <button type="button" className="btn-action" onClick={openMailto}>
                    <Mail size={15} aria-hidden="true" /> Open email draft
                  </button>
                </div>
              )}
            </div>

            {copyFallbackText && (
              <label className="field" htmlFor="contact-copy-fallback">
                <span>Clipboard access was blocked — select and copy your brief below</span>
                <textarea
                  ref={copyFallbackRef}
                  id="contact-copy-fallback"
                  readOnly
                  rows={6}
                  value={copyFallbackText}
                  onFocus={(e) => e.target.select()}
                />
              </label>
            )}
          </form>
        )}
      </div>

      <style>{`
        .contact-grid {
          display: grid;
          grid-template-columns: 1fr 1.55fr;
          gap: 20px;
          align-items: stretch;
        }
        .contact-info {
          display: flex;
          flex-direction: column;
          gap: 24px;
          justify-content: space-between;
        }
        .contact-facts {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 12px;
          color: #cbd5e1;
          font-size: 0.92rem;
        }
        .contact-facts li {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .contact-email {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid rgba(34, 211, 238, 0.24);
          background: rgba(34, 211, 238, 0.05);
        }
        .contact-email a {
          color: var(--text-primary);
          text-decoration: none;
          font-family: var(--font-mono);
          font-size: 0.88rem;
          word-break: break-all;
        }
        .contact-copy {
          margin-left: auto;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--card-border);
          color: var(--text-secondary);
          border-radius: 6px;
          padding: 6px 12px;
          cursor: pointer;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          touch-action: manipulation;
          transition: color 0.2s ease, border-color 0.2s ease;
        }
        .contact-copy:hover {
          color: var(--text-primary);
          border-color: var(--accent-cyan);
        }
        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .contact-form fieldset {
          border: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }
        .contact-form legend,
        .field > span {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .chip-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        .field {
          display: flex;
          flex-direction: column;
        }
        .field > span {
          margin-bottom: 8px;
        }
        .field input,
        .field textarea {
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid var(--card-border);
          border-radius: 8px;
          padding: 12px 14px;
          color: var(--text-primary);
          font: inherit;
          font-size: 0.95rem;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
          resize: vertical;
        }
        .field input::placeholder,
        .field textarea::placeholder {
          color: #64748b;
        }
        .field input:focus,
        .field textarea:focus {
          outline: none;
          border-color: var(--accent-cyan);
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.14);
        }
        .contact-inspired-box {
          border: 1px solid rgba(34, 211, 238, 0.35);
          background: rgba(34, 211, 238, 0.06);
          border-radius: 10px;
          padding: 12px 14px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .contact-inspired-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
        }
        .contact-inspired-label {
          font-size: 0.92rem;
          color: var(--text-primary);
        }
        .contact-inspired-remove {
          min-height: 44px;
          padding: 6px 12px;
          border-radius: 7px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.04);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.74rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          touch-action: manipulation;
        }
        .contact-inspired-remove:hover {
          color: var(--text-primary);
          border-color: var(--accent-cyan);
        }
        .contact-inspired-suggestion {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: var(--text-secondary);
        }
        .contact-submit-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .contact-status-box {
          border-radius: 10px;
          padding: 12px 14px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .contact-status-box.is-warn {
          border-color: rgba(245, 158, 11, 0.45);
          background: rgba(245, 158, 11, 0.08);
        }
        .contact-status-box.is-error {
          border-color: rgba(251, 113, 133, 0.5);
          background: rgba(251, 113, 133, 0.09);
        }
        .contact-status-msg {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.88rem;
          color: var(--text-primary);
          line-height: 1.5;
        }
        .contact-recovery-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .hp-field {
          position: absolute;
          left: -9999px;
          width: 1px;
          height: 1px;
          opacity: 0;
        }
        .btn-action:disabled {
          opacity: 0.7;
          cursor: wait;
          transform: none;
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .contact-success {
          align-items: center;
          justify-content: center;
          text-align: center;
          min-height: 420px;
        }
        .contact-success h3 {
          font-family: var(--font-heading);
          font-size: 1.7rem;
          font-weight: 700;
        }
        .contact-success p {
          color: var(--text-secondary);
          max-width: 44ch;
          line-height: 1.65;
        }
        .contact-success strong {
          color: var(--text-primary);
        }
        .success-icon {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #05130e;
          background: var(--accent-emerald);
          box-shadow: 0 0 32px rgba(16, 185, 129, 0.4);
        }
        @media (max-width: 900px) {
          .contact-grid {
            grid-template-columns: 1fr;
          }
          .form-row {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 480px) {
          .contact-form,
          .contact-info {
            padding: 20px !important;
          }
        }
      `}</style>
    </section>
  );
};

export default Contact;
