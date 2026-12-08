// Turns problem + n into SVG path strings. `scaleX` / `scaleY` are plain functions mapping data
// coordinates to pixels (d3-scale's scaleLinear objects work, they are callable).
// Everything for one method is ONE path string, so Vue updates ONE DOM node per slider tick.

const roundForPath = (pixelValue) => Math.round(pixelValue * 100) / 100 // shorter strings, same look

/** y-range that fits the function plus the baseline y = 0. Ignores infinite/NaN samples. */
export function computeFunctionPlotRange(problem, sampleCount = 400) {
  if (problem.yRangeOverride) return problem.yRangeOverride
  let minimumValue = 0
  let maximumValue = 0
  for (let sampleIndex = 0; sampleIndex <= sampleCount; sampleIndex++) {
    const xValue = problem.getXi(sampleIndex, sampleCount)
    const yValue = problem.evaluateFunction(xValue)
    if (!Number.isFinite(yValue)) continue
    minimumValue = Math.min(minimumValue, yValue)
    maximumValue = Math.max(maximumValue, yValue)
  }
  const padding = (maximumValue - minimumValue) * 0.08
  return [minimumValue - padding, maximumValue + padding]
}

/** The smooth curve itself, as a polyline through many samples. */
export function buildFunctionCurvePathData(problem, scaleX, scaleY, sampleCount = 300) {
  const [yMinimum, yMaximum] = computeFunctionPlotRange(problem)
  const pathCommands = []
  for (let sampleIndex = 0; sampleIndex <= sampleCount; sampleIndex++) {
    const xValue = problem.getXi(sampleIndex, sampleCount)
    const yValue = problem.evaluateFunction(xValue)
    if (!Number.isFinite(yValue)) continue // skip points where the function is infinite
    const clippedY = Math.min(Math.max(yValue, yMinimum), yMaximum)
    pathCommands.push(`${pathCommands.length === 0 ? 'M' : 'L'} ${roundForPath(scaleX(xValue))} ${roundForPath(scaleY(clippedY))}`)
  }
  return pathCommands.join(' ')
}

export function buildMidpointRectanglesPathData(problem, subintervalCount, scaleX, scaleY) {
  const baselineY = roundForPath(scaleY(0))
  const rectangleCommands = []
  for (let index = 1; index <= subintervalCount; index++) {
    const leftX = roundForPath(scaleX(problem.getXi(index - 1, subintervalCount)))
    const rightX = roundForPath(scaleX(problem.getXi(index, subintervalCount)))
    const topY = roundForPath(scaleY(problem.evaluateFunction(problem.getXiMidX(index, subintervalCount))))
    rectangleCommands.push(`M ${leftX} ${baselineY} V ${topY} H ${rightX} V ${baselineY} Z`)
  }
  return rectangleCommands.join(' ')
}

export function buildTrapezoidsPathData(problem, subintervalCount, scaleX, scaleY) {
  const baselineY = roundForPath(scaleY(0))
  const trapezoidCommands = []
  for (let index = 0; index < subintervalCount; index++) {
    const leftXValue = problem.getXi(index, subintervalCount)
    const rightXValue = problem.getXi(index + 1, subintervalCount)
    const leftX = roundForPath(scaleX(leftXValue))
    const rightX = roundForPath(scaleX(rightXValue))
    const leftTopY = roundForPath(scaleY(problem.evaluateFunction(leftXValue)))
    const rightTopY = roundForPath(scaleY(problem.evaluateFunction(rightXValue)))
    trapezoidCommands.push(`M ${leftX} ${baselineY} L ${leftX} ${leftTopY} L ${rightX} ${rightTopY} L ${rightX} ${baselineY} Z`)
  }
  return trapezoidCommands.join(' ')
}

/**
 * One parabola per PAIR of subintervals. A parabola through three evenly spaced points equals a
 * quadratic Bezier whose control point has the middle point's x and
 * y = 2*yMiddle - (yLeft + yRight)/2 (so the curve passes exactly through the middle point).
 * subintervalCount must be even.
 */
export function buildSimpsonParabolasPathData(problem, subintervalCount, scaleX, scaleY) {
  const baselineY = roundForPath(scaleY(0))
  const parabolaCommands = []
  for (let pairStartIndex = 0; pairStartIndex < subintervalCount; pairStartIndex += 2) {
    const leftXValue = problem.getXi(pairStartIndex, subintervalCount)
    const middleXValue = problem.getXi(pairStartIndex + 1, subintervalCount)
    const rightXValue = problem.getXi(pairStartIndex + 2, subintervalCount)
    const leftHeight = problem.evaluateFunction(leftXValue)
    const middleHeight = problem.evaluateFunction(middleXValue)
    const rightHeight = problem.evaluateFunction(rightXValue)
    const controlHeight = 2 * middleHeight - (leftHeight + rightHeight) / 2
    parabolaCommands.push(
      `M ${roundForPath(scaleX(leftXValue))} ${baselineY}` +
        ` L ${roundForPath(scaleX(leftXValue))} ${roundForPath(scaleY(leftHeight))}` +
        ` Q ${roundForPath(scaleX(middleXValue))} ${roundForPath(scaleY(controlHeight))} ${roundForPath(scaleX(rightXValue))} ${roundForPath(scaleY(rightHeight))}` +
        ` L ${roundForPath(scaleX(rightXValue))} ${baselineY} Z`,
    )
  }
  return parabolaCommands.join(' ')
}

/** One entry point so the plot component never needs to know which method it is drawing. */
export function buildShapesPathData(methodName, problem, subintervalCount, scaleX, scaleY) {
  const pathBuildersByMethodName = {
    midpoint: buildMidpointRectanglesPathData,
    trapezoidal: buildTrapezoidsPathData,
    simpsons: buildSimpsonParabolasPathData,
  }
  return pathBuildersByMethodName[methodName](problem, subintervalCount, scaleX, scaleY)
}

/** Vertical lines at every grid point x_0..x_n, from yTopPixel to yBottomPixel (one path, one DOM node). */
export function buildGridLinesPathData(problem, subintervalCount, scaleX, yTopPixel, yBottomPixel) {
  const lineCommands = []
  for (let gridIndex = 0; gridIndex <= subintervalCount; gridIndex++) {
    const xPixel = roundForPath(scaleX(problem.getXi(gridIndex, subintervalCount)))
    lineCommands.push(`M ${xPixel} ${roundForPath(yTopPixel)} V ${roundForPath(yBottomPixel)}`)
  }
  return lineCommands.join(' ')
}
