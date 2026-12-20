import React, { useState, useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';

const links = [
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Work', id: 'projects' },
  { label: 'Process', id: 'process' },
  { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const menuBtnRef = useRef(null);

  useEffect(() => {
    const ids = links.map((l) => l.id);
    let raf = 0;
    const handleScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom) {
          setActive('contact');
          return;
        }
        let current = '';
        ids.forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
        });
        setActive(current);
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <header>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} aria-label="Primary">
        <div className="nav-brand">
          <a
            href="#home"
            style={{ color: 'var(--text-primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px' }}
          >
            <span>GAURAV</span>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'var(--accent-green)', display: 'inline-block' }} aria-hidden="true" />
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontWeight: '500', letterSpacing: '0.06em' }}>
              DEV
            </span>
          </a>
        </div>

        <ul id="primary-nav-list" className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
          {links.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={active === item.id ? 'current' : ''}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="nav-status nav-status-desktop">
            <span className="status-dot" aria-hidden="true" />
            <span>OPEN TO WORK</span>
          </div>

          <a href="#contact" className="btn-action primary" style={{ fontSize: '0.8rem', minHeight: '40px', padding: '8px 16px' }}>
            Hire Me
          </a>

          <button
            ref={menuBtnRef}
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="primary-nav-list"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>

        <style>{`
          .mobile-menu-btn {
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid var(--card-border);
            border-radius: 8px;
            width: 44px;
            height: 44px;
            color: var(--text-primary);
            cursor: pointer;
            z-index: 1001;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            touch-action: manipulation;
          }
          .nav-links.active {
            display: flex !important;
            flex-direction: column;
            position: fixed;
            inset: 0;
            background: rgba(8, 10, 15, 0.98);
            align-items: center;
            justify-content: center;
            gap: 20px;
            z-index: 1000;
          }
          .nav-links.active li a {
            font-size: 1.4rem;
            padding: 10px 20px;
          }
          @media (max-width: 1120px) {
            .nav-status-desktop {
              display: none !important;
            }
          }
          @media (max-width: 900px) {
            .nav-links {
              display: none;
            }
            .mobile-menu-btn {
              display: inline-flex !important;
            }
          }
          @media (min-width: 901px) {
            .mobile-menu-btn {
              display: none !important;
            }
          }
        `}</style>
      </nav>
    </header>
  );
};

export default Navbar;
