import { ApproxIntegrationMethod, ApproximateIntegrationMethodCantEvaluateError } from './approxIntegrationMethods.js'

export const METHODS = {
  midpoint: new ApproxIntegrationMethod({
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
    errorBoundsFunction: null,
    errorBoundsFunctionLatex: String.raw`|E_M| \le \frac{K(b-a)^3}{24n^2}, \quad \text{where } |f''(x)| \le K \text{ for all } x \in [A, B]`,
  }),
  trapezoidal: new ApproxIntegrationMethod({
    id: 'trapezoidal',
    displayName: 'Trapezoidal Rule',
    getCantEvaluateReason: (p,n) => p.evaluatedAtEndpoints.some(v => !Number.isFinite(v)) ? 'Trapezoidal rule requires f(x) to be finite at the endpoints'
      : null,
    evaluateFunction: (p, n) => {
      let sum = 0
      for (let i = 1; i <= n - 1; i++) {
        const x = p.intervalA + i * p.getDeltaX(n)
        sum += p.evaluateFunction(p.getXi(i, n))
      }
      return (p.getDeltaX(n) / 2) * (
        p.evaluateFunction(p.intervalA) + 
        p.evaluateFunction(p.intervalB) + 
        2 * sum
      )
    },
    functionLatex: String.raw`T_n = \frac{\Delta x}{2}\left[ f(x_0) + f(x_n) + 2\sum_{i=1}^{n-1} f(x_i) \right]`,
    errorBoundsFunction: null,
    errorBoundsFunctionLatex: String.raw`|E_T| \le \frac{K(b-a)^3}{12n^2}, \quad \text{where } |f''(x)| \le K \text{ for all } x \in [A, B]`
  }),
  simpsons: new ApproxIntegrationMethod({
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
        sum += 4 * p.evaluateFunction(p.get2Xi_1(i, n))
        sum += 2 * p.evaluateFunction(p.get2Xi(i, n))
      }
      return (p.getDeltaX(n) / 3) * (
        p.evaluateFunction(p.intervalA) + 
        p.evaluateFunction(p.intervalB) + 
        sum
      )
    },
    functionLatex: String.raw`S_n = \frac{\Delta x}{3}\left[ f(x_0) + f(x_n) + 4\sum_{i=1}^{n/2} f(x_{2i-1}) + 2\sum_{i=1}^{n/2-1} f(x_{2i}) \right]`,
    errorBoundsFunction: null,
    errorBoundsFunctionLatex: String.raw`|E_S| \le \frac{K(b-a)^5}{180n^4}, \quad \text{where } |f^{(4)}(x)| \le K \text{ for all } x \in [A, B]`
  })
}

export const METHOD_NAMES = Object.keys(METHODS)