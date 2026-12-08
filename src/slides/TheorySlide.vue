<script setup>
// Slide 8: part (g). The textbook reason Simpson's Rule should win, drawn as dashed expectation lines.
import { METHOD_NAMES, METHODS } from '../math/approxIntegrationMethods.js'
import { METHOD_COPY } from '../content.js'
import MathEquation from '../components/MathEquation.vue'
import ErrorPlot from '../components/ErrorPlot.vue'

defineProps({ slideIndex: { type: Number, required: true } })
</script>

<template>
  <div class="slide-inner">
    <header class="reveal" style="--i: 0">
      <p class="eyebrow">Part (g) · the theory</p>
      <h2>Why Simpson’s Rule <em>should</em> win</h2>
    </header>
    <div class="slide-grid reverse">
      <div class="stack">
        <ul class="plain-list reveal" style="--i: 1">
          <li><strong>Midpoint and Trapezoidal</strong> use flat or slanted tops. Their error follows how much the curve bends, f″, and shrinks like 1⁄n².</li>
          <li><strong>Simpson’s</strong> parabolas can bend with the curve, so that leading error cancels. What remains depends on f⁗ and shrinks like 1⁄n⁴.</li>
          <li><strong>In practice:</strong> doubling n should cut the error by 4 for Midpoint and Trapezoidal, but by 16 for Simpson’s.</li>
        </ul>
        <div v-for="(methodName, index) in METHOD_NAMES" :key="methodName" class="bound-row reveal" :style="{ '--i': index + 2 }">
          <span class="bound-name" :style="{ color: `var(--color-${methodName})` }">{{ METHOD_COPY[methodName].shortName }}</span>
          <MathEquation :latex-source="METHODS[methodName].errorBoundsFunctionLatex" />
        </div>
      </div>
      <div class="panel plot-panel reveal" style="--i: 2">
        <ErrorPlot show-textbook-slopes />
        <p class="muted caption">Dashed: the slopes the textbook promises (−2 and −4). Solid: what actually happened.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bound-row { display: grid; grid-template-columns: 7.5em 1fr; align-items: center; gap: 0.5rem; font-size: 0.78em; }
.bound-name { font-weight: 700; }
.caption { font-size: 0.72em; padding: 0.3rem 0.6rem 0.4rem; }
</style>
