import React, { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import AnimatedHero3D from './components/AnimatedHero3D';
import About from './components/About';
import Services from './components/Services';
import Projects, { ProjectModal } from './components/Projects';
import Process from './components/Process';
import Experience from './components/Experience';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';
import GlobalFX from './components/GlobalFX';
import ModalDialog from './components/ModalDialog';
import { getProjectById } from './components/projectsData';
import { buildPortfolioUrl, parsePortfolioLocation } from './utils/portfolioUrl';
import { Loader2, RefreshCw, X } from 'lucide-react';
import './index.css';
import './App.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const loadAbyssLabModule = () => import('./components/AbyssLogicLab');

function App() {
  const [initialLoc] = useState(() => parsePortfolioLocation());

  const [workFilter, setWorkFilter] = useState(initialLoc.work);
  const [accessFilter, setAccessFilter] = useState(initialLoc.access);
  const [activeCaseId, setActiveCaseId] = useState(initialLoc.caseId);

  // PF-02: Project reference passed via React state only (never URL or storage)
  const [inspiredProjectId, setInspiredProjectId] = useState(null);
  const [contactFocusKey, setContactFocusKey] = useState(0);

  // PF-11: Explicit lab loading state with Cancel & chunk retry recovery
  const [labConfig, setLabConfig] = useState(null); // null | { initialTab, challengeMode }
  const [labLoadState, setLabLoadState] = useState('idle'); // 'idle' | 'loading' | 'ready' | 'error'
  const [LabComponent, setLabComponent] = useState(null);

  const modalOpenerRef = useRef(null);
  const suppressRestoreRef = useRef(false);
  const openedDirectlyRef = useRef(Boolean(initialLoc.caseId));
  const labRequestIdRef = useRef(0);
  const labCancelBtnRef = useRef(null);
  const labTransitioningRef = useRef(false);

  // Normalize unknown or mismatched initial URL params without leaving the site,
  // and honor direct hash navigation (#skills, #achievements, #contact, etc.) after client mount.
  useEffect(() => {
    const { hadInvalidOrMismatchedCase, hadInvalidWork, hadInvalidAccess, work, access, caseId } =
      initialLoc;
    if (hadInvalidOrMismatchedCase || hadInvalidWork || hadInvalidAccess) {
      const nextUrl = buildPortfolioUrl({ work, access, caseId });
      window.history.replaceState(null, '', nextUrl);
    }

    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(hashId);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      });
    }
  }, [initialLoc]);

  // Single popstate controller for Back / Forward across work, access, and case study
  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePortfolioLocation(window.location.search);
      setWorkFilter(parsed.work);
      setAccessFilter(parsed.access);
      setActiveCaseId(parsed.caseId);
      openedDirectlyRef.current = false;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const syncHistory = useCallback((next, { replace = false } = {}) => {
    const nextUrl = buildPortfolioUrl(next);
    if (replace) {
      window.history.replaceState(null, '', nextUrl);
    } else {
      window.history.pushState(null, '', nextUrl);
    }
  }, []);

  const handleFilterChange = useCallback(
    (nextWork) => {
      setWorkFilter(nextWork);
      syncHistory({ work: nextWork, access: accessFilter, caseId: activeCaseId, hash: '#projects' });
    },
    [accessFilter, activeCaseId, syncHistory]
  );

  const handleAccessChange = useCallback(
    (nextAccess) => {
      setAccessFilter(nextAccess);
      syncHistory({ work: workFilter, access: nextAccess, caseId: activeCaseId, hash: '#projects' });
    },
    [workFilter, activeCaseId, syncHistory]
  );

  const handleFilterBothFromHero = useCallback(
    (nextWork, nextAccess) => {
      setWorkFilter(nextWork);
      setAccessFilter(nextAccess);
      syncHistory({ work: nextWork, access: nextAccess, caseId: null, hash: '#projects' });
    },
    [syncHistory]
  );

  const handleOpenProject = useCallback(
    (projectId, triggerEl = null) => {
      const proj = getProjectById(projectId);
      if (!proj) return;
      suppressRestoreRef.current = false;
      modalOpenerRef.current = triggerEl || document.activeElement;
      openedDirectlyRef.current = false;
      setActiveCaseId(proj.id);
      syncHistory({
        work: workFilter,
        access: accessFilter,
        caseId: proj.id,
        hash: window.location.hash || '#projects',
      });
    },
    [workFilter, accessFilter, syncHistory]
  );

  const handleCloseProject = useCallback(() => {
    const wasDirect = openedDirectlyRef.current;
    openedDirectlyRef.current = false;
    setActiveCaseId(null);
    syncHistory(
      {
        work: workFilter,
        access: accessFilter,
        caseId: null,
        hash: window.location.hash || '#projects',
      },
      { replace: wasDirect }
    );
  }, [workFilter, accessFilter, syncHistory]);

  const startLabImport = useCallback(
    (opts = { initialTab: 'wave', challengeMode: false }) => {
      const reqId = ++labRequestIdRef.current;
      setLabConfig(opts);

      if (LabComponent) {
        setLabLoadState('ready');
        return;
      }

      setLabLoadState('loading');
      labTransitioningRef.current = false;
      loadAbyssLabModule()
        .then((mod) => {
          if (labRequestIdRef.current !== reqId) return; // Cancelled before load resolved
          labTransitioningRef.current = true;
          setLabComponent(() => mod.default);
          setLabLoadState('ready');
        })
        .catch(() => {
          if (labRequestIdRef.current !== reqId) return;
          labTransitioningRef.current = false;
          setLabLoadState('error');
        });
    },
    [LabComponent]
  );

  const handleLaunchLabFromGridOrCase = useCallback(
    (opts = { initialTab: 'wave', challengeMode: false }, triggerEl = null, { fromCase = false } = {}) => {
      if (fromCase) {
        // Preserve original opener (PF-04 case-to-lab transition)
        suppressRestoreRef.current = true;
        openedDirectlyRef.current = false;
        setActiveCaseId(null);
        syncHistory({ work: workFilter, access: accessFilter, caseId: null }, { replace: true });
      } else {
        suppressRestoreRef.current = false;
        modalOpenerRef.current = triggerEl || document.activeElement;
      }
      startLabImport(opts);
    },
    [accessFilter, startLabImport, syncHistory, workFilter]
  );

  const handleCloseOrCancelLab = useCallback(() => {
    labRequestIdRef.current += 1; // Invalidate any in-flight import promise
    suppressRestoreRef.current = false;
    setLabConfig(null);
    setLabLoadState('idle');
  }, []);

  const handleBuildSimilar = useCallback(
    (projectId) => {
      const proj = getProjectById(projectId);
      if (!proj) return;
      suppressRestoreRef.current = true;
      openedDirectlyRef.current = false;
      setActiveCaseId(null);
      syncHistory(
        { work: workFilter, access: accessFilter, caseId: null, hash: '#contact' },
        { replace: true }
      );
      setInspiredProjectId(proj.id);

      requestAnimationFrame(() => {
        const contactEl = document.getElementById('contact');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        contactEl?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        setContactFocusKey((k) => k + 1);
        suppressRestoreRef.current = false;
      });
    },
    [accessFilter, syncHistory, workFilter]
  );

  const handleRequestService = useCallback((serviceTitle) => {
    window.dispatchEvent(new CustomEvent('select-service', { detail: serviceTitle }));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('contact')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  const activeProject = getProjectById(activeCaseId);

  return (
    <div className="app-container">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <GlobalFX />

      <div id="app-shell" style={{ position: 'relative', zIndex: 10 }}>
        <Navbar />
        <main id="main-content" tabIndex={-1}>
          <AnimatedHero3D
            onOpenProject={handleOpenProject}
            onFilterProjects={handleFilterBothFromHero}
          />
          <About />
          <Services
            onRequestService={handleRequestService}
            onOpenProject={handleOpenProject}
          />
          <Projects
            filter={workFilter}
            accessFilter={accessFilter}
            onFilterChange={handleFilterChange}
            onAccessChange={handleAccessChange}
            onOpenProject={handleOpenProject}
            onLaunchLab={(opts, triggerEl) =>
              handleLaunchLabFromGridOrCase(opts, triggerEl, { fromCase: false })
            }
          />
          <Process />
          <Experience />
          <Skills onOpenProject={handleOpenProject} />
          <Achievements />
          <Contact
            inspiredProjectId={inspiredProjectId}
            onClearInspiredProject={() => setInspiredProjectId(null)}
            focusTriggerKey={contactFocusKey}
          />
        </main>
        <Footer />
      </div>

      {activeProject && (
        <ProjectModal
          key={activeProject.id}
          project={activeProject}
          filter={workFilter}
          accessFilter={accessFilter}
          openerRef={modalOpenerRef}
          shouldRestoreFocus={() => !suppressRestoreRef.current}
          onClose={handleCloseProject}
          onLaunchLab={(opts) =>
            handleLaunchLabFromGridOrCase(opts, null, { fromCase: true })
          }
          onBuildSimilar={handleBuildSimilar}
        />
      )}

      {labConfig && (labLoadState === 'loading' || labLoadState === 'error') && (
        <ModalDialog
          onClose={handleCloseOrCancelLab}
          labelledBy="lab-loader-title"
          initialFocusRef={labCancelBtnRef}
          openerRef={modalOpenerRef}
          shouldRestoreFocus={() => !labTransitioningRef.current}
        >
          <div className="surface-panel" style={{ background: '#0d121a', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <h3 id="lab-loader-title" style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem' }}>
                {labLoadState === 'loading' ? 'Opening lab…' : 'Could not open 3D Lab'}
              </h3>
              <button
                ref={labCancelBtnRef}
                type="button"
                className="proj-modal-close"
                onClick={handleCloseOrCancelLab}
                aria-label={labLoadState === 'loading' ? 'Cancel opening lab' : 'Close lab error'}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            {labLoadState === 'loading' ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)' }}>
                <Loader2 size={18} className="spin" aria-hidden="true" />
                <span>Loading simulation modules…</span>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.55 }}>
                The 3D Lab module failed to download. Project browsing and the Contact form remain available, or you can retry loading.
              </p>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {labLoadState === 'loading' ? (
                <button type="button" className="btn-action" onClick={handleCloseOrCancelLab}>
                  Cancel
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-action primary"
                    onClick={() => startLabImport(labConfig)}
                  >
                    <RefreshCw size={15} aria-hidden="true" /> Retry
                  </button>
                  <button
                    type="button"
                    className="btn-action"
                    onClick={() => window.location.reload()}
                  >
                    Reload page
                  </button>
                  <button type="button" className="btn-action" onClick={handleCloseOrCancelLab}>
                    Close
                  </button>
                </>
              )}
            </div>
          </div>
        </ModalDialog>
      )}

      {labConfig && labLoadState === 'ready' && LabComponent && (
        <LabComponent
          initialTab={labConfig.initialTab}
          challengeMode={labConfig.challengeMode}
          openerRef={modalOpenerRef}
          onClose={handleCloseOrCancelLab}
        />
      )}
    </div>
  );
}

export default App;
