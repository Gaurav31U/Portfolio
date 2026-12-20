import React, { useRef } from 'react';
import { FaGithub, FaLinkedin, FaEnvelope, FaCode } from 'react-icons/fa';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const compRef = useRef(null);

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.from('.footer-cta-panel', {
      y: 14,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: { trigger: '.footer-cta-panel', start: 'top 92%', once: true },
    });
  }, { scope: compRef });

  return (
    <footer className="site-footer" ref={compRef}>
      <div className="footer-cta-panel">
        <h2 className="footer-heading">Let&apos;s build something durable.</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '52ch', fontSize: '1rem', lineHeight: 1.6 }}>
          Available for freelance architecture, native Android builds, and interactive 3D engineering.
        </p>
        <a href="#contact" className="btn-action primary" style={{ padding: '14px 30px', fontSize: '0.98rem' }}>
          Start Your Project
        </a>
      </div>

      <div className="footer-bottom">
        <div style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            <FaCode aria-hidden="true" />
            <span>Engineered by Gaurav Kumar</span>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            © {new Date().getFullYear()} Gaurav Kumar. All rights reserved.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <a href="https://github.com/Gaurav31U" target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="GitHub">
            <FaGithub size={19} aria-hidden="true" />
          </a>
          <a href="https://linkedin.com/in/gaurav31u" target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="LinkedIn">
            <FaLinkedin size={19} aria-hidden="true" />
          </a>
          <a href="mailto:gkxp1000@gmail.com" className="icon-btn" aria-label="Email Gaurav Kumar">
            <FaEnvelope size={19} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
