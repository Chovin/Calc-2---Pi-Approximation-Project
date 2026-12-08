import { IntegrationProblem } from "./IntegrationProblem";

// presets. could generate these from user input if wanted

export const semicircleProblem = new IntegrationProblem({
  id: 'semicircle',
  displayName: 'Upper unit semicircle',
  evaluateFunction: (x) => Math.sqrt(Math.max(0, 1 - x * x)),
  functionLatex: String.raw`\sqrt{1-x^2}`,
  intervalA: -1,
  intervalB: 1,
  exactAnswer: Math.PI / 2,
  exactAnswerLatex: String.raw`\tfrac{\pi}{2}`,
  resultMult: 2, // cause 2 * integral should be pi, which is what we're looking for
  resultLatex: String.raw`\pi`,
})

export const ALL_PROBLEMS = [
  semicircleProblem,
]

