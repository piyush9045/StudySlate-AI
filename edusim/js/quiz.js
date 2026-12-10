(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.EduSimQuiz = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const QUESTION_BANK = [
    // PHYSICS (10)
    {
      id: 'phy-1',
      subject: 'Physics',
      question: 'On flat ground (ignoring air resistance), which launch angle produces the maximum horizontal range for a given initial speed?',
      options: ['30°', '45°', '60°', '90°'],
      correctIndex: 1,
      explanation: 'Range is R = (v₀² sin(2θ)) / g. Since sin(2θ) reaches its maximum value of 1 when 2θ = 90°, the optimal angle is θ = 45°.'
    },
    {
      id: 'phy-2',
      subject: 'Physics',
      question: 'At the very highest point (apex) of a projectile trajectory launched at 40°, what is true about its velocity?',
      options: [
        'Both horizontal and vertical velocities are zero',
        'Vertical velocity is zero, while horizontal velocity remains constant',
        'Horizontal velocity is zero, while vertical velocity is maximum',
        'Acceleration becomes zero at the apex'
      ],
      correctIndex: 1,
      explanation: 'Gravity acts only vertically (g = 9.81 m/s² downward), so vᵧ becomes 0 at the apex while vₓ = v₀ cos(θ) stays constant throughout flight.'
    },
    {
      id: 'phy-3',
      subject: 'Physics',
      question: 'A ball is launched at v₀ = 20 m/s at θ = 30° from ground level (g = 10 m/s²). What is its initial vertical velocity v₀ᵧ?',
      options: ['10 m/s', '17.32 m/s', '20 m/s', '5 m/s'],
      correctIndex: 0,
      explanation: 'v₀ᵧ = v₀ sin(30°) = 20 × 0.5 = 10 m/s.'
    },
    {
      id: 'phy-4',
      subject: 'Physics',
      question: 'Using v₀ᵧ = 10 m/s and g = 10 m/s² from ground level, what is the total flight time of the projectile?',
      options: ['0.5 s', '1.0 s', '2.0 s', '4.0 s'],
      correctIndex: 2,
      explanation: 'Time to peak is t_peak = v₀ᵧ / g = 10 / 10 = 1.0 s. Total flight time on flat ground is 2 × t_peak = 2.0 s.'
    },
    {
      id: 'phy-5',
      subject: 'Physics',
      question: 'If you double the initial launch speed v₀ (keeping angle and g constant on flat ground), how does the maximum height Hₘₐₓ change?',
      options: ['Doubles (2×)', 'Quadruples (4×)', 'Increases by √2', 'Stays the same'],
      correctIndex: 1,
      explanation: 'Hₘₐₓ = (v₀ sin θ)² / (2g). Because v₀ is squared, doubling v₀ multiplies the maximum height by 2² = 4.'
    },
    {
      id: 'phy-6',
      subject: 'Physics',
      question: 'Which pair of launch angles gives the exact same horizontal range for the same initial speed on level ground?',
      options: ['20° and 60°', '30° and 60°', '15° and 45°', '40° and 70°'],
      correctIndex: 1,
      explanation: 'Complementary angles (θ₁ + θ₂ = 90°) yield identical values of sin(2θ), so 30° and 60° produce the same horizontal range.'
    },
    {
      id: 'phy-7',
      subject: 'Physics',
      question: 'If the same projectile experiment is moved from Earth (g = 9.81 m/s²) to the Moon (g = 1.62 m/s²), what happens to its range?',
      options: [
        'It decreases by roughly 6 times',
        'It stays unchanged',
        'It increases by roughly 6 times',
        'It becomes zero'
      ],
      correctIndex: 2,
      explanation: 'Range is inversely proportional to gravity: R ∝ 1/g. Since Moon gravity is ~1/6 of Earth gravity, the projectile travels ~6 times farther.'
    },
    {
      id: 'phy-8',
      subject: 'Physics',
      question: 'What shape does a projectile follow in the absence of air resistance?',
      options: ['A circle', 'A straight line', 'A parabola', 'An exponential curve'],
      correctIndex: 2,
      explanation: 'Since x(t) is linear in time and y(t) is quadratic in time (y = tan(θ)x − gx²/(2v₀²cos²θ)), the path is a parabola.'
    },
    {
      id: 'phy-9',
      subject: 'Physics',
      question: 'A projectile is launched horizontally (θ = 0°) from a 45 m cliff (g = 10 m/s²). How long does it take to hit the ground?',
      options: ['2.0 s', '3.0 s', '4.5 s', '9.0 s'],
      correctIndex: 1,
      explanation: 'Vertical motion starts with v₀ᵧ = 0, so h₀ = ½gt² → 45 = 5t² → t² = 9 → t = 3.0 s.'
    },
    {
      id: 'phy-10',
      subject: 'Physics',
      question: 'Why does horizontal velocity vₓ stay constant during ideal projectile motion?',
      options: [
        'Gravity pulls equally in both x and y directions',
        'No horizontal force acts on the projectile when air resistance is neglected',
        'Potential energy converts into horizontal speed',
        'The launch angle increases during flight'
      ],
      correctIndex: 1,
      explanation: 'By Newton’s First Law, with no horizontal net force, horizontal acceleration is zero, so vₓ remains constant.'
    },

    // ELECTRONICS (10)
    {
      id: 'ele-1',
      subject: 'Electronics',
      question: "According to Ohm's Law, if voltage V = 12 V and resistance R = 4 Ω, what is the current I?",
      options: ['0.33 A', '3 A', '8 A', '48 A'],
      correctIndex: 1,
      explanation: "Ohm's Law states I = V / R. Therefore I = 12 V / 4 Ω = 3 A."
    },
    {
      id: 'ele-2',
      subject: 'Electronics',
      question: 'If you keep voltage constant and double the resistance in a simple DC circuit, what happens to the current?',
      options: ['It doubles', 'It halves', 'It quadruples', 'It stays constant'],
      correctIndex: 1,
      explanation: 'Current is inversely proportional to resistance (I = V / R). Doubling R cuts current I in half.'
    },
    {
      id: 'ele-3',
      subject: 'Electronics',
      question: 'A 9 V battery is connected across a 1,000 Ω (1 kΩ) resistor. What is the current in milliamperes (mA)?',
      options: ['0.9 mA', '9 mA', '90 mA', '900 mA'],
      correctIndex: 1,
      explanation: 'I = 9 V / 1000 Ω = 0.009 A. Multiplying by 1000 converts amperes to milliamperes: 9 mA.'
    },
    {
      id: 'ele-4',
      subject: 'Electronics',
      question: 'How much electrical power P is dissipated by a 10 Ω resistor carrying a current of 2 A?',
      options: ['5 W', '20 W', '40 W', '100 W'],
      correctIndex: 2,
      explanation: 'Using P = I²R: P = (2 A)² × 10 Ω = 4 × 10 = 40 W (equivalently V = IR = 20 V, P = VI = 40 W).'
    },
    {
      id: 'ele-5',
      subject: 'Electronics',
      question: 'When a circuit switch is opened, what happens to the current in a single-loop series circuit?',
      options: [
        'Current drops immediately to 0 A',
        'Current increases because resistance drops',
        'Voltage drops to zero inside the battery',
        'Current reverses direction'
      ],
      correctIndex: 0,
      explanation: 'An open switch breaks the conductive path (infinite resistance), so no continuous current can flow (I = 0 A).'
    },
    {
      id: 'ele-6',
      subject: 'Electronics',
      question: 'What graph shape represents Current (I) vs Voltage (V) for an ideal fixed resistor?',
      options: [
        'A parabola',
        'A straight line passing through the origin',
        'An inverse hyperbola',
        'A horizontal flat line'
      ],
      correctIndex: 1,
      explanation: 'For a constant resistance R, I = (1/R)·V is linear with slope 1/R and passes through (0, 0).'
    },
    {
      id: 'ele-7',
      subject: 'Electronics',
      question: 'Why does a very small resistance across a high-voltage source cause a dangerous short-circuit risk?',
      options: [
        'Power P = V² / R grows huge, causing rapid overheating',
        'Voltage becomes negative',
        'Resistance increases automatically',
        'Current drops to zero'
      ],
      correctIndex: 0,
      explanation: 'As R approaches 0, both current I = V/R and dissipated heat power P = V²/R spike dramatically.'
    },
    {
      id: 'ele-8',
      subject: 'Electronics',
      question: 'Which instrument is connected in series with a component to measure electric current?',
      options: ['Voltmeter', 'Ammeter', 'Ohmmeter', 'Oscilloscope ground clip'],
      correctIndex: 1,
      explanation: 'An ammeter is placed in series so all circuit current flows through it; a voltmeter is placed in parallel across a component.'
    },
    {
      id: 'ele-9',
      subject: 'Electronics',
      question: 'A USB 5 V supply powers a resistor drawing 25 mA (0.025 A). What is the resistance value?',
      options: ['20 Ω', '125 Ω', '200 Ω', '500 Ω'],
      correctIndex: 2,
      explanation: 'Rearranging Ohm’s Law gives R = V / I = 5 V / 0.025 A = 200 Ω.'
    },
    {
      id: 'ele-10',
      subject: 'Electronics',
      question: 'What is the SI unit of electrical resistance?',
      options: ['Ampere (A)', 'Volt (V)', 'Watt (W)', 'Ohm (Ω)'],
      correctIndex: 3,
      explanation: 'Resistance is measured in Ohms (Ω), named after German physicist Georg Simon Ohm.'
    },

    // MATHEMATICS (10)
    {
      id: 'mat-1',
      subject: 'Mathematics',
      question: 'In the linear equation y = 3x − 7, what are the slope and y-intercept?',
      options: [
        'Slope = -7, y-intercept = (0, 3)',
        'Slope = 3, y-intercept = (0, -7)',
        'Slope = 3, y-intercept = (0, 7)',
        'Slope = -3, y-intercept = (0, -7)'
      ],
      correctIndex: 1,
      explanation: 'In slope-intercept form y = mx + b, m is the slope (3) and b is the y-coordinate of the y-intercept (0, -7).'
    },
    {
      id: 'mat-2',
      subject: 'Mathematics',
      question: 'What is the x-intercept of the line y = 2x − 8?',
      options: ['(0, -8)', '(4, 0)', '(-4, 0)', '(2, 0)'],
      correctIndex: 1,
      explanation: 'Set y = 0: 0 = 2x − 8 → 2x = 8 → x = 4. Thus the x-intercept is (4, 0).'
    },
    {
      id: 'mat-3',
      subject: 'Mathematics',
      question: 'For a quadratic y = ax² + bx + c, what does a negative discriminant (b² − 4ac < 0) indicate?',
      options: [
        'Two distinct real x-intercepts',
        'Exactly one repeated real root',
        'No real x-intercepts (two complex conjugate roots)',
        'The parabola opens upward'
      ],
      correctIndex: 2,
      explanation: 'Because the quadratic formula takes √(b² − 4ac), a negative discriminant gives an imaginary square root, meaning the parabola never crosses the x-axis.'
    },
    {
      id: 'mat-4',
      subject: 'Mathematics',
      question: 'What is the vertex of the parabola y = x² − 6x + 5?',
      options: ['(3, -4)', '(-3, 32)', '(6, 5)', '(3, 5)'],
      correctIndex: 0,
      explanation: 'Vertex x-coordinate is h = −b/(2a) = 6/2 = 3. Substituting x = 3 gives k = 3² − 6(3) + 5 = 9 − 18 + 5 = -4, so the vertex is (3, -4).'
    },
    {
      id: 'mat-5',
      subject: 'Mathematics',
      question: 'Which statement is true about the parabola y = −2x² + 4x + 1?',
      options: [
        'It opens upward and has a minimum',
        'It opens downward and has a maximum',
        'It has no y-intercept',
        'It is a straight line'
      ],
      correctIndex: 1,
      explanation: 'Since the leading coefficient a = −2 < 0, the parabola opens downward and reaches a maximum value at its vertex.'
    },
    {
      id: 'mat-6',
      subject: 'Mathematics',
      question: 'What are the real roots of y = x² − 9?',
      options: ['x = 3 only', 'x = -3 and x = 3', 'x = -9 and x = 9', 'No real roots'],
      correctIndex: 1,
      explanation: 'Factoring gives (x − 3)(x + 3) = 0, so the roots are x = −3 and x = 3.'
    },
    {
      id: 'mat-7',
      subject: 'Mathematics',
      question: 'What is the slope of a completely horizontal line such as y = 5?',
      options: ['Undefined', '5', '1', '0'],
      correctIndex: 3,
      explanation: 'Slope is rise/run. On a horizontal line, y never changes (rise = 0), so the slope m = 0.'
    },
    {
      id: 'mat-8',
      subject: 'Mathematics',
      question: 'What is the axis of symmetry of y = 2x² + 8x − 3?',
      options: ['x = 2', 'x = -2', 'x = 4', 'x = -4'],
      correctIndex: 1,
      explanation: 'The axis of symmetry is x = −b / (2a) = −8 / (2 × 2) = −8 / 4 = −2.'
    },
    {
      id: 'mat-9',
      subject: 'Mathematics',
      question: 'If the discriminant Δ = b² − 4ac equals 0, how many times does the parabola touch the x-axis?',
      options: ['Zero times', 'Exactly once (at its vertex)', 'Twice', 'Infinitely many times'],
      correctIndex: 1,
      explanation: 'When Δ = 0, the quadratic formula yields one repeated root x = −b/(2a), which is also the vertex lying directly on the x-axis.'
    },
    {
      id: 'mat-10',
      subject: 'Mathematics',
      question: 'A line passes through (0, 2) and (4, 10). What is its equation?',
      options: ['y = 2x + 2', 'y = 4x + 2', 'y = 2x + 10', 'y = 0.5x + 2'],
      correctIndex: 0,
      explanation: 'Slope m = (10 − 2)/(4 − 0) = 8/4 = 2. Since it crosses the y-axis at (0, 2), b = 2, giving y = 2x + 2.'
    }
  ];

  function getSubjects() {
    return ['All', 'Physics', 'Electronics', 'Mathematics'];
  }

  function shuffleArray(arr, rng = Math.random) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function generateQuiz(subject = 'All', count = 5, rng = Math.random) {
    const normalized = subject || 'All';
    const pool =
      normalized === 'All'
        ? QUESTION_BANK
        : QUESTION_BANK.filter((q) => q.subject.toLowerCase() === normalized.toLowerCase());

    const safePool = pool.length > 0 ? pool : QUESTION_BANK;
    const requestedCount = Math.max(1, Math.min(Number(count) || 5, safePool.length));
    const selected = shuffleArray(safePool, rng).slice(0, requestedCount);

    return {
      subject: normalized === 'All' ? 'Mixed (All Subjects)' : normalized,
      questions: selected,
      total: selected.length
    };
  }

  function gradeQuiz(questions, userAnswers) {
    if (!Array.isArray(questions) || questions.length === 0) {
      return { score: 0, total: 0, percentage: 0, details: [] };
    }

    let score = 0;
    const details = questions.map((q, idx) => {
      const selectedIndex = typeof userAnswers[idx] === 'number' ? userAnswers[idx] : -1;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) score += 1;
      return {
        id: q.id,
        subject: q.subject,
        question: q.question,
        options: q.options,
        selectedIndex,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation
      };
    });

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);
    return { score, total, percentage, details };
  }

  return {
    QUESTION_BANK,
    getSubjects,
    generateQuiz,
    gradeQuiz
  };
});
