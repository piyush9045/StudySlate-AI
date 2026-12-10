(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimStorage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'edusim_ai_progress_v1';

  const TOTAL_MODULES = [
    { id: 'physics-projectile', name: 'Physics: Projectile Motion', subject: 'Physics' },
    { id: 'electronics-ohms-law', name: "Electronics: Ohm's Law Circuit", subject: 'Electronics' },
    { id: 'math-linear', name: 'Math: Linear Visualizer', subject: 'Mathematics' },
    { id: 'math-quadratic', name: 'Math: Quadratic Visualizer', subject: 'Mathematics' },
    { id: 'quiz-completed', name: 'Smart Quiz Assessment', subject: 'Quiz' },
    { id: 'assistant-explored', name: 'AI Learning Assistant', subject: 'Assistant' }
  ];

  function createDefaultState() {
    return {
      version: 1,
      completedSimulations: [],
      quizHistory: [],
      assistantTopics: [],
      activityLog: [],
      stats: {
        physicsRuns: 0,
        electronicsChanges: 0,
        mathPlots: 0,
        assistantQueries: 0
      },
      lastUpdated: null
    };
  }

  function sanitizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    if (Array.isArray(raw.completedSimulations)) {
      base.completedSimulations = raw.completedSimulations.filter(
        (item) => item && typeof item.id === 'string' && typeof item.name === 'string'
      );
    }
    if (Array.isArray(raw.quizHistory)) {
      base.quizHistory = raw.quizHistory.filter(
        (q) =>
          q &&
          typeof q.subject === 'string' &&
          typeof q.score === 'number' &&
          typeof q.total === 'number' &&
          q.total > 0
      );
    }
    if (Array.isArray(raw.assistantTopics)) {
      base.assistantTopics = raw.assistantTopics.filter((t) => typeof t === 'string');
    }
    if (Array.isArray(raw.activityLog)) {
      base.activityLog = raw.activityLog.slice(0, 30);
    }
    if (raw.stats && typeof raw.stats === 'object') {
      base.stats = {
        physicsRuns: Number(raw.stats.physicsRuns) || 0,
        electronicsChanges: Number(raw.stats.electronicsChanges) || 0,
        mathPlots: Number(raw.stats.mathPlots) || 0,
        assistantQueries: Number(raw.stats.assistantQueries) || 0
      };
    }
    base.lastUpdated = typeof raw.lastUpdated === 'string' ? raw.lastUpdated : null;
    return base;
  }

  function getMemoryStorage() {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k)
    };
  }

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    try {
      if (typeof localStorage !== 'undefined' && localStorage !== null) {
        return localStorage;
      }
    } catch {
      // Ignore restricted storage errors and fall back to memory
    }
    if (!resolveStorage._fallback) {
      resolveStorage._fallback = getMemoryStorage();
    }
    return resolveStorage._fallback;
  }

  function loadProgress(customStorage) {
    const store = resolveStorage(customStorage);
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return sanitizeState(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  }

  function saveProgress(state, customStorage) {
    const store = resolveStorage(customStorage);
    const clean = sanitizeState(state);
    clean.lastUpdated = new Date().toISOString();
    try {
      store.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore quota exceeded errors gracefully
    }
    return clean;
  }

  function pushActivity(state, label, category) {
    state.activityLog = [
      {
        label,
        category,
        timestamp: new Date().toISOString()
      },
      ...state.activityLog
    ].slice(0, 20);
  }

  function recordSimulation(simId, details, customStorage) {
    const meta = TOTAL_MODULES.find((m) => m.id === simId);
    if (!meta) return loadProgress(customStorage);

    const state = loadProgress(customStorage);
    const existing = state.completedSimulations.find((s) => s.id === simId);
    const now = new Date().toISOString();

    if (existing) {
      existing.runs = (existing.runs || 1) + 1;
      existing.lastRunAt = now;
      if (details) existing.lastDetails = details;
    } else {
      state.completedSimulations.push({
        id: meta.id,
        name: meta.name,
        subject: meta.subject,
        runs: 1,
        firstCompletedAt: now,
        lastRunAt: now,
        lastDetails: details || ''
      });
      pushActivity(state, `Completed ${meta.name}`, meta.subject);
    }

    if (simId === 'physics-projectile') state.stats.physicsRuns += 1;
    if (simId === 'electronics-ohms-law') state.stats.electronicsChanges += 1;
    if (simId === 'math-linear' || simId === 'math-quadratic') state.stats.mathPlots += 1;

    return saveProgress(state, customStorage);
  }

  function recordQuizResult(result, customStorage) {
    if (!result || typeof result.score !== 'number' || typeof result.total !== 'number' || result.total <= 0) {
      return loadProgress(customStorage);
    }
    const state = loadProgress(customStorage);
    const percentage = Math.round((result.score / result.total) * 100);
    const entry = {
      id: `quiz-${Date.now()}`,
      subject: String(result.subject || 'Mixed'),
      score: result.score,
      total: result.total,
      percentage,
      completedAt: new Date().toISOString()
    };
    state.quizHistory = [entry, ...state.quizHistory].slice(0, 30);

    const existingSim = state.completedSimulations.find((s) => s.id === 'quiz-completed');
    const now = new Date().toISOString();
    if (existingSim) {
      existingSim.runs = (existingSim.runs || 1) + 1;
      existingSim.lastRunAt = now;
      existingSim.lastDetails = `${entry.subject}: ${entry.score}/${entry.total} (${percentage}%)`;
    } else {
      state.completedSimulations.push({
        id: 'quiz-completed',
        name: 'Smart Quiz Assessment',
        subject: 'Quiz',
        runs: 1,
        firstCompletedAt: now,
        lastRunAt: now,
        lastDetails: `${entry.subject}: ${entry.score}/${entry.total} (${percentage}%)`
      });
    }

    pushActivity(state, `Scored ${entry.score}/${entry.total} (${percentage}%) on ${entry.subject} Quiz`, 'Quiz');
    return saveProgress(state, customStorage);
  }

  function recordAssistantTopic(topicTitle, customStorage) {
    const state = loadProgress(customStorage);
    state.stats.assistantQueries += 1;
    if (topicTitle && !state.assistantTopics.includes(topicTitle)) {
      state.assistantTopics.push(topicTitle);
      pushActivity(state, `Explored "${topicTitle}" in AI Tutor`, 'Assistant');
    }

    if (!state.completedSimulations.find((s) => s.id === 'assistant-explored')) {
      const now = new Date().toISOString();
      state.completedSimulations.push({
        id: 'assistant-explored',
        name: 'AI Learning Assistant',
        subject: 'Assistant',
        runs: 1,
        firstCompletedAt: now,
        lastRunAt: now,
        lastDetails: topicTitle || 'Concept explored'
      });
    } else {
      const item = state.completedSimulations.find((s) => s.id === 'assistant-explored');
      item.runs = (item.runs || 1) + 1;
      item.lastRunAt = new Date().toISOString();
      if (topicTitle) item.lastDetails = topicTitle;
    }

    return saveProgress(state, customStorage);
  }

  function getSummary(customStorage) {
    const state = loadProgress(customStorage);
    const completedCount = state.completedSimulations.length;
    const totalModules = TOTAL_MODULES.length;
    const completionPct = Math.round((completedCount / totalModules) * 100);

    let avgQuizScore = 0;
    let bestQuizScore = 0;
    if (state.quizHistory.length > 0) {
      const sum = state.quizHistory.reduce((acc, q) => acc + q.percentage, 0);
      avgQuizScore = Math.round(sum / state.quizHistory.length);
      bestQuizScore = Math.max(...state.quizHistory.map((q) => q.percentage));
    }

    const subjectBreakdown = {};
    for (const q of state.quizHistory) {
      if (!subjectBreakdown[q.subject]) {
        subjectBreakdown[q.subject] = { attempts: 0, totalPct: 0, bestPct: 0 };
      }
      subjectBreakdown[q.subject].attempts += 1;
      subjectBreakdown[q.subject].totalPct += q.percentage;
      subjectBreakdown[q.subject].bestPct = Math.max(subjectBreakdown[q.subject].bestPct, q.percentage);
    }

    return {
      state,
      completedCount,
      totalModules,
      completionPct,
      quizzesTaken: state.quizHistory.length,
      avgQuizScore,
      bestQuizScore,
      subjectBreakdown,
      modulesCatalog: TOTAL_MODULES
    };
  }

  function resetProgress(customStorage) {
    const store = resolveStorage(customStorage);
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    return createDefaultState();
  }

  return {
    STORAGE_KEY,
    TOTAL_MODULES,
    createDefaultState,
    loadProgress,
    saveProgress,
    recordSimulation,
    recordQuizResult,
    recordAssistantTopic,
    getSummary,
    resetProgress
  };
});
