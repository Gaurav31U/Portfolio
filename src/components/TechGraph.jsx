import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import CanvasBoundary from './CanvasBoundary';
import { checkWebGLSupport } from '../utils/webglSupport';
import { projects } from './projectsData';
import { EXPERIENCES } from '../data/profileData';

const HUBS = [
  'Android',
  'Game Dev',
  '3D / WebGL',
  'React',
  'Django',
  'Spring Boot',
  'Ruby on Rails',
  'C++ Systems',
  'ML',
  'LLM',
];
const HUB_COLORS = ['#34d399', '#22d3ee', '#f59e0b', '#38bdf8', '#fb7185'];
const shortName = (t) => t.split(' (')[0].split(':')[0];

const fib = (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
};

const buildGraph = () => {
  const projectEntries = projects.map((p) => ({
    id: p.id,
    kind: 'project',
    title: p.title,
    shortTitle: p.shortTitle || shortName(p.title),
    tech: p.tech,
    tools: p.tools,
    summary: p.summary,
  }));

  const roleEntries = EXPERIENCES.map((exp) => ({
    id: exp.id,
    kind: 'role',
    title: exp.shortTitle || `${exp.company} (${exp.role})`,
    shortTitle: exp.company,
    company: exp.company,
    role: exp.role,
    tech: exp.graphHubs,
    tools: exp.graphTools,
    summary: exp.summary,
  }));

  const items = [...projectEntries, ...roleEntries];

  const hubs = HUBS.map((id, i) => ({
    id,
    kind: 'hub',
    color: HUB_COLORS[i % HUB_COLORS.length],
    pos: fib(i, HUBS.length).multiplyScalar(3.35),
  }));
  const hubById = Object.fromEntries(hubs.map((h) => [h.id, h]));

  const nodes = items.map((entry, i) => {
    const dir = entry.tech
      .reduce((v, t) => v.add(hubById[t].pos.clone().normalize()), new THREE.Vector3())
      .normalize();
    const pos = dir.multiplyScalar(5.55).add(fib(i, items.length).multiplyScalar(1.45));
    return { ...entry, pos };
  });

  hubs.forEach((h) => {
    const connected = nodes.filter((n) => n.tech.includes(h.id));
    h.count = connected.length;
    h.projectCount = connected.filter((n) => n.kind === 'project').length;
    h.roleCount = connected.filter((n) => n.kind === 'role').length;
  });

  const all = [...hubs, ...nodes];
  const centre = all.reduce((v, n) => v.add(n.pos), new THREE.Vector3()).divideScalar(all.length);
  all.forEach((n) => n.pos.sub(centre));
  const edges = nodes.flatMap((p) => p.tech.map((t) => ({ p, h: hubById[t] })));
  return { hubs, nodes, edges, projectEntries, roleEntries };
};

const { hubs, nodes, edges, projectEntries, roleEntries } = buildGraph();

function EdgePulse({ from, to, color, speed = 0.75, phase = 0, paused }) {
  const ref = useRef();
  const progress = useRef(phase);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (!paused) {
      progress.current = (progress.current + delta * speed) % 1;
    }
    ref.current.position.lerpVectors(from, to, progress.current);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.07, 10, 10]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} toneMapped={false} />
    </mesh>
  );
}

const Orb = ({ node, size, color, lit, on, onHover, onHoverEnd, onSelect, label, labelClass }) => {
  const ringRef = useRef();

  useFrame(({ clock }) => {
    if (ringRef.current && on) {
      ringRef.current.rotation.z = clock.elapsedTime * 0.8;
    }
  });

  return (
    <group position={node.pos}>
      {on && (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[size * 1.45, size * 1.72, 32]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      )}
      <mesh>
        <sphereGeometry args={[size, 24, 24]} />
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={lit ? (on ? 1.25 : 0.45) : 0.08}
          roughness={0.22}
          metalness={0.2}
          clearcoat={0.8}
          transparent
          opacity={lit ? 1 : 0.32}
        />
      </mesh>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover();
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
          onHoverEnd?.();
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <sphereGeometry args={[Math.max(size * 2.2, 0.46), 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Html
        center
        distanceFactor={11}
        position={[0, -size - 0.34, 0]}
        style={{ pointerEvents: 'none' }}
        zIndexRange={[20, 0]}
      >
        <div className={`${labelClass} ${lit ? '' : 'dim'} ${on ? 'on' : ''}`}>{label}</div>
      </Html>
    </group>
  );
};

const CameraRig = ({ focus, controls }) => {
  const goal = useMemo(() => new THREE.Vector3(), []);
  const origin = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    if (!controls.current) return;
    goal.copy(focus ? focus.pos : origin);
    controls.current.target.lerp(goal, 0.07);
    const aspect = size.width / Math.max(1, size.height);
    const wantDist = (focus ? 7.2 : 16.8) * Math.max(1, 0.95 / aspect);
    const offset = camera.position.clone().sub(controls.current.target);
    offset.setLength(THREE.MathUtils.lerp(offset.length(), wantDist, 0.06));
    camera.position.copy(controls.current.target).add(offset);
    controls.current.update();
  });
  return null;
};

const Scene = ({ highlightTarget, committedId, setPreview, onCommitHub, onCommitEntry, fine, paused }) => {
  const controls = useRef();

  const isLit = (n) => {
    if (!highlightTarget) return true;
    if (highlightTarget.type === 'hub') {
      return n.id === highlightTarget.id || (n.kind !== 'hub' && n.tech.includes(highlightTarget.id));
    }
    const entry = nodes.find((x) => x.id === highlightTarget.id);
    return n.id === highlightTarget.id || (n.kind === 'hub' && entry?.tech.includes(n.id));
  };

  const focus = committedId ? [...hubs, ...nodes].find((n) => n.id === committedId) : null;

  return (
    <>
      <color attach="background" args={['#090d14']} />
      <fog attach="fog" args={['#090d14', 15, 32]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[8, 8, 8]} intensity={48} color="#f8fafc" />
      <pointLight position={[-8, -4, -6]} intensity={26} color="#22d3ee" />

      {edges.map(({ p, h }, idx) => {
        const lit =
          highlightTarget &&
          (highlightTarget.type === 'hub'
            ? h.id === highlightTarget.id
            : p.id === highlightTarget.id);
        return (
          <React.Fragment key={`${p.id}-${h.id}`}>
            <Line
              points={[h.pos, p.pos]}
              color={lit ? h.color : '#64748b'}
              lineWidth={lit ? 2 : 1}
              transparent
              opacity={lit ? 0.9 : highlightTarget ? 0.07 : 0.24}
            />
            {lit && (
              <EdgePulse
                from={h.pos}
                to={p.pos}
                color={h.color}
                phase={(idx * 0.23) % 1}
                paused={paused}
              />
            )}
          </React.Fragment>
        );
      })}

      {hubs.map((h) => (
        <Orb
          key={h.id}
          node={h}
          size={0.22 + h.count * 0.035}
          color={h.color}
          lit={isLit(h)}
          on={highlightTarget?.id === h.id || committedId === h.id}
          onHover={() => setPreview({ type: 'hub', id: h.id })}
          onHoverEnd={() => setPreview(null)}
          onSelect={() => onCommitHub(h.id)}
          label={h.id}
          labelClass="tg3-hub"
        />
      ))}

      {nodes.map((n) => (
        <Orb
          key={n.id}
          node={n}
          size={0.14}
          color={n.kind === 'role' ? '#34d399' : '#cbd5e1'}
          lit={isLit(n)}
          on={highlightTarget?.id === n.id || committedId === n.id}
          onHover={() => setPreview({ type: 'entry', id: n.id })}
          onHoverEnd={() => setPreview(null)}
          onSelect={() => onCommitEntry(n.id, null)}
          label={n.shortTitle}
          labelClass="tg3-proj"
        />
      ))}

      <OrbitControls
        ref={controls}
        enableZoom={false}
        enablePan={false}
        enableRotate={fine}
        autoRotate={!paused && !highlightTarget && !committedId}
        autoRotateSpeed={0.45}
        enableDamping
      />
      <CameraRig focus={focus} controls={controls} />
    </>
  );
};

// PF-11: Data-driven accessible list rendered inside .tg-canvas space when WebGL is unavailable/fails
function TechGraphFallback({ highlightId, committedHubId, onSelectHub, onSelectEntry, contextLost, onRetry }) {
  return (
    <div className="tg-fallback" role="region" aria-label="Technology and project list (WebGL fallback)">
      <div className="tg-fallback-head">
        <span>
          {contextLost
            ? '3D context lost · browsing technology index'
            : `${projectEntries.length} projects & ${roleEntries.length} roles by technology`}
        </span>
        {onRetry && (
          <button type="button" className="tg3-btn" onClick={onRetry}>
            Retry 3D
          </button>
        )}
      </div>

      <div className="tg-fallback-grid">
        {hubs.map((h) => {
          const connected = nodes.filter((n) => n.tech.includes(h.id));
          const isHighlighted = highlightId === h.id || committedHubId === h.id;
          return (
            <div key={h.id} className={`tg-fallback-hub ${isHighlighted ? 'active' : ''}`}>
              <button
                type="button"
                className="tg-fallback-hub-btn"
                aria-pressed={committedHubId === h.id}
                onClick={() => onSelectHub(h.id)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                  <span className="tg-fallback-dot" style={{ backgroundColor: h.color }} aria-hidden="true" />
                  <span>{h.id}</span>
                </span>
                <span className="tabular-nums tg-fallback-counts">
                  {h.projectCount}p{h.roleCount ? ` · ${h.roleCount}r` : ''}
                </span>
              </button>
              <div className="tg-fallback-items">
                {connected.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`tg-fallback-item ${highlightId === item.id ? 'lit' : ''}`}
                    onClick={() => onSelectEntry(item.id, h.id)}
                  >
                    {item.shortTitle}
                    {item.kind === 'role' ? ' (Intern)' : ''}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const TechGraph = ({ onOpenProject }) => {
  // PF-13: Split committed selection from transient hover/focus preview
  const [committed, setCommitted] = useState(null); // null | { type: 'hub', id } | { type: 'entry', id, fromHubId }
  const [preview, setPreview] = useState(null); // null | { type: 'hub', id } | { type: 'entry', id }
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [webglReady, setWebglReady] = useState(() => checkWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [canvasRetryKey, setCanvasRetryKey] = useState(0);

  const wrapRef = useRef(null);
  const panelRef = useRef(null);
  const listScrollTopRef = useRef(0);
  const lastHubItemIdRef = useRef(null);
  const itemBtnRefs = useRef({});
  const glCleanupRef = useRef(null);

  const fine = useMemo(
    () => (typeof window !== 'undefined' ? window.matchMedia('(pointer: fine)').matches : true),
    []
  );

  useEffect(() => {
    if (!wrapRef.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(wrapRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => () => glCleanupRef.current?.(), []);

  const clear = () => {
    setCommitted(null);
    setPreview(null);
    lastHubItemIdRef.current = null;
    listScrollTopRef.current = 0;
  };

  const commitHub = (hubId) => {
    setPreview(null);
    setCommitted({ type: 'hub', id: hubId });
    lastHubItemIdRef.current = null;
    listScrollTopRef.current = 0;
  };

  const commitEntry = (entryId, fromHubId = null) => {
    if (panelRef.current) {
      listScrollTopRef.current = panelRef.current.scrollTop;
    }
    if (fromHubId) {
      lastHubItemIdRef.current = entryId;
    }
    setPreview(null);
    setCommitted({ type: 'entry', id: entryId, fromHubId });
  };

  const returnToHub = (hubId) => {
    setPreview(null);
    setCommitted({ type: 'hub', id: hubId });
    requestAnimationFrame(() => {
      if (panelRef.current) {
        panelRef.current.scrollTop = listScrollTopRef.current;
      }
      const targetBtn = lastHubItemIdRef.current ? itemBtnRefs.current[lastHubItemIdRef.current] : null;
      targetBtn?.focus?.({ preventScroll: true });
    });
  };

  const navigateToExperience = (expId) => {
    const el = document.getElementById(expId) || document.getElementById('experience');
    if (el) {
      el.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
      el.focus?.({ preventScroll: true });
    }
  };

  const handleRetryWebGL = () => {
    setContextLost(false);
    setWebglReady(checkWebGLSupport());
    setCanvasRetryKey((k) => k + 1);
  };

  const committedHub = committed?.type === 'hub' ? hubs.find((h) => h.id === committed.id) : null;
  const committedEntry = committed?.type === 'entry' ? nodes.find((n) => n.id === committed.id) : null;
  const hubEntries = committedHub ? nodes.filter((n) => n.tech.includes(committedHub.id)) : [];

  const highlightTarget = preview || (committed ? { type: committed.type, id: committed.id } : null);
  const useFallback = !webglReady || contextLost;

  // Separate polite announcement tied ONLY to committed selection (never pointer travel!)
  const committedAnnouncement = committedHub
    ? `Selected ${committedHub.id}: ${committedHub.projectCount} ${committedHub.projectCount === 1 ? 'project' : 'projects'}${committedHub.roleCount ? `, ${committedHub.roleCount} ${committedHub.roleCount === 1 ? 'role' : 'roles'}` : ''}.`
    : committedEntry
    ? `Viewing ${committedEntry.title}.`
    : '';

  return (
    <div className="tg-wrap" ref={wrapRef}>
      <div
        className={`tg-canvas surface-panel ${useFallback ? 'fallback-active' : ''}`}
        onMouseLeave={() => setPreview(null)}
      >
        {useFallback ? (
          <TechGraphFallback
            highlightId={highlightTarget?.id || null}
            committedHubId={committedHub?.id || null}
            onSelectHub={commitHub}
            onSelectEntry={commitEntry}
            contextLost={contextLost}
            onRetry={handleRetryWebGL}
          />
        ) : (
          <CanvasBoundary
            resetKey={canvasRetryKey}
            onRetry={handleRetryWebGL}
            fallback={({ onRetry }) => (
              <TechGraphFallback
                highlightId={highlightTarget?.id || null}
                committedHubId={committedHub?.id || null}
                onSelectHub={commitHub}
                onSelectEntry={commitEntry}
                contextLost={false}
                onRetry={onRetry}
              />
            )}
          >
            <Canvas
              key={canvasRetryKey}
              camera={{ position: [0, 3, 15], fov: 48 }}
              dpr={[1, 1.5]}
              frameloop={visible ? 'always' : 'never'}
              onPointerMissed={clear}
              onCreated={({ gl }) => {
                glCleanupRef.current?.();
                const canvas = gl.domElement;
                const onLost = (e) => {
                  e.preventDefault();
                  setContextLost(true);
                };
                const onRestored = () => {
                  setContextLost(false);
                };
                canvas.addEventListener('webglcontextlost', onLost);
                canvas.addEventListener('webglcontextrestored', onRestored);
                glCleanupRef.current = () => {
                  canvas.removeEventListener('webglcontextlost', onLost);
                  canvas.removeEventListener('webglcontextrestored', onRestored);
                };
              }}
              aria-label="Interactive 3D map of technologies and shipped projects"
            >
              <Scene
                highlightTarget={highlightTarget}
                committedId={committed?.id || null}
                setPreview={setPreview}
                onCommitHub={commitHub}
                onCommitEntry={commitEntry}
                fine={fine}
                paused={paused}
              />
            </Canvas>
          </CanvasBoundary>
        )}

        {!useFallback && (
          <>
            <div className="tg3-toolbar">
              <button
                type="button"
                className="tg3-btn"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume topology orbit' : 'Pause topology orbit'}
                aria-pressed={paused}
              >
                {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                <span>{paused ? 'Play' : 'Pause'}</span>
              </button>
              {committed && (
                <button type="button" className="tg3-btn" onClick={clear}>
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset view</span>
                </button>
              )}
            </div>

            <div className="tg3-hint">
              {fine ? 'Drag to orbit · Click any node to trace connections' : 'Tap a node to trace connections'}
            </div>
          </>
        )}
      </div>

      {/* Note: NO aria-live on the aside itself so hover/focus previews stay quiet */}
      <aside className="tg-panel surface-panel" ref={panelRef}>
        <div className="sr-only" aria-live="polite">
          {committedAnnouncement}
        </div>

        {!committed && (
          <>
            <h3 className="tabular-nums">
              {projectEntries.length} projects &amp; {roleEntries.length} roles across {hubs.length} stacks
            </h3>
            <p>
              Select a technology node to compare connected portfolio projects and industry internships.
            </p>
            <div className="tg-tools">
              {hubs.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className="chip"
                  style={{ fontSize: '0.78rem', padding: '6px 12px', minHeight: '44px' }}
                  onMouseEnter={() => setPreview({ type: 'hub', id: h.id })}
                  onMouseLeave={() => setPreview(null)}
                  onFocus={() => setPreview({ type: 'hub', id: h.id })}
                  onBlur={() => setPreview(null)}
                  onClick={() => commitHub(h.id)}
                >
                  {h.id}
                </button>
              ))}
            </div>
          </>
        )}

        {committedHub && (
          <>
            <div className="tg-meta tabular-nums">
              {committedHub.projectCount} {committedHub.projectCount === 1 ? 'project' : 'projects'}
              {committedHub.roleCount > 0
                ? ` · ${committedHub.roleCount} ${committedHub.roleCount === 1 ? 'role' : 'roles'}`
                : ''}
            </div>
            <h3>{committedHub.id}</h3>
            <p style={{ fontSize: '0.84rem' }}>
              Hover or focus an entry to trace its edges; activate to inspect details.
            </p>
            <ul className="tg-list">
              {hubEntries.map((entry) => {
                const isPreviewed = preview?.type === 'entry' && preview.id === entry.id;
                return (
                  <li key={entry.id}>
                    <button
                      ref={(el) => {
                        itemBtnRefs.current[entry.id] = el;
                      }}
                      type="button"
                      className={isPreviewed ? 'previewed' : ''}
                      onMouseEnter={() => setPreview({ type: 'entry', id: entry.id })}
                      onMouseLeave={() => setPreview(null)}
                      onFocus={() => setPreview({ type: 'entry', id: entry.id })}
                      onBlur={() => setPreview(null)}
                      onClick={() => commitEntry(entry.id, committedHub.id)}
                    >
                      <span>{entry.shortTitle}</span>
                      <span className="tg-entry-kind">
                        {entry.kind === 'role' ? 'Internship' : 'Project'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="tg3-back" onClick={clear}>
              ← All technologies
            </button>
          </>
        )}

        {committedEntry && (
          <>
            <div className="tg-meta">
              {committedEntry.kind === 'role' ? 'INTERNSHIP ROLE' : 'PORTFOLIO PROJECT'} · {committedEntry.tech.join(' · ')}
            </div>
            <h3>{committedEntry.title}</h3>
            <p>{committedEntry.summary}</p>
            <div className="tg-subhead">Stack &amp; tooling</div>
            <div className="tg-tools">
              {committedEntry.tools.map((t) => (
                <span key={t} className="tech-tag">
                  {t}
                </span>
              ))}
            </div>

            <div className="tg-detail-actions">
              {committedEntry.kind === 'project' ? (
                <button
                  type="button"
                  className="btn-action primary"
                  style={{ width: '100%', minHeight: '44px' }}
                  onClick={(e) => onOpenProject?.(committedEntry.id, e.currentTarget)}
                >
                  <span>Open {committedEntry.shortTitle} case study</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ) : (
                <a
                  href={`#${committedEntry.id}`}
                  className="btn-action primary"
                  style={{ width: '100%', minHeight: '44px' }}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToExperience(committedEntry.id);
                  }}
                >
                  <span>View {committedEntry.company} under Experience</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              )}

              {committed?.fromHubId && (
                <button
                  type="button"
                  className="tg3-back"
                  onClick={() => returnToHub(committed.fromHubId)}
                >
                  ← Back to {committed.fromHubId}
                </button>
              )}

              <button type="button" className="tg3-back" onClick={clear}>
                ← All technologies
              </button>
            </div>
          </>
        )}
      </aside>

      <style>{`
        .tg-wrap {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          gap: 20px;
          margin-bottom: 32px;
        }
        .tg-canvas {
          padding: 0 !important;
          height: 540px;
          position: relative;
          background: #090d14 !important;
        }
        .tg-canvas.fallback-active {
          height: auto;
          min-height: 420px;
          overflow: visible;
        }
        .tg-fallback {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .tg-fallback-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--text-secondary);
        }
        .tg-fallback-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 12px;
        }
        .tg-fallback-hub {
          border: 1px solid var(--card-border);
          border-radius: 10px;
          padding: 10px;
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .tg-fallback-hub.active {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.05);
        }
        .tg-fallback-hub-btn {
          width: 100%;
          min-height: 44px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          padding: 6px 8px;
          border: none;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-primary);
          font-family: var(--font-heading);
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
          text-align: left;
        }
        .tg-fallback-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .tg-fallback-counts {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
        }
        .tg-fallback-items {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .tg-fallback-item {
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          color: var(--text-secondary);
          border-radius: 6px;
          padding: 6px 9px;
          min-height: 36px;
          font-family: var(--font-main);
          font-size: 0.78rem;
          cursor: pointer;
          text-align: left;
        }
        .tg-fallback-item:hover,
        .tg-fallback-item.lit {
          color: var(--text-primary);
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.08);
        }
        .tg3-hub, .tg3-proj {
          white-space: nowrap;
          transition: opacity 0.25s ease, color 0.25s ease;
          user-select: none;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.95);
        }
        .tg3-hub {
          font-family: var(--font-mono);
          font-size: 13.5px;
          font-weight: 600;
          color: #f8fafc;
        }
        .tg3-proj {
          font-family: var(--font-main);
          font-size: 12px;
          color: #cbd5e1;
        }
        .tg3-hub.dim, .tg3-proj.dim {
          opacity: 0.16;
        }
        .tg3-hub.on, .tg3-proj.on {
          color: #fbbf24;
          font-weight: 700;
        }
        .tg3-toolbar {
          position: absolute;
          top: 14px;
          right: 14px;
          display: flex;
          gap: 8px;
        }
        .tg3-btn {
          min-height: 44px;
          padding: 6px 12px;
          border-radius: 8px;
          background: rgba(14, 18, 26, 0.88);
          color: var(--text-primary);
          border: 1px solid var(--card-border);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          touch-action: manipulation;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .tg3-btn:hover {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.1);
        }
        .tg3-hint {
          position: absolute;
          left: 16px;
          bottom: 14px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
          pointer-events: none;
        }
        .tg3-back {
          background: none;
          border: none;
          color: var(--accent-cyan);
          cursor: pointer;
          text-align: left;
          padding: 8px 0;
          min-height: 44px;
          font-family: var(--font-heading);
          font-size: 0.88rem;
          font-weight: 600;
          touch-action: manipulation;
        }
        .tg3-back:hover {
          color: var(--accent-green);
        }
        .tg-panel {
          display: flex;
          flex-direction: column;
          gap: 14px;
          align-self: start;
          max-height: 540px;
          overflow-y: auto;
        }
        .tg-panel h3 {
          font-family: var(--font-heading);
          font-size: 1.3rem;
          font-weight: 700;
          line-height: 1.25;
        }
        .tg-panel p {
          color: var(--text-secondary);
          font-size: 0.92rem;
          line-height: 1.6;
        }
        .tg-meta {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--accent-green);
        }
        .tg-subhead {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .tg-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .tg-list button {
          width: 100%;
          min-height: 44px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          text-align: left;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          color: var(--text-primary);
          padding: 8px 12px;
          border-radius: 8px;
          cursor: pointer;
          font-family: var(--font-heading);
          font-size: 0.88rem;
          touch-action: manipulation;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .tg-list button:hover,
        .tg-list button:focus-visible,
        .tg-list button.previewed {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.08);
        }
        .tg-entry-kind {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--text-secondary);
          flex-shrink: 0;
        }
        .tg-tools {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .tg-detail-actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 6px;
        }
        @media (max-width: 1000px) {
          .tg-wrap {
            grid-template-columns: 1fr;
          }
          .tg-canvas {
            height: 420px;
          }
          .tg-panel {
            max-height: none;
          }
        }
      `}</style>
    </div>
  );
};

export default TechGraph;
