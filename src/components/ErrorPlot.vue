<script setup>
// Part (h): |error| vs n on log-log axes, one line per method, plus maybe later the part (f) error threshold line
// and the dashed "textbook" slopes. Precomputed curves once; only the markers move with the sliders.
import { computed, useId } from 'vue'
import { scaleLog } from 'd3-scale'
import { METHOD_NAMES } from '../math/approxIntegrationMethods.js'
import { clampErrorForLogScale } from '../math/approxIntegration.js'
import {
  deckState, errorCurvesByMethod, liveResults, errorThresholdValue, errorThresholdCrossingsByMethod,
  MIN_ERROR_CURVE_COUNT, MAX_ERROR_CURVE_COUNT,
} from '../store.js'
import { formatCount, formatTrimmedExponentPlain } from '../format.js'

defineProps({
  showErrorThreshold: { type: Boolean, default: false },
  showTextbookSlopes: { type: Boolean, default: false },
})

const clipPathId = useId()
const WIDTH = 760
const HEIGHT = 470
const MARGIN = { top: 22, right: 26, bottom: 58, left: 84 }
const roundForPath = (pixelValue) => Math.round(pixelValue * 100) / 100

const allErrors = METHOD_NAMES.flatMap((methodName) =>
  errorCurvesByMethod[methodName].map((point) => clampErrorForLogScale(point.absError)))
const yMinExponent = Math.floor(Math.log10(Math.min(...allErrors)))
const yMaxExponent = Math.ceil(Math.log10(Math.max(...allErrors)))
const yMinimum = Math.pow(10, yMinExponent)

const scaleX = scaleLog().domain([MIN_ERROR_CURVE_COUNT, MAX_ERROR_CURVE_COUNT]).range([MARGIN.left, WIDTH - MARGIN.right])
const scaleY = scaleLog().domain([yMinimum, Math.pow(10, yMaxExponent)]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
const plotBottomY = HEIGHT - MARGIN.bottom

const xTicks = [10, 100, 1000, 10000].map((count) => ({ count, x: scaleX(count), label: formatCount(count) }))
const yTicks = Array.from({ length: yMaxExponent - yMinExponent + 1 }, (_, index) => {
  const exponent = yMinExponent + index
  return { exponent, y: scaleY(Math.pow(10, exponent)), exponentText: String(exponent).replace('-', '−') }
})

const curvePathByMethod = Object.fromEntries(
  METHOD_NAMES.map((methodName) => [
    methodName,
    errorCurvesByMethod[methodName]
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${roundForPath(scaleX(point.n))} ${roundForPath(scaleY(clampErrorForLogScale(point.absError)))}`)
      .join(' '),
  ]),
)

/** A straight line on a log-log plot is a power law: error ~ n^slope. Anchored at the n = 10 error of one method. */
function buildTextbookSlopeLine(slope, anchorMethodName) {
  const anchorError = errorCurvesByMethod[anchorMethodName][0].absError
  const endError = anchorError * Math.pow(MAX_ERROR_CURVE_COUNT / MIN_ERROR_CURVE_COUNT, slope)
  const exitCount = MIN_ERROR_CURVE_COUNT * Math.pow(anchorError / yMinimum, 1 / -slope) // where it leaves the bottom
  return {
    pathData: `M ${roundForPath(scaleX(MIN_ERROR_CURVE_COUNT))} ${roundForPath(scaleY(anchorError))} L ${roundForPath(scaleX(MAX_ERROR_CURVE_COUNT))} ${roundForPath(scaleY(endError))}`,
    labelX: scaleX(Math.min(exitCount, MAX_ERROR_CURVE_COUNT)),
    labelText: `slope ${slope}`.replace('-', '−'),
  }
}
const textbookSlopeLines = [buildTextbookSlopeLine(-2, 'midpoint'), buildTextbookSlopeLine(-4, 'simpsons')]

// ---------- live markers ----------
const currentCountX = computed(() => scaleX(deckState.subintervalCount))
const liveMarkers = computed(() =>
  METHOD_NAMES.map((methodName) => ({
    methodName,
    x: currentCountX.value,
    y: scaleY(clampErrorForLogScale(liveResults.value[methodName].absError)),
  })))
const errorThresholdY = computed(() => scaleY(errorThresholdValue.value))
const crossingMarkers = computed(() =>
  METHOD_NAMES.filter((methodName) => errorThresholdCrossingsByMethod.value[methodName] !== null).map((methodName) => ({
    methodName,
    x: scaleX(errorThresholdCrossingsByMethod.value[methodName]),
  })))
</script>

<template>
  <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" class="error-plot" role="img" aria-label="Log-log plot of absolute error against n for the three methods">
    <defs>
      <clipPath :id="clipPathId"><rect :x="MARGIN.left" :y="MARGIN.top" :width="WIDTH - MARGIN.left - MARGIN.right" :height="plotBottomY - MARGIN.top" /></clipPath>
    </defs>

    <g class="axis">
      <g v-for="tick in yTicks" :key="`y${tick.exponent}`">
        <line :x1="MARGIN.left" :x2="WIDTH - MARGIN.right" :y1="tick.y" :y2="tick.y" class="grid" />
        <text :x="MARGIN.left - 10" :y="tick.y + 5" text-anchor="end">10<tspan dy="-7" font-size="11">{{ tick.exponentText }}</tspan></text>
      </g>
      <g v-for="tick in xTicks" :key="`x${tick.count}`">
        <line :x1="tick.x" :x2="tick.x" :y1="MARGIN.top" :y2="plotBottomY" class="grid" />
        <text :x="tick.x" :y="plotBottomY + 22" text-anchor="middle">{{ tick.label }}</text>
      </g>
      <text :x="(MARGIN.left + WIDTH - MARGIN.right) / 2" :y="HEIGHT - 10" text-anchor="middle" class="axis-title">number of subintervals n (log scale)</text>
      <text :x="18" :y="(MARGIN.top + plotBottomY) / 2" text-anchor="middle" class="axis-title" :transform="`rotate(-90 18 ${(MARGIN.top + plotBottomY) / 2})`">absolute error |E| (log scale)</text>
    </g>

    <g :clip-path="`url(#${clipPathId})`">
      <!-- textbook values say should be: slope −2 (Midpoint, Trapezoidal) and slope −4 (Simpson) -->
      <template v-if="showTextbookSlopes">
        <path v-for="line in textbookSlopeLines" :key="line.labelText" :d="line.pathData" class="textbook-slope" />
      </template>

      <!-- the n currently chosen on the slider -->
      <line :x1="currentCountX" :x2="currentCountX" :y1="MARGIN.top" :y2="plotBottomY" class="current-n" />

      <path v-for="methodName in METHOD_NAMES" :key="methodName" :d="curvePathByMethod[methodName]"
            class="error-curve" :style="{ stroke: `var(--color-${methodName})` }" />
      <circle v-for="marker in liveMarkers" :key="`m${marker.methodName}`" :cx="marker.x" :cy="marker.y" r="5.5"
              class="live-marker" :style="{ fill: `var(--color-${marker.methodName})` }" />

      <!-- part (f): the error threshold line and where each curve crosses it -->
      <template v-if="showErrorThreshold">
        <line :x1="MARGIN.left" :x2="WIDTH - MARGIN.right" :y1="errorThresholdY" :y2="errorThresholdY" class="error-threshold-line" />
        <template v-for="marker in crossingMarkers" :key="`c${marker.methodName}`">
          <line :x1="marker.x" :x2="marker.x" :y1="errorThresholdY" :y2="plotBottomY" class="drop-line" :style="{ stroke: `var(--color-${marker.methodName})` }" />
          <circle :cx="marker.x" :cy="errorThresholdY" r="7" class="crossing-marker" :style="{ stroke: `var(--color-${marker.methodName})` }" />
        </template>
      </template>
    </g>

    <template v-if="showTextbookSlopes">
      <text v-for="line in textbookSlopeLines" :key="`t${line.labelText}`" :x="line.labelX" :y="plotBottomY - 8" text-anchor="end" class="slope-label">{{ line.labelText }}</text>
    </template>
    <text v-if="showErrorThreshold" :x="MARGIN.left + 8" :y="errorThresholdY - 8" class="error-threshold-label">error threshold {{ formatTrimmedExponentPlain(errorThresholdValue, 2) }}</text>
    <text :x="currentCountX + 6" :y="MARGIN.top + 14" class="current-n-label">n = {{ deckState.subintervalCount }}</text>
  </svg>
</template>

<style scoped>
.error-plot { width: 100%; height: auto; display: block; }
.axis text { font-size: 13px; fill: var(--text-muted); font-variant-numeric: tabular-nums; }
.axis-title { font-size: 13px; fill: var(--text-muted); }
.grid { stroke: var(--grid-line); stroke-width: 1; }
.error-curve { fill: none; stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
.live-marker { stroke: var(--surface); stroke-width: 2; }
.current-n { stroke: var(--text-muted); stroke-width: 1.2; stroke-dasharray: 4 4; }
.current-n-label { font-size: 13px; fill: var(--text-muted); font-weight: 600; }
.textbook-slope { fill: none; stroke: var(--color-neutral); stroke-width: 2; stroke-dasharray: 7 6; }
.slope-label { font-size: 13px; fill: var(--color-neutral); font-weight: 600; }
.error-threshold-line { stroke: var(--color-error-threshold); stroke-width: 2.4; }
.error-threshold-label { font-size: 14px; font-weight: 650; fill: var(--color-error-threshold); font-variant-numeric: tabular-nums; }
.drop-line { stroke-width: 1.5; stroke-dasharray: 3 4; }
.crossing-marker { fill: var(--surface); stroke-width: 3; }
</style>
