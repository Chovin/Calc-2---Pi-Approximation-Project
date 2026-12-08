<script setup>
// Slide 1: the hook. The semicircle draws itself, then fills: pi is its area (times 2).
import { scaleLinear } from 'd3-scale'
import { problem } from '../store.js'
import { buildFunctionCurvePathData } from '../math/plotGeometry.js'
import { buildResultIntegralLatex } from '../equations.js'
import MathEquation from '../components/MathEquation.vue'

defineProps({ slideIndex: { type: Number, required: true } })

const WIDTH = 640
const HEIGHT = 340
const scaleX = scaleLinear().domain([problem.intervalA, problem.intervalB]).range([40, WIDTH - 40])
const scaleY = scaleLinear().domain([0, 1.08]).range([HEIGHT - 40, 20])
const curvePathData = buildFunctionCurvePathData(problem, scaleX, scaleY)
const areaPathData = `${curvePathData} Z` // closing the curve back to its start runs along the x-axis
const integralLatex = buildResultIntegralLatex(problem)
</script>

<template>
  <div class="slide-inner">
    <div class="slide-grid">
      <div class="stack">
        <h1 class="reveal" style="--i: 0">Estimating π</h1>
        <h2 class="lede reveal" style="--i: 1">Using Methods from Calculus</h2>
        <p class="lede reveal" style="--i: 3">Use the Midpoint, Trapezoidal, and Simpson's Rules with n = 10, 50, 100, 500 to estimate...</p>
        <MathEquation class="reveal" style="--i: 2" :latex-source="integralLatex" />
        <br>
        <p class="lede reveal" style="--i: 3">By: Hannah, Kristian, Benjamin, Chovin</p>
        <h3 class="muted reveal" style="--i: 4">Press → for next slide</h3>
      </div>
      <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" class="hero" role="img" aria-label="A semicircle drawing itself">
        <path :d="areaPathData" class="title-area" />
        <line :x1="scaleX(-1)" :x2="scaleX(1)" :y1="scaleY(0)" :y2="scaleY(0)" class="title-baseline" />
        <path :d="curvePathData" pathLength="1" class="title-curve" />
        <text :x="WIDTH / 2" :y="scaleY(0.38)" text-anchor="middle" class="area-label">area = π ⁄ 2</text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.hero { width: 100%; height: auto; }
.title-baseline { stroke: var(--text-muted); stroke-width: 1.5; }
.title-curve { fill: none; stroke: var(--text); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.title-area { fill: var(--color-midpoint); opacity: 0; }
.area-label { font-size: 30px; font-weight: 700; fill: var(--text); opacity: 0; }
.slide.is-active .title-curve { stroke-dashoffset: 0; transition: stroke-dashoffset 1.7s ease 0.35s; }
.slide.is-active .title-area { opacity: 0.22; transition: opacity 1s ease 1.8s; }
.slide.is-active .area-label { opacity: 1; transition: opacity 0.8s ease 2.3s; }
@media (prefers-reduced-motion: reduce) {
  .title-curve { stroke-dashoffset: 0; }
  .title-area { opacity: 0.22; }
  .area-label { opacity: 1; }
}
</style>
