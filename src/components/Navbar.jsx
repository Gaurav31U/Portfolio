import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import {
  ALL_SECTION_IDS,
  BACKGROUND_NAV_LINKS,
  END_NAV_LINKS,
  TOP_NAV_LINKS,
} from '../data/navigationData';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bgOpen, setBgOpen] = useState(false);
  const [active, setActive] = useState('');
  const menuBtnRef = useRef(null);
  const bgBtnRef = useRef(null);
  const bgContainerRef = useRef(null);

  const activeBgItem = BACKGROUND_NAV_LINKS.find((item) => item.id === active) ?? null;

  useEffect(() => {
    let raf = 0;
    const handleScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        const atBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom) {
          setActive('contact');
          return;
        }
        const threshold = Math.max(150, window.innerHeight * 0.34);
        let current = '';
        ALL_SECTION_IDS.forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= threshold) {
            current = id;
          }
        });
        setActive(current);
      });
    };

    const handleHashChange = () => {
      const targetId = window.location.hash.replace(/^#/, '');
      if (ALL_SECTION_IDS.includes(targetId)) {
        setActive(targetId);
      }
      requestAnimationFrame(handleScroll);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Mobile menu lock, Escape handling, and automatic unlock when resizing to desktop
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    if (!mobileMenuOpen) return;

    const mq = window.matchMedia('(min-width: 901px)');
    const onViewportChange = (e) => {
      if (e.matches) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };

    mq.addEventListener('change', onViewportChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      mq.removeEventListener('change', onViewportChange);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Desktop "Background" disclosure Escape + outside-click handling
  useEffect(() => {
    if (!bgOpen) return;
    const onPointerDown = (e) => {
      if (bgContainerRef.current && !bgContainerRef.current.contains(e.target)) {
        setBgOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setBgOpen(false);
        bgBtnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [bgOpen]);

  const renderSectionLink = (item, extraProps = {}, allowAriaCurrent = true) => {
    const isCurrent = active === item.id;
    return (
      <a
        href={`#${item.id}`}
        className={isCurrent ? 'current' : ''}
        aria-current={allowAriaCurrent && isCurrent ? 'location' : undefined}
        {...extraProps}
      >
        <span>{item.label}</span>
        {isCurrent && <span className="nav-current-pill">Current</span>}
      </a>
    );
  };

  return (
    <header>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} aria-label="Primary">
        <div className="nav-brand">
          <a
            href="#home"
            style={{
              color: 'var(--text-primary)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              minHeight: '44px',
            }}
          >
            <span>GAURAV</span>
            <span
              style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                background: 'var(--accent-green)',
                display: 'inline-block',
              }}
              aria-hidden="true"
            />
            <span
              style={{
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent-cyan)',
                fontWeight: '500',
                letterSpacing: '0.06em',
              }}
            >
              DEV
            </span>
          </a>
        </div>

        {/* Desktop horizontal guide with Background disclosure */}
        <ul className="nav-links nav-links-desktop">
          {TOP_NAV_LINKS.map((item) => (
            <li key={item.id}>{renderSectionLink(item)}</li>
          ))}

          <li
            className="nav-bg-group"
            ref={bgContainerRef}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setBgOpen(false);
              }
            }}
          >
            <button
              ref={bgBtnRef}
              type="button"
              className={`nav-disclosure-btn ${activeBgItem ? 'current' : ''}`}
              aria-expanded={bgOpen}
              aria-controls="nav-background-menu"
              aria-current={!bgOpen && activeBgItem ? 'location' : undefined}
              onClick={() => setBgOpen((open) => !open)}
            >
              <span>
                {activeBgItem ? `Background · ${activeBgItem.label}` : 'Background'}
              </span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                style={{
                  transform: bgOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>

            {bgOpen && (
              <ul id="nav-background-menu" className="nav-submenu" aria-label="Background sections">
                {BACKGROUND_NAV_LINKS.map((item) => (
                  <li key={item.id}>
                    {renderSectionLink(item, {
                      onClick: () => setBgOpen(false),
                    })}
                  </li>
                ))}
              </ul>
            )}
          </li>

          {END_NAV_LINKS.map((item) => (
            <li key={item.id}>{renderSectionLink(item)}</li>
          ))}
        </ul>

        {/* Mobile menu renders all 8 section links directly */}
        <ul
          id="primary-nav-list"
          className={`nav-links nav-links-mobile ${mobileMenuOpen ? 'active' : ''}`}
          hidden={!mobileMenuOpen}
        >
          {TOP_NAV_LINKS.map((item) => (
            <li key={item.id}>
              {renderSectionLink(
                item,
                { onClick: () => setMobileMenuOpen(false) },
                mobileMenuOpen
              )}
            </li>
          ))}
          {BACKGROUND_NAV_LINKS.map((item) => (
            <li key={item.id}>
              {renderSectionLink(
                item,
                { onClick: () => setMobileMenuOpen(false) },
                mobileMenuOpen
              )}
            </li>
          ))}
          {END_NAV_LINKS.map((item) => (
            <li key={item.id}>
              {renderSectionLink(
                item,
                { onClick: () => setMobileMenuOpen(false) },
                mobileMenuOpen
              )}
            </li>
          ))}
        </ul>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="nav-status nav-status-desktop">
            <span className="status-dot" aria-hidden="true" />
            <span>OPEN TO WORK</span>
          </div>

          <a
            href="#contact"
            className="btn-action primary"
            style={{ fontSize: '0.8rem', minHeight: '44px', padding: '8px 16px' }}
          >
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
          .nav-bg-group {
            position: relative;
          }
          .nav-disclosure-btn {
            background: none;
            border: none;
            color: var(--text-secondary);
            font-size: 0.85rem;
            font-family: var(--font-heading);
            font-weight: 500;
            letter-spacing: 0.02em;
            padding: 8px 2px;
            min-height: 44px;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            cursor: pointer;
            position: relative;
            touch-action: manipulation;
            transition: color 0.2s ease;
          }
          .nav-disclosure-btn::after {
            content: '';
            position: absolute;
            bottom: 6px;
            left: 0;
            width: 100%;
            height: 2px;
            background: var(--accent-cyan);
            transform: scaleX(0);
            transform-origin: left;
            transition: transform 0.2s ease;
          }
          .nav-disclosure-btn:hover,
          .nav-disclosure-btn.current {
            color: var(--text-primary);
          }
          .nav-disclosure-btn.current {
            font-weight: 700;
          }
          .nav-disclosure-btn:hover::after,
          .nav-disclosure-btn.current::after {
            transform: scaleX(1);
          }
          .nav-submenu {
            position: absolute;
            top: calc(100% + 8px);
            left: 0;
            min-width: 220px;
            list-style: none;
            background: rgba(13, 18, 26, 0.98);
            border: 1px solid rgba(226, 232, 240, 0.14);
            border-radius: 10px;
            padding: 8px;
            display: flex;
            flex-direction: column;
            gap: 4px;
            box-shadow: 0 20px 44px -12px rgba(0, 0, 0, 0.85);
            z-index: 1050;
          }
          .nav-submenu a {
            width: 100%;
            padding: 9px 12px;
            border-radius: 7px;
            justify-content: space-between;
            min-height: 44px;
          }
          .nav-submenu a::after {
            display: none;
          }
          .nav-submenu a:hover,
          .nav-submenu a.current {
            background: rgba(34, 211, 238, 0.1);
          }
          .nav-links a {
            gap: 7px;
          }
          .nav-links a.current {
            font-weight: 700;
          }
          .nav-current-pill {
            font-family: var(--font-mono);
            font-size: 0.64rem;
            font-weight: 600;
            letter-spacing: 0.04em;
            text-transform: uppercase;
            color: #05130e;
            background: var(--accent-cyan);
            padding: 2px 6px;
            border-radius: 999px;
            line-height: 1.3;
          }
          .nav-links-mobile {
            display: none;
          }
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
          .nav-links-mobile.active {
            display: flex !important;
            flex-direction: column;
            position: fixed;
            inset: 0;
            background: rgba(8, 10, 15, 0.98);
            align-items: center;
            justify-content: flex-start;
            padding: 88px 24px 36px;
            overflow-y: auto;
            gap: 10px;
            z-index: 1000;
          }
          .nav-links-mobile.active li a {
            font-size: 1.25rem;
            padding: 10px 18px;
          }
          @media (max-width: 1180px) {
            .nav-status-desktop {
              display: none !important;
            }
          }
          @media (max-width: 900px) {
            .nav-links-desktop {
              display: none;
            }
            .mobile-menu-btn {
              display: inline-flex !important;
            }
          }
          @media (min-width: 901px) {
            .mobile-menu-btn,
            .nav-links-mobile {
              display: none !important;
            }
          }
        `}</style>
      </nav>
    </header>
  );
};

export default Navbar;
