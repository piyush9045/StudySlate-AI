(function () {
  'use strict';

  const VIEW_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Explore STEM concepts visually through real-time simulations'
    },
    physics: {
      title: 'Physics Lab — Projectile Motion',
      subtitle: 'Adjust velocity, launch angle, height, and gravity to analyze trajectories'
    },
    electronics: {
      title: "Electronics Lab — Ohm's Law",
      subtitle: 'Simulate voltage, resistance, current flow, and electrical power live'
    },
    math: {
      title: 'Mathematics Lab — Equation Visualizer',
      subtitle: 'Plot linear and quadratic equations dynamically with key geometric points'
    },
    quiz: {
      title: 'Smart Quiz Assessment',
      subtitle: 'Test your knowledge with instant feedback and step-by-step explanations'
    },
    assistant: {
      title: 'AI Learning Assistant',
      subtitle: 'Offline conceptual tutor with real-world examples and built-in solvers'
    },
    progress: {
      title: 'Progress Tracker',
      subtitle: 'Track completed simulations, quiz scores, and overall mastery'
    }
  };

  let currentView = 'dashboard';
  let toastTimer = null;

  // Physics animation state
  const phyState = {
    calc: null,
    playing: true,
    simTime: 0,
    lastFrameTs: null,
    rafId: null,
    chartMode: 'xy',
    autoLogged: false
  };

  // Electronics state
  const eleState = {
    switchClosed: true,
    chartMode: 'vi'
  };

  // Math state
  const mathState = {
    mode: 'quadratic'
  };

  // Quiz state
  const quizState = {
    selectedSubject: 'All',
    selectedCount: 5,
    activeQuiz: null,
    currentIndex: 0,
    answers: []
  };

  // ---------- Helpers ----------
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 3000);
  }

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (msg) {
      el.textContent = msg;
      el.classList.remove('hidden');
    } else {
      el.textContent = '';
      el.classList.add('hidden');
    }
  }

  function formatDateShort(iso) {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  }

  function syncPair(rangeEl, numEl, onChange) {
    if (!rangeEl || !numEl) return;
    rangeEl.addEventListener('input', () => {
      numEl.value = rangeEl.value;
      onChange();
    });
    numEl.addEventListener('input', () => {
      const val = Number(numEl.value);
      if (Number.isFinite(val)) {
        const min = Number(rangeEl.min);
        const max = Number(rangeEl.max);
        rangeEl.value = String(Math.max(min, Math.min(max, val)));
      }
      onChange();
    });
  }

  // ---------- Navigation ----------
  function navigateTo(viewName) {
    if (!VIEW_META[viewName]) viewName = 'dashboard';
    currentView = viewName;

    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${viewName}`);
    });
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    const titleEl = document.getElementById('topbar-title');
    const subEl = document.getElementById('topbar-subtitle');
    if (titleEl) titleEl.textContent = VIEW_META[viewName].title;
    if (subEl) subEl.textContent = VIEW_META[viewName].subtitle;

    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');

    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }

    if (viewName === 'dashboard') refreshDashboard();
    if (viewName === 'physics') {
      updatePhysics();
      ensurePhysicsLoop();
    }
    if (viewName === 'electronics') updateElectronics();
    if (viewName === 'math') updateMath();
    if (viewName === 'progress') refreshProgressView();
  }

  function initNavigation() {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.view));
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.goto));
    });

    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    const openBtn = document.getElementById('sidebar-open-btn');
    const closeBtn = document.getElementById('sidebar-close-btn');

    const closeDrawer = () => {
      sidebar?.classList.remove('open');
      backdrop?.classList.remove('open');
    };
    openBtn?.addEventListener('click', () => {
      sidebar?.classList.add('open');
      backdrop?.classList.add('open');
    });
    closeBtn?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);
  }

  // ---------- Dashboard & Progress Sync ----------
  function refreshSidebarMastery() {
    const summary = EduSimStorage.getSummary();
    const pctEl = document.getElementById('sidebar-mastery-pct');
    const barEl = document.getElementById('sidebar-mastery-bar');
    const subEl = document.getElementById('sidebar-mastery-sub');
    if (pctEl) pctEl.textContent = `${summary.completionPct}%`;
    if (barEl) barEl.style.width = `${summary.completionPct}%`;
    if (subEl) subEl.textContent = `${summary.completedCount} of ${summary.totalModules} modules completed`;
  }

  function refreshDashboard() {
    const summary = EduSimStorage.getSummary();
    refreshSidebarMastery();

    const modEl = document.getElementById('dash-stat-modules');
    const quizEl = document.getElementById('dash-stat-quizzes');
    const avgEl = document.getElementById('dash-stat-avg');
    if (modEl) modEl.textContent = `${summary.completedCount} / ${summary.totalModules}`;
    if (quizEl) quizEl.textContent = String(summary.quizzesTaken);
    if (avgEl) avgEl.textContent = summary.quizzesTaken > 0 ? `${summary.avgQuizScore}%` : '—';

    // Update module badges
    const completedSet = new Set(summary.state.completedSimulations.map((s) => s.id));
    summary.modulesCatalog.forEach((m) => {
      const badge = document.getElementById(`badge-${m.id}`);
      if (!badge) return;
      if (m.id === 'math-quadratic') {
        const mathCount = (completedSet.has('math-linear') ? 1 : 0) + (completedSet.has('math-quadratic') ? 1 : 0);
        badge.textContent = mathCount === 2 ? 'Completed' : mathCount === 1 ? '1/2 Done' : 'Ready';
        badge.classList.toggle('done', mathCount === 2);
        badge.classList.toggle('live', mathCount === 1);
        return;
      }
      const done = completedSet.has(m.id);
      badge.textContent = done ? 'Completed' : 'Ready';
      badge.classList.toggle('done', done);
    });

    // Render activity list safely
    const list = document.getElementById('dash-activity-list');
    if (!list) return;
    list.innerHTML = '';
    const activities = summary.state.activityLog || [];
    if (activities.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = 'No simulations or quizzes completed yet. Launch any lab above to get started!';
      list.appendChild(li);
      return;
    }

    activities.slice(0, 6).forEach((item) => {
      const li = document.createElement('li');
      li.className = 'activity-item';

      const left = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'checklist-title';
      title.textContent = item.label;
      const sub = document.createElement('div');
      sub.className = 'checklist-sub';
      sub.textContent = `${item.category} • ${formatDateShort(item.timestamp)}`;
      left.appendChild(title);
      left.appendChild(sub);

      const badge = document.createElement('span');
      badge.className = 'status-badge done';
      badge.textContent = item.category;

      li.appendChild(left);
      li.appendChild(badge);
      list.appendChild(li);
    });
  }

  // ---------- Physics Lab ----------
  function getPhysicsInputs() {
    return {
      velocity: document.getElementById('phy-velocity-num')?.value,
      angle: document.getElementById('phy-angle-num')?.value,
      initialHeight: document.getElementById('phy-height-num')?.value,
      gravity: document.getElementById('phy-gravity-select')?.value
    };
  }

  function applyPhysicsPreset(preset) {
    const setVal = (rangeId, numId, val) => {
      const r = document.getElementById(rangeId);
      const n = document.getElementById(numId);
      if (r) r.value = String(val);
      if (n) n.value = String(val);
    };
    setVal('phy-velocity-range', 'phy-velocity-num', preset.velocity ?? 30);
    setVal('phy-angle-range', 'phy-angle-num', preset.angle ?? 45);
    setVal('phy-height-range', 'phy-height-num', preset.initialHeight ?? 0);
    const gSel = document.getElementById('phy-gravity-select');
    if (gSel && preset.gravity !== undefined) gSel.value = String(preset.gravity);
    phyState.simTime = 0;
    phyState.playing = true;
    updatePlayButtonLabel();
    updatePhysics();
  }

  function updatePlayButtonLabel() {
    const btn = document.getElementById('phy-play-btn');
    if (btn) btn.textContent = phyState.playing ? 'Pause Motion' : 'Resume Motion';
  }

  function renderPhysicsChart(calc) {
    if (!calc || !calc.valid) return;
    const isXY = phyState.chartMode === 'xy';
    const dataPoints = calc.points.map((p) => ({
      x: isXY ? p.x : p.t,
      y: p.y
    }));

    EduSimCharts.createOrUpdate('physics-chart', {
      type: 'line',
      data: {
        datasets: [
          {
            label: isXY ? 'Height y (m) vs Distance x (m)' : 'Height y (m) vs Time t (s)',
            data: dataPoints,
            borderColor: '#38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.14)',
            fill: true,
            borderWidth: 2.5,
            pointRadius: 0,
            tension: 0.25
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { labels: { color: '#cbd5e1' } }
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            title: {
              display: true,
              text: isXY ? 'Horizontal Distance x (m)' : 'Elapsed Time t (s)',
              color: '#94a3b8'
            },
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          },
          y: {
            min: 0,
            title: {
              display: true,
              text: 'Height y (m)',
              color: '#94a3b8'
            },
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          }
        }
      }
    });
  }

  function drawPhysicsCanvas() {
    const canvas = document.getElementById('physics-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#070d1d';
    ctx.fillRect(0, 0, w, h);

    const calc = phyState.calc;
    if (!calc || !calc.valid) return;

    const padLeft = 50;
    const padRight = 32;
    const padTop = 32;
    const padBottom = 42;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const maxX = Math.max(10, calc.range * 1.1);
    const maxY = Math.max(5, calc.maxHeight * 1.18);

    const toPxX = (x) => padLeft + (x / maxX) * plotW;
    const toPxY = (y) => h - padBottom - (y / maxY) * plotH;

    // Subtle grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gy = padTop + (plotH * i) / 5;
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(w - padRight, gy);
      ctx.stroke();

      const gx = padLeft + (plotW * i) / 5;
      ctx.beginPath();
      ctx.moveTo(gx, padTop);
      ctx.lineTo(gx, h - padBottom);
      ctx.stroke();
    }

    // Ground line
    const groundY = toPxY(0);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padLeft, groundY);
    ctx.lineTo(w - padRight, groundY);
    ctx.stroke();

    // Axis labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.fillText('0 m', padLeft - 8, groundY + 16);
    ctx.fillText(`${maxX.toFixed(0)} m`, w - padRight - 28, groundY + 16);
    ctx.fillText(`${maxY.toFixed(0)} m`, 8, padTop + 4);

    // Full predicted trajectory dashed line
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    calc.points.forEach((pt, idx) => {
      const px = toPxX(pt.x);
      const py = toPxY(pt.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();

    // Apex marker
    if (calc.maxHeight > calc.inputs.initialHeight) {
      const apexPxX = toPxX(calc.apexX);
      const apexPxY = toPxY(calc.maxHeight);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(apexPxX, apexPxY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText(`Apex ${calc.maxHeight.toFixed(1)}m`, Math.min(w - 95, apexPxX + 6), Math.max(18, apexPxY - 8));
    }

    // Current animated projectile state
    const state = EduSimPhysics.getStateAtTime(calc, phyState.simTime);
    if (state) {
      const bx = toPxX(state.x);
      const by = toPxY(state.y);

      // Glow
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fill();

      // Projectile ball
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Velocity component arrows
      const vecScale = 1.1;
      const vxEnd = bx + state.vx * vecScale;
      const vyEnd = by - state.vy * vecScale;

      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(vxEnd, by);
      ctx.stroke();

      ctx.strokeStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, vyEnd);
      ctx.stroke();

      const hud = document.getElementById('phy-live-hud');
      if (hud) {
        hud.textContent = `t = ${state.t.toFixed(2)} s | x = ${state.x.toFixed(1)} m | y = ${state.y.toFixed(1)} m`;
      }
    }
  }

  function ensurePhysicsLoop() {
    if (phyState.rafId) return;
    const step = (ts) => {
      if (currentView !== 'physics') {
        phyState.rafId = null;
        phyState.lastFrameTs = null;
        return;
      }
      if (phyState.playing && phyState.calc && phyState.calc.valid && phyState.calc.flightTime > 0) {
        if (phyState.lastFrameTs !== null) {
          const dt = Math.min(0.05, (ts - phyState.lastFrameTs) / 1000);
          phyState.simTime += dt;
          if (phyState.simTime > phyState.calc.flightTime) {
            phyState.simTime = 0; // loop smoothly
          }
        }
        phyState.lastFrameTs = ts;
      } else {
        phyState.lastFrameTs = ts;
      }

      drawPhysicsCanvas();
      phyState.rafId = requestAnimationFrame(step);
    };
    phyState.rafId = requestAnimationFrame(step);
  }

  function updatePhysics() {
    const calc = EduSimPhysics.calculateProjectile(getPhysicsInputs());
    if (!calc.valid) {
      showError('phy-error', calc.error);
      return;
    }
    showError('phy-error', null);
    phyState.calc = calc;
    if (phyState.simTime > calc.flightTime) phyState.simTime = 0;

    document.getElementById('phy-out-height').textContent = `${calc.maxHeight.toFixed(2)} m`;
    document.getElementById('phy-out-range').textContent = `${calc.range.toFixed(2)} m`;
    document.getElementById('phy-out-time').textContent = `${calc.flightTime.toFixed(2)} s`;
    document.getElementById('phy-out-components').textContent = `${calc.vx.toFixed(1)} / ${calc.vy.toFixed(1)} m/s`;

    drawPhysicsCanvas();
    renderPhysicsChart(calc);
  }

  function initPhysicsLab() {
    const vRange = document.getElementById('phy-velocity-range');
    const vNum = document.getElementById('phy-velocity-num');
    const aRange = document.getElementById('phy-angle-range');
    const aNum = document.getElementById('phy-angle-num');
    const hRange = document.getElementById('phy-height-range');
    const hNum = document.getElementById('phy-height-num');
    const gSel = document.getElementById('phy-gravity-select');

    const onInput = () => {
      phyState.simTime = 0;
      updatePhysics();
    };
    syncPair(vRange, vNum, onInput);
    syncPair(aRange, aNum, onInput);
    syncPair(hRange, hNum, onInput);
    gSel?.addEventListener('change', onInput);

    document.querySelectorAll('[data-phy-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.phyPreset;
        const presets = {
          optimal: { velocity: 30, angle: 45, initialHeight: 0, gravity: 9.81 },
          high: { velocity: 35, angle: 75, initialHeight: 0, gravity: 9.81 },
          cliff: { velocity: 25, angle: 15, initialHeight: 30, gravity: 9.81 },
          moon: { velocity: 20, angle: 45, initialHeight: 0, gravity: 1.62 }
        };
        if (presets[key]) applyPhysicsPreset(presets[key]);
      });
    });

    document.getElementById('phy-play-btn')?.addEventListener('click', () => {
      phyState.playing = !phyState.playing;
      updatePlayButtonLabel();
    });

    document.getElementById('phy-replay-btn')?.addEventListener('click', () => {
      phyState.simTime = 0;
      phyState.playing = true;
      updatePlayButtonLabel();
      drawPhysicsCanvas();
    });

    document.getElementById('phy-reset-btn')?.addEventListener('click', () => {
      applyPhysicsPreset({ velocity: 30, angle: 45, initialHeight: 0, gravity: 9.81 });
      showToast('Physics Lab reset to defaults');
    });

    document.getElementById('phy-chart-xy')?.addEventListener('click', () => {
      phyState.chartMode = 'xy';
      document.getElementById('phy-chart-xy')?.classList.add('active');
      document.getElementById('phy-chart-yt')?.classList.remove('active');
      renderPhysicsChart(phyState.calc);
    });

    document.getElementById('phy-chart-yt')?.addEventListener('click', () => {
      phyState.chartMode = 'yt';
      document.getElementById('phy-chart-yt')?.classList.add('active');
      document.getElementById('phy-chart-xy')?.classList.remove('active');
      renderPhysicsChart(phyState.calc);
    });

    document.getElementById('phy-complete-btn')?.addEventListener('click', () => {
      const calc = phyState.calc;
      const summary = calc && calc.valid ? `v₀=${calc.inputs.velocity}m/s, θ=${calc.inputs.angle}°` : '';
      EduSimStorage.recordSimulation('physics-projectile', summary);
      refreshDashboard();
      showToast('Physics Lab marked complete and saved to Progress Tracker!');
    });

    updatePhysics();
  }

  // ---------- Electronics Lab ----------
  function getElectronicsInputs() {
    return {
      voltage: document.getElementById('ele-voltage-num')?.value,
      resistance: document.getElementById('ele-resistance-num')?.value,
      switchClosed: eleState.switchClosed
    };
  }

  function applyElectronicsPreset(preset) {
    const vR = document.getElementById('ele-voltage-range');
    const vN = document.getElementById('ele-voltage-num');
    const rR = document.getElementById('ele-resistance-range');
    const rN = document.getElementById('ele-resistance-num');
    if (vR) vR.value = String(preset.voltage);
    if (vN) vN.value = String(preset.voltage);
    if (rR) rR.value = String(Math.min(2000, preset.resistance));
    if (rN) rN.value = String(preset.resistance);
    eleState.switchClosed = preset.switchClosed !== undefined ? Boolean(preset.switchClosed) : true;
    updateSwitchUI();
    updateElectronics();
  }

  function updateSwitchUI() {
    const stateText = document.getElementById('ele-switch-state-text');
    const btn = document.getElementById('ele-switch-btn');
    if (stateText) stateText.textContent = eleState.switchClosed ? 'CLOSED' : 'OPEN';
    if (btn) {
      btn.textContent = eleState.switchClosed ? 'Open Switch (Break Circuit)' : 'Close Switch (Complete Circuit)';
    }
  }

  function updateCircuitSVG(calc) {
    const vLabel = document.getElementById('svg-voltage-label');
    const rLabel = document.getElementById('svg-resistance-label');
    const aLabel = document.getElementById('svg-ammeter-label');
    const swArm = document.getElementById('svg-switch-arm');
    const swLabel = document.getElementById('svg-switch-label');
    const flowPath = document.getElementById('circuit-flow-path');
    const ledHalo = document.getElementById('svg-led-halo');
    const ledCore = document.getElementById('svg-led-core');
    const resHeat = document.getElementById('svg-resistor-heat');

    if (vLabel) vLabel.textContent = `${calc.voltage} V`;
    if (rLabel) rLabel.textContent = `R = ${calc.resistance} Ω`;
    if (aLabel) aLabel.textContent = calc.current >= 1 ? `${calc.current.toFixed(2)}A` : `${calc.currentMa.toFixed(0)}mA`;

    if (swArm) {
      if (calc.switchClosed) {
        swArm.setAttribute('x2', '26');
        swArm.setAttribute('y2', '0');
        swArm.setAttribute('stroke', '#10b981');
      } else {
        swArm.setAttribute('x2', '20');
        swArm.setAttribute('y2', '-20');
        swArm.setAttribute('stroke', '#f43f5e');
      }
    }
    if (swLabel) {
      swLabel.textContent = calc.switchClosed ? 'SWITCH CLOSED' : 'SWITCH OPEN';
    }

    if (flowPath) {
      if (!calc.switchClosed || calc.current <= 0) {
        flowPath.classList.add('paused');
      } else {
        flowPath.classList.remove('paused');
        const speedSec = Math.max(0.22, Math.min(3.0, 0.45 / Math.sqrt(calc.current + 0.02)));
        flowPath.style.setProperty('--flow-speed', `${speedSec.toFixed(2)}s`);
      }
    }

    // LED glow intensity
    const brightness = Math.min(1, calc.current / 1.0);
    if (ledHalo) {
      ledHalo.setAttribute('opacity', calc.current > 0 ? (0.15 + brightness * 0.85).toFixed(2) : '0.04');
    }
    if (ledCore) {
      ledCore.setAttribute('fill', calc.current > 2.5 ? '#f43f5e' : calc.current > 0 ? '#38bdf8' : '#1e293b');
    }

    // Resistor thermal glow
    if (resHeat) {
      const heatAlpha = calc.power > 10 ? Math.min(0.45, (calc.power - 10) / 120) : 0;
      resHeat.setAttribute('fill', `rgba(244, 63, 94, ${heatAlpha.toFixed(2)})`);
    }

    // Resistor color bands
    const bands = EduSimElectronics.getResistorBands(calc.resistance);
    bands.forEach((color, idx) => {
      const bandEl = document.getElementById(`res-band-${idx + 1}`);
      if (bandEl) bandEl.setAttribute('fill', color);
    });
  }

  function renderElectronicsChart(calc) {
    if (!calc || !calc.valid) return;
    const isVI = eleState.chartMode === 'vi';
    const curvePts = isVI
      ? calc.viCurve.map((p) => ({ x: p.v, y: p.i }))
      : calc.irCurve.map((p) => ({ x: p.r, y: p.i }));

    const operatingPoint = isVI
      ? [{ x: calc.voltage, y: Number(calc.current.toFixed(4)) }]
      : [{ x: calc.resistance, y: Number(calc.current.toFixed(4)) }];

    EduSimCharts.createOrUpdate('electronics-chart', {
      type: 'line',
      data: {
        datasets: [
          {
            label: isVI ? `I vs V at R = ${calc.resistance} Ω` : `I vs R at V = ${calc.voltage} V`,
            data: curvePts,
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.14)',
            fill: true,
            borderWidth: 2.5,
            pointRadius: 2,
            tension: isVI ? 0 : 0.28
          },
          {
            label: 'Current Operating Point',
            data: operatingPoint,
            borderColor: '#f59e0b',
            backgroundColor: '#f59e0b',
            pointRadius: 7,
            showLine: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { labels: { color: '#cbd5e1' } }
        },
        scales: {
          x: {
            type: 'linear',
            min: 0,
            title: {
              display: true,
              text: isVI ? 'Voltage V (Volts)' : 'Resistance R (Ohms)',
              color: '#94a3b8'
            },
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          },
          y: {
            min: 0,
            title: {
              display: true,
              text: 'Current I (Amperes)',
              color: '#94a3b8'
            },
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          }
        }
      }
    });
  }

  function updateElectronics() {
    const calc = EduSimElectronics.calculateOhmsLaw(getElectronicsInputs());
    if (!calc.valid) {
      showError('ele-error', calc.error);
      return;
    }
    showError('ele-error', null);

    document.getElementById('ele-out-current').textContent = `${calc.current.toFixed(3)} A`;
    document.getElementById('ele-out-ma').textContent = `${calc.currentMa.toFixed(1)} mA`;
    document.getElementById('ele-out-power').textContent = `${calc.power.toFixed(2)} W`;
    document.getElementById('ele-out-charge').textContent = `${calc.chargePerMinute.toFixed(2)} C`;

    const formulaLive = document.getElementById('ele-formula-live');
    if (formulaLive) {
      formulaLive.textContent = calc.switchClosed
        ? `I = ${calc.voltage} V / ${calc.resistance} Ω = ${calc.current.toFixed(3)} A`
        : 'Switch Open → I = 0.000 A';
    }

    const banner = document.getElementById('ele-status-banner');
    if (banner) {
      banner.textContent = calc.statusLabel;
      banner.className = `circuit-status ${calc.status}`;
    }

    updateCircuitSVG(calc);
    renderElectronicsChart(calc);
  }

  function initElectronicsLab() {
    syncPair(document.getElementById('ele-voltage-range'), document.getElementById('ele-voltage-num'), updateElectronics);
    syncPair(document.getElementById('ele-resistance-range'), document.getElementById('ele-resistance-num'), updateElectronics);

    document.getElementById('ele-switch-btn')?.addEventListener('click', () => {
      eleState.switchClosed = !eleState.switchClosed;
      updateSwitchUI();
      updateElectronics();
    });

    document.querySelectorAll('[data-ele-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.elePreset;
        const presets = {
          usb: { voltage: 5, resistance: 220, switchClosed: true },
          lab: { voltage: 12, resistance: 100, switchClosed: true },
          battery: { voltage: 9, resistance: 1000, switchClosed: true },
          overload: { voltage: 24, resistance: 5, switchClosed: true }
        };
        if (presets[key]) applyElectronicsPreset(presets[key]);
      });
    });

    document.getElementById('ele-reset-btn')?.addEventListener('click', () => {
      applyElectronicsPreset({ voltage: 12, resistance: 100, switchClosed: true });
      showToast('Electronics Lab reset to 12 V / 100 Ω');
    });

    document.getElementById('ele-chart-vi')?.addEventListener('click', () => {
      eleState.chartMode = 'vi';
      document.getElementById('ele-chart-vi')?.classList.add('active');
      document.getElementById('ele-chart-ir')?.classList.remove('active');
      updateElectronics();
    });

    document.getElementById('ele-chart-ir')?.addEventListener('click', () => {
      eleState.chartMode = 'ir';
      document.getElementById('ele-chart-ir')?.classList.add('active');
      document.getElementById('ele-chart-vi')?.classList.remove('active');
      updateElectronics();
    });

    document.getElementById('ele-complete-btn')?.addEventListener('click', () => {
      const calc = EduSimElectronics.calculateOhmsLaw(getElectronicsInputs());
      const detail = calc.valid ? `V=${calc.voltage}V, R=${calc.resistance}Ω, I=${calc.current.toFixed(3)}A` : '';
      EduSimStorage.recordSimulation('electronics-ohms-law', detail);
      refreshDashboard();
      showToast('Electronics Lab marked complete and saved!');
    });

    updateSwitchUI();
    updateElectronics();
  }

  // ---------- Mathematics Lab ----------
  function setMathMode(mode) {
    mathState.mode = mode === 'linear' ? 'linear' : 'quadratic';
    const isLin = mathState.mode === 'linear';
    document.getElementById('math-mode-linear')?.classList.toggle('active', isLin);
    document.getElementById('math-mode-quadratic')?.classList.toggle('active', !isLin);
    document.getElementById('math-linear-controls')?.classList.toggle('hidden', !isLin);
    document.getElementById('math-quad-controls')?.classList.toggle('hidden', isLin);
    updateMath();
  }

  function applyMathPreset(preset) {
    const setPair = (rId, nId, val) => {
      const r = document.getElementById(rId);
      const n = document.getElementById(nId);
      if (r && val !== undefined) r.value = String(val);
      if (n && val !== undefined) n.value = String(val);
    };
    if (preset.mode === 'linear') {
      setPair('math-m-range', 'math-m-num', preset.m ?? 2);
      setPair('math-lin-b-range', 'math-lin-b-num', preset.b ?? -4);
      setMathMode('linear');
    } else {
      setPair('math-a-range', 'math-a-num', preset.a ?? 1);
      setPair('math-b-range', 'math-b-num', preset.b ?? -4);
      setPair('math-c-range', 'math-c-num', preset.c ?? 3);
      setMathMode('quadratic');
    }
  }

  function renderMathChart(res) {
    const datasets = [
      {
        label: res.equation,
        data: res.points,
        borderColor: '#60a5fa',
        backgroundColor: 'rgba(96, 165, 250, 0.12)',
        fill: false,
        borderWidth: 2.8,
        pointRadius: 0,
        tension: res.mode === 'linear' ? 0 : 0.25
      }
    ];

    if (res.yIntercept) {
      datasets.push({
        label: 'Y-Intercept',
        data: [res.yIntercept],
        borderColor: '#38bdf8',
        backgroundColor: '#38bdf8',
        pointRadius: 6,
        showLine: false
      });
    }

    if (res.mode === 'quadratic' && res.vertex) {
      datasets.push({
        label: 'Vertex',
        data: [res.vertex],
        borderColor: '#f59e0b',
        backgroundColor: '#f59e0b',
        pointRadius: 7,
        showLine: false
      });
    }

    if (res.mode === 'quadratic' && Array.isArray(res.roots) && res.roots.length > 0) {
      datasets.push({
        label: 'Real Roots',
        data: res.roots.map((rx) => ({ x: rx, y: 0 })),
        borderColor: '#10b981',
        backgroundColor: '#10b981',
        pointRadius: 6,
        showLine: false
      });
    } else if (res.mode === 'linear' && res.xIntercept !== null) {
      datasets.push({
        label: 'X-Intercept',
        data: [{ x: res.xIntercept, y: 0 }],
        borderColor: '#10b981',
        backgroundColor: '#10b981',
        pointRadius: 6,
        showLine: false
      });
    }

    EduSimCharts.createOrUpdate('math-chart', {
      type: 'line',
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { labels: { color: '#cbd5e1' } }
        },
        scales: {
          x: {
            type: 'linear',
            min: -res.xRange,
            max: res.xRange,
            title: { display: true, text: 'x', color: '#94a3b8' },
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          },
          y: {
            title: { display: true, text: 'y = f(x)', color: '#94a3b8' },
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          }
        }
      }
    });
  }

  function updateMath() {
    const xRange = document.getElementById('math-xrange-num')?.value;
    let res;
    if (mathState.mode === 'linear') {
      res = EduSimMath.analyzeLinear({
        m: document.getElementById('math-m-num')?.value,
        b: document.getElementById('math-lin-b-num')?.value,
        xRange
      });
    } else {
      res = EduSimMath.analyzeQuadratic({
        a: document.getElementById('math-a-num')?.value,
        b: document.getElementById('math-b-num')?.value,
        c: document.getElementById('math-c-num')?.value,
        xRange
      });
    }

    if (!res.valid) {
      showError('math-error', res.error);
      return;
    }
    showError('math-error', null);

    document.getElementById('math-equation-display').textContent = res.equation;

    if (res.mode === 'linear') {
      document.getElementById('math-lbl-1').textContent = 'Slope (m)';
      document.getElementById('math-val-1').textContent = EduSimMath.formatNum(res.m);
      document.getElementById('math-lbl-2').textContent = 'X-Intercept';
      document.getElementById('math-val-2').textContent = res.xInterceptLabel;
      document.getElementById('math-lbl-3').textContent = 'Y-Intercept';
      document.getElementById('math-val-3').textContent = res.yInterceptLabel;
      document.getElementById('math-lbl-4').textContent = 'Behavior';
      document.getElementById('math-val-4').textContent = res.slopeDirection;
      document.getElementById('math-behavior-pill').textContent = res.slopeDirection;
    } else {
      document.getElementById('math-lbl-1').textContent = 'Vertex (h, k)';
      document.getElementById('math-val-1').textContent = res.vertexLabel;
      document.getElementById('math-lbl-2').textContent = 'Roots / X-Intercepts';
      document.getElementById('math-val-2').textContent = res.rootsLabel;
      document.getElementById('math-lbl-3').textContent = 'Y-Intercept';
      document.getElementById('math-val-3').textContent = res.yInterceptLabel;
      document.getElementById('math-lbl-4').textContent = 'Discriminant (Δ)';
      document.getElementById('math-val-4').textContent =
        res.discriminant === null ? 'Linear (a = 0)' : `${EduSimMath.formatNum(res.discriminant)}`;
      document.getElementById('math-behavior-pill').textContent = `${res.opening} • ${res.rootType}`;
    }

    renderMathChart(res);
  }

  function initMathLab() {
    syncPair(document.getElementById('math-m-range'), document.getElementById('math-m-num'), updateMath);
    syncPair(document.getElementById('math-lin-b-range'), document.getElementById('math-lin-b-num'), updateMath);
    syncPair(document.getElementById('math-a-range'), document.getElementById('math-a-num'), updateMath);
    syncPair(document.getElementById('math-b-range'), document.getElementById('math-b-num'), updateMath);
    syncPair(document.getElementById('math-c-range'), document.getElementById('math-c-num'), updateMath);
    syncPair(document.getElementById('math-xrange-range'), document.getElementById('math-xrange-num'), updateMath);

    document.getElementById('math-mode-linear')?.addEventListener('click', () => setMathMode('linear'));
    document.getElementById('math-mode-quadratic')?.addEventListener('click', () => setMathMode('quadratic'));

    document.querySelectorAll('[data-math-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.mathPreset;
        const presets = {
          parabola: { mode: 'quadratic', a: 1, b: -4, c: 3 },
          inverted: { mode: 'quadratic', a: -0.5, b: 0, c: 4 },
          complex: { mode: 'quadratic', a: 1, b: 2, c: 5 },
          linear: { mode: 'linear', m: 2, b: -4 }
        };
        if (presets[key]) applyMathPreset(presets[key]);
      });
    });

    document.getElementById('math-reset-btn')?.addEventListener('click', () => {
      applyMathPreset({ mode: 'quadratic', a: 1, b: -4, c: 3 });
      showToast('Mathematics Lab reset to standard parabola');
    });

    document.getElementById('math-complete-btn')?.addEventListener('click', () => {
      const simId = mathState.mode === 'linear' ? 'math-linear' : 'math-quadratic';
      const eq = document.getElementById('math-equation-display')?.textContent || '';
      EduSimStorage.recordSimulation(simId, eq);
      refreshDashboard();
      showToast('Mathematics exploration saved to Progress Tracker!');
    });

    updateMath();
  }

  // ---------- Smart Quiz ----------
  function showQuizPanel(panelName) {
    document.getElementById('quiz-setup-panel')?.classList.toggle('hidden', panelName !== 'setup');
    document.getElementById('quiz-active-panel')?.classList.toggle('hidden', panelName !== 'active');
    document.getElementById('quiz-results-panel')?.classList.toggle('hidden', panelName !== 'results');
  }

  function renderQuizQuestion() {
    const q = quizState.activeQuiz.questions[quizState.currentIndex];
    const total = quizState.activeQuiz.total;
    const idx = quizState.currentIndex;

    document.getElementById('quiz-subject-tag').textContent = q.subject;
    document.getElementById('quiz-progress-text').textContent = `Question ${idx + 1} of ${total}`;
    document.getElementById('quiz-progress-bar').style.width = `${Math.round(((idx + 1) / total) * 100)}%`;
    document.getElementById('quiz-question-text').textContent = q.question;

    const feedbackBox = document.getElementById('quiz-feedback-box');
    feedbackBox.classList.add('hidden');
    feedbackBox.classList.remove('correct', 'wrong');
    document.getElementById('quiz-next-btn').classList.add('hidden');

    const optionsList = document.getElementById('quiz-options-list');
    optionsList.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    q.options.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';

      const letterSpan = document.createElement('span');
      letterSpan.className = 'option-letter';
      letterSpan.textContent = letters[optIdx] || String(optIdx + 1);

      const textSpan = document.createElement('span');
      textSpan.textContent = optText;

      btn.appendChild(letterSpan);
      btn.appendChild(textSpan);

      btn.addEventListener('click', () => handleQuizAnswer(optIdx));
      optionsList.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedIdx) {
    const q = quizState.activeQuiz.questions[quizState.currentIndex];
    if (quizState.answers[quizState.currentIndex] !== undefined) return; // already answered
    quizState.answers[quizState.currentIndex] = selectedIdx;

    const isCorrect = selectedIdx === q.correctIndex;
    const buttons = document.querySelectorAll('#quiz-options-list .quiz-option-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) btn.classList.add('correct');
      else if (idx === selectedIdx && !isCorrect) btn.classList.add('wrong');
    });

    const feedbackBox = document.getElementById('quiz-feedback-box');
    const feedbackTitle = document.getElementById('quiz-feedback-title');
    const feedbackExp = document.getElementById('quiz-feedback-explanation');
    feedbackBox.classList.remove('hidden', 'correct', 'wrong');
    feedbackBox.classList.add(isCorrect ? 'correct' : 'wrong');
    feedbackTitle.textContent = isCorrect ? 'Correct!' : 'Not quite — here is the explanation:';
    feedbackExp.textContent = q.explanation;

    const nextBtn = document.getElementById('quiz-next-btn');
    nextBtn.textContent =
      quizState.currentIndex + 1 >= quizState.activeQuiz.total ? 'View Final Score →' : 'Next Question →';
    nextBtn.classList.remove('hidden');
  }

  function finishQuiz() {
    const result = EduSimQuiz.gradeQuiz(quizState.activeQuiz.questions, quizState.answers);
    EduSimStorage.recordQuizResult({
      subject: quizState.activeQuiz.subject,
      score: result.score,
      total: result.total
    });
    refreshDashboard();

    document.getElementById('quiz-score-circle').textContent = `${result.percentage}%`;
    document.getElementById('quiz-result-headline').textContent =
      result.percentage >= 80 ? 'Excellent Mastery!' : result.percentage >= 60 ? 'Good Progress!' : 'Keep Practicing!';
    document.getElementById('quiz-result-sub').textContent = `You answered ${result.score} out of ${result.total} questions correctly in ${quizState.activeQuiz.subject}.`;

    const reviewList = document.getElementById('quiz-review-list');
    reviewList.innerHTML = '';
    result.details.forEach((item, i) => {
      const card = document.createElement('div');
      card.className = `review-item ${item.isCorrect ? '' : 'wrong'}`;

      const h4 = document.createElement('h4');
      h4.textContent = `${i + 1}. ${item.question}`;

      const pAns = document.createElement('p');
      const chosen = item.selectedIndex >= 0 ? item.options[item.selectedIndex] : 'Unanswered';
      pAns.textContent = `Your answer: ${chosen}  •  Correct answer: ${item.options[item.correctIndex]}`;

      const pExp = document.createElement('p');
      pExp.textContent = item.explanation;

      card.appendChild(h4);
      card.appendChild(pAns);
      card.appendChild(pExp);
      reviewList.appendChild(card);
    });

    showQuizPanel('results');
    showToast(`Quiz saved! Score: ${result.score}/${result.total} (${result.percentage}%)`);
  }

  function startQuiz() {
    quizState.activeQuiz = EduSimQuiz.generateQuiz(quizState.selectedSubject, quizState.selectedCount);
    quizState.currentIndex = 0;
    quizState.answers = [];
    showQuizPanel('active');
    renderQuizQuestion();
  }

  function initQuiz() {
    document.querySelectorAll('[data-quiz-subject]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizState.selectedSubject = btn.dataset.quizSubject;
        document.querySelectorAll('[data-quiz-subject]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.querySelectorAll('[data-quiz-count]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizState.selectedCount = Number(btn.dataset.quizCount) || 5;
        document.querySelectorAll('[data-quiz-count]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    document.getElementById('quiz-start-btn')?.addEventListener('click', startQuiz);
    document.getElementById('quiz-retry-btn')?.addEventListener('click', startQuiz);
    document.getElementById('quiz-new-btn')?.addEventListener('click', () => showQuizPanel('setup'));
    document.getElementById('quiz-quit-btn')?.addEventListener('click', () => showQuizPanel('setup'));

    document.getElementById('quiz-next-btn')?.addEventListener('click', () => {
      if (quizState.currentIndex + 1 >= quizState.activeQuiz.total) {
        finishQuiz();
      } else {
        quizState.currentIndex += 1;
        renderQuizQuestion();
      }
    });
  }

  // ---------- AI Learning Assistant ----------
  function appendTutorResponse(res) {
    const feed = document.getElementById('assistant-feed');
    if (!feed) return;

    const card = document.createElement('div');
    card.className = 'tutor-card';

    const head = document.createElement('div');
    head.className = 'tutor-card-head';
    const title = document.createElement('h4');
    title.textContent = res.title;
    const badge = document.createElement('span');
    badge.className = 'hud-pill';
    badge.textContent = res.category;
    head.appendChild(title);
    head.appendChild(badge);
    card.appendChild(head);

    const summary = document.createElement('p');
    summary.className = 'tutor-summary';
    summary.textContent = res.summary;
    card.appendChild(summary);

    if (Array.isArray(res.steps) && res.steps.length > 0) {
      const ol = document.createElement('ol');
      ol.className = 'tutor-steps';
      res.steps.forEach((step) => {
        const li = document.createElement('li');
        li.textContent = step;
        ol.appendChild(li);
      });
      card.appendChild(ol);
    }

    if (res.example) {
      const ex = document.createElement('div');
      ex.className = 'tutor-example';
      ex.textContent = `Example: ${res.example}`;
      card.appendChild(ex);
    }

    if (res.formula) {
      const f = document.createElement('div');
      f.className = 'module-formula';
      f.textContent = res.formula;
      card.appendChild(f);
    }

    if (res.labAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary btn-sm';
      btn.textContent = `${res.labAction.label} →`;
      btn.addEventListener('click', () => {
        const { view, preset } = res.labAction;
        if (view === 'physics' && preset) applyPhysicsPreset(preset);
        if (view === 'electronics' && preset) applyElectronicsPreset(preset);
        if (view === 'math' && preset) applyMathPreset(preset);
        navigateTo(view);
      });
      card.appendChild(btn);
    }

    feed.appendChild(card);
    feed.scrollTop = feed.scrollHeight;
  }

  function submitAssistantQuery(rawText) {
    const query = String(rawText || '').trim();
    const res = EduSimAssistant.answerQuestion(query);
    if (!res.valid) {
      showError('assistant-error', res.error);
      return;
    }
    showError('assistant-error', null);

    const feed = document.getElementById('assistant-feed');
    if (feed) {
      const userMsg = document.createElement('div');
      userMsg.className = 'tutor-user-msg';
      userMsg.textContent = query;
      feed.appendChild(userMsg);
    }

    appendTutorResponse(res);
    EduSimStorage.recordAssistantTopic(res.title);
    refreshDashboard();
  }

  function initAssistant() {
    const chipsContainer = document.getElementById('assistant-topic-chips');
    if (chipsContainer) {
      chipsContainer.innerHTML = '';
      EduSimAssistant.getSuggestedTopics().forEach((t) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip-btn';
        btn.textContent = t.title;
        btn.addEventListener('click', () => submitAssistantQuery(t.prompt));
        chipsContainer.appendChild(btn);
      });
    }

    // Seed an initial helpful welcome card
    appendTutorResponse({
      title: 'Welcome to the EduSim Smart Tutor',
      category: 'Offline Tutor',
      summary:
        'Ask any question about Projectile Motion, Ohm’s Law, Linear Equations, or Quadratics. You can also type values like "v=25 angle=40" or "V=12 R=220" for an instant step-by-step calculation!',
      steps: [
        'Click any quick topic chip above for a plain-English walkthrough.',
        'Use the "Try in Lab" button inside any explanation to test the numbers interactively.',
        'Everything runs locally in your browser with zero paid AI APIs required.'
      ],
      example: 'Try asking: "Why does 45 degrees give max range?" or "V=9 R=1000".',
      formula: 'Physics • Electronics • Mathematics'
    });

    const form = document.getElementById('assistant-form');
    const input = document.getElementById('assistant-input');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input) return;
      const val = input.value;
      submitAssistantQuery(val);
      if (val.trim()) input.value = '';
    });
  }

  // ---------- Progress Tracker ----------
  function refreshProgressView() {
    const summary = EduSimStorage.getSummary();
    refreshSidebarMastery();

    document.getElementById('prog-completion-pct').textContent = `${summary.completionPct}%`;
    document.getElementById('prog-modules-count').textContent = `${summary.completedCount} / ${summary.totalModules}`;
    document.getElementById('prog-quizzes-count').textContent = String(summary.quizzesTaken);
    document.getElementById('prog-best-score').textContent =
      summary.quizzesTaken > 0 ? `${summary.bestQuizScore}%` : '—';

    // Module Checklist
    const listEl = document.getElementById('prog-module-list');
    if (listEl) {
      listEl.innerHTML = '';
      const completedMap = new Map(summary.state.completedSimulations.map((s) => [s.id, s]));

      summary.modulesCatalog.forEach((mod) => {
        const record = completedMap.get(mod.id);
        const li = document.createElement('li');
        li.className = 'checklist-item';

        const left = document.createElement('div');
        const title = document.createElement('div');
        title.className = 'checklist-title';
        title.textContent = mod.name;
        const sub = document.createElement('div');
        sub.className = 'checklist-sub';
        sub.textContent = record
          ? `Completed (${record.runs} run${record.runs > 1 ? 's' : ''}) • ${record.lastDetails || formatDateShort(record.lastRunAt)}`
          : 'Not completed yet';
        left.appendChild(title);
        left.appendChild(sub);

        const badge = document.createElement('span');
        badge.className = `status-badge ${record ? 'done' : ''}`;
        badge.textContent = record ? 'Done' : 'Pending';

        li.appendChild(left);
        li.appendChild(badge);
        listEl.appendChild(li);
      });
    }

    // Quiz History Chart
    const history = summary.state.quizHistory.slice(0, 10).reverse();
    EduSimCharts.createOrUpdate('progress-chart', {
      type: 'bar',
      data: {
        labels: history.length > 0 ? history.map((q, i) => `#${i + 1} ${q.subject.split(' ')[0]}`) : ['No Quizzes Yet'],
        datasets: [
          {
            label: 'Quiz Score (%)',
            data: history.length > 0 ? history.map((q) => q.percentage) : [0],
            backgroundColor: 'rgba(56, 189, 248, 0.55)',
            borderColor: '#38bdf8',
            borderWidth: 1.5,
            borderRadius: 6,
            maxBarThickness: 56
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { labels: { color: '#cbd5e1' } }
        },
        scales: {
          x: {
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          },
          y: {
            min: 0,
            max: 100,
            grid: EduSimCharts.getBaseGridOptions(),
            ticks: EduSimCharts.getBaseTickOptions()
          }
        }
      }
    });

    // Quiz Table
    const wrap = document.getElementById('prog-quiz-table-wrap');
    if (wrap) {
      wrap.innerHTML = '';
      if (summary.state.quizHistory.length === 0) {
        const p = document.createElement('p');
        p.className = 'empty-state';
        p.textContent = 'Complete a Smart Quiz to see your score history here.';
        wrap.appendChild(p);
      } else {
        const table = document.createElement('table');
        table.className = 'history-table';
        const thead = document.createElement('thead');
        thead.innerHTML = '<tr><th>Subject</th><th>Score</th><th>Accuracy</th><th>Date</th></tr>';
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        summary.state.quizHistory.slice(0, 10).forEach((q) => {
          const tr = document.createElement('tr');
          const tdSub = document.createElement('td');
          tdSub.textContent = q.subject;
          const tdScore = document.createElement('td');
          tdScore.textContent = `${q.score} / ${q.total}`;
          const tdPct = document.createElement('td');
          tdPct.textContent = `${q.percentage}%`;
          const tdDate = document.createElement('td');
          tdDate.textContent = formatDateShort(q.completedAt);
          tr.append(tdSub, tdScore, tdPct, tdDate);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
      }
    }
  }

  function initProgressTracker() {
    const confirmBar = document.getElementById('prog-reset-confirm');
    document.getElementById('prog-reset-btn')?.addEventListener('click', () => {
      confirmBar?.classList.remove('hidden');
    });
    document.getElementById('prog-reset-no')?.addEventListener('click', () => {
      confirmBar?.classList.add('hidden');
    });
    document.getElementById('prog-reset-yes')?.addEventListener('click', () => {
      EduSimStorage.resetProgress();
      confirmBar?.classList.add('hidden');
      refreshDashboard();
      refreshProgressView();
      showToast('All saved progress has been cleared.');
    });

    document.getElementById('prog-export-btn')?.addEventListener('click', () => {
      const summary = EduSimStorage.getSummary();
      const blob = new Blob([JSON.stringify(summary.state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'edusim-ai-progress.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Progress exported as edusim-ai-progress.json');
    });
  }

  // ---------- Bootstrap ----------
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initPhysicsLab();
    initElectronicsLab();
    initMathLab();
    initQuiz();
    initAssistant();
    initProgressTracker();
    refreshDashboard();
    refreshProgressView();
  });
})();
