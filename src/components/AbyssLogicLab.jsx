import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Play, Pause, RotateCcw, X, Activity, Cpu, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';
import ModalDialog from './ModalDialog';
import CanvasBoundary from './CanvasBoundary';
import { checkWebGLSupport } from '../utils/webglSupport';
import { computeMonteCarloMetrics } from '../utils/monteCarloMetrics';

// --- MATH EXPRESSION EVALUATOR ---
const evaluateMathExpression = (expr, x, y, t) => {
  try {
    const cleanExpr = expr
      .toLowerCase()
      .replace(/sin/g, 'Math.sin')
      .replace(/cos/g, 'Math.cos')
      .replace(/tan/g, 'Math.tan')
      .replace(/exp/g, 'Math.exp')
      .replace(/sqrt/g, 'Math.sqrt')
      .replace(/abs/g, 'Math.abs')
      .replace(/pow/g, 'Math.pow')
      .replace(/pi/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/\^/g, '**');

    const fn = new Function('x', 'y', 't', `try { return ${cleanExpr}; } catch(e) { return 0; }`);
    const val = fn(x, y, t);
    return Number.isNaN(val) ? 0 : val;
  } catch {
    return 0;
  }
};

const MONTE_CARLO_WORKER_SOURCE = `
  self.onmessage = function(e) {
    const targetLimit = e.data.targetLimit;
    const batchSize = e.data.batchSize;
    let insideCount = e.data.insideCount || 0;
    let totalCount = e.data.totalCount || 0;

    function runBatch() {
      if (totalCount >= targetLimit) {
        self.postMessage({ type: 'done' });
        return;
      }

      const step = Math.min(batchSize, targetLimit - totalCount);
      const points = [];
      for (let i = 0; i < step; i++) {
        const x = Math.random() * 2 - 1;
        const y = Math.random() * 2 - 1;
        const inside = (x * x + y * y) <= 1;
        if (inside) insideCount++;
        totalCount++;
        if (i < 60) {
          points.push({ x, y, inside });
        }
      }

      self.postMessage({
        type: 'progress',
        total: totalCount,
        inside: insideCount,
        pi: (insideCount / totalCount) * 4,
        points: points
      });

      if (totalCount >= targetLimit) {
        self.postMessage({ type: 'done' });
      } else {
        setTimeout(runBatch, 15);
      }
    }
    runBatch();
  };
`;

function createMonteCarloWorker(onMessage) {
  const blob = new Blob([MONTE_CARLO_WORKER_SOURCE], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  worker.onmessage = onMessage;
  return worker;
}

// --- 3D WAVE MESH COMPONENT ---
function WaveMesh({ equation, speed, amplitude, color, isPaused }) {
  const geomRef = useRef();

  useFrame((state) => {
    if (isPaused) return;
    const t = state.clock.getElapsedTime() * speed;
    const geom = geomRef.current;
    if (!geom) return;

    const positionAttribute = geom.attributes.position;
    const array = positionAttribute.array;
    const count = positionAttribute.count;

    for (let i = 0; i < count; i++) {
      const x = array[i * 3];
      const y = array[i * 3 + 1];
      const z = evaluateMathExpression(equation, x, y, t);
      array[i * 3 + 2] = z * amplitude;
    }

    positionAttribute.needsUpdate = true;
    geom.computeVertexNormals();
  });

  return (
    <mesh rotation={[-Math.PI / 3, 0, 0]}>
      <planeGeometry ref={geomRef} args={[12, 12, 60, 60]} />
      <meshStandardMaterial
        color={color}
        wireframe
        emissive={color}
        emissiveIntensity={0.4}
        roughness={0.1}
        metalness={0.9}
        side={2}
      />
    </mesh>
  );
}

// --- MAIN PORTAL COMPONENT ---
export default function AbyssLogicLab({
  onClose,
  initialTab = 'wave',
  challengeMode = false,
  openerRef = null,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [challengeActive, setChallengeActive] = useState(Boolean(challengeMode));
  const [predictionGuess, setPredictionGuess] = useState(null);
  const closeBtnRef = useRef(null);

  // --- WAVE SIMULATION STATES ---
  const [equation, setEquation] = useState('sin(sqrt(x*x + y*y) - t) * 0.8');
  const [speed, setSpeed] = useState(1.2);
  const [amplitude, setAmplitude] = useState(1.0);
  const [accentColor, setAccentColor] = useState('#22d3ee');
  const [isWavePaused, setIsWavePaused] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [webglReady, setWebglReady] = useState(() => checkWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [waveRetryKey, setWaveRetryKey] = useState(0);
  const glCleanupRef = useRef(null);

  useEffect(() => () => glCleanupRef.current?.(), []);

  const wavePresets = [
    { name: 'Quantum Ripple', eq: 'sin(sqrt(x*x + y*y) - t) * 0.8', color: '#22d3ee' },
    { name: 'Interference Pattern', eq: '(sin(x - t) + cos(y - t)) * 0.5', color: '#34d399' },
    { name: 'Calculus Manifold', eq: 'cos(x/2) * sin(y/2) * sin(t) * 1.2', color: '#f59e0b' },
    { name: 'Decaying Wave', eq: 'sin(x - t) * cos(y - t) * exp(-0.05 * (x*x + y*y)) * 1.5', color: '#38bdf8' },
  ];

  // --- CALCULUS APPROXIMATOR STATES ---
  const [calcFunc, setCalcFunc] = useState('sin(x) + 1.5');
  const intervalA = -3;
  const intervalB = 3;
  const [partitions, setPartitions] = useState(12);
  const [endpointMode, setEndpointMode] = useState('mid');
  const [secantDx, setSecantDx] = useState(0.8);
  const [x0, setX0] = useState(0.5);

  const calcPresets = [
    { name: 'Sine Curve', eq: 'sin(x) + 1.5' },
    { name: 'Gaussian Distribution', eq: 'exp(-x*x) * 2' },
    { name: 'Cubic Polynomial', eq: '0.1 * x^3 - 0.5 * x^2 + 2' },
    { name: 'Damped Oscillation', eq: 'exp(-0.2 * abs(x)) * cos(2*x) + 1.5' },
  ];

  const calcCanvasRef = useRef(null);

  const exactIntegral = useMemo(() => {
    const N = 2000;
    const dx = (intervalB - intervalA) / N;
    let sum = 0;
    for (let i = 0; i < N; i++) {
      const x = intervalA + (i + 0.5) * dx;
      sum += evaluateMathExpression(calcFunc, x, 0, 0);
    }
    return sum * dx;
  }, [calcFunc, intervalA, intervalB]);

  const riemannSum = useMemo(() => {
    const dx = (intervalB - intervalA) / partitions;
    let sum = 0;
    for (let i = 0; i < partitions; i++) {
      let xEval = intervalA;
      if (endpointMode === 'left') {
        xEval = intervalA + i * dx;
      } else if (endpointMode === 'right') {
        xEval = intervalA + (i + 1) * dx;
      } else {
        xEval = intervalA + (i + 0.5) * dx;
      }
      sum += evaluateMathExpression(calcFunc, xEval, 0, 0);
    }
    return sum * dx;
  }, [calcFunc, intervalA, intervalB, partitions, endpointMode]);

  const calcError = Math.abs(riemannSum - exactIntegral);

  useEffect(() => {
    if (activeTab !== 'calculus' || !calcCanvasRef.current) return;
    const canvas = calcCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const xMin = intervalA - 1;
    const xMax = intervalB + 1;
    const yMin = -1;
    const yMax = 4;

    const toX = (val) => ((val - xMin) / (xMax - xMin)) * width;
    const toY = (val) => height - ((val - yMin) / (yMax - yMin)) * height;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
      ctx.beginPath();
      ctx.moveTo(toX(x), 0);
      ctx.lineTo(toX(x), height);
      ctx.stroke();
    }
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
      ctx.beginPath();
      ctx.moveTo(0, toY(y));
      ctx.lineTo(width, toY(y));
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, toY(0));
    ctx.lineTo(width, toY(0));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX(0), 0);
    ctx.lineTo(toX(0), height);
    ctx.stroke();

    const dx = (intervalB - intervalA) / partitions;
    ctx.lineWidth = 1;

    for (let i = 0; i < partitions; i++) {
      const xLeft = intervalA + i * dx;
      const xRight = xLeft + dx;
      let xEval = xLeft;
      if (endpointMode === 'left') xEval = xLeft;
      else if (endpointMode === 'right') xEval = xRight;
      else xEval = xLeft + dx / 2;

      const yVal = evaluateMathExpression(calcFunc, xEval, 0, 0);

      const rectGrad = ctx.createLinearGradient(0, toY(0), 0, toY(yVal));
      if (endpointMode === 'left') {
        rectGrad.addColorStop(0, 'rgba(0, 255, 156, 0.03)');
        rectGrad.addColorStop(1, 'rgba(0, 255, 156, 0.15)');
        ctx.fillStyle = rectGrad;
        ctx.strokeStyle = 'rgba(0, 255, 156, 0.4)';
      } else if (endpointMode === 'right') {
        rectGrad.addColorStop(0, 'rgba(139, 92, 246, 0.03)');
        rectGrad.addColorStop(1, 'rgba(139, 92, 246, 0.15)');
        ctx.fillStyle = rectGrad;
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
      } else {
        rectGrad.addColorStop(0, 'rgba(0, 240, 255, 0.03)');
        rectGrad.addColorStop(1, 'rgba(0, 240, 255, 0.15)');
        ctx.fillStyle = rectGrad;
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      }

      const rx = toX(xLeft);
      const ry = toY(Math.max(0, yVal));
      const rw = toX(xRight) - toX(xLeft);
      const rh = Math.abs(toY(yVal) - toY(0));

      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);

      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(toX(xEval), toY(yVal), 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let started = false;
    for (let px = 0; px <= width; px++) {
      const xVal = xMin + (px / width) * (xMax - xMin);
      const yVal = evaluateMathExpression(calcFunc, xVal, 0, 0);
      const cy = toY(yVal);
      if (Number.isNaN(cy) || !Number.isFinite(cy)) continue;

      if (!started) {
        ctx.moveTo(px, cy);
        started = true;
      } else {
        ctx.lineTo(px, cy);
      }
    }
    ctx.stroke();

    const y0 = evaluateMathExpression(calcFunc, x0, 0, 0);
    const x1 = x0 + secantDx;
    const y1 = evaluateMathExpression(calcFunc, x1, 0, 0);
    const secantSlope = (y1 - y0) / secantDx;

    const tangentDx = 0.0001;
    const yTangentDx = evaluateMathExpression(calcFunc, x0 + tangentDx, 0, 0);
    const tangentSlope = (yTangentDx - y0) / tangentDx;

    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(toX(x0), toY(y0), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7b00';
    ctx.beginPath();
    ctx.arc(toX(x1), toY(y1), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(236, 72, 153, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const secLineY = (x) => secantSlope * (x - x0) + y0;
    ctx.moveTo(toX(xMin), toY(secLineY(xMin)));
    ctx.lineTo(toX(xMax), toY(secLineY(xMax)));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 255, 156, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    const tanLineY = (x) => tangentSlope * (x - x0) + y0;
    ctx.moveTo(toX(xMin), toY(tanLineY(xMin)));
    ctx.lineTo(toX(xMax), toY(tanLineY(xMax)));
    ctx.stroke();

    ctx.font = '10px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText(`P (x0: ${x0.toFixed(2)})`, toX(x0) - 20, toY(y0) - 10);
    ctx.fillText('Q (x0+dx)', toX(x1) - 20, toY(y1) - 10);
  }, [activeTab, calcFunc, intervalA, intervalB, partitions, endpointMode, secantDx, x0]);

  // --- MONTE CARLO STATES & WORKER LOGIC ---
  const [totalSamples, setTotalSamples] = useState(0);
  const [insideSamples, setInsideSamples] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [runDone, setRunDone] = useState(false);
  const [targetLimit, setTargetLimit] = useState(challengeMode ? 10000 : 50000);
  const [pointsToDraw, setPointsToDraw] = useState([]);
  const [convergenceHistory, setConvergenceHistory] = useState([]);

  const workerRef = useRef(null);
  const monteCanvasRef = useRef(null);
  const trendCanvasRef = useRef(null);

  const mcMetrics = useMemo(
    () => computeMonteCarloMetrics(insideSamples, totalSamples),
    [insideSamples, totalSamples]
  );

  const handleWorkerMessage = useCallback((e) => {
    if (e.data.type === 'progress') {
      setTotalSamples(e.data.total);
      setInsideSamples(e.data.inside);
      setPointsToDraw((prev) => [...prev, ...e.data.points].slice(-600));
      setConvergenceHistory((prev) => [...prev, { count: e.data.total, value: e.data.pi }].slice(-200));
    } else if (e.data.type === 'done') {
      setIsRunning(false);
      setRunDone(true);
    }
  }, []);

  const resetWorkerInstance = useCallback(() => {
    if (workerRef.current) workerRef.current.terminate();
    workerRef.current = createMonteCarloWorker(handleWorkerMessage);
  }, [handleWorkerMessage]);

  useEffect(() => {
    resetWorkerInstance();
    return () => {
      if (workerRef.current) workerRef.current.terminate();
    };
  }, [resetWorkerInstance]);

  const startOrToggleMonteCarlo = (limitOverride = null) => {
    const limit = typeof limitOverride === 'number' ? limitOverride : targetLimit;
    if (isRunning) {
      setIsRunning(false);
      resetWorkerInstance();
      return;
    }

    let nextInside = insideSamples;
    let nextTotal = totalSamples;
    if (totalSamples >= limit) {
      nextInside = 0;
      nextTotal = 0;
      setInsideSamples(0);
      setTotalSamples(0);
      setPointsToDraw([]);
      setConvergenceHistory([]);
    }

    setRunDone(false);
    setIsRunning(true);
    workerRef.current.postMessage({
      targetLimit: limit,
      batchSize: 400,
      insideCount: nextInside,
      totalCount: nextTotal,
    });
  };

  const handleResetMonteCarlo = ({ clearGuess = false } = {}) => {
    setIsRunning(false);
    setRunDone(false);
    resetWorkerInstance();
    setTotalSamples(0);
    setInsideSamples(0);
    setPointsToDraw([]);
    setConvergenceHistory([]);
    if (clearGuess) {
      setPredictionGuess(null);
    }
  };

  useEffect(() => {
    if (activeTab !== 'montecarlo' || !monteCanvasRef.current) return;
    const canvas = monteCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;

    ctx.fillStyle = '#06060c';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    pointsToDraw.forEach((pt) => {
      const cx = (pt.x + 1) * (size / 2);
      const cy = (pt.y + 1) * (size / 2);
      ctx.fillStyle = pt.inside ? 'rgba(0, 240, 255, 0.45)' : 'rgba(236, 72, 153, 0.4)';
      ctx.beginPath();
      ctx.arc(cx, cy, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [activeTab, pointsToDraw]);

  useEffect(() => {
    if (activeTab !== 'montecarlo' || !trendCanvasRef.current) return;
    const canvas = trendCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.moveTo(0, h / 4);
    ctx.lineTo(w, h / 4);
    ctx.moveTo(0, (3 * h) / 4);
    ctx.lineTo(w, (3 * h) / 4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(0, 255, 156, 0.5)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    const piY = h - ((3.14159 - 2.5) / 1.5) * h;
    ctx.beginPath();
    ctx.moveTo(0, piY);
    ctx.lineTo(w, piY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '9px monospace';
    ctx.fillStyle = '#34d399';
    ctx.fillText('3.14159 (PI)', 5, piY - 4);

    if (convergenceHistory.length === 0) return;

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    convergenceHistory.forEach((item, index) => {
      const cx = convergenceHistory.length === 1 ? 0 : (index / (convergenceHistory.length - 1)) * w;
      const yVal = Math.max(2.5, Math.min(4.0, item.value));
      const cy = h - ((yVal - 2.5) / 1.5) * h;
      if (index === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }, [activeTab, convergenceHistory]);

  const handleRetryWave = () => {
    setContextLost(false);
    setWebglReady(checkWebGLSupport());
    setWaveRetryKey((k) => k + 1);
  };

  const waveFallbackActive = !webglReady || contextLost;

  return (
    <ModalDialog
      onClose={onClose}
      ariaLabel="ABYSS Logic Lab 3D Simulator"
      className="shared-modal-wide"
      initialFocusRef={closeBtnRef}
      openerRef={openerRef}
    >
      <div className="lab-container">
        {/* TOP HUD HEADER */}
        <div className="lab-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', minWidth: 0 }}>
            <div className="glowing-node" aria-hidden="true" />
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: '1.2rem', fontFamily: 'var(--font-heading)', letterSpacing: '1px', fontWeight: 'bold' }}>
                ABYSS <span style={{ color: 'var(--accent-green)' }}>LOGIC LAB</span>{' '}
                <span
                  style={{
                    fontSize: '0.65rem',
                    border: '1px solid rgba(0, 240, 255, 0.3)',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    color: 'var(--accent-cyan)',
                    marginLeft: '8px',
                  }}
                >
                  v2.0
                </span>
              </h2>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', margin: 0 }}>
                CLIENT-SIDE WebGL &amp; MATHEMATICAL COMPUTING ENVIRONMENT
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close Lab"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* NAVIGATION TABS */}
        <div className="lab-tabs" role="tablist" aria-label="Lab modules">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'wave'}
            className={`tab-btn ${activeTab === 'wave' ? 'active' : ''}`}
            onClick={() => setActiveTab('wave')}
          >
            <Sparkles size={16} aria-hidden="true" /> 3D WAVE MANIFOLD
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'calculus'}
            className={`tab-btn ${activeTab === 'calculus' ? 'active' : ''}`}
            onClick={() => setActiveTab('calculus')}
          >
            <Activity size={16} aria-hidden="true" /> CALCULUS INTEGRATOR
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'montecarlo'}
            className={`tab-btn ${activeTab === 'montecarlo' ? 'active' : ''}`}
            onClick={() => setActiveTab('montecarlo')}
          >
            <Cpu size={16} aria-hidden="true" /> MONTE CARLO (WORKER)
          </button>
        </div>

        {/* WORKSPACE LAYOUT */}
        <div className="lab-workspace">
          <div className="visualizer-field">
            {activeTab === 'wave' && (
              <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                {waveFallbackActive ? (
                  <div className="wave-webgl-fallback">
                    <p className="wave-fallback-title">3D WebGL preview is unavailable in this browser session.</p>
                    <p className="wave-fallback-eq">Active equation: z = {equation}</p>
                    <p className="wave-fallback-note">
                      Calculus Integrator and Monte Carlo (Worker) tabs remain fully interactive on 2D Canvas.
                    </p>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button type="button" className="hud-btn" onClick={handleRetryWave}>
                        Retry 3D
                      </button>
                      <button type="button" className="hud-btn" onClick={() => setActiveTab('montecarlo')}>
                        Open Monte Carlo
                      </button>
                    </div>
                  </div>
                ) : (
                  <CanvasBoundary
                    resetKey={waveRetryKey}
                    onRetry={handleRetryWave}
                    fallback={({ onRetry }) => (
                      <div className="wave-webgl-fallback">
                        <p className="wave-fallback-title">3D WebGL surface could not initialize.</p>
                        <p className="wave-fallback-eq">Active equation: z = {equation}</p>
                        <button type="button" className="hud-btn" onClick={onRetry}>
                          Retry 3D
                        </button>
                      </div>
                    )}
                  >
                    <Canvas
                      key={waveRetryKey}
                      camera={{ position: [0, 6, 8], fov: 50 }}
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
                    >
                      <ambientLight intensity={0.5} />
                      <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffffff" />
                      <pointLight position={[-10, -10, -10]} intensity={0.8} color={accentColor} />
                      <WaveMesh
                        equation={equation}
                        speed={speed}
                        amplitude={amplitude}
                        color={accentColor}
                        isPaused={isWavePaused}
                      />
                      <OrbitControls enableZoom={true} maxPolarAngle={Math.PI / 2} />
                      <gridHelper args={[15, 15, 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.03)']} position={[0, -2, 0]} />
                    </Canvas>
                  </CanvasBoundary>
                )}

                {!waveFallbackActive && (
                  <div className="hud-metric-card" style={{ position: 'absolute', bottom: '20px', left: '20px' }}>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>TELEMETRY</div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 'bold', fontFamily: 'var(--font-heading)', color: accentColor }}>
                      MESH DEFORMATION: {isWavePaused ? 'PAUSED' : '60 FPS'}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#fff', fontFamily: 'var(--font-mono)', marginTop: '4px' }}>
                      Vertices: 3,600 (GPU Compiled)
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'calculus' && (
              <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '15px', padding: '20px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontFamily: 'var(--font-heading)', color: 'var(--accent-cyan)' }}>
                      RIEMANN MANIFOLD &amp; LIMIT TANGENT PLOT
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Visualizing Riemann integration partitions and tangent approximations.
                    </p>
                  </div>
                  <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-green)', background: 'rgba(0, 255, 156, 0.08)', padding: '4px 10px', border: '1px solid rgba(0,255,156,0.15)', borderRadius: '3px' }}>
                    PRECISION: DYNAMIC
                  </div>
                </div>

                <div className="canvas-holder" style={{ flex: 1, minHeight: '260px', background: '#050508', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '6px', overflow: 'hidden', position: 'relative' }}>
                  <canvas ref={calcCanvasRef} width={680} height={350} style={{ width: '100%', height: '100%', display: 'block' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                  <div className="math-telemetry-box">
                    <span className="label">Analytical Integral</span>
                    <span className="value">{exactIntegral.toFixed(6)}</span>
                  </div>
                  <div className="math-telemetry-box">
                    <span className="label">Riemann Approximation</span>
                    <span className="value" style={{ color: endpointMode === 'mid' ? 'var(--accent-cyan)' : endpointMode === 'left' ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
                      {riemannSum.toFixed(6)}
                    </span>
                  </div>
                  <div className="math-telemetry-box">
                    <span className="label">Numerical Approximation Error</span>
                    <span className="value" style={{ color: calcError > 0.1 ? '#ff5555' : 'var(--accent-green)' }}>
                      {calcError.toFixed(6)}
                    </span>
                  </div>
                  <div className="math-telemetry-box">
                    <span className="label">Secant Slope Δx={secantDx.toFixed(3)}</span>
                    <span className="value" style={{ color: '#ec4899' }}>
                      {((evaluateMathExpression(calcFunc, x0 + secantDx, 0, 0) - evaluateMathExpression(calcFunc, x0, 0, 0)) / secantDx).toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'montecarlo' && (
              <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: '16px', padding: '18px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontFamily: 'var(--font-heading)', color: 'var(--accent-cyan)' }}>
                      OFF-THREAD MONTE CARLO SIMULATOR
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Offloading probabilistic sampling to a background Web Worker.
                    </p>
                  </div>
                  <div className={`worker-status-tag ${isRunning ? 'active' : ''}`}>
                    {isRunning ? 'THREAD: CALC_ACTIVE' : 'THREAD: IDLE'}
                  </div>
                </div>

                {/* PF-10: Guided π prediction challenge */}
                {challengeActive && (
                  <section className="mc-challenge-card" aria-labelledby="mc-challenge-title">
                    <div className="mc-challenge-head">
                      <div>
                        <span className="mc-challenge-kicker">ESTIMATE π CHALLENGE</span>
                        <h4 id="mc-challenge-title">What share of dots will land inside the circle?</h4>
                      </div>
                      <button
                        type="button"
                        className="mc-skip-btn"
                        onClick={() => setChallengeActive(false)}
                      >
                        Skip
                      </button>
                    </div>

                    <div className="mc-guess-row" role="group" aria-label="Guess circle dot share">
                      {['50', '79', '100'].map((pct) => {
                        const selected = predictionGuess === pct;
                        return (
                          <button
                            key={pct}
                            type="button"
                            className={`mc-guess-btn ${selected ? 'active' : ''}`}
                            aria-pressed={selected}
                            onClick={() => setPredictionGuess(pct)}
                          >
                            {pct}%
                          </button>
                        );
                      })}
                    </div>

                    <div className="mc-challenge-actions">
                      <button
                        type="button"
                        className="btn-action primary"
                        onClick={() => {
                          setTargetLimit(10000);
                          startOrToggleMonteCarlo(10000);
                        }}
                      >
                        {isRunning ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                        <span>
                          {isRunning
                            ? 'Pause run'
                            : totalSamples > 0 && totalSamples < 10000
                            ? 'Resume 10,000-sample run'
                            : 'Run 10,000-sample test'}
                        </span>
                      </button>

                      <button
                        type="button"
                        className="hud-btn"
                        onClick={() => handleResetMonteCarlo({ clearGuess: true })}
                      >
                        <RotateCcw size={14} aria-hidden="true" /> Restart
                      </button>
                    </div>

                    {!mcMetrics.hasSamples ? (
                      <p className="mc-challenge-note">
                        Choose a percentage and run the 10,000-sample test to measure how many random dots fall inside the unit circle.
                      </p>
                    ) : (
                      <div className="mc-challenge-result">
                        <div className="mc-result-grid tabular-nums">
                          <div>
                            <span className="mc-res-label">Your guess</span>
                            <strong className="mc-res-val">
                              {predictionGuess ? `${predictionGuess}%` : 'Skipped'}
                            </strong>
                          </div>
                          <div>
                            <span className="mc-res-label">Measured share</span>
                            <strong className="mc-res-val" style={{ color: 'var(--accent-cyan)' }}>
                              {mcMetrics.shareText}%
                            </strong>
                          </div>
                          <div>
                            <span className="mc-res-label">π estimate</span>
                            <strong className="mc-res-val" style={{ color: 'var(--accent-green)' }}>
                              {mcMetrics.piShortText}
                            </strong>
                          </div>
                        </div>
                        <p className="mc-challenge-note">
                          Because the unit circle (area π) sits inside a 2 × 2 square (area 4), π ≈ 4 × inside / total ({insideSamples.toLocaleString()} / {totalSamples.toLocaleString()}). Random coordinates cause each run to vary slightly around 3.1416 (theoretical share ≈ 78.5%).
                        </p>
                      </div>
                    )}

                    <div className="sr-only" aria-live="polite">
                      {runDone && mcMetrics.hasSamples
                        ? `Simulation finished. Measured share ${mcMetrics.shareText} percent. Pi estimate ${mcMetrics.piShortText}.`
                        : ''}
                    </div>
                  </section>
                )}

                <div className="mc-plots-grid">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                      PROBABILITY FIELD
                    </div>
                    <div style={{ flex: 1, background: '#050508', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px' }}>
                      <canvas ref={monteCanvasRef} width={260} height={260} style={{ maxWidth: '100%', height: 'auto', display: 'block', borderRadius: '4px' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', flexWrap: 'wrap', gap: '6px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>CONVERGENCE CURVE</span>
                      <span style={{ color: 'var(--accent-green)' }}>
                        Estimate: {mcMetrics.hasSamples ? mcMetrics.pi.toFixed(5) : '—'}
                      </span>
                    </div>
                    <div style={{ flex: 1, background: '#050508', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '6px', padding: '12px' }}>
                      <canvas ref={trendCanvasRef} width={300} height={236} style={{ width: '100%', height: '100%', display: 'block' }} />
                    </div>
                  </div>
                </div>

                {/* Stats panel reading from shared worker state */}
                <div className="mc-stats-grid tabular-nums">
                  <div className="math-telemetry-box">
                    <span className="label">Total Samples</span>
                    <span className="value" style={{ color: '#fff' }}>{totalSamples.toLocaleString()}</span>
                  </div>
                  <div className="math-telemetry-box">
                    <span className="label">In Circle Samples</span>
                    <span className="value" style={{ color: 'var(--accent-cyan)' }}>{insideSamples.toLocaleString()}</span>
                  </div>
                  <div className="math-telemetry-box">
                    <span className="label">Calculated π</span>
                    <span className="value" style={{ color: 'var(--accent-green)' }}>{mcMetrics.piLongText}</span>
                  </div>
                  <div className="math-telemetry-box">
                    <span className="label">Standard Deviation</span>
                    <span className="value" style={{ color: '#ec4899' }}>{mcMetrics.stdDevText}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* PARAMETERS CONFIG SIDEBAR */}
          <div className="lab-sidebar">
            <h3 style={{ fontSize: '0.85rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px', letterSpacing: '0.5px' }}>
              CONTROL INTERFACE
            </h3>

            {activeTab === 'wave' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '15px' }}>
                <div className="sidebar-group">
                  <label htmlFor="wave-equation-input">SYMBOLIC EQUATION f(x, y, t)</label>
                  <input
                    id="wave-equation-input"
                    type="text"
                    value={equation}
                    onChange={(e) => setEquation(e.target.value)}
                    className="cyber-input"
                  />
                </div>

                <div className="sidebar-group">
                  <div className="slider-header">
                    <label htmlFor="wave-speed-input">SIMULATION SPEED</label>
                    <span className="slider-val">{speed.toFixed(1)}x</span>
                  </div>
                  <input
                    id="wave-speed-input"
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="cyber-slider"
                  />
                </div>

                <div className="sidebar-group">
                  <div className="slider-header">
                    <label htmlFor="wave-amp-input">WAVE AMPLITUDE</label>
                    <span className="slider-val">{amplitude.toFixed(1)}</span>
                  </div>
                  <input
                    id="wave-amp-input"
                    type="range"
                    min="0.2"
                    max="2.5"
                    step="0.1"
                    value={amplitude}
                    onChange={(e) => setAmplitude(parseFloat(e.target.value))}
                    className="cyber-slider"
                  />
                </div>

                <div className="sidebar-group">
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                    ACCENT CHROMATICITY
                  </span>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    {['#22d3ee', '#34d399', '#f59e0b', '#38bdf8'].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setAccentColor(col)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '4px',
                          background: col,
                          border: accentColor === col ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                          boxShadow: accentColor === col ? `0 0 10px ${col}` : 'none',
                          cursor: 'pointer',
                        }}
                        aria-label={`Color ${col}`}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setIsWavePaused(!isWavePaused)}
                    className="hud-btn"
                    style={{ flex: 1 }}
                  >
                    {isWavePaused ? <Play size={14} style={{ marginRight: '6px' }} aria-hidden="true" /> : <Pause size={14} style={{ marginRight: '6px' }} aria-hidden="true" />}
                    {isWavePaused ? 'RESUME' : 'PAUSE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEquation('sin(sqrt(x*x + y*y) - t) * 0.8');
                      setSpeed(1.2);
                      setAmplitude(1.0);
                      setIsWavePaused(false);
                    }}
                    className="hud-btn glow-btn-purple"
                    aria-label="Reset Formula"
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                  </button>
                </div>

                <div className="presets-list">
                  <div className="presets-title">EQUATION ARCHIVES</div>
                  {wavePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="preset-selector-btn"
                      onClick={() => {
                        setEquation(preset.eq);
                        setAccentColor(preset.color);
                      }}
                    >
                      <span>{preset.name}</span>
                      <ArrowRight size={12} color="var(--accent-cyan)" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'calculus' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '15px' }}>
                <div className="sidebar-group">
                  <label htmlFor="calc-eq-input">SYMBOLIC EQUATION f(x)</label>
                  <input
                    id="calc-eq-input"
                    type="text"
                    value={calcFunc}
                    onChange={(e) => setCalcFunc(e.target.value)}
                    className="cyber-input"
                  />
                </div>

                <div className="sidebar-group">
                  <div className="slider-header">
                    <label htmlFor="calc-partitions-input">PARTITIONS (N)</label>
                    <span className="slider-val">{partitions}</span>
                  </div>
                  <input
                    id="calc-partitions-input"
                    type="range"
                    min="2"
                    max="100"
                    step="1"
                    value={partitions}
                    onChange={(e) => setPartitions(parseInt(e.target.value, 10))}
                    className="cyber-slider"
                  />
                </div>

                <div className="sidebar-group">
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.5px' }}>
                    ENDPOINT APPROXIMATION MODE
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px', marginTop: '8px' }}>
                    {['left', 'mid', 'right'].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setEndpointMode(mode)}
                        className={`mode-btn ${endpointMode === mode ? 'active' : ''}`}
                      >
                        {mode.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sidebar-group">
                  <div className="slider-header">
                    <label htmlFor="calc-secant-input">SECANT STEP (dx)</label>
                    <span className="slider-val">{secantDx.toFixed(3)}</span>
                  </div>
                  <input
                    id="calc-secant-input"
                    type="range"
                    min="0.005"
                    max="1.5"
                    step="0.005"
                    value={secantDx}
                    onChange={(e) => setSecantDx(parseFloat(e.target.value))}
                    className="cyber-slider"
                  />
                </div>

                <div className="sidebar-group">
                  <div className="slider-header">
                    <label htmlFor="calc-x0-input">ANCHOR POINT (x0)</label>
                    <span className="slider-val">{x0.toFixed(2)}</span>
                  </div>
                  <input
                    id="calc-x0-input"
                    type="range"
                    min="-2.0"
                    max="2.0"
                    step="0.05"
                    value={x0}
                    onChange={(e) => setX0(parseFloat(e.target.value))}
                    className="cyber-slider"
                  />
                </div>

                <div className="presets-list">
                  <div className="presets-title">INTEGRATION PRESETS</div>
                  {calcPresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="preset-selector-btn"
                      onClick={() => setCalcFunc(preset.eq)}
                    >
                      <span>{preset.name}</span>
                      <ArrowRight size={12} color="var(--accent-cyan)" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'montecarlo' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '15px' }}>
                <div className="sidebar-group">
                  <label htmlFor="mc-target-limit">TARGET SAMPLES LIMIT</label>
                  <select
                    id="mc-target-limit"
                    value={targetLimit}
                    onChange={(e) => setTargetLimit(parseInt(e.target.value, 10))}
                    className="cyber-input"
                    style={{ backgroundColor: '#05050a', color: '#f4f7fb', cursor: 'pointer' }}
                  >
                    <option value={10000}>10,000 Samples</option>
                    <option value={50000}>50,000 Samples</option>
                    <option value={200000}>200,000 Samples</option>
                    <option value={1000000}>1,000,000 Samples</option>
                  </select>
                </div>

                <div className="sidebar-group" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '6px', padding: '15px' }}>
                  <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-green)', fontWeight: 'bold', marginBottom: '8px' }}>
                    MONTE CARLO DESCRIPTION
                  </div>
                  <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: 0 }}>
                    Calculates π by plotting random coordinates (x, y) in [-1, 1] × [-1, 1].
                    The ratio of points inside the unit circle (x² + y² ≤ 1) to total points estimates π / 4.
                    Runs on a background worker to avoid rendering lockups.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button
                    type="button"
                    onClick={() => startOrToggleMonteCarlo()}
                    className={`hud-btn ${isRunning ? 'glow-btn-purple' : ''}`}
                    style={{ flex: 1 }}
                  >
                    {isRunning ? <Pause size={14} style={{ marginRight: '6px' }} aria-hidden="true" /> : <Play size={14} style={{ marginRight: '6px' }} aria-hidden="true" />}
                    {isRunning ? 'PAUSE' : 'SIMULATE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResetMonteCarlo({ clearGuess: true })}
                    className="hud-btn"
                    style={{ minWidth: '45px' }}
                    aria-label="Reset Monte Carlo"
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                  </button>
                </div>

                <div className="presets-list" style={{ border: 'none', background: 'transparent', padding: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                    <HelpCircle size={14} aria-hidden="true" />
                    <span>THREADING METADATA</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px', fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Worker State:</span>
                      <span style={{ color: isRunning ? 'var(--accent-green)' : '#fff' }}>{isRunning ? 'RUNNING' : 'SUSPENDED'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Sample Buffer:</span>
                      <span>600 points</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Render Rate:</span>
                      <span>60 Hz</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .lab-container {
          width: 100%;
          max-width: 1200px;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #0b0f17;
          border: 1px solid var(--card-border);
          box-shadow: 0 24px 70px rgba(0, 0, 0, 0.85);
          border-radius: 14px;
        }
        .lab-header {
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          background: rgba(255, 255, 255, 0.01);
        }
        .glowing-node {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent-green);
          box-shadow: 0 0 10px var(--accent-green);
          animation: labPulse 1.8s infinite;
          flex-shrink: 0;
        }
        .close-btn {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--card-border);
          border-radius: 8px;
          width: 44px;
          height: 44px;
          color: var(--text-secondary);
          cursor: pointer;
          transition: color 0.2s ease, border-color 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .close-btn:hover {
          color: #fb7185;
          border-color: rgba(251, 113, 133, 0.45);
        }
        .lab-tabs {
          display: flex;
          border-bottom: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.015);
          overflow-x: auto;
        }
        .tab-btn {
          min-height: 44px;
          padding: 12px 20px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-family: var(--font-heading);
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          white-space: nowrap;
          border-bottom: 2px solid transparent;
          transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
        }
        .tab-btn:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.02);
        }
        .tab-btn.active {
          color: var(--accent-cyan);
          border-bottom-color: var(--accent-cyan);
          background: rgba(0, 240, 255, 0.03);
        }
        .lab-workspace {
          flex: 1;
          display: grid;
          grid-template-columns: minmax(0, 1fr) 300px;
          overflow: hidden;
        }
        .visualizer-field {
          background: #020205;
          border-right: 1px solid rgba(255, 255, 255, 0.05);
          position: relative;
          overflow: hidden;
          min-width: 0;
        }
        .wave-webgl-fallback {
          height: 100%;
          padding: 28px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          gap: 12px;
        }
        .wave-fallback-title {
          font-family: var(--font-heading);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .wave-fallback-eq {
          font-family: var(--font-mono);
          font-size: 0.86rem;
          color: var(--accent-cyan);
        }
        .wave-fallback-note {
          font-size: 0.88rem;
          color: var(--text-secondary);
          max-width: 48ch;
        }
        .mc-challenge-card {
          border: 1px solid rgba(34, 211, 238, 0.35);
          background: rgba(14, 18, 26, 0.9);
          border-radius: 10px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .mc-challenge-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
          flex-wrap: wrap;
        }
        .mc-challenge-kicker {
          display: block;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--accent-green);
          letter-spacing: 0.05em;
          margin-bottom: 2px;
        }
        .mc-challenge-head h4 {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .mc-skip-btn {
          min-height: 44px;
          padding: 6px 12px;
          border-radius: 7px;
          border: 1px solid var(--card-border);
          background: transparent;
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.74rem;
          cursor: pointer;
        }
        .mc-skip-btn:hover {
          color: var(--text-primary);
          border-color: var(--accent-cyan);
        }
        .mc-guess-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .mc-guess-btn {
          min-height: 44px;
          min-width: 68px;
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
        }
        .mc-guess-btn.active {
          background: var(--accent-cyan);
          color: #05130e;
          border-color: var(--accent-cyan);
          font-weight: 700;
        }
        .mc-challenge-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .mc-challenge-result {
          border-top: 1px solid var(--card-border);
          padding-top: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .mc-result-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 10px;
        }
        .mc-res-label {
          display: block;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--text-secondary);
        }
        .mc-res-val {
          font-family: var(--font-mono);
          font-size: 1.05rem;
          color: var(--text-primary);
        }
        .mc-challenge-note {
          font-size: 0.84rem;
          color: #cbd5e1;
          line-height: 1.5;
        }
        .mc-plots-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          min-height: 240px;
        }
        .mc-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }
        .lab-sidebar {
          padding: 20px;
          background: rgba(255, 255, 255, 0.01);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .sidebar-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .sidebar-group label {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--text-secondary);
          letter-spacing: 0.5px;
        }
        .cyber-input {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 10px 12px;
          border-radius: 4px;
          color: #fff;
          font-family: var(--font-mono);
          font-size: 0.85rem;
          min-height: 44px;
          transition: border-color 0.2s ease;
        }
        .cyber-input option {
          background: #0b0f17;
          color: #f4f7fb;
        }
        .cyber-input:focus {
          border-color: var(--accent-cyan);
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.1);
        }
        .slider-header {
          display: flex;
          justify-content: space-between;
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: var(--text-secondary);
        }
        .slider-val {
          color: var(--accent-cyan);
          font-weight: bold;
        }
        .cyber-slider {
          width: 100%;
          min-height: 32px;
          accent-color: var(--accent-cyan);
          cursor: pointer;
        }
        .hud-btn {
          background: transparent;
          border: 1px solid rgba(226, 232, 240, 0.16);
          color: #fff;
          min-height: 44px;
          padding: 10px 16px;
          border-radius: 6px;
          font-family: var(--font-heading);
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .hud-btn:hover {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.08);
        }
        .glow-btn-purple {
          background: rgba(245, 158, 11, 0.1) !important;
          border-color: var(--accent-amber) !important;
        }
        .glow-btn-purple:hover {
          background: rgba(245, 158, 11, 0.18) !important;
        }
        .presets-list {
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding-top: 15px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .presets-title {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          color: var(--text-secondary);
          margin-bottom: 6px;
        }
        .preset-selector-btn {
          min-height: 44px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.04);
          padding: 8px 12px;
          border-radius: 4px;
          color: var(--text-secondary);
          font-family: var(--font-heading);
          font-size: 0.78rem;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
          text-align: left;
        }
        .preset-selector-btn:hover {
          border-color: rgba(0, 240, 255, 0.25);
          background: rgba(255, 255, 255, 0.03);
          color: #fff;
        }
        .mode-btn {
          min-height: 40px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--text-secondary);
          padding: 6px;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          border-radius: 4px;
          cursor: pointer;
          transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
        }
        .mode-btn:hover {
          color: #fff;
          border-color: rgba(255, 255, 255, 0.2);
        }
        .mode-btn.active {
          background: rgba(0, 240, 255, 0.05);
          border-color: var(--accent-cyan);
          color: var(--accent-cyan);
        }
        .hud-metric-card {
          background: rgba(5, 5, 8, 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          padding: 12px 18px;
        }
        .math-telemetry-box {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.04);
          padding: 12px 14px;
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .math-telemetry-box .label {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          color: var(--text-secondary);
        }
        .math-telemetry-box .value {
          font-size: 1rem;
          font-weight: bold;
          font-family: var(--font-mono);
          color: #fff;
        }
        .worker-status-tag {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          padding: 4px 10px;
          border-radius: 3px;
          color: var(--text-secondary);
        }
        .worker-status-tag.active {
          background: rgba(0, 255, 156, 0.08);
          border-color: var(--accent-green);
          color: var(--accent-green);
        }
        @keyframes labPulse {
          0% { box-shadow: 0 0 0 0 rgba(0, 255, 156, 0.5); }
          70% { box-shadow: 0 0 0 6px rgba(0, 255, 156, 0); }
          100% { box-shadow: 0 0 0 0 rgba(0, 255, 156, 0); }
        }
        @media (max-width: 991px) {
          .lab-container {
            height: 100dvh;
            border-radius: 0;
            border: none;
          }
          .lab-workspace {
            grid-template-columns: 1fr;
            overflow-y: auto;
          }
          .visualizer-field {
            min-height: 360px;
            overflow: visible;
          }
          .lab-sidebar {
            border-top: 1px solid rgba(255, 255, 255, 0.05);
            overflow-y: visible;
          }
          .mc-plots-grid {
            grid-template-columns: 1fr;
          }
          .mc-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 480px) {
          .mc-stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </ModalDialog>
  );
}
