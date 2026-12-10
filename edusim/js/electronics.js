(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimElectronics = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function isBlank(val) {
    return typeof val === 'string' && val.trim() === '';
  }

  /**
   * Validates Ohm's Law inputs.
   */
  function validateOhmsInputs(params) {
    if (!params || isBlank(params.voltage) || isBlank(params.resistance)) {
      return { valid: false, error: 'Please enter valid numeric values for Voltage and Resistance.' };
    }
    const voltage = Number(params.voltage);
    const resistance = Number(params.resistance);
    const switchClosed = params.switchClosed !== undefined ? Boolean(params.switchClosed) : true;

    if (!Number.isFinite(voltage) || voltage < 0 || voltage > 240) {
      return { valid: false, error: 'Voltage must be between 0 V and 240 V.' };
    }
    if (!Number.isFinite(resistance) || resistance <= 0 || resistance > 10000) {
      return { valid: false, error: 'Resistance must be greater than 0 Ω and at most 10,000 Ω.' };
    }

    return {
      valid: true,
      error: null,
      values: { voltage, resistance, switchClosed }
    };
  }

  /**
   * Computes current, power, charge per minute, and safety level using Ohm's Law (I = V / R).
   */
  function calculateOhmsLaw(params) {
    const check = validateOhmsInputs(params);
    if (!check.valid) {
      return { valid: false, error: check.error };
    }

    const { voltage, resistance, switchClosed } = check.values;
    const current = switchClosed ? voltage / resistance : 0;
    const currentMa = current * 1000;
    const power = switchClosed ? voltage * current : 0;
    const chargePerMinute = current * 60;

    let status = 'idle';
    let statusLabel = 'Switch Open (No Current Flow)';
    if (switchClosed) {
      if (current === 0) {
        status = 'idle';
        statusLabel = 'Zero Voltage Applied';
      } else if (current > 2.5 || power > 50) {
        status = 'danger';
        statusLabel = 'High Current Warning (Overload Risk)';
      } else if (current > 0.5 || power > 10) {
        status = 'caution';
        statusLabel = 'Moderate Load Active';
      } else {
        status = 'safe';
        statusLabel = 'Safe Operating Range';
      }
    }

    // Generate V-I curve points at the current resistance
    const viCurve = [];
    for (let v = 0; v <= 240; v += 20) {
      viCurve.push({
        v,
        i: Number((switchClosed ? v / resistance : 0).toFixed(4))
      });
    }

    // Generate I-R curve points at the current voltage
    const rSamples = [5, 10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2000];
    const irCurve = rSamples.map((r) => ({
      r,
      i: Number((switchClosed ? voltage / r : 0).toFixed(4))
    }));

    return {
      valid: true,
      error: null,
      voltage,
      resistance,
      switchClosed,
      current,
      currentMa,
      power,
      chargePerMinute,
      status,
      statusLabel,
      viCurve,
      irCurve
    };
  }

  /**
   * Returns 4-band resistor color approximation for visual realism.
   */
  function getResistorBands(resistance) {
    const palette = [
      '#1e293b', // 0 black
      '#78350f', // 1 brown
      '#dc2626', // 2 red
      '#ea580c', // 3 orange
      '#eab308', // 4 yellow
      '#16a34a', // 5 green
      '#2563eb', // 6 blue
      '#9333ea', // 7 violet
      '#64748b', // 8 gray
      '#f8fafc'  // 9 white
    ];
    const r = Math.max(1, Math.round(resistance));
    const str = String(r);
    const d1 = Number(str[0]) || 0;
    const d2 = str.length > 1 ? Number(str[1]) : 0;
    const mult = Math.max(0, Math.min(9, str.length - 2));
    return [palette[d1], palette[d2], palette[mult], '#eab308'];
  }

  return {
    validateOhmsInputs,
    calculateOhmsLaw,
    getResistorBands
  };
});
