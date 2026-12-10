(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimCharts = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const instances = new Map();

  function isChartAvailable() {
    return typeof Chart !== 'undefined';
  }

  function getBaseGridOptions() {
    return {
      color: 'rgba(148, 163, 184, 0.14)',
      borderColor: 'rgba(148, 163, 184, 0.25)'
    };
  }

  function getBaseTickOptions() {
    return {
      color: '#94a3b8',
      font: { family: "'Inter', system-ui, sans-serif", size: 11 }
    };
  }

  function createOrUpdate(canvasId, config) {
    if (!isChartAvailable() || typeof document === 'undefined') return null;
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    if (instances.has(canvasId)) {
      const existing = instances.get(canvasId);
      existing.destroy();
      instances.delete(canvasId);
    }

    const chart = new Chart(canvas.getContext('2d'), config);
    instances.set(canvasId, chart);
    return chart;
  }

  function getInstance(canvasId) {
    return instances.get(canvasId) || null;
  }

  function destroy(canvasId) {
    if (instances.has(canvasId)) {
      instances.get(canvasId).destroy();
      instances.delete(canvasId);
    }
  }

  return {
    isChartAvailable,
    getBaseGridOptions,
    getBaseTickOptions,
    createOrUpdate,
    getInstance,
    destroy
  };
});
