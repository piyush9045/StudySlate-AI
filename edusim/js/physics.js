(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimPhysics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const GRAVITY_PRESETS = {
    earth: { label: 'Earth (9.81 m/s²)', g: 9.81 },
    moon: { label: 'Moon (1.62 m/s²)', g: 1.62 },
    mars: { label: 'Mars (3.72 m/s²)', g: 3.72 },
    jupiter: { label: 'Jupiter (24.79 m/s²)', g: 24.79 }
  };

  function isBlank(val) {
    return typeof val === 'string' && val.trim() === '';
  }

  /**
   * Validates projectile simulation parameters.
   */
  function validateProjectileInputs(params) {
    if (!params || isBlank(params.velocity) || isBlank(params.angle) || isBlank(params.initialHeight) || isBlank(params.gravity)) {
      return { valid: false, error: 'Please enter valid numeric values for all projectile fields.' };
    }
    const velocity = Number(params.velocity);
    const angle = Number(params.angle);
    const gravity = Number(params.gravity ?? 9.81);
    const initialHeight = Number(params.initialHeight ?? 0);

    if (!Number.isFinite(velocity) || velocity < 0.5 || velocity > 200) {
      return { valid: false, error: 'Initial velocity must be between 0.5 and 200 m/s.' };
    }
    if (!Number.isFinite(angle) || angle < 0 || angle > 90) {
      return { valid: false, error: 'Launch angle must be between 0° and 90°.' };
    }
    if (!Number.isFinite(gravity) || gravity <= 0 || gravity > 50) {
      return { valid: false, error: 'Gravity must be between 0.1 and 50 m/s².' };
    }
    if (!Number.isFinite(initialHeight) || initialHeight < 0 || initialHeight > 100) {
      return { valid: false, error: 'Initial height must be between 0 and 100 m.' };
    }
    return {
      valid: true,
      error: null,
      values: { velocity, angle, gravity, initialHeight }
    };
  }

  /**
   * Calculates exact projectile motion kinematics and trajectory sample points.
   */
  function calculateProjectile(params) {
    const check = validateProjectileInputs(params);
    if (!check.valid) {
      return { valid: false, error: check.error };
    }

    const { velocity: v0, angle: angleDeg, gravity: g, initialHeight: h0 } = check.values;
    const rad = (angleDeg * Math.PI) / 180;
    const vx = v0 * Math.cos(rad);
    const vy = v0 * Math.sin(rad);

    // Time to peak (vertical velocity = 0)
    const timeToPeak = vy / g;
    // Maximum height above y = 0
    const maxHeight = h0 + (vy * vy) / (2 * g);
    // Total flight time until y(t) = 0: 0 = h0 + vy*t - 0.5*g*t^2
    const discriminant = vy * vy + 2 * g * h0;
    const flightTime = (vy + Math.sqrt(Math.max(0, discriminant))) / g;
    // Horizontal range
    const range = vx * flightTime;
    // Impact speed
    const vyFinal = vy - g * flightTime;
    const impactSpeed = Math.sqrt(vx * vx + vyFinal * vyFinal);

    const steps = 80;
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const t = flightTime === 0 ? 0 : (flightTime * i) / steps;
      const x = vx * t;
      const y = Math.max(0, h0 + vy * t - 0.5 * g * t * t);
      points.push({
        t: Number(t.toFixed(4)),
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(4)),
        vx: Number(vx.toFixed(4)),
        vy: Number((vy - g * t).toFixed(4))
      });
    }

    return {
      valid: true,
      error: null,
      inputs: { velocity: v0, angle: angleDeg, gravity: g, initialHeight: h0 },
      vx,
      vy,
      timeToPeak,
      maxHeight,
      flightTime,
      range,
      impactSpeed,
      apexX: vx * timeToPeak,
      points
    };
  }

  /**
   * Computes projectile position & velocity at an arbitrary time t.
   */
  function getStateAtTime(calc, t) {
    if (!calc || !calc.valid) return null;
    const clampedT = Math.max(0, Math.min(t, calc.flightTime));
    const { vx, vy, inputs } = calc;
    const x = vx * clampedT;
    const y = Math.max(0, inputs.initialHeight + vy * clampedT - 0.5 * inputs.gravity * clampedT * clampedT);
    const curVy = vy - inputs.gravity * clampedT;
    return {
      t: clampedT,
      x,
      y,
      vx,
      vy: curVy,
      speed: Math.sqrt(vx * vx + curVy * curVy)
    };
  }

  return {
    GRAVITY_PRESETS,
    validateProjectileInputs,
    calculateProjectile,
    getStateAtTime
  };
});
