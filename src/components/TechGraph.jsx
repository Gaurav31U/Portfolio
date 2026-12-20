import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { projects } from './projectsData';

const internships = [
  {
    title: 'Equal Microservices (Internship)',
    tech: ['Spring Boot'],
    tools: ['Java', 'MySQL', 'Redis', 'Docker', 'PII Encryption'],
    summary: 'Backend microservices at Equal: encryption, concurrency control and logging pipelines.',
  },
  {
    title: '10XR Backend (Internship)',
    tech: ['Ruby on Rails'],
    tools: ['Ruby', 'Apache Kafka', 'PostgreSQL', 'JWT / RBAC', 'OpenCV', 'GitHub Actions'],
    summary: '100+ REST APIs with auth, Kafka messaging and CI/CD at 10XR.',
  },
];

const HUBS = ['Android', 'Game Dev', '3D / WebGL', 'React', 'Django', 'Spring Boot', 'Ruby on Rails', 'C++ Systems', 'ML', 'LLM'];
const HUB_COLORS = ['#34d399', '#22d3ee', '#f59e0b', '#38bdf8', '#fb7185'];
const shortName = (t) => t.split(' (')[0].split(':')[0];

const fib = (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
};

const buildGraph = () => {
  const items = [...projects, ...internships];
  const hubs = HUBS.map((id, i) => ({
    id,
    kind: 'hub',
    color: HUB_COLORS[i % HUB_COLORS.length],
    pos: fib(i, HUBS.length).multiplyScalar(3.35),
  }));
  const hubById = Object.fromEntries(hubs.map((h) => [h.id, h]));

  const nodes = items.map((p, i) => {
    const dir = p.tech
      .reduce((v, t) => v.add(hubById[t].pos.clone().normalize()), new THREE.Vector3())
      .normalize();
    const pos = dir.multiplyScalar(5.55).add(fib(i, items.length).multiplyScalar(1.45));
    return { ...p, id: p.title, kind: 'project', pos };
  });

  hubs.forEach((h) => {
    h.count = nodes.filter((n) => n.tech.includes(h.id)).length;
  });

  const all = [...hubs, ...nodes];
  const centre = all.reduce((v, n) => v.add(n.pos), new THREE.Vector3()).divideScalar(all.length);
  all.forEach((n) => n.pos.sub(centre));
  const edges = nodes.flatMap((p) => p.tech.map((t) => ({ p, h: hubById[t] })));
  return { hubs, nodes, edges };
};

const { hubs, nodes, edges } = buildGraph();

// Animated signal pulse traveling along active edges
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

const Orb = ({ node, size, color, lit, on, onHover, onSelect, label, labelClass }) => {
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

const Scene = ({ active, setActive, selected, setSelected, fine, paused }) => {
  const controls = useRef();
  const isLit = (n) => {
    if (!active) return true;
    if (active.type === 'hub') return n.id === active.id || (n.kind === 'project' && n.tech.includes(active.id));
    const p = nodes.find((x) => x.id === active.id);
    return n.id === active.id || (n.kind === 'hub' && p?.tech.includes(n.id));
  };
  const focus = selected && [...hubs, ...nodes].find((n) => n.id === selected);

  return (
    <>
      <color attach="background" args={['#090d14']} />
      <fog attach="fog" args={['#090d14', 15, 32]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[8, 8, 8]} intensity={48} color="#f8fafc" />
      <pointLight position={[-8, -4, -6]} intensity={26} color="#22d3ee" />

      {edges.map(({ p, h }, idx) => {
        const lit = active && (active.type === 'hub' ? h.id === active.id : p.id === active.id);
        return (
          <React.Fragment key={p.id + h.id}>
            <Line
              points={[h.pos, p.pos]}
              color={lit ? h.color : '#64748b'}
              lineWidth={lit ? 2 : 1}
              transparent
              opacity={lit ? 0.9 : active ? 0.07 : 0.24}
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
          on={active?.id === h.id || selected === h.id}
          onHover={() => setActive({ type: 'hub', id: h.id })}
          onSelect={() => {
            setActive({ type: 'hub', id: h.id });
            setSelected(h.id);
          }}
          label={h.id}
          labelClass="tg3-hub"
        />
      ))}

      {nodes.map((n) => (
        <Orb
          key={n.id}
          node={n}
          size={0.14}
          color="#cbd5e1"
          lit={isLit(n)}
          on={active?.id === n.id || selected === n.id}
          onHover={() => setActive({ type: 'project', id: n.id })}
          onSelect={() => {
            setActive({ type: 'project', id: n.id });
            setSelected(n.id);
          }}
          label={shortName(n.title)}
          labelClass="tg3-proj"
        />
      ))}

      <OrbitControls
        ref={controls}
        enableZoom={false}
        enablePan={false}
        enableRotate={fine}
        autoRotate={!paused && !active && !selected}
        autoRotateSpeed={0.45}
        enableDamping
      />
      <CameraRig focus={focus} controls={controls} />
    </>
  );
};

const TechGraph = () => {
  const [active, setActive] = useState(null);
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const wrapRef = useRef(null);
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

  const clear = () => {
    setActive(null);
    setSelected(null);
  };
  const activeProject = active?.type === 'project' ? nodes.find((n) => n.id === active.id) : null;
  const hubProjects = active?.type === 'hub' ? nodes.filter((n) => n.tech.includes(active.id)) : [];
  const pick = (type, id) => {
    setActive({ type, id });
    setSelected(id);
  };

  return (
    <div className="tg-wrap" ref={wrapRef}>
      <div className="tg-canvas surface-panel" onMouseLeave={() => { if (!selected) setActive(null); }}>
        <Canvas
          camera={{ position: [0, 3, 15], fov: 48 }}
          dpr={[1, 1.5]}
          frameloop={visible ? 'always' : 'never'}
          onPointerMissed={clear}
          aria-label="Interactive 3D map of technologies and shipped projects"
        >
          <Scene
            active={active}
            setActive={setActive}
            selected={selected}
            setSelected={setSelected}
            fine={fine}
            paused={paused}
          />
        </Canvas>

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
          {selected && (
            <button type="button" className="tg3-btn" onClick={clear}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset view</span>
            </button>
          )}
        </div>

        <div className="tg3-hint">
          {fine ? 'Drag to orbit · Click any node to trace connections' : 'Tap a node to trace connections'}
        </div>
      </div>

      <aside className="tg-panel surface-panel" aria-live="polite">
        {!active && (
          <>
            <h3 className="tabular-nums">{nodes.length} projects across {hubs.length} stacks</h3>
            <p>Select a technology node to focus its camera orbit and stream live dependency paths.</p>
            <div className="tg-tools">
              {hubs.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  className="chip"
                  style={{ fontSize: '0.78rem', padding: '6px 12px', minHeight: '36px' }}
                  onClick={() => pick('hub', h.id)}
                >
                  {h.id}
                </button>
              ))}
            </div>
          </>
        )}

        {active?.type === 'hub' && (
          <>
            <div className="tg-meta tabular-nums">{hubProjects.length} connected builds</div>
            <h3>{active.id}</h3>
            <ul className="tg-list">
              {hubProjects.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive({ type: 'project', id: p.id })}
                    onClick={() => pick('project', p.id)}
                  >
                    {shortName(p.title)}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="tg3-back" onClick={clear}>
              ← All technologies
            </button>
          </>
        )}

        {activeProject && (
          <>
            <div className="tg-meta">{activeProject.tech.join(' · ')}</div>
            <h3>{activeProject.title}</h3>
            <p>{activeProject.summary}</p>
            <div className="tg-subhead">Stack &amp; tooling</div>
            <div className="tg-tools">
              {activeProject.tools.map((t) => (
                <span key={t} className="tech-tag">
                  {t}
                </span>
              ))}
            </div>
            <button type="button" className="tg3-back" onClick={clear}>
              ← All technologies
            </button>
          </>
        )}
      </aside>

      <style>{`
        .tg-wrap {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 320px;
          gap: 20px;
          margin-bottom: 32px;
        }
        .tg-canvas {
          padding: 0 !important;
          height: 540px;
          position: relative;
          background: #090d14 !important;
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
          min-height: 36px;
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
          min-height: 40px;
          font-family: var(--font-heading);
          font-size: 0.88rem;
          font-weight: 600;
        }
        .tg3-back:hover {
          color: var(--accent-green);
        }
        .tg-panel {
          display: flex;
          flex-direction: column;
          gap: 14px;
          align-self: start;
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
          min-height: 40px;
          text-align: left;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          color: var(--text-primary);
          padding: 8px 12px;
          border-radius: 8px;
          cursor: pointer;
          font-family: var(--font-heading);
          font-size: 0.88rem;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .tg-list button:hover,
        .tg-list button:focus-visible {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.08);
        }
        .tg-tools {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        @media (max-width: 1000px) {
          .tg-wrap {
            grid-template-columns: 1fr;
          }
          .tg-canvas {
            height: 420px;
          }
        }
      `}</style>
    </div>
  );
};

export default TechGraph;
