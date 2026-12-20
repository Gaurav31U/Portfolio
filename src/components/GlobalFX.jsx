import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

// Site-wide interaction layer: scroll progress indicator,
// per-card spotlight (--mx/--my on .surface-panel), and back-to-top button.
const GlobalFX = () => {
  const barRef = useRef(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        setShowTop(window.scrollY > window.innerHeight * 0.9);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const onMove = (e) => {
      const card = e.target.closest?.('.surface-panel');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <>
      <div className="fx-progress" ref={barRef} aria-hidden="true" />
      <button
        type="button"
        className={`fx-top ${showTop ? 'visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        <ArrowUp size={18} aria-hidden="true" />
      </button>
      <style>{`
        .fx-progress {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--accent-emerald), var(--accent-cyan));
          transform-origin: 0 50%;
          transform: scaleX(0);
          z-index: 2000;
          pointer-events: none;
        }
        .fx-top {
          position: fixed;
          right: 24px;
          bottom: 24px;
          z-index: 900;
          width: 44px;
          height: 44px;
          border-radius: 999px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(14, 18, 26, 0.92);
          color: var(--text-primary);
          border: 1px solid rgba(34, 211, 238, 0.32);
          cursor: pointer;
          opacity: 0;
          transform: translateY(16px);
          pointer-events: none;
          touch-action: manipulation;
          transition: opacity 0.25s ease, transform 0.25s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .fx-top.visible {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }
        .fx-top:hover {
          box-shadow: 0 0 20px rgba(34, 211, 238, 0.3);
          border-color: var(--accent-cyan);
        }
      `}</style>
    </>
  );
};

export default GlobalFX;
