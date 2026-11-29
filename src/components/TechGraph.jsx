import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { projects } from './projectsData';

// Internship work isn't in the projects list but belongs in the graph.
const internships = [
  { title: 'Equal Microservices (Internship)', tech: ['Spring Boot'], tools: ['Java', 'MySQL', 'Redis', 'Docker', 'PII Encryption'], summary: 'Backend microservices at Equal: encryption, concurrency control and logging pipelines.' },
  { title: '10XR Backend (Internship)', tech: ['Ruby on Rails'], tools: ['Ruby', 'Apache Kafka', 'PostgreSQL', 'JWT / RBAC', 'OpenCV', 'GitHub Actions'], summary: '100+ REST APIs with auth, Kafka messaging and CI/CD at 10XR.' },
];

const HUBS = ['Android', 'Game Dev', '3D / WebGL', 'React', 'Django', 'Spring Boot', 'Ruby on Rails', 'C++ Systems', 'ML', 'LLM'];
const HUB_COLORS = ['#00ff9c', '#00f0ff', '#a78bfa', '#ffd166', '#ff7ab6'];
const shortName = (t) => t.split(' (')[0].split(':')[0];

// Evenly spread points on a unit sphere (Fibonacci lattice).
const fib = (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r);
};

const buildGraph = () => {
  const items = [...projects, ...internships];
  const hubs = HUBS.map((id, i) => ({ id, kind: 'hub', color: HUB_COLORS[i % HUB_COLORS.length], pos: fib(i, HUBS.length).multiplyScalar(3.4) }));
  const hubById = Object.fromEntries(hubs.map((h) => [h.id, h]));
  const missing = items.flatMap((p) => p.tech).filter((t) => !hubById[t]);
  console.assert(missing.length === 0, 'TechGraph: unknown tech hubs', missing);

  // Each project sits outward from the average of its hubs, nudged so projects sharing hubs don't overlap.
  const nodes = items.map((p, i) => {
    const dir = p.tech.reduce((v, t) => v.add(hubById[t].pos.clone().normalize()), new THREE.Vector3()).normalize();
    const pos = dir.multiplyScalar(5.6).add(fib(i, items.length).multiplyScalar(1.5));
    return { ...p, id: p.title, kind: 'project', pos };
  });
  hubs.forEach((h) => { h.count = nodes.filter((n) => n.tech.includes(h.id)).length; });
  // Centre the cloud on the origin so the orbit spins around its middle.
  const all = [...hubs, ...nodes];
  const centre = all.reduce((v, n) => v.add(n.pos), new THREE.Vector3()).divideScalar(all.length);
  all.forEach((n) => n.pos.sub(centre));
  const edges = nodes.flatMap((p) => p.tech.map((t) => ({ p, h: hubById[t] })));
  return { hubs, nodes, edges };
};

const { hubs, nodes, edges } = buildGraph();

// Soft round glow used behind every orb (drawn once, shared).
const glowTexture = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

const Orb = ({ node, size, color, lit, on, onHover, onSelect, label, labelClass }) => {
  const halo = useRef();
  useFrame(({ clock }) => {
    if (halo.current) halo.current.scale.setScalar(size * (on ? 9 : 6) * (1 + Math.sin(clock.elapsedTime * 2 + size * 10) * 0.06));
  });
  return (
    <group position={node.pos}>
      <sprite ref={halo}>
        <spriteMaterial map={glowTexture} color={color} transparent opacity={lit ? 0.9 : 0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <mesh>
        <sphereGeometry args={[size, 32, 32]} />
        <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={lit ? (on ? 1.4 : 0.6) : 0.08}
          roughness={0.15} metalness={0.1} clearcoat={1} transparent opacity={lit ? 1 : 0.35} />
      </mesh>
      {/* Larger invisible sphere so small orbs are easy to hover and tap */}
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; onHover(); }}
        onPointerOut={() => { document.body.style.cursor = ''; }}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
      >
        <sphereGeometry args={[Math.max(size * 2.2, 0.45), 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Html center distanceFactor={11} position={[0, -size - 0.35, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[20, 0]}>
        <div className={`${labelClass} ${lit ? '' : 'dim'} ${on ? 'on' : ''}`}>{label}</div>
      </Html>
    </group>
  );
};

// Flies the orbit target to the selected node, and back to the centre when cleared.
const CameraRig = ({ focus, controls }) => {
  const goal = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    if (!controls.current) return;
    goal.copy(focus ? focus.pos : new THREE.Vector3());
    controls.current.target.lerp(goal, 0.06);
    // Narrow (portrait) canvases need the camera further back to fit the cloud's width.
    const wantDist = (focus ? 7 : 17.5) * Math.max(1, 0.95 / (size.width / size.height));
    const offset = camera.position.clone().sub(controls.current.target);
    offset.setLength(THREE.MathUtils.lerp(offset.length(), wantDist, 0.05));
    camera.position.copy(controls.current.target).add(offset);
    controls.current.update();
  });
  return null;
};

const Scene = ({ active, setActive, selected, setSelected, fine }) => {
  const controls = useRef();
  const isLit = (n) => {
    if (!active) return true;
    if (active.type === 'hub') return n.id === active.id || (n.kind === 'project' && n.tech.includes(active.id));
    const p = nodes.find((x) => x.id === active.id);
    return n.id === active.id || (n.kind === 'hub' && p.tech.includes(n.id));
  };
  const focus = selected && [...hubs, ...nodes].find((n) => n.id === selected);

  return (
    <>
      <color attach="background" args={['#04040a']} />
      <fog attach="fog" args={['#04040a', 14, 30]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[8, 8, 8]} intensity={60} />
      <pointLight position={[-8, -4, -6]} intensity={30} color="#8b5cf6" />
      <Stars radius={60} depth={40} count={2500} factor={3} fade speed={0.6} />

      {edges.map(({ p, h }) => {
        const lit = active && (active.type === 'hub' ? h.id === active.id : p.id === active.id);
        return (
          <Line key={p.id + h.id} points={[h.pos, p.pos]} color={lit ? h.color : '#9fb4c8'}
            lineWidth={lit ? 2 : 1} transparent opacity={lit ? 0.95 : active ? 0.05 : 0.22} />
        );
      })}

      {hubs.map((h) => (
        <Orb key={h.id} node={h} size={0.22 + h.count * 0.035} color={h.color} lit={isLit(h)} on={active?.id === h.id || selected === h.id}
          onHover={() => setActive({ type: 'hub', id: h.id })} onSelect={() => { setActive({ type: 'hub', id: h.id }); setSelected(h.id); }}
          label={h.id} labelClass="tg3-hub" />
      ))}
      {nodes.map((n) => (
        <Orb key={n.id} node={n} size={0.14} color="#cfefff" lit={isLit(n)} on={active?.id === n.id || selected === n.id}
          onHover={() => setActive({ type: 'project', id: n.id })} onSelect={() => { setActive({ type: 'project', id: n.id }); setSelected(n.id); }}
          label={shortName(n.title)} labelClass="tg3-proj" />
      ))}

      <OrbitControls ref={controls} enableZoom={false} enablePan={false} enableRotate={fine}
        autoRotate={!active && !selected} autoRotateSpeed={0.5} enableDamping />
      <CameraRig focus={focus} controls={controls} />
    </>
  );
};

const TechGraph = () => {
  const [active, setActive] = useState(null); // { type: 'hub' | 'project', id } — what's highlighted
  const [selected, setSelected] = useState(null); // node id the camera flew to
  const [visible, setVisible] = useState(false);
  const wrapRef = useRef(null);
  // Drag-to-rotate only with a mouse: on touch screens it would block page scrolling.
  const fine = useMemo(() => window.matchMedia('(pointer: fine)').matches, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrapRef.current);
    return () => io.disconnect();
  }, []);

  const clear = () => { setActive(null); setSelected(null); };
  const activeProject = active?.type === 'project' ? nodes.find((n) => n.id === active.id) : null;
  const hubProjects = active?.type === 'hub' ? nodes.filter((n) => n.tech.includes(active.id)) : [];
  const pick = (type, id) => { setActive({ type, id }); setSelected(id); };

  return (
    <div className="tg-wrap" ref={wrapRef}>
      <div className="tg-canvas card-cyber" onMouseLeave={() => { if (!selected) setActive(null); }}>
        <Canvas camera={{ position: [0, 3, 15], fov: 50 }} dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'}
          onPointerMissed={clear} aria-label="3D map of technologies and the projects built with them">
          <Scene active={active} setActive={setActive} selected={selected} setSelected={setSelected} fine={fine} />
        </Canvas>
        <div className="tg3-hint">{fine ? 'Drag to rotate · click a node to fly to it' : 'Tap a node to explore'}</div>
        {selected && <button className="tg3-reset" onClick={clear}>Reset view</button>}
      </div>

      <aside className="tg-panel card-cyber" aria-live="polite">
        {!active && (
          <>
            <div className="tg-kicker">TECH UNIVERSE</div>
            <h3>{nodes.length} projects · {hubs.length} technologies</h3>
            <p>Hover a glowing star to see what I built with it, or click to fly in. Pick a technology:</p>
            <div className="tg-tools">
              {hubs.map((h) => (
                <button key={h.id} className="chip" style={{ fontSize: '0.78rem', padding: '6px 12px' }} onClick={() => pick('hub', h.id)}>
                  {h.id}
                </button>
              ))}
            </div>
          </>
        )}
        {active?.type === 'hub' && (
          <>
            <div className="tg-kicker">{hubProjects.length} PROJECTS</div>
            <h3>{active.id}</h3>
            <ul className="tg-list">
              {hubProjects.map((p) => (
                <li key={p.id}>
                  <button onMouseEnter={() => setActive({ type: 'project', id: p.id })} onClick={() => pick('project', p.id)}>
                    {shortName(p.title)}
                  </button>
                </li>
              ))}
            </ul>
            <button className="tg3-back" onClick={clear}>← All technologies</button>
          </>
        )}
        {activeProject && (
          <>
            <div className="tg-kicker">{activeProject.tech.join(' · ')}</div>
            <h3>{activeProject.title}</h3>
            <p>{activeProject.summary}</p>
            <div className="tg-kicker" style={{ marginTop: '6px' }}>TOOLS USED</div>
            <div className="tg-tools">
              {activeProject.tools.map((t) => <span key={t} className="tech-tag">{t}</span>)}
            </div>
            <button className="tg3-back" onClick={clear}>← All technologies</button>
          </>
        )}
      </aside>

      <style>{`
        .tg-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 20px; margin-bottom: 40px; }
        .tg-canvas { padding: 0 !important; height: 620px; position: relative; background: #04040a !important; }
        .tg-canvas:hover { transform: none; }
        .tg3-hub, .tg3-proj { white-space: nowrap; transition: opacity 0.3s, color 0.3s; user-select: none; text-shadow: 0 0 8px rgba(0,0,0,0.9); }
        .tg3-hub { font-family: var(--font-mono); font-size: 15px; font-weight: 600; color: #fff6c8; }
        .tg3-proj { font-family: var(--font-heading); font-size: 13px; color: #c9d3de; }
        .tg3-hub.dim, .tg3-proj.dim { opacity: 0.15; }
        .tg3-hub.on, .tg3-proj.on { color: #ffe27a; font-size: 1.15em; }
        .tg3-hint {
          position: absolute; left: 16px; bottom: 14px; font-family: var(--font-mono); font-size: 0.7rem;
          color: var(--text-secondary); pointer-events: none;
        }
        .tg3-reset {
          position: absolute; right: 14px; top: 14px; background: rgba(8,8,12,0.8); color: #fff;
          border: 1px solid rgba(0,240,255,0.35); border-radius: 999px; padding: 6px 14px; cursor: pointer;
          font-family: var(--font-heading); font-size: 0.8rem;
        }
        .tg3-back { background: none; border: none; color: var(--accent-cyan); cursor: pointer; text-align: left; padding: 4px 0; font-family: var(--font-heading); font-size: 0.85rem; }
        .tg-panel { display: flex; flex-direction: column; gap: 12px; align-self: start; }
        .tg-panel:hover { transform: none; }
        .tg-panel h3 { font-family: var(--font-heading); font-size: 1.35rem; font-weight: 600; line-height: 1.25; }
        .tg-panel p { color: var(--text-secondary); font-size: 0.92rem; line-height: 1.6; }
        .tg-kicker { font-family: var(--font-mono); font-size: 0.7rem; letter-spacing: 1px; color: var(--accent-green); text-transform: uppercase; }
        .tg-list { list-style: none; display: flex; flex-direction: column; gap: 6px; }
        .tg-list button {
          width: 100%; text-align: left; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
          color: #fff; padding: 8px 12px; border-radius: 6px; cursor: pointer; font-family: var(--font-heading); font-size: 0.9rem;
        }
        .tg-list button:hover, .tg-list button:focus-visible { border-color: var(--accent-cyan); }
        .tg-tools { display: flex; flex-wrap: wrap; gap: 6px; }
        @media (max-width: 1000px) { .tg-wrap { grid-template-columns: 1fr; } .tg-canvas { height: 480px; } }
      `}</style>
    </div>
  );
};

export default TechGraph;
