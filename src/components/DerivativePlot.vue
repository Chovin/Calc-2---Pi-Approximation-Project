<script setup>
// Why the textbook error bound fails: |f''| has no ceiling near x = ±1. The slider moves a point toward the
// endpoint and the equation underneath shows f'' at that point exploding.
import { computed, ref } from 'vue'
import { scaleLinear } from 'd3-scale'
import { problem } from '../store.js'
import MathEquation from './MathEquation.vue'
import { formatSignificantLatex } from '../format.js'

const WIDTH = 560
const HEIGHT = 330
const MARGIN = { top: 18, right: 22, bottom: 40, left: 58 }
const Y_CEIL = 0
const Y_FLOOR = -800 // clip the graph here. point out when it goes off the graph
const Y_N_TICKS = 5
const SAMPLE_COUNT = 400
const roundForPath = (pixelValue) => Math.round(pixelValue * 100) / 100

const scaleX = scaleLinear().domain([problem.intervalA, problem.intervalB]).range([MARGIN.left, WIDTH - MARGIN.right])
const scaleY = scaleLinear().domain([Y_FLOOR, 2]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
const clipToChart = (value) => Math.max(Y_FLOOR, value)

const intervalLength = problem.intervalB - problem.intervalA
const curvePathData = Array.from({ length: SAMPLE_COUNT + 1 }, (_, index) => {
  // stay just inside the interval: f'' is infinite exactly at the endpoints
  const xValue = problem.intervalA + intervalLength * (0.0005 + (0.999 * index) / SAMPLE_COUNT)
  const yValue = clipToChart(problem.evaluateDerivative2ndFunction(xValue))
  return `${index === 0 ? 'M' : 'L'} ${roundForPath(scaleX(xValue))} ${roundForPath(scaleY(yValue))}`
}).join(' ')

const xTicks = [-1, -0.5, 0, 0.5, 1].map((value) => ({ value, x: scaleX(value), label: String(value).replace('-', '−') }))
const yTickValues = Array.from({ length: Y_N_TICKS }, (_, i) => i).map((value) => Y_FLOOR + (Y_CEIL - Y_FLOOR) * value / (Y_N_TICKS-1))
const yTicks = yTickValues.map((value) => ({ value, y: scaleY(value), label: String(value).replace('-', '−') }))

// ---------- the slider: distance from the right endpoint is 10^(-closenessExponent) ----------
const closenessExponent = ref(1)
const distanceToEndpoint = computed(() => Math.pow(10, -closenessExponent.value))
const probeX = computed(() => problem.intervalB - distanceToEndpoint.value)
const probeValue = computed(() => problem.evaluateDerivative2ndFunction(probeX.value))
const isProbeOffChart = computed(() => probeValue.value < Y_FLOOR)
const probeEquationLatex = computed(() =>
  String.raw`f''\!\left(${problem.intervalB} - 10^{-${Number(closenessExponent.value.toFixed(2))}}\right) = ${formatSignificantLatex(probeValue.value, 3)}`)
</script>

<template>
  <div class="derivative-plot">
    <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" aria-label="Graph of the second derivative of the semicircle, plunging toward negative infinity at both ends">
      <g class="axis">
        <g v-for="tick in yTicks" :key="`y${tick.value}`">
          <line :x1="MARGIN.left" :x2="WIDTH - MARGIN.right" :y1="tick.y" :y2="tick.y" class="grid" />
          <text :x="MARGIN.left - 8" :y="tick.y + 4" text-anchor="end">{{ tick.label }}</text>
        </g>
        <text v-for="tick in xTicks" :key="`x${tick.value}`" :x="tick.x" :y="HEIGHT - MARGIN.bottom + 22" text-anchor="middle">{{ tick.label }}</text>
      </g>
      <path :d="curvePathData" class="curve" />
      <line :x1="scaleX(probeX)" :x2="scaleX(probeX)" :y1="MARGIN.top" :y2="HEIGHT - MARGIN.bottom" class="probe-line" />
      <circle :cx="scaleX(probeX)" :cy="scaleY(Math.max(Y_FLOOR, probeValue))" r="6" class="probe-dot" />
      <text v-if="isProbeOffChart" :x="scaleX(probeX) - 10" :y="scaleY(Y_FLOOR) - 10" text-anchor="end" class="off-chart">off the chart ↓</text>
      <text :x="MARGIN.left + 6" :y="MARGIN.top + 14" class="curve-label">y = f″(x)</text>
    </svg>
    <label class="probe-slider">
      <span class="muted">Move toward the endpoint x = 1</span>
      <input v-model.number="closenessExponent" type="range" min="0.5" max="4" step="0.05" />
    </label>
    <MathEquation :latex-source="probeEquationLatex" />
  </div>
</template>

<style scoped>
.derivative-plot { display: flex; flex-direction: column; gap: 0.4rem; }
svg { width: 100%; height: auto; display: block; }
.axis text { font-size: 13px; fill: var(--text-muted); font-variant-numeric: tabular-nums; }
.grid { stroke: var(--grid-line); }
.curve { fill: none; stroke: var(--color-error-threshold); stroke-width: 2.8; stroke-linejoin: round; }
.curve-label { font-size: 14px; font-weight: 650; fill: var(--color-error-threshold); }
.probe-line { stroke: var(--text-muted); stroke-dasharray: 4 4; }
.probe-dot { fill: var(--text); stroke: var(--surface); stroke-width: 2; }
.off-chart { font-size: 13px; fill: var(--text); font-weight: 600; }
.probe-slider { display: flex; flex-direction: column; gap: 0.15rem; font-size: 0.8em; }
</style>
