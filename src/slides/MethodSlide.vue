<script setup>
// Slides 3-5: ONE component for all three methods, so they look identical and the eye can compare. also, reuable :3
import { computed } from 'vue'
import { METHODS } from '../math/approxIntegrationMethods.js'
import { METHOD_COPY } from '../content.js'
import { problem, deckState, liveResults } from '../store.js'
import { buildDeltaXLatex, buildEstimateLatex, buildSignedErrorLatex, XI_LATEX_BUILDERS } from '../equations.js'
import { formatFixed, formatSignificantPlain } from '../format.js'
import MathEquation from '../components/MathEquation.vue'
import IntegralPlot from '../components/IntegralPlot.vue'

const props = defineProps({
  methodName: { type: String, required: true },
  slideIndex: { type: Number, required: true },
})

const method = METHODS[props.methodName]
const copy = METHOD_COPY[props.methodName]
const methodColor = `var(--color-${props.methodName})`
const buildXiLatex = XI_LATEX_BUILDERS[copy.xi]

const isActive = computed(() => deckState.activeSlideIndex === props.slideIndex)
const results = computed(() => liveResults.value[props.methodName])
const deltaXLatex = computed(() => buildDeltaXLatex(problem, deckState.subintervalCount))
const xiLatex = computed(() => buildXiLatex(problem, deckState.subintervalCount))
const estimateLatex = computed(() => buildEstimateLatex(problem, props.methodName, deckState.subintervalCount, results.value))
const signedErrorLatex = computed(() => buildSignedErrorLatex(problem, props.methodName, results.value))
const isOverestimate = computed(() => results.value.signedError > 0)
</script>

<template>
  <div class="slide-inner">
    <header class="reveal" style="--i: 0">
      <p class="eyebrow">{{ copy.eyebrow }}</p>
      <h2 :style="{ color: methodColor }">{{ method.displayName }}</h2>
      <p class="lede">{{ copy.idea }}</p>
    </header>
    <div class="slide-grid">
      <div class="panel plot-panel reveal" style="--i: 1">
        <IntegralPlot :method-name="methodName" :is-active="isActive" />
      </div>
      <div class="stack">
        <MathEquation class="reveal smaller" style="--i: 2" :latex-source="method.functionLatex" />
        <MathEquation class="reveal" style="--i: 3" :latex-source="deltaXLatex" />
        <MathEquation class="reveal" style="--i: 3" :latex-source="xiLatex" />
        <MathEquation class="reveal" style="--i: 3" :latex-source="estimateLatex" />
        <MathEquation class="reveal" style="--i: 4" :latex-source="signedErrorLatex" />
        <div class="stat-row reveal" style="--i: 5">
          <div class="stat">
            <div class="stat-label">π estimate</div>
            <div class="stat-value">{{ formatFixed(results.scaledApprox, 6) }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Error (signed)</div>
            <div class="stat-value">{{ results.signedError > 0 ? '+' : '' }}{{ formatSignificantPlain(results.signedError, 3) }}</div>
            <div class="stat-note">{{ isOverestimate ? '▲ overestimate' : '▼ underestimate' }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Relative error</div>
            <div class="stat-value">{{ formatSignificantPlain(results.errorPercentage, 2) }}%</div>
          </div>
        </div>
        <p class="muted reveal" style="--i: 6">{{ copy.signNote }}</p>
      </div>
    </div>
  </div>
</template>
