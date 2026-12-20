import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { ArrowRight, Layers, Pause, Play, RotateCcw } from 'lucide-react';

const LAYERS = [
  {
    id: 'systems',
    code: 'L1',
    name: 'Systems & C++ Core',
    accent: '#34d399',
    summary: 'C++20, JNI packet capture, GPT-2 inference from scratch, HTTP/DNS/Redis/Git internals.',
    metrics: 'POSIX · OpenMP · Zero-copy',
  },
  {
    id: 'backend',
    code: 'L2',
    name: 'Distributed Backend',
    accent: '#f59e0b',
    summary: 'Java Spring Boot, Django, Rails, Kafka event streams, Redis concurrency & Docker/AWS.',
    metrics: '100+ APIs · -15% write failures',
  },
  {
    id: 'client',
    code: 'L3',
    name: 'Client, Mobile & 3D',
    accent: '#22d3ee',
    summary: 'Kotlin Jetpack Compose (3 apps on Play Store), Godot 4 physics games, Three.js WebGL.',
    metrics: '3 Play Apps · 60 FPS WebGL',
  },
];

// Deterministic particle field for spatial depth
function SpatialDust({ count = 260, paused }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const r = 3.2 + rand() * 5.2;
      const theta = rand() * Math.PI * 2;
      const y = (rand() - 0.5) * 5.5;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(theta) * r;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (!paused && ref.current) {
      ref.current.rotation.y += delta * 0.025;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.028} color="#94a3b8" transparent opacity={0.45} sizeAttenuation />
    </points>
  );
}

// Orbiting telemetry packet along a circular bus
function SignalPacket({ radius, speed, offset, y = 0.08, color, paused }) {
  const meshRef = useRef();
  const angleRef = useRef(offset);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    if (!paused) {
      angleRef.current += delta * speed;
    }
    meshRef.current.position.set(
      Math.cos(angleRef.current) * radius,
      y,
      Math.sin(angleRef.current) * radius
    );
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.055, 12, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} toneMapped={false} />
    </mesh>
  );
}

// Precision 3-layer engineering assembly with interactive teardown separation
function EngineeringRig({ explode, activeLayer, onSelectLayer, paused }) {
  const rootRef = useRef();
  const systemsRef = useRef();
  const backendRef = useRef();
  const clientRef = useRef();
  const rotorRef = useRef();
  const specimenRef = useRef();

  const guideLines = useMemo(() => {
    const corners = [
      [1.15, 1.15],
      [-1.15, 1.15],
      [1.15, -1.15],
      [-1.15, -1.15],
    ];
    return corners;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const spread = 0.42 + explode * 1.15;

    if (systemsRef.current) {
      systemsRef.current.position.y = THREE.MathUtils.lerp(systemsRef.current.position.y, -spread, 0.12);
    }
    if (backendRef.current) {
      backendRef.current.position.y = THREE.MathUtils.lerp(backendRef.current.position.y, 0, 0.12);
    }
    if (clientRef.current) {
      clientRef.current.position.y = THREE.MathUtils.lerp(clientRef.current.position.y, spread, 0.12);
    }

    if (!paused) {
      if (rootRef.current) {
        rootRef.current.rotation.y += delta * 0.14;
      }
      if (rotorRef.current) {
        rotorRef.current.rotation.y -= delta * 0.35;
      }
      if (specimenRef.current) {
        specimenRef.current.rotation.x = t * 0.45;
        specimenRef.current.rotation.y = t * 0.6;
        specimenRef.current.position.y = 0.32 + Math.sin(t * 1.8) * 0.05;
      }
    }
  });

  const layerOpacity = (id) => (!activeLayer || activeLayer === id ? 1 : 0.28);
  const isSelected = (id) => activeLayer === id;

  return (
    <group ref={rootRef} position={[0, -0.05, 0]}>
      {/* Ground reference ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.75, 0]}>
        <ringGeometry args={[1.95, 2.02, 64]} />
        <meshBasicMaterial color="#334155" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>

      {/* Vertical assembly alignment pins visible during teardown */}
      {guideLines.map(([x, z], idx) => (
        <Line
          key={idx}
          points={[
            [x, -(0.42 + explode * 1.15), z],
            [x, 0.42 + explode * 1.15, z],
          ]}
          color={explode > 0.15 ? '#22d3ee' : '#334155'}
          lineWidth={1}
          transparent
          opacity={0.18 + explode * 0.45}
          dashed
          dashSize={0.08}
          gapSize={0.06}
        />
      ))}

      {/* LAYER 1: SYSTEMS & C++ KERNEL */}
      <group
        ref={systemsRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer('systems');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        {/* Anodized baseplate */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.55, 0.16, 2.55]} />
          <meshStandardMaterial
            color="#111827"
            metalness={0.82}
            roughness={0.28}
            transparent
            opacity={layerOpacity('systems')}
          />
        </mesh>

        {/* Emerald perimeter bus */}
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[2.35, 0.03, 2.35]} />
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={isSelected('systems') ? 1.4 : 0.55}
            transparent
            opacity={layerOpacity('systems')}
          />
        </mesh>

        {/* Central compute die + heatsink fins */}
        <mesh position={[0, 0.17, 0]}>
          <boxGeometry args={[0.92, 0.14, 0.92]} />
          <meshStandardMaterial
            color="#1e293b"
            metalness={0.9}
            roughness={0.22}
            transparent
            opacity={layerOpacity('systems')}
          />
        </mesh>
        {[-0.3, -0.15, 0, 0.15, 0.3].map((offset, i) => (
          <mesh key={i} position={[offset, 0.27, 0]}>
            <boxGeometry args={[0.04, 0.09, 0.84]} />
            <meshStandardMaterial
              color="#64748b"
              metalness={0.88}
              roughness={0.25}
              transparent
              opacity={layerOpacity('systems')}
            />
          </mesh>
        ))}

        {/* Corner memory/register modules */}
        {[
          [0.9, 0.9],
          [-0.9, 0.9],
          [0.9, -0.9],
          [-0.9, -0.9],
        ].map(([x, z], idx) => (
          <mesh key={idx} position={[x, 0.16, z]}>
            <cylinderGeometry args={[0.12, 0.14, 0.16, 16]} />
            <meshStandardMaterial
              color="#0f172a"
              emissive="#34d399"
              emissiveIntensity={isSelected('systems') ? 0.9 : 0.35}
              metalness={0.7}
              roughness={0.3}
              transparent
              opacity={layerOpacity('systems')}
            />
          </mesh>
        ))}
      </group>

      {/* LAYER 2: DISTRIBUTED BACKEND & EVENT MESH */}
      <group
        ref={backendRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer('backend');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        {/* Main service distribution ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.045, 16, 64]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#d97706"
            emissiveIntensity={isSelected('backend') ? 1.3 : 0.5}
            metalness={0.65}
            roughness={0.25}
            transparent
            opacity={layerOpacity('backend')}
          />
        </mesh>

        {/* Rotating inner router core */}
        <group ref={rotorRef}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.035, 12, 48]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={0.9}
              roughness={0.2}
              transparent
              opacity={layerOpacity('backend')}
            />
          </mesh>

          {/* 4 radial microservice blades */}
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
            <group key={idx} rotation={[0, angle, 0]}>
              <mesh position={[1.02, 0, 0]}>
                <boxGeometry args={[0.48, 0.12, 0.28]} />
                <meshStandardMaterial
                  color="#1e293b"
                  metalness={0.75}
                  roughness={0.3}
                  transparent
                  opacity={layerOpacity('backend')}
                />
              </mesh>
              <mesh position={[1.25, 0.08, 0]}>
                <boxGeometry args={[0.1, 0.04, 0.18]} />
                <meshStandardMaterial
                  color="#f59e0b"
                  emissive="#f59e0b"
                  emissiveIntensity={isSelected('backend') ? 1.4 : 0.7}
                  transparent
                  opacity={layerOpacity('backend')}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Live event-bus packets */}
        <SignalPacket radius={1.38} speed={1.15} offset={0} y={0} color="#f59e0b" paused={paused} />
        <SignalPacket radius={1.38} speed={1.15} offset={Math.PI} y={0} color="#22d3ee" paused={paused} />
      </group>

      {/* LAYER 3: CLIENT SURFACES & 3D VIEWPORT */}
      <group
        ref={clientRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelectLayer('client');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        {/* Precision glass viewport deck */}
        <mesh>
          <boxGeometry args={[2.1, 0.06, 2.1]} />
          <meshPhysicalMaterial
            color="#0f172a"
            metalness={0.15}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.1}
            transparent
            opacity={0.72 * layerOpacity('client')}
          />
        </mesh>

        {/* Cyan viewport bezel frame */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <ringGeometry args={[0.88, 0.94, 48]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={isSelected('client') ? 1.5 : 0.75}
            side={THREE.DoubleSide}
            transparent
            opacity={layerOpacity('client')}
          />
        </mesh>

        {/* Suspended interactive 3D geometry specimen */}
        <mesh ref={specimenRef} position={[0, 0.32, 0]}>
          <icosahedronGeometry args={[0.36, 1]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#0891b2"
            emissiveIntensity={isSelected('client') ? 1.4 : 0.65}
            wireframe
            transparent
            opacity={layerOpacity('client')}
          />
        </mesh>

        {/* Inner core crystal */}
        <mesh position={[0, 0.32, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#22d3ee"
            emissiveIntensity={0.85}
            metalness={0.4}
            roughness={0.2}
            transparent
            opacity={layerOpacity('client')}
          />
        </mesh>
      </group>
    </group>
  );
}

const AnimatedHero3D = () => {
  const sectionRef = useRef(null);
  const [explode, setExplode] = useState(0.55);
  const [activeLayer, setActiveLayer] = useState(null);
  const [paused, setPaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [visible, setVisible] = useState(true);
  const finePointer = useMemo(
    () => (typeof window !== 'undefined' ? window.matchMedia('(pointer: fine)').matches : true),
    []
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const activeInfo = LAYERS.find((l) => l.id === activeLayer);

  const handleSelectLayer = (id) => {
    setActiveLayer((prev) => (prev === id ? null : id));
  };

  return (
    <section id="home" className="hero-shell" ref={sectionRef}>
      <div className="hero-grid">
        {/* Left: Editorial Copy & Proof */}
        <div className="hero-copy">
          <a href="#contact" className="availability-badge">
            <span className="status-dot" aria-hidden="true" />
            Available for select engineering projects
          </a>

          <h1 className="hero-title">
            Gaurav Kumar
            <span className="hero-subtitle">Systems, Full-Stack &amp; 3D Simulation Engineer</span>
          </h1>

          <p className="hero-lead">
            IIT (BHU) Computer Science &amp; Engineering graduate (B.Tech + M.Tech). I ship production Android apps (3 live on Google Play), fault-tolerant microservices, C++ infrastructure from scratch, and interactive 60 FPS WebGL simulations.
          </p>

          <div className="hero-actions">
            <a href="#contact" className="btn-action primary">
              Start a Project <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a href="#projects" className="btn-action">
              Explore Work
            </a>
            <div className="hero-socials">
              <a
                href="https://github.com/Gaurav31U"
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="Gaurav Kumar on GitHub"
              >
                <FaGithub size={18} aria-hidden="true" />
              </a>
              <a
                href="https://linkedin.com/in/gaurav31u"
                target="_blank"
                rel="noopener noreferrer"
                className="icon-btn"
                aria-label="Gaurav Kumar on LinkedIn"
              >
                <FaLinkedin size={18} aria-hidden="true" />
              </a>
            </div>
          </div>

          <dl className="hero-metrics tabular-nums">
            {[
              ['11+', 'Projects shipped'],
              ['3', 'Live on Google Play'],
              ['1775', 'Codeforces Expert'],
              ['2000+', 'Algorithms solved'],
            ].map(([value, label]) => (
              <div key={label} className="hero-metric">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right: Interactive 3D Stack Teardown Simulator */}
        <div className="hero-stage-wrap">
          <div className="hero-stage-header">
            <div className="hero-stage-title">
              <Layers size={15} color="var(--accent-cyan)" aria-hidden="true" />
              <span>3D STACK TEARDOWN</span>
            </div>
            <div className="hero-stage-controls">
              <button
                type="button"
                className="stage-ctrl-btn"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume 3D simulation' : 'Pause 3D simulation'}
                aria-pressed={paused}
              >
                {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
                <span>{paused ? 'Play' : 'Pause'}</span>
              </button>
              {activeLayer && (
                <button
                  type="button"
                  className="stage-ctrl-btn"
                  onClick={() => setActiveLayer(null)}
                  aria-label="Reset layer selection"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>All</span>
                </button>
              )}
            </div>
          </div>

          <div className="hero-canvas-box">
            <Canvas
              camera={{ position: [3.2, 2.3, 3.6], fov: 42 }}
              dpr={[1, 1.5]}
              frameloop={visible ? 'always' : 'never'}
              onPointerMissed={() => setActiveLayer(null)}
              aria-label="Interactive 3D teardown of engineering architecture layers"
            >
              <color attach="background" args={['#0b0f17']} />
              <ambientLight intensity={0.45} />
              <directionalLight position={[5, 7, 4]} intensity={1.8} color="#f8fafc" />
              <pointLight position={[-4, 2, -4]} intensity={12} color="#22d3ee" />
              <pointLight position={[3, -3, 3]} intensity={8} color="#10b981" />
              <EngineeringRig
                explode={explode}
                activeLayer={activeLayer}
                onSelectLayer={handleSelectLayer}
                paused={paused}
              />
              <SpatialDust paused={paused} />
              <OrbitControls
                enableZoom={false}
                enablePan={false}
                enableRotate={finePointer}
                enableDamping
                dampingFactor={0.08}
                maxPolarAngle={Math.PI * 0.62}
                minPolarAngle={Math.PI * 0.2}
              />
            </Canvas>

            {/* Layer Readout Overlay */}
            <div className="hero-readout" aria-live="polite">
              {activeInfo ? (
                <>
                  <div className="readout-top">
                    <span className="readout-code" style={{ color: activeInfo.accent }}>
                      {activeInfo.code} · {activeInfo.name}
                    </span>
                    <span className="readout-metrics tabular-nums">{activeInfo.metrics}</span>
                  </div>
                  <p className="readout-desc">{activeInfo.summary}</p>
                </>
              ) : (
                <p className="readout-hint">
                  {finePointer
                    ? 'Drag to orbit · Click any layer or select below to inspect'
                    : 'Tap any layer below to inspect architecture'}
                </p>
              )}
            </div>
          </div>

          {/* Teardown Controls Footer */}
          <div className="hero-stage-footer">
            <div className="layer-pills" role="group" aria-label="Select architecture layer">
              {LAYERS.map((layer) => {
                const active = activeLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    className={`layer-pill ${active ? 'active' : ''}`}
                    style={active ? { borderColor: layer.accent, color: layer.accent } : undefined}
                    aria-pressed={active}
                    onClick={() => handleSelectLayer(layer.id)}
                  >
                    <span className="layer-dot" style={{ backgroundColor: layer.accent }} aria-hidden="true" />
                    {layer.code} {layer.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>

            <label className="explode-control">
              <span className="explode-label tabular-nums">
                Teardown {Math.round(explode * 100)}%
              </span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                aria-label="Adjust 3D layer teardown separation"
              />
            </label>
          </div>
        </div>
      </div>

      <style>{`
        .hero-shell {
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: 104px 6% 64px;
          position: relative;
          z-index: 10;
        }
        .hero-grid {
          width: 100%;
          max-width: 1320px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
          gap: 44px;
          align-items: center;
        }
        .hero-copy {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 20px;
        }
        .hero-title {
          font-family: var(--font-heading);
          font-size: clamp(2.5rem, 4.8vw, 4.15rem);
          font-weight: 800;
          letter-spacing: -0.035em;
          line-height: 1.04;
          color: var(--text-primary);
          text-wrap: balance;
        }
        .hero-subtitle {
          display: block;
          margin-top: 8px;
          font-size: clamp(1.15rem, 2vw, 1.5rem);
          font-weight: 600;
          letter-spacing: -0.02em;
          color: var(--accent-cyan);
        }
        .hero-lead {
          color: var(--text-secondary);
          font-size: 1.05rem;
          line-height: 1.68;
          max-width: 58ch;
        }
        .hero-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 4px;
        }
        .hero-socials {
          display: flex;
          gap: 10px;
        }
        .hero-metrics {
          width: 100%;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-top: 12px;
          padding-top: 22px;
          border-top: 1px solid var(--card-border);
        }
        .hero-metric {
          display: flex;
          flex-direction: column-reverse;
          gap: 4px;
        }
        .hero-metric dd {
          font-family: var(--font-heading);
          font-size: 1.65rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--text-primary);
          line-height: 1.1;
        }
        .hero-metric dt {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
        }

        /* 3D Stage */
        .hero-stage-wrap {
          display: flex;
          flex-direction: column;
          background: #0b0f17;
          border: 1px solid var(--card-border);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 28px 60px -24px rgba(0, 0, 0, 0.85);
        }
        .hero-stage-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
        }
        .hero-stage-title {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          color: var(--text-primary);
        }
        .hero-stage-controls {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .stage-ctrl-btn {
          min-height: 34px;
          padding: 6px 11px;
          border-radius: 6px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.72rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          touch-action: manipulation;
          transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
        }
        .stage-ctrl-btn:hover {
          color: var(--text-primary);
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.08);
        }
        .hero-canvas-box {
          position: relative;
          height: 430px;
          width: 100%;
        }
        .hero-readout {
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 14px;
          padding: 10px 14px;
          border-radius: 10px;
          background: rgba(8, 10, 15, 0.84);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid var(--card-border);
          pointer-events: none;
        }
        .readout-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 4px;
        }
        .readout-code {
          font-family: var(--font-mono);
          font-size: 0.75rem;
          font-weight: 600;
        }
        .readout-metrics {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--text-secondary);
        }
        .readout-desc, .readout-hint {
          font-size: 0.82rem;
          color: #cbd5e1;
          line-height: 1.45;
        }
        .readout-hint {
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.74rem;
        }
        .hero-stage-footer {
          padding: 12px 16px;
          border-top: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.015);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          flex-wrap: wrap;
        }
        .layer-pills {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .layer-pill {
          min-height: 34px;
          padding: 5px 10px;
          border-radius: 6px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.02);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.72rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          touch-action: manipulation;
          transition: border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
        }
        .layer-pill:hover {
          color: var(--text-primary);
          border-color: rgba(226, 232, 240, 0.28);
        }
        .layer-pill.active {
          background: rgba(255, 255, 255, 0.06);
          font-weight: 600;
        }
        .layer-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .explode-control {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-left: auto;
        }
        .explode-label {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--text-secondary);
          min-width: 96px;
        }
        .explode-control input[type="range"] {
          width: 110px;
          accent-color: var(--accent-cyan);
          cursor: pointer;
        }

        @media (max-width: 1024px) {
          .hero-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .hero-canvas-box {
            height: 360px;
          }
        }
        @media (max-width: 600px) {
          .hero-shell {
            padding: 92px 18px 48px;
          }
          .hero-metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px;
          }
          .hero-canvas-box {
            height: 320px;
          }
        }
      `}</style>
    </section>
  );
};

export default AnimatedHero3D;
