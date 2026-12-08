import { ApproximateIntegrationMethod } from './ApproximateIntegrationMethod.js'

/**
 * Returns curried function that computes the smallest n (not yet rounded)
 * which guarantees that the error bound is at most `|error|`
 * for a given IntegrationProblem.
 * 
 * The returned function calculates based on the formula:
 *   |error| <= k * (b-a)^topExp / (mult * n^botExp)
 *   where k is a constant that depends on the IntegrationProblem.
 * A result of Infinity means "no n guarantees it" (like when k is Infinity).
 * 
 * @param {string} kChoice - k2nd | k4th, the property of IntegrationProblem to use for k
 * @param {number} topExp - the exponent in the numerator
 * @param {number} mult - the multiplier in the denominator
 * @param {number} botExp - the exponent in the denominator
 * @returns {function(IntegrationProblem, number): number} - function that computes the smallest n for a given IntegrationProblem and error
 */
function errorBoundsTemplate(kChoice, topExp, mult, botExp) {
  return (p, error) => {
    const absError = Math.abs(error) / Math.abs(p.resultMult)
    if (absError <= 0) return Infinity
    const k = p[kChoice]
    // actually not needed
    // if (!Number.isFinite(k)) return Infinity
    const a = p.intervalA
    const b = p.intervalB
    return Math.pow(k * Math.pow(b - a, topExp) / (mult * absError), 1 / botExp)
  }
}

export const METHODS = {
  midpoint: new ApproximateIntegrationMethod({
    id: 'midpoint',
    displayName: 'Midpoint Rule',
    evaluateFunction: (p, n) => {
      let sum = 0
      for (let i = 1; i <= n; i++) {
        sum += p.evaluateFunction(p.getXiMidX(i, n))
      }
      return sum * p.getDeltaX(n)
    },
    functionLatex: String.raw`M_n = \Delta x \sum_{i=1}^{n} f(\bar{x}_i)`,
    errorBoundsFunction: errorBoundsTemplate('k2nd', 3, 24, 2),
    errorBoundsFunctionLatex: String.raw`|E_M| \le \frac{K(b-a)^3}{24n^2}, \quad \text{where } |f''(x)| \le K \text{ for all } x \in [a, b]`,
  }),
  trapezoidal: new ApproximateIntegrationMethod({
    id: 'trapezoidal',
    displayName: 'Trapezoidal Rule',
    getCantEvaluateReason: (p,n) => p.evaluatedAtEndpoints.some(v => !Number.isFinite(v)) ? 'Trapezoidal rule requires f(x) to be finite at the endpoints'
      : null,
    evaluateFunction: (p, n) => {
      let sum = 0
      for (let i = 1; i <= n - 1; i++) {
        sum += p.evaluateFunction(p.getXi(i, n))
      }
      return (p.getDeltaX(n) / 2) * (
        p.evaluateFunction(p.intervalA) + 
        p.evaluateFunction(p.intervalB) + 
        2 * sum
      )
    },
    functionLatex: String.raw`T_n = \frac{\Delta x}{2}\left[ f(x_0) + f(x_n) + 2\sum_{i=1}^{n-1} f(x_i) \right]`,
    errorBoundsFunction: errorBoundsTemplate('k2nd', 3, 12, 2),
    errorBoundsFunctionLatex: String.raw`|E_T| \le \frac{K(b-a)^3}{12n^2}, \quad \text{where } |f''(x)| \le K \text{ for all } x \in [a, b]`
  }),
  simpsons: new ApproximateIntegrationMethod({
    id: 'simpsons',
    displayName: 'Simpson\'s Rule',
    getCantEvaluateReason: (p,n) => n % 2 !== 0 ? 'Simpson\'s rule requires n to be even' 
      : p.evaluatedAtEndpoints.some(v => !Number.isFinite(v)) ? 'Simpson\'s rule requires f(x) to be finite at the endpoints'
      : null,
    evaluateFunction: (p, n) => {
      let sum = 0
      for (let i = 1; i <= n/2; i++) {
        // no brackets just to line it up nicely :3
        if (i !== n/2) 
        sum += 2 * p.evaluateFunction(p.get2Xi(i, n))
        sum += 4 * p.evaluateFunction(p.get2Xi_1(i, n))
      }
      return (p.getDeltaX(n) / 3) * (
        p.evaluateFunction(p.intervalA) + 
        p.evaluateFunction(p.intervalB) + 
        sum
      )
    },
    functionLatex: String.raw`S_n = \frac{\Delta x}{3}\left[ f(x_0) + f(x_n) + 4\sum_{i=1}^{n/2} f(x_{2i-1}) + 2\sum_{i=1}^{n/2-1} f(x_{2i}) \right]`,
    errorBoundsFunction: errorBoundsTemplate('k4th', 5, 180, 4),
    errorBoundsFunctionLatex: String.raw`|E_S| \le \frac{K(b-a)^5}{180n^4}, \quad \text{where } |f^{(4)}(x)| \le K \text{ for all } x \in [a, b]`
  })
}

export const METHOD_NAMES = Object.keys(METHODS)