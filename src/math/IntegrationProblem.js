/**
 * A definite intrgral to approx: a function, an interval, and the given exact answer
 * 
 * Constructor fields:
 *  id, displayName                identifiers in menus / URLs
 *  evaluateFunction               (x) => y
 *  functionLatex                  LaTeX for f(x)
 *  evaluateDerivative2ndFunction  (x) => y
 *  derivative2ndFunctionLatex     LaTeX for f''(x)
 *  k2nd                           optional, default Infinity ("no guarantee"): bound K with |f''(x)| <= K on [a, b]
 *  evaluateDerivative4thFunction  (x) => y
 *  derivative4thFunctionLatex     LaTeX for f''''(x)
 *  k4th                           optional, default Infinity ("no guarantee"): bound K with |f''''(x)| <= K on [a, b]
 *  intervalA/B                    interval [a, b] with a < b at which to calc the integral
 *  exactAnswer                    true value of the integral
 *  exactAnswerLatex               LaTeX representing the true answer
 *  resultMult                     optional, default 1: the answer shown is integral * resultMult
 *  resultLatex                    optional: adjusted LaTeX representing the answer shown
 *  yRangeOverride                 optional: [min, max] override for plotting functions that blow up
 */
export class IntegrationProblem {
  constructor({
    id, displayName,
    evaluateFunction,
    functionLatex,
    // note, I think we need these to be preadjusted to include the resultMult
    // wait, just mult afterwards
    // also, save time, just manually add K for now
    evaluateDerivative2ndFunction = (x) => {throw new IntegrationProblemError(id, 'evaluateDerivative2ndFunction not provided')},
    derivative2ndFunctionLatex,
    k2nd = Infinity, // Infinity = "no finite bound known", which safely means "no guarantee"
    evaluateDerivative4thFunction = (x) => {throw new IntegrationProblemError(id, 'evaluateDerivative4thFunction not provided')},
    derivative4thFunctionLatex,
    k4th = Infinity,
    intervalA,
    intervalB,
    exactAnswer,
    exactAnswerLatex,
    resultMult = 1,
    resultLatex = '',
    yRangeOverride = null,
  }) {
    if ([evaluateFunction, evaluateDerivative2ndFunction, evaluateDerivative4thFunction].some(f => typeof f !== 'function')) {
      throw new IntegrationProblemError(id, 'evaluationFunction and its derivatives must be functions')
    }
    if (!Number.isFinite(intervalA) || !Number.isFinite(intervalB) || intervalA >= intervalB) {
      throw new IntegrationProblemError(id, 'interval [A, B] need finite bounds and A < B')
    }
    if (!Number.isFinite(exactAnswer)) {
      throw new IntegrationProblemError(id, 'exact answer must be a finite number. Stop trying to break it.')
    }
    try {
      yRangeOverride = [...yRangeOverride]
    } catch {}

    const evaluatedAtEndpoints = [evaluateFunction(intervalA), evaluateFunction(intervalB)]

    Object.assign(this, {
      id, displayName, evaluateFunction, functionLatex,
      evaluateDerivative2ndFunction, derivative2ndFunctionLatex, k2nd,
      evaluateDerivative4thFunction, derivative4thFunctionLatex, k4th,
      intervalA, intervalB, evaluatedAtEndpoints,
      exactAnswer, exactAnswerLatex, 
      resultMult, resultLatex, yRangeOverride
    })
    Object.freeze(this)
  }

  // ΔX
  getDeltaX(n) {
    // could memoize
    return (this.intervalB - this.intervalA) / n
  }

  // Xi
  getXi(i, n) {
    return this.intervalA + i * this.getDeltaX(n)
  }

  // -- convenience --

  // Xi-1 ... this ... Xi
  // (a + iΔX + a + (i-1)ΔX) / 2
  // (2a + ΔX(2i - 1)) / 2
  // a + ΔX(i - .5)
  getXiMidX(i, n) {
    return this.getXi(i - .5, n)
  }

  get2Xi(i, n) {
    return this.getXi(2 * i, n)
  }
  
  get2Xi_1(i, n) {
    return this.getXi(2 * i - 1, n)
  }

  // --             --

  // scales to the optional mult for result display.
  scaleToResult(value) {
    return this.resultMult * value
  }

  // gives the exact result as scaled to the optional mult
  getExactResult() {
    return this.scaleToResult(this.exactAnswer)
  }
}

export class IntegrationProblemError extends Error {
  constructor(problemOrID, msg, options) {
    const problem = problemOrID?.id && problemOrID || {id: problemOrID}
    msg = `IntegrationProblem ${problem.id}: ${msg}`

    super(msg, options)

    this.name = this.constructor.name

    this.problem = problem
  }
}
