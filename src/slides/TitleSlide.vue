<script setup>
// Slide 1: the hook. The semicircle draws itself, then fills: pi is its area (times 2).
import { scaleLinear } from 'd3-scale'
import { problem } from '../store.js'
import { buildFunctionCurvePathData } from '../math/plotGeometry.js'
import { buildResultIntegralLatex } from '../equations.js'
import MathEquation from '../components/MathEquation.vue'
import titleSvg from '../assets/title3.svg'
import piSvg from '../assets/pi.svg'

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
  <div class="slide-inner title-slide">
    <div class="graphic-stage">
      <img
        :src="titleSvg"
        class="title-graphic is-top"
        alt=""
        aria-hidden="true"
      />
      <img
        :src="piSvg"
        class="title-graphic is-bottom"
        alt=""
        aria-hidden="true"
      />
    </div>
  </div>
</template>

<style scoped>
/* Overrides .slide-inner's margin: auto so the stage fills the full slide height */
.title-slide {
  height: 100%;
  margin: 0 auto;
}

.graphic-stage {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.title-graphic {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  /* Ensures the SVG shrinks to fit whichever dimension (width or height) is tighter */
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.is-top {
  top: 0;
}

.is-bottom {
  bottom: 0;
}
</style>