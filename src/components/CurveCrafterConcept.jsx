import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

// PF-06: Self-contained SVG road illustration for CurveCrafter case study
const WIDTH = 480;
const HEIGHT = 160;
const MID_Y = 80;
const UNIT_PX = 30;
const PEAK_X = 300; // (300 - 240) * pi / 120 = pi / 2 -> sin(pi / 2) = 1

const CurveCrafterConcept = () => {
  const [amplitude, setAmplitude] = useState(1);

  const roadPath = useMemo(() => {
    const pts = [];
    for (let x = 0; x <= WIDTH; x += 2) {
      const mathX = ((x - 240) * Math.PI) / 120;
      const y = MID_Y - UNIT_PX * amplitude * Math.sin(mathX);
      pts.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(2)}`);
    }
    return pts.join(' ');
  }, [amplitude]);

  const peakCy = MID_Y - UNIT_PX * amplitude;
  const shapeText =
    amplitude === 0
      ? 'Flat horizontal road (y = 0 across the graph).'
      : `Sine wave road with mathematical peak height ${amplitude} at x = π/2.`;

  return (
    <section className="cc-concept" aria-labelledby="cc-concept-title">
      <div className="cc-head">
        <div>
          <span className="cc-eyebrow">INTERACTIVE CONCEPT · ILLUSTRATION</span>
          <h4 id="cc-concept-title">Bend the equation-driven road</h4>
        </div>
        <button
          type="button"
          className="cc-reset-btn"
          onClick={() => setAmplitude(1)}
          aria-label="Reset hill height to 1"
        >
          <RotateCcw size={13} aria-hidden="true" /> Reset
        </button>
      </div>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="cc-svg"
        role="img"
        aria-label={`Graph-paper road curve for y = ${amplitude} sin(x)`}
      >
        <defs>
          <pattern id="cc-graph-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148, 163, 184, 0.14)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill="#080c13" />
        <rect width={WIDTH} height={HEIGHT} fill="url(#cc-graph-grid)" />
        {/* X and Y axes */}
        <line x1="0" y1={MID_Y} x2={WIDTH} y2={MID_Y} stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1.2" />
        <line x1="240" y1="0" x2="240" y2={HEIGHT} stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1.2" />
        {/* Road curve */}
        <path d={roadPath} fill="none" stroke="#34d399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Single peak marker */}
        <circle
          cx={PEAK_X}
          cy={peakCy}
          r="7"
          fill="#f59e0b"
          stroke="#080c13"
          strokeWidth="2"
        />
      </svg>

      <div className="cc-controls">
        <div className="cc-eq-row">
          <output htmlFor="cc-hill-height" className="cc-equation tabular-nums">
            y = {amplitude} · sin(x)
          </output>
          <span className="cc-peak-note tabular-nums">Peak y = {amplitude}</span>
        </div>

        <label className="cc-slider-label" htmlFor="cc-hill-height">
          <span>Hill height</span>
          <input
            id="cc-hill-height"
            type="range"
            min="0"
            max="2"
            step="0.25"
            value={amplitude}
            onChange={(e) => setAmplitude(parseFloat(e.target.value))}
            aria-valuetext={amplitude === 0 ? 'Flat road' : `Peak height ${amplitude}`}
          />
        </label>

        <p className="cc-shape-desc" aria-live="polite">
          {shapeText}
        </p>
      </div>

      <style>{`
        .cc-concept {
          margin: 16px 0 20px;
          border: 1px solid rgba(52, 211, 153, 0.28);
          background: rgba(8, 12, 19, 0.85);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .cc-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .cc-eyebrow {
          display: block;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          color: var(--accent-green);
          letter-spacing: 0.05em;
          margin-bottom: 2px;
        }
        .cc-head h4 {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .cc-reset-btn {
          min-height: 44px;
          padding: 6px 12px;
          border-radius: 7px;
          border: 1px solid var(--card-border);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.74rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          touch-action: manipulation;
        }
        .cc-reset-btn:hover {
          border-color: var(--accent-cyan);
          background: rgba(34, 211, 238, 0.08);
        }
        .cc-svg {
          width: 100%;
          height: auto;
          display: block;
          border-radius: 8px;
          border: 1px solid rgba(226, 232, 240, 0.08);
        }
        .cc-controls {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .cc-eq-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .cc-equation {
          font-family: var(--font-mono);
          font-size: 0.92rem;
          font-weight: 600;
          color: var(--accent-cyan);
        }
        .cc-peak-note {
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: var(--accent-amber);
        }
        .cc-slider-label {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--text-secondary);
        }
        .cc-slider-label input[type="range"] {
          width: 100%;
          min-height: 36px;
          accent-color: var(--accent-green);
          cursor: pointer;
        }
        .cc-shape-desc {
          font-size: 0.84rem;
          color: #cbd5e1;
          line-height: 1.45;
        }
      `}</style>
    </section>
  );
};

export default CurveCrafterConcept;
