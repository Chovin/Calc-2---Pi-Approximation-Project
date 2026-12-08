<script setup>
// Slide 2: the problem, and why we approximate. Live Δx and x_i show how the interval gets sliced.
import { computed } from 'vue'
import { problem, deckState } from '../store.js'
import { buildResultIntegralLatex, buildDeltaXLatex, buildGridPointLatex } from '../equations.js'
import MathEquation from '../components/MathEquation.vue'
import IntegralPlot from '../components/IntegralPlot.vue'

const props = defineProps({ slideIndex: { type: Number, required: true } })

const isActive = computed(() => deckState.activeSlideIndex === props.slideIndex)
const integralLatex = buildResultIntegralLatex(problem)
const deltaXLatex = computed(() => buildDeltaXLatex(problem, deckState.subintervalCount))
const gridPointLatex = computed(() => buildGridPointLatex(problem, deckState.subintervalCount))
</script>

<template>
  <div class="slide-inner">
    <header class="reveal" style="--i: 0">
      <p class="eyebrow">The setup</p>
      <h2>π is the area of a semicircle</h2>
    </header>
    <div class="slide-grid">
      <div class="stack">
        <MathEquation class="reveal" style="--i: 1" :latex-source="integralLatex" />
        <ul class="plain-list reveal" style="--i: 2">
          <li><strong>Why not integrate exactly?</strong> The antiderivative contains arcsin x which already uses π. 
            We can't use π to calculate π, that'd be circular reasoning. 
            <span :style="{color: 'var(--color-neutral)'}"><em>*ba-dum-tss*</em> ♪</span>
          </li>
          <li><strong>So we approximate.</strong> Slice [−1, 1] into n pieces of width Δx and add up simple shapes.</li>
          <li><strong>One thing to watch:</strong> the curve is vertical at x = ±1.</li>
        </ul>
        <MathEquation class="reveal" style="--i: 3" :latex-source="deltaXLatex" />
        <MathEquation class="reveal" style="--i: 3" :latex-source="gridPointLatex" />
        <p class="muted reveal" style="--i: 4">Drag the n slider below: the grid lines are the x<sub>i</sub>.</p>
      </div>
      <div class="panel plot-panel reveal" style="--i: 2">
        <IntegralPlot :is-active="isActive" />
      </div>
    </div>
  </div>
</template>
