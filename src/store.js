// Shared state for the whole deck + everything that is computed ONCE at load (error curves, exact counts).
import { reactive, computed } from 'vue'
import { 
  semicircleProblem,
  squareProblem,
  exponentialProblem,
  squareRootProblem,
  inverseSquareRootProblem,
} from './math/integrationProblemPresets.js'
import { METHOD_NAMES } from './math/approxIntegrationMethods.js'
import {
  computeApproxIntegral, computeConvergenceOrder, computeErrorCurve, generateLogSpacedEvenCounts,
  findErrorCrossing, findSmallestEvenCountLessThanErrorBruteForce,
} from './math/approxIntegration.js'

/** The deck presents one problem. 
 * Change this one to present a different problem. 
 * 
 * Current choices: 
 *  semicircle   -   semicircleProblem
 *  square       -   squareProblem
 *  e^x          -   exponentialProblem
 *  sqrt(x)      -   squareRootProblem
 *  1/sqrt(x)    -   inverseSquareRootProblem
 * 
 * but I haven't tested any of them :P
 * */
export const problem = semicircleProblem

export const MIN_SUBINTERVAL_COUNT = 10
export const MAX_SUBINTERVAL_COUNT = 500
export const SUBINTERVAL_COUNT_STEP = 2 // Simpson needs even n
export const REFERENCE_SUBINTERVAL_COUNTS = [10, 50, 100, 500] // the rows the project asks for
export const MIN_ERROR_CURVE_COUNT = 10
export const MAX_ERROR_CURVE_COUNT = 10000
export const ERROR_CURVE_POINT_COUNT = 90
export const MIN_DECIMAL_PLACES = 1
export const MAX_DECIMAL_PLACES = 5
export const FOUR_DECIMAL_ERROR_THRESHOLD = decimalPlacesToErrorThreshold(4)
const ASYMPTOTIC_ORDER_SUBINTERVAL_COUNT = 1000

/** "d correct decimal places" means the error is below half a unit in the d-th decimal. */
export function decimalPlacesToErrorThreshold(decimalPlaces) {
  return 0.5 * Math.pow(10, -decimalPlaces)
}

export const deckState = reactive({
  subintervalCount: 10,
  decimalPlaces: 4,
  activeSlideIndex: 0,
  isDarkTheme: typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches,
})

// ---------- live values (recompute when the sliders move; each is cheap) ----------

export const errorThresholdValue = computed(() => decimalPlacesToErrorThreshold(deckState.decimalPlaces))

/** { midpoint: {...}, trapezoidal: {...}, simpsons: {...} } at the current n. */
export const liveResults = computed(() => resultsForAllMethods(deckState.subintervalCount))

/** Measured convergence order, log2(error(n) / error(2n)), at the current n. */
export const liveConvergenceOrders = computed(() => ordersForAllMethods(deckState.subintervalCount))

// ---------- computed once ----------

export function resultsForAllMethods(subintervalCount) {
  return Object.fromEntries(METHOD_NAMES.map((methodName) => [methodName, computeApproxIntegral(problem, methodName, subintervalCount)]))
}

function ordersForAllMethods(subintervalCount) {
  return Object.fromEntries(METHOD_NAMES.map((methodName) => [methodName, computeConvergenceOrder(problem, methodName, subintervalCount)]))
}

/** Table rows for part (d): n = 10, 50, 100, 500, each with all three methods. */
export const referenceRows = REFERENCE_SUBINTERVAL_COUNTS.map((subintervalCount) => ({
  n: subintervalCount,
  resultsByMethod: resultsForAllMethods(subintervalCount),
}))

const errorCurveCounts = generateLogSpacedEvenCounts(MIN_ERROR_CURVE_COUNT, MAX_ERROR_CURVE_COUNT, ERROR_CURVE_POINT_COUNT)

/** Part (h): error at ~90 log-spaced n values from 10 to 10,000, per method. */
export const errorCurvesByMethod = Object.fromEntries(
  METHOD_NAMES.map((methodName) => [methodName, computeErrorCurve(problem, methodName, errorCurveCounts)]),
)

/** Part (f), live: where each curve crosses the error threshold line (interpolated); null = beyond n = 10,000. */
export const errorThresholdCrossingsByMethod = computed(() =>
  Object.fromEntries(
    METHOD_NAMES.map((methodName) => [methodName, findErrorCrossing(errorCurvesByMethod[methodName], errorThresholdValue.value)]),
  ),
)

/** Part (f), exact: smallest even n for four correct decimals, by brute force (runs once). */
export const exactCountsForFourDecimals = Object.fromEntries(
  METHOD_NAMES.map((methodName) => [
    methodName,
    findSmallestEvenCountLessThanErrorBruteForce(problem, methodName, FOUR_DECIMAL_ERROR_THRESHOLD),
  ]),
)

/** The asymptotic convergence order (n = 1000 vs 2000), per method. */
export const asymptoticOrdersByMethod = ordersForAllMethods(ASYMPTOTIC_ORDER_SUBINTERVAL_COUNT)
