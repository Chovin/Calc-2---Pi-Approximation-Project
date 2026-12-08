<script setup>
// The semicircle plus maybe later, one method's shapes. Each method's shapes are ONE <path>,
// so dragging the n slider updates a single DOM node instead of maxN amount
// which would be sloooooow. idk, probably.
import { computed, ref, watch } from 'vue'
import { scaleLinear } from 'd3-scale'
import { problem, deckState } from '../store.js'
import {
  buildFunctionCurvePathData, buildShapesPathData, buildGridLinesPathData, computeFunctionPlotRange,
} from '../math/plotGeometry.js'

const props = defineProps({
  methodName: { type: String, default: null }, // null = just the curve (+ grid lines)
  isActive: { type: Boolean, default: false }, // restarts the grow-from-the-axis animation when the slide appears
})

const WIDTH = 720
const HEIGHT = 440
const MARGIN = { top: 24, right: 28, bottom: 48, left: 56 }
const GRID_LINE_MAX_COUNT = 120 // stop rendering past this so it's just one block

const [yMinimum, yMaximum] = computeFunctionPlotRange(problem)
const scaleX = scaleLinear().domain([problem.intervalA, problem.intervalB]).range([MARGIN.left, WIDTH - MARGIN.right])
const scaleY = scaleLinear().domain([yMinimum, yMaximum]).range([HEIGHT - MARGIN.bottom, MARGIN.top])
const baselineY = scaleY(0)
const plotBottomY = HEIGHT - MARGIN.bottom
const formatXTick = scaleX.tickFormat(8)
const formatYTick = scaleY.tickFormat(5)
const xTicks = scaleX.ticks(8).map((value) => ({ value, x: scaleX(value), label: formatXTick(value) }))
const yTicks = scaleY.ticks(5).map((value) => ({ value, y: scaleY(value), label: formatYTick(value) }))
const curvePathData = buildFunctionCurvePathData(problem, scaleX, scaleY)

const shapesPathData = computed(() =>
  props.methodName ? buildShapesPathData(props.methodName, problem, deckState.subintervalCount, scaleX, scaleY) : '',
)
const gridPathData = computed(() =>
  !props.methodName && deckState.subintervalCount <= GRID_LINE_MAX_COUNT
    ? buildGridLinesPathData(problem, deckState.subintervalCount, scaleX, MARGIN.top, baselineY)
    : '',
)
// outlines make small n readable, but at large n they would swallow the fill
const shapeOutlineWidth = computed(() => (deckState.subintervalCount <= 60 ? 1.6 : 0))
const shapeColor = computed(() => (props.methodName ? `var(--color-${props.methodName})` : 'var(--color-neutral)'))

// changing the key re-creates the <g>, which restarts its CSS animation
const growAnimationKey = ref(0)
watch(() => props.isActive, (isNowActive) => { if (isNowActive) growAnimationKey.value++ })
</script>

<template>
  <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" class="integral-plot" role="img"
       :aria-label="`Graph of y = ${'√(1 − x²)'} with ${methodName ?? 'no'} approximation, n = ${deckState.subintervalCount}`">
    <!-- axes + ticks -->
    <g class="axis">
      <g v-for="tick in yTicks" :key="`y${tick.value}`">
        <line :x1="MARGIN.left" :x2="WIDTH - MARGIN.right" :y1="tick.y" :y2="tick.y" class="grid" />
        <text :x="MARGIN.left - 10" :y="tick.y + 4" text-anchor="end">{{ tick.label }}</text>
      </g>
      <g v-for="tick in xTicks" :key="`x${tick.value}`">
        <line :x1="tick.x" :x2="tick.x" :y1="plotBottomY" :y2="plotBottomY + 6" class="tick" />
        <text :x="tick.x" :y="plotBottomY + 24" text-anchor="middle">{{ tick.label }}</text>
      </g>
      <line :x1="MARGIN.left" :x2="WIDTH - MARGIN.right" :y1="baselineY" :y2="baselineY" class="baseline" />
    </g>

    <path v-if="gridPathData" :d="gridPathData" class="grid-lines" />

    <!-- the shapes: ONE path for all n of them -->
    <g v-if="methodName" :key="growAnimationKey" class="shapes-group" :style="{ transformOrigin: `0px ${baselineY}px` }">
      <path :d="shapesPathData" class="shapes" :style="{ fill: shapeColor, stroke: shapeColor, strokeWidth: shapeOutlineWidth }" />
    </g>

    <path :d="curvePathData" class="curve" />
    <text :x="WIDTH - MARGIN.right - 4" :y="MARGIN.top + 14" text-anchor="end" class="curve-label">y = √(1 − x²)</text>
  </svg>
</template>

<style scoped>
.integral-plot { width: 100%; height: auto; display: block; }
.axis text { font-size: 13px; fill: var(--text-muted); font-variant-numeric: tabular-nums; }
.grid { stroke: var(--grid-line); stroke-width: 1; }
.tick { stroke: var(--text-muted); }
.baseline { stroke: var(--text-muted); stroke-width: 1.2; }
.grid-lines { stroke: var(--color-neutral); stroke-opacity: 0.45; stroke-width: 1; fill: none; }
.curve { fill: none; stroke: var(--text); stroke-width: 2.6; stroke-linejoin: round; }
.curve-label { font-size: 15px; font-weight: 600; fill: var(--text); }
.shapes { fill-opacity: 0.32; stroke-opacity: 0.95; stroke-linejoin: round; }
.shapes-group { animation: grow-from-baseline 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes grow-from-baseline { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@media (prefers-reduced-motion: reduce) { .shapes-group { animation: none; } }
</style>
