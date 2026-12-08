import { METHODS } from './approxIntegrationMethods.js'
import { IntegrationProblem } from './IntegrationProblem.js'

// errors below this get muddled with floating-point rounding
// and since we're gonna use a log scale to graph the error
// let's clamp the error to this
export const MACHINE_PRECISION_ERROR_FLOOR = 1e-16
const ROUND_OFF_NOISE_LEVEL = 1e-13


export function computeApproxIntegral(problem, methodName, n) {
  const method = METHODS[methodName]
  // handle errors?
  const approx = method.evaluateFunction(problem, n)
  const scaledApprox = problem.scaleToResult(approx)
  // to catch over/underestimate
  const signedError = scaledApprox - problem.getExactResult()
  const absError = Math.abs(signedError)
  const errorRatio = absError / Math.abs(problem.getExactResult())
  const errorPercentage = errorRatio * 100
  return {
    approx,
    scaledApprox,
    signedError,
    absError,
    errorRatio,
    errorPercentage
  }
}

// allows zero / round-off errors to be drawn on a log axis
export function clampErrorForLogScale(absoluteError) {
  return Math.max(absoluteError, MACHINE_PRECISION_ERROR_FLOOR)
}

/**
 * Measured convergence order = log2( error(n) / error(2n) ).
 * ~2 means "error shrinks 4x when n doubles" 
 * ~4 means 16x
 * ~1.5 means about 2.8x
 * 
 * Returns null if either error is down at round-off level, where we can't trust the ratio.
 * @param {IntegrationProblem} problem 
 * @param {string} methodName 
 * @param {number} n 
 * @returns {number|null} - measured convergence order, or null if not computable
 */
export function computeConvergenceOrder(problem, methodName, n) {
  const errorAtN = computeApproxIntegral(problem, methodName, n).absError
  const errorAt2N = computeApproxIntegral(problem, methodName, n * 2).absError
  if (errorAtN < ROUND_OFF_NOISE_LEVEL || errorAt2N < ROUND_OFF_NOISE_LEVEL) return null
  return Math.log2(errorAtN / errorAt2N)
}


// ---------- error curve (for the error-vs-n plot) ----------

/**
 * Smallest n the textbook error bound GUARANTEES is within `|error|` 
 * (bound formula solved for n, rounded up, then stepped up until 
 * the method accepts it. (for example n for Simpson needs to be even).
 * Returns Infinity when the bound guarantees nothing (K is Infinity, or error is 0).
 * 
 * @param {IntegrationProblem} problem
 * @param {string} methodName 
 * @param {number} error - the error to beat
 * @returns {number} - the smallest n the textbook error bound GUARANTEES is within `|error|`. Infinity when the bound guarantees nothing (K is Infinity, or error is 0).
 */
export function computeGuaranteedN(problem, methodName, error) {
  const method = METHODS[methodName]
  const unroundedN = method.errorBoundsFunction(problem, Math.abs(error))
  if (!Number.isFinite(unroundedN)) return Infinity
  let n = Math.max(1, Math.ceil(unroundedN))
  // bump it up a few times until the method accepts it.
  // only need to try a few times, sinceeeee I'm too lazy to generalize it
  // to all possible methods and the only reason a now for it failing would 
  // be Simpson's needing odd n, and we can just bump it up to the next even number.
  // if bumping doesn 't work, we'll call it "no n guarantees it" and return Infinity.
  for (let attempt = 0; attempt < 4 && method.getCantEvaluateReason(problem, n); attempt++) n++
  return method.getCantEvaluateReason(problem, n) ? Infinity : n
}

/** 
 * returns `pointCount` log-spaced EVEN integers (n values) 
 * from minN to maxN (even keeps Simpson valid). 
 * */
export function generateLogSpacedEvenCounts(minN, maxN, pointCount) {
  // need to remove duplicate points
  const points = new Set()
  for (let pi = 0; pi < pointCount; pi++) {
    const perc = pi / (pointCount - 1)
    // points spread out logarithmically within range
    const mappedPoint = minN * Math.pow(maxN / minN, perc)
    // rounded pnt
    const pointInteger = 2 * Math.round(mappedPoint / 2)
    
    points.add(Math.max(2, pointInteger))
  }
  return [...points].sort((a, b) => a - b)
}

/** 
 * One method's errors at many n. 
 * Returns null if the method can't evaluate this problem. 
 * */
export function computeErrorCurve(problem, methodName, nValues) {
  const method = METHODS[methodName]
  const reasonCantEvaluate = method.getCantEvaluateReason(problem, nValues[0])
  if (reasonCantEvaluate) return null
  return nValues.map((n) => {
    const approxData = computeApproxIntegral(problem, methodName, n)
    return { n, ...approxData }
  })
}

/**
 * Returns the n value where the error curve crosses a given error threshold.
 * Interpolates on the log-log scale between the two curve points that straddle it (a straight line there, since error ~ n^-p).
 * Returns null if the curve never gets below the error threshold.
 * Searches linearly instead of binary search for safety, but it's cheap enough to run on every error threshold-slider tick.
 * 
 * @param {*} errorCurve - return object of computeErrorCurve()
 * @param {*} errorToBeat 
 * @returns {number|null} - the n value where the error curve crosses the error threshold, or null if not found
 */
export function findErrorCrossing(errorCurve, errorToBeat) {
  for (let i = 1; i < errorCurve.length; i++) {
    const before = errorCurve[i - 1]
    const after = errorCurve[i]
    // crossed below error line
    if (before.absError >= errorToBeat && after.absError < errorToBeat) {
      // when did it cross? interpolate on log-log scale
      const fractionAlongCrossing =
        (Math.log(errorToBeat) - Math.log(before.absError)) /
        (Math.log(after.absError) - Math.log(before.absError))
      return Math.exp(
        Math.log(before.n) + fractionAlongCrossing * (Math.log(after.n) - Math.log(before.n)),
      )
    }
  }
  return null
}

/**
 * Smallest EVEN n whose error is below errorToBeat, by brute-force.
 * Costly to run (like n^2?), so run it once on errorToBeat change, not per frame. 
 * Null if can't evaluate or if not found by maxN.
 * 
 * @param {IntegrationProblem} problem
 * @param {string} methodName 
 * @param {number} errorToBeat - the error to beat
 * @param {number} maxN - optional, default 5000
 * @returns {number|null} - the smallest EVEN n whose error is below errorToBeat, or null if not found
 */
export function findSmallestEvenCountLessThanErrorBruteForce(problem, methodName, errorToBeat, maxN = 5000) {
  const method = METHODS[methodName]
  const reasonCantEvaluate = method.getCantEvaluateReason(problem, 2)
  if (reasonCantEvaluate) return null
  for (let n = 2; n <= maxN; n += 2) {
    const approxData = computeApproxIntegral(problem, methodName, n)
    if (approxData.absError < errorToBeat) {
      return n
    }
  }
  return null
}
