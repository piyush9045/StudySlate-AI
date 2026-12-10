(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimMath = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function formatNum(n, digits = 3) {
    if (!Number.isFinite(n)) return '—';
    const rounded = Number(n.toFixed(digits));
    return Object.is(rounded, -0) ? '0' : String(rounded);
  }

  function isBlank(val) {
    return typeof val === 'string' && val.trim() === '';
  }

  /**
   * Validates and analyzes a linear equation y = m*x + b.
   */
  function analyzeLinear(params) {
    if (!params || isBlank(params.m) || isBlank(params.b) || isBlank(params.xRange)) {
      return { valid: false, error: 'Please enter valid numeric values for m, b, and X-axis range.' };
    }
    const m = Number(params.m);
    const b = Number(params.b);
    const xRange = Number(params.xRange ?? 10);

    if (!Number.isFinite(m) || m < -50 || m > 50) {
      return { valid: false, error: 'Slope (m) must be between -50 and 50.' };
    }
    if (!Number.isFinite(b) || b < -100 || b > 100) {
      return { valid: false, error: 'Y-intercept (b) must be between -100 and 100.' };
    }
    if (!Number.isFinite(xRange) || xRange < 2 || xRange > 50) {
      return { valid: false, error: 'X-axis range must be between 2 and 50.' };
    }

    let xIntercept = null;
    let xInterceptLabel = 'None (horizontal line parallel to x-axis)';
    if (Math.abs(m) > 1e-9) {
      xIntercept = -b / m;
      xInterceptLabel = `(${formatNum(xIntercept)}, 0)`;
    } else if (Math.abs(b) < 1e-9) {
      xInterceptLabel = 'All x (line lies on x-axis)';
    }

    const slopeDirection =
      Math.abs(m) < 1e-9 ? 'Constant (Horizontal)' : m > 0 ? 'Increasing (Positive Slope)' : 'Decreasing (Negative Slope)';

    const points = [];
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const x = -xRange + (2 * xRange * i) / steps;
      const y = m * x + b;
      points.push({ x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) });
    }

    const bSign = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
    const equation = `y = ${formatNum(m)}x ${bSign}`;

    return {
      valid: true,
      error: null,
      mode: 'linear',
      m,
      b,
      xRange,
      equation,
      slopeDirection,
      yIntercept: { x: 0, y: b },
      yInterceptLabel: `(0, ${formatNum(b)})`,
      xIntercept,
      xInterceptLabel,
      points
    };
  }

  /**
   * Validates and analyzes a quadratic equation y = a*x^2 + b*x + c.
   */
  function analyzeQuadratic(params) {
    if (!params || isBlank(params.a) || isBlank(params.b) || isBlank(params.c) || isBlank(params.xRange)) {
      return { valid: false, error: 'Please enter valid numeric values for a, b, c, and X-axis range.' };
    }
    const a = Number(params.a);
    const b = Number(params.b);
    const c = Number(params.c);
    const xRange = Number(params.xRange ?? 10);

    if (!Number.isFinite(a) || a < -20 || a > 20) {
      return { valid: false, error: 'Coefficient a must be between -20 and 20.' };
    }
    if (!Number.isFinite(b) || b < -50 || b > 50) {
      return { valid: false, error: 'Coefficient b must be between -50 and 50.' };
    }
    if (!Number.isFinite(c) || c < -100 || c > 100) {
      return { valid: false, error: 'Constant c must be between -100 and 100.' };
    }
    if (!Number.isFinite(xRange) || xRange < 2 || xRange > 50) {
      return { valid: false, error: 'X-axis range must be between 2 and 50.' };
    }

    const points = [];
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const x = -xRange + (2 * xRange * i) / steps;
      const y = a * x * x + b * x + c;
      points.push({ x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) });
    }

    const bSign = b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`;
    const cSign = c >= 0 ? `+ ${formatNum(c)}` : `- ${formatNum(Math.abs(c))}`;

    // Handle degenerate case a = 0 gracefully
    if (Math.abs(a) < 1e-9) {
      const linearFallback = analyzeLinear({ m: b, b: c, xRange });
      return {
        valid: true,
        error: null,
        mode: 'quadratic',
        isDegenerateLinear: true,
        a: 0,
        b,
        c,
        xRange,
        equation: `y = ${formatNum(b)}x ${cSign} (a = 0 → Linear)`,
        opening: 'Straight Line (a = 0)',
        discriminant: null,
        rootType: 'Linear Case (1 root if b ≠ 0)',
        roots: Math.abs(b) > 1e-9 ? [-c / b] : [],
        rootsLabel: linearFallback.xInterceptLabel,
        vertex: null,
        vertexLabel: 'N/A (a = 0)',
        axisOfSymmetry: 'N/A',
        yIntercept: { x: 0, y: c },
        yInterceptLabel: `(0, ${formatNum(c)})`,
        points
      };
    }

    const discriminant = b * b - 4 * a * c;
    const vertexX = -b / (2 * a);
    const vertexY = a * vertexX * vertexX + b * vertexX + c;
    const opening = a > 0 ? 'Opens Upward (Minimum at Vertex)' : 'Opens Downward (Maximum at Vertex)';

    let rootType;
    let roots = [];
    let rootsLabel;

    if (discriminant > 1e-9) {
      const sqrtD = Math.sqrt(discriminant);
      const r1 = (-b - sqrtD) / (2 * a);
      const r2 = (-b + sqrtD) / (2 * a);
      roots = [r1, r2].sort((p, q) => p - q);
      rootType = '2 Distinct Real Roots';
      rootsLabel = `x₁ = ${formatNum(roots[0])}, x₂ = ${formatNum(roots[1])}`;
    } else if (Math.abs(discriminant) <= 1e-9) {
      const r = -b / (2 * a);
      roots = [r];
      rootType = '1 Repeated Real Root (Tangent to x-axis)';
      rootsLabel = `x = ${formatNum(r)}`;
    } else {
      const realPart = -b / (2 * a);
      const imagPart = Math.sqrt(-discriminant) / Math.abs(2 * a);
      rootType = '2 Complex Conjugate Roots (No x-intercept)';
      rootsLabel = `${formatNum(realPart)} ± ${formatNum(imagPart)}i`;
    }

    return {
      valid: true,
      error: null,
      mode: 'quadratic',
      isDegenerateLinear: false,
      a,
      b,
      c,
      xRange,
      equation: `y = ${formatNum(a)}x² ${bSign}x ${cSign}`,
      opening,
      discriminant,
      rootType,
      roots,
      rootsLabel,
      vertex: { x: vertexX, y: vertexY },
      vertexLabel: `(${formatNum(vertexX)}, ${formatNum(vertexY)})`,
      axisOfSymmetry: `x = ${formatNum(vertexX)}`,
      yIntercept: { x: 0, y: c },
      yInterceptLabel: `(0, ${formatNum(c)})`,
      points
    };
  }

  return {
    formatNum,
    analyzeLinear,
    analyzeQuadratic
  };
});
