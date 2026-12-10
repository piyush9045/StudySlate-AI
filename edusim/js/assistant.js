(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimAssistant = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const KNOWLEDGE_BASE = [
    {
      id: 'projectile-motion',
      title: 'Projectile Motion',
      category: 'Physics',
      keywords: ['projectile', 'trajectory', 'launch', 'angle', 'range', 'flight time', 'max height', 'parabola', 'throw', 'gravity'],
      summary:
        'Projectile motion happens whenever an object is launched into the air and moves under gravity alone. Its secret is that horizontal motion (left-right) and vertical motion (up-down) act independently!',
      steps: [
        'Split the initial speed v₀ into two parts: horizontal v₀ₓ = v₀·cos(θ) and vertical v₀ᵧ = v₀·sin(θ).',
        'Horizontal speed stays constant because no horizontal force pushes or pulls the object (ignoring air resistance).',
        'Vertical speed shrinks by g = 9.81 m/s² every second going up, hits 0 at the peak, and speeds up coming down.',
        'Find time to peak (v₀ᵧ / g), double it for flat-ground flight time, and multiply by v₀ₓ for total horizontal range.'
      ],
      example:
        'If you kick a ball at 20 m/s at 45°, v₀ₓ ≈ 14.14 m/s and v₀ᵧ ≈ 14.14 m/s. It rises for 1.44 s to a peak of 10.19 m, stays airborne for 2.88 s, and lands 40.77 m away!',
      formula: 'Hₘₐₓ = v₀ᵧ² / (2g)   |   T = 2v₀ᵧ / g   |   R = (v₀² · sin 2θ) / g',
      labAction: { view: 'physics', label: 'Open 45° Optimal Throw in Physics Lab', preset: { velocity: 20, angle: 45, gravity: 9.81, initialHeight: 0 } }
    },
    {
      id: 'ohms-law',
      title: "Ohm's Law (V = I × R)",
      category: 'Electronics',
      keywords: ['ohm', 'voltage', 'current', 'resistance', 'circuit', 'amp', 'volt', 'resistor', 'power', 'watt', 'electricity'],
      summary:
        "Ohm's Law connects three core electrical quantities: Voltage (the electrical push), Current (how fast charge flows), and Resistance (how strongly the path opposes flow).",
      steps: [
        'Think of a water pipe: Voltage (V) is water pressure, Current (I) is water flow rate, and Resistance (R) is how narrow the pipe is.',
        'To find current, divide voltage by resistance: I = V / R.',
        'Higher voltage pushes more current through the same resistor. Higher resistance squeezes current down.',
        'Multiply voltage by current (P = V × I) to see how much heat or light power the circuit uses in Watts.'
      ],
      example:
        'Connect a 12 V battery to a 100 Ω resistor: I = 12 / 100 = 0.12 A (120 mA). Power dissipated = 12 V × 0.12 A = 1.44 W.',
      formula: 'I = V / R   |   V = I · R   |   P = V · I = I² · R',
      labAction: { view: 'electronics', label: "Test 12V / 100Ω in Electronics Lab", preset: { voltage: 12, resistance: 100, switchClosed: true } }
    },
    {
      id: 'linear-equations',
      title: 'Linear Equations (y = mx + b)',
      category: 'Mathematics',
      keywords: ['linear', 'line', 'slope', 'intercept', 'mx+b', 'gradient', 'straight'],
      summary:
        'A linear equation graphs as a straight line because y changes at a steady, constant rate every time x increases by 1.',
      steps: [
        'Look at m (the slope): it tells you "rise over run" — how much y goes up (or down if negative) for every +1 step in x.',
        'Look at b (the y-intercept): it is the starting height (0, b) where the line crosses the vertical y-axis.',
        'To find the x-intercept (where y = 0), solve mx + b = 0, giving x = −b / m (when m ≠ 0).',
        'If m = 0, the line is completely flat (horizontal) at y = b.'
      ],
      example:
        'For y = 2x − 4: start at (0, −4), then step right 1 and up 2 repeatedly. It crosses the x-axis at (2, 0).',
      formula: 'y = m·x + b   |   Slope m = (y₂ − y₁) / (x₂ − x₁)   |   x-intercept = −b / m',
      labAction: { view: 'math', label: 'Plot y = 2x - 4 in Math Lab', preset: { mode: 'linear', m: 2, b: -4 } }
    },
    {
      id: 'quadratic-equations',
      title: 'Quadratic Equations & Parabolas',
      category: 'Mathematics',
      keywords: ['quadratic', 'parabola', 'vertex', 'discriminant', 'roots', 'ax^2', 'x^2', 'factor', 'symmetry'],
      summary:
        'A quadratic equation y = ax² + bx + c creates a U-shaped curve called a parabola. The sign of "a" tells you whether it opens upward like a cup or downward like an arch.',
      steps: [
        'Check the sign of a: if a > 0 the parabola opens upward (has a minimum); if a < 0 it opens downward (has a maximum).',
        'Find the vertex (turning point) x-coordinate using h = −b / (2a), then plug h back in to get k.',
        'Compute the discriminant Δ = b² − 4ac to know how many times the curve hits the x-axis.',
        'If Δ > 0 there are 2 real roots; if Δ = 0 there is 1 repeated root; if Δ < 0 the roots are complex and the curve never touches the x-axis.'
      ],
      example:
        'For y = x² − 4x + 3: a = 1, b = −4, c = 3. Vertex is at x = 2, y = −1. Discriminant Δ = 16 − 12 = 4 > 0, giving roots x = 1 and x = 3.',
      formula: 'x = (−b ± √(b² − 4ac)) / (2a)   |   Vertex x = −b / (2a)',
      labAction: { view: 'math', label: 'Explore y = x² - 4x + 3 in Math Lab', preset: { mode: 'quadratic', a: 1, b: -4, c: 3 } }
    },
    {
      id: 'short-circuit-power',
      title: 'Electrical Power & Short Circuits',
      category: 'Electronics',
      keywords: ['short circuit', 'overload', 'heat', 'fuse', 'safety', 'danger', 'burn'],
      summary:
        'When resistance becomes tiny while voltage stays high, current surges uncontrollably and turns electrical energy into intense heat—this is a short circuit.',
      steps: [
        'Recall I = V / R and Power P = V² / R.',
        'If R drops by 10×, current jumps 10× AND heat power jumps 10×.',
        'Wires and resistors have safe wattage limits; exceeding them causes overheating, sparks, or melted insulation.',
        'Fuses and circuit breakers protect circuits by opening the switch automatically when current exceeds a safe limit.'
      ],
      example:
        'Across a 12 V car battery, a 120 Ω lamp draws 0.1 A (1.2 W). A 0.5 Ω accidental short draws 24 A (288 W) — 240× more heat!',
      formula: 'P = V² / R = I² · R',
      labAction: { view: 'electronics', label: 'Simulate High-Load Warning in Electronics Lab', preset: { voltage: 24, resistance: 5, switchClosed: true } }
    }
  ];

  /**
   * Parses inline calculation requests like "v=20 angle=45" or "V=12 R=4" or "a=1 b=-5 c=6".
   */
  function tryLiveCalculation(query) {
    const q = query.toLowerCase();

    // Projectile quick solver: looks for velocity/v and angle/theta
    const vMatch = q.match(/(?:v|vel|velocity|speed)\s*[=:]\s*([0-9.]+)/i);
    const angleMatch = q.match(/(?:angle|theta|deg|a)\s*[=:]\s*([0-9.]+)/i);
    if (vMatch && angleMatch && !q.includes('r=') && !q.includes('res')) {
      const v0 = Number(vMatch[1]);
      const theta = Number(angleMatch[1]);
      if (Number.isFinite(v0) && Number.isFinite(theta) && v0 >= 0.5 && v0 <= 200 && theta >= 0 && theta <= 90) {
        const g = 9.81;
        const rad = (theta * Math.PI) / 180;
        const vx = v0 * Math.cos(rad);
        const vy = v0 * Math.sin(rad);
        const maxH = (vy * vy) / (2 * g);
        const time = (2 * vy) / g;
        const range = vx * time;
        return {
          title: `Live Projectile Calculation (v₀ = ${v0} m/s, θ = ${theta}°)`,
          category: 'Physics Solver',
          summary: `Calculated locally using standard Earth gravity (g = 9.81 m/s²) from ground level:`,
          steps: [
            `Horizontal component: v₀ₓ = ${v0} · cos(${theta}°) = ${vx.toFixed(2)} m/s`,
            `Vertical component: v₀ᵧ = ${v0} · sin(${theta}°) = ${vy.toFixed(2)} m/s`,
            `Maximum Height: Hₘₐₓ = v₀ᵧ² / (2g) = ${maxH.toFixed(2)} m`,
            `Flight Time: T = 2v₀ᵧ / g = ${time.toFixed(2)} s`,
            `Horizontal Range: R = v₀ₓ · T = ${range.toFixed(2)} m`
          ],
          example: `Your projectile peaks at ${maxH.toFixed(2)} m and lands ${range.toFixed(2)} m away after ${time.toFixed(2)} s.`,
          formula: 'Hₘₐₓ = v₀ᵧ² / (2g)  |  T = 2v₀ᵧ / g  |  R = v₀ₓ · T',
          labAction: { view: 'physics', label: 'Load These Numbers in Physics Lab', preset: { velocity: v0, angle: theta, gravity: 9.81, initialHeight: 0 } }
        };
      }
    }

    // Ohm's Law quick solver: V=... and R=...
    const voltMatch = q.match(/(?:v|volt|voltage)\s*[=:]\s*([0-9.]+)/i);
    const resMatch = q.match(/(?:r|res|resistance|ohm)\s*[=:]\s*([0-9.]+)/i);
    if (voltMatch && resMatch) {
      const V = Number(voltMatch[1]);
      const R = Number(resMatch[1]);
      if (Number.isFinite(V) && Number.isFinite(R) && V >= 0 && V <= 240 && R > 0 && R <= 10000) {
        const I = V / R;
        const P = V * I;
        return {
          title: `Live Ohm's Law Calculation (V = ${V} V, R = ${R} Ω)`,
          category: 'Electronics Solver',
          summary: `Computed locally using I = V / R:`,
          steps: [
            `Divide voltage by resistance: I = ${V} V / ${R} Ω = ${I.toFixed(4)} A (${(I * 1000).toFixed(2)} mA).`,
            `Calculate power dissipation: P = V × I = ${V} × ${I.toFixed(4)} = ${P.toFixed(3)} W.`,
            I > 2.5 || P > 50
              ? 'Safety note: Current/power is high — this load can overheat standard lab resistors!'
              : 'Safety note: Current is within safe benchtop limits.'
          ],
          example: `A ${R} Ω resistor across ${V} V carries ${(I * 1000).toFixed(1)} mA and releases ${P.toFixed(2)} W of heat.`,
          formula: 'I = V / R   |   P = V · I',
          labAction: { view: 'electronics', label: 'Simulate in Electronics Lab', preset: { voltage: V, resistance: R, switchClosed: true } }
        };
      }
    }

    // Quadratic quick solver: a=... b=... c=...
    const qaMatch = q.match(/\ba\s*[=:]\s*(-?[0-9.]+)/i);
    const qbMatch = q.match(/\bb\s*[=:]\s*(-?[0-9.]+)/i);
    const qcMatch = q.match(/\bc\s*[=:]\s*(-?[0-9.]+)/i);
    if (qaMatch && qbMatch && qcMatch) {
      const a = Number(qaMatch[1]);
      const b = Number(qbMatch[1]);
      const c = Number(qcMatch[1]);
      if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) && a !== 0 && Math.abs(a) <= 20 && Math.abs(b) <= 50 && Math.abs(c) <= 100) {
        const disc = b * b - 4 * a * c;
        const h = -b / (2 * a);
        const k = a * h * h + b * h + c;
        let rootSummary;
        if (disc > 1e-9) {
          const r1 = ((-b - Math.sqrt(disc)) / (2 * a)).toFixed(3);
          const r2 = ((-b + Math.sqrt(disc)) / (2 * a)).toFixed(3);
          rootSummary = `Two real roots: x₁ = ${r1}, x₂ = ${r2}`;
        } else if (Math.abs(disc) <= 1e-9) {
          rootSummary = `One repeated real root: x = ${h.toFixed(3)}`;
        } else {
          const imag = (Math.sqrt(-disc) / Math.abs(2 * a)).toFixed(3);
          rootSummary = `Two complex roots: ${h.toFixed(3)} ± ${imag}i`;
        }
        return {
          title: `Live Quadratic Solver (a = ${a}, b = ${b}, c = ${c})`,
          category: 'Math Solver',
          summary: `Analyzed y = ${a}x² + (${b})x + (${c}) locally:`,
          steps: [
            `Opening: ${a > 0 ? 'Upward (minimum at vertex)' : 'Downward (maximum at vertex)'}.`,
            `Vertex: h = −b / (2a) = ${h.toFixed(3)}, k = ${k.toFixed(3)} → (${h.toFixed(3)}, ${k.toFixed(3)}).`,
            `Discriminant: Δ = b² − 4ac = ${disc.toFixed(3)}.`,
            rootSummary
          ],
          example: `The parabola crosses the y-axis at (0, ${c}) and turns at (${h.toFixed(2)}, ${k.toFixed(2)}).`,
          formula: 'x = (−b ± √(b² − 4ac)) / (2a)',
          labAction: { view: 'math', label: 'Plot This Equation in Math Lab', preset: { mode: 'quadratic', a, b, c } }
        };
      }
    }

    return null;
  }

  function answerQuestion(rawQuery) {
    const query = String(rawQuery || '').trim();
    if (!query) {
      return {
        valid: false,
        error: 'Please enter a concept, question, or parameters (e.g. "Explain Ohm\'s Law" or "v=25 angle=40").'
      };
    }

    const liveResult = tryLiveCalculation(query);
    if (liveResult) {
      return { valid: true, source: 'Local Step-by-Step Solver', ...liveResult };
    }

    const normalized = query.toLowerCase();
    let bestTopic = null;
    let bestScore = 0;

    for (const topic of KNOWLEDGE_BASE) {
      let score = 0;
      if (normalized.includes(topic.title.toLowerCase())) score += 5;
      for (const kw of topic.keywords) {
        if (normalized.includes(kw)) score += 2;
      }
      if (score > bestScore) {
        bestScore = score;
        bestTopic = topic;
      }
    }

    if (bestTopic) {
      return {
        valid: true,
        source: 'Local Knowledge Base (Offline Tutor)',
        ...bestTopic
      };
    }

    return {
      valid: true,
      source: 'Local Knowledge Base (Offline Tutor)',
      title: 'How to Ask the EduSim Offline Tutor',
      category: 'Study Guide',
      summary: `I couldn't find an exact match for "${query}" in my local offline curriculum yet, because no external cloud AI API is connected. Here is what I can explain and compute right now:`,
      steps: [
        'Physics: Ask about "projectile motion", "launch angle", "range", or enter values like "v=30 angle=45".',
        'Electronics: Ask about "Ohm\'s Law", "voltage", "current", "short circuits", or enter "V=12 R=220".',
        'Mathematics: Ask about "linear equations", "slope", "quadratic", "discriminant", or "parabola vertex".'
      ],
      example: 'Try typing "Why does 45 degrees give maximum range?" or "V=9 R=1000".',
      formula: '100% Local & Deterministic — Zero Paid APIs Required',
      labAction: null
    };
  }

  function getSuggestedTopics() {
    return KNOWLEDGE_BASE.map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      prompt: `Explain ${t.title}`
    }));
  }

  return {
    KNOWLEDGE_BASE,
    answerQuestion,
    getSuggestedTopics
  };
});
