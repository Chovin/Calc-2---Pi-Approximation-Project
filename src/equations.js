// Build the LaTeX strings with live numbers as pure functions (no Vue), so they can be unit-tested in Node if we have time.
import { METHOD_COPY } from './content.js'
import { formatFixed, formatSignificantLatex, formatTrimmedExponentLatex } from './format.js'

const wrapNegative = (number) => (number < 0 ? `(${number})` : `${number}`)

/** pi = 2 * integral of sqrt(1 - x^2) from -1 to 1 */
export function buildResultIntegralLatex(problem) {
  const multiplierLatex = problem.resultMult === 1 ? '' : `${problem.resultMult}\\,`
  return String.raw`${problem.resultLatex || String.raw`\text{answer}`} = ${multiplierLatex}\int_{${problem.intervalA}}^{${problem.intervalB}} ${problem.functionLatex}\,dx`
}

export function buildDeltaXLatex(problem, subintervalCount) {
  const deltaX = problem.getDeltaX(subintervalCount)
  return String.raw`\Delta x = \frac{b-a}{n} = \frac{${problem.intervalB} - ${wrapNegative(problem.intervalA)}}{${subintervalCount}} = ${formatSignificantLatex(deltaX, 3)}`
}

export function buildXiLatex(problem, subintervalCount) {
  const deltaX = problem.getDeltaX(subintervalCount)
  return String.raw`x_i = a + i\,\Delta x = ${problem.intervalA} + i \cdot ${formatSignificantLatex(deltaX, 3)}`
}

export function buildMidpointXiLatex(problem, subintervalCount) {
  const deltaX = problem.getDeltaX(subintervalCount)
  return String.raw`\bar{x}_i = a + \left(i - \tfrac{1}{2}\right)\Delta x = ${problem.intervalA} + \left(i - \tfrac{1}{2}\right) \cdot ${formatSignificantLatex(deltaX, 3)}`
}

export function buildGridPointLatex(problem, subintervalCount) {
  const deltaX = problem.getDeltaX(subintervalCount)
  return String.raw`x_i = a + i\,\Delta x = ${problem.intervalA} + i \cdot ${formatSignificantLatex(deltaX, 3)}`
}

/** e.g.  \pi \approx 2 \cdot M_{10} = 2 \cdot 1.585995 = 3.171990 */
export function buildEstimateLatex(problem, methodName, subintervalCount, results) {
  const { symbol } = METHOD_COPY[methodName]
  const integralText = formatFixed(results.approx, 6)
  const resultText = formatFixed(results.scaledApprox, 6)
  if (problem.resultMult === 1) return String.raw`${symbol}_{${subintervalCount}} = ${integralText}`
  return String.raw`${problem.resultLatex} \approx ${problem.resultMult} \cdot ${symbol}_{${subintervalCount}} = ${problem.resultMult} \cdot ${integralText} = ${resultText}`
}

/** e.g.  E = 3.171990 - \pi = 0.0304 */
export function buildSignedErrorLatex(problem, methodName, results) {
  const { symbol } = METHOD_COPY[methodName]
  const exactLatex = problem.resultLatex || problem.exactAnswerLatex
  return String.raw`E_{${symbol}} = ${formatFixed(results.scaledApprox, 6)} - ${exactLatex} = ${formatSignificantLatex(results.signedError, 3)}`
}

/** |E| < (1/2) * 10^-d = 5 x 10^-5 */
export function buildErrorThresholdLatex(decimalPlaces, errorThreshold) {
  return String.raw`|E| < \tfrac{1}{2}\cdot 10^{-${Number(decimalPlaces.toFixed(2))}} = ${formatTrimmedExponentLatex(errorThreshold)}`
}

export function buildSecondDerivativeLatex(problem) {
  return String.raw`f''(x) = ${problem.derivative2ndFunctionLatex}`
}

export const XI_LATEX_BUILDERS = {
  midpoint: buildMidpointXiLatex,
  trapezoidal: buildXiLatex,
  simpsons: buildXiLatex,
}