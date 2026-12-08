import { IntegrationProblem } from "./IntegrationProblem.js";

// presets. could generate these from user input if wanted

export const semicircleProblem = new IntegrationProblem({
  id: 'semicircle',
  displayName: 'Upper unit semicircle',
  evaluateFunction: (x) => Math.sqrt(Math.max(0, 1 - x * x)),
  functionLatex: String.raw`\sqrt{1-x^2}`,
  evaluateDerivative2ndFunction: (x) => -Math.pow(1 - x * x, -1.5),
  derivative2ndFunctionLatex: String.raw`-\frac{1}{(1-x^2)^{3/2}}`,
  k2nd: Number.INFINITY, // f''(x) -> infinity as x -> ±1, so K is infinite.
  evaluateDerivative4thFunction: (x) => -(3 + 12 * x * x) * Math.pow(1 - x * x, -3.5),
  derivative4thFunctionLatex: String.raw`-\frac{3+12x^2}{(1-x^2)^{7/2}}`,
  k4th: Number.INFINITY, // f''''(x) -> infinity as x -> ±1, so K is infinite.
  intervalA: -1,
  intervalB: 1,
  exactAnswer: Math.PI / 2,
  exactAnswerLatex: String.raw`\tfrac{\pi}{2}`,
  resultMult: 2, // cause 2 * integral should be pi, which is what we're looking for
  resultLatex: String.raw`\pi`,
})

// simpsons should hit this perfect
export const squareProblem = new IntegrationProblem({
  id: 'square',
  displayName: 'x squared',
  evaluateFunction: (x) => x * x,
  functionLatex: 'x^2',
  evaluateDerivative2ndFunction: (x) => 2,
  derivative2ndFunctionLatex: '2',
  k2nd: 2,
  evaluateDerivative4thFunction: (x) => 0,
  derivative4thFunctionLatex: '0',
  k4th: 0,
  intervalA: 0,
  intervalB: 1,
  exactAnswer: 1/3,
  exactAnswerLatex: String.raw`\tfrac{1}{3}`,
})

export const exponentialProblem = new IntegrationProblem({
  id: 'exponential',
  displayName: 'e to the x',
  evaluateFunction: (x) => Math.exp(x),
  functionLatex: 'e^x',
  evaluateDerivative2ndFunction: (x) => Math.exp(x),
  derivative2ndFunctionLatex: 'e^x',
  k2nd: Math.E,
  evaluateDerivative4thFunction: (x) => Math.exp(x),
  derivative4thFunctionLatex: 'e^x',
  k4th: Math.E,
  intervalA: 0,
  intervalB: 1,
  exactAnswer: Math.E - 1,
  exactAnswerLatex: 'e-1',
})

export const squareRootProblem = new IntegrationProblem({
  id: 'square-root',
  displayName: 'Square root of x',
  evaluateFunction: (x) => Math.sqrt(x),
  functionLatex: String.raw`\sqrt{x}`,
  evaluateDerivative2ndFunction: (x) => -0.25 * Math.pow(x, -1.5),
  derivative2ndFunctionLatex: String.raw`-\frac{1}{4x^{3/2}}`,
  k2nd: Math.INFINITY, // f''(x) -> infinity as x -> 0, so K is infinite.
  evaluateDerivative4thFunction: (x) => -(15 / 16) * Math.pow(x, -3.5),
  derivative4thFunctionLatex: String.raw`-\frac{15}{16x^{7/2}}`,
  k4th: Math.INFINITY, // f''''(x) -> infinity as x -> 0, so K is infinite.
  intervalA: 0,
  intervalB: 1,
  exactAnswer: 2/3,
  exactAnswerLatex: String.raw`\tfrac{2}{3}`,
})

// simpsons may struggle here
export const inverseSquareRootProblem = new IntegrationProblem({
  id: 'inverse-square-root',
  displayName: 'One over square root of x',
  evaluateFunction: (x) => 1 / Math.sqrt(x), // inf at x = 0
  functionLatex: String.raw`\frac{1}{\sqrt{x}}`,
  evaluateDerivative2ndFunction: (x) => 0.75 * Math.pow(x, -2.5),
  derivative2ndFunctionLatex: String.raw`\frac{3}{4x^{5/2}}`,
  k2nd: Math.INFINITY, // f''(x) -> infinity as x -> 0, so K is infinite.
  evaluateDerivative4thFunction: (x) => (105 / 16) * Math.pow(x, -4.5),
  derivative4thFunctionLatex: String.raw`\frac{105}{16x^{9/2}}`,
  k4th: Math.INFINITY, // f''''(x) -> infinity as x -> 0, so K is infinite.
  intervalA: 0,
  intervalB: 1,
  exactAnswer: 2,
  exactAnswerLatex: '2',
  yRangeOverride: [0, 8],
})

export const ALL_PROBLEMS = [
  semicircleProblem,
  squareProblem,
  exponentialProblem,
  squareRootProblem,
  inverseSquareRootProblem,
]

