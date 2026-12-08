<script setup>
// Slide 7: parts (f) and (h). The error-vs-n plot with a draggable error threshold line.
import { computed } from 'vue'
import { METHOD_NAMES, METHODS } from '../math/approxIntegrationMethods.js'
import { METHOD_COPY } from '../content.js'
import {
  deckState, errorThresholdValue, errorThresholdCrossingsByMethod, exactCountsForFourDecimals, liveConvergenceOrders,
  asymptoticOrdersByMethod, MIN_DECIMAL_PLACES, MAX_DECIMAL_PLACES, MAX_ERROR_CURVE_COUNT,
} from '../store.js'
import { buildErrorThresholdLatex } from '../equations.js'
import { formatCount, formatFixed } from '../format.js'
import MathEquation from '../components/MathEquation.vue'
import ErrorPlot from '../components/ErrorPlot.vue'

defineProps({ slideIndex: { type: Number, required: true } })

const errorThresholdLatex = computed(() => buildErrorThresholdLatex(deckState.decimalPlaces, errorThresholdValue.value))
const formatCrossing = (crossingCount) => (crossingCount === null ? `> ${formatCount(MAX_ERROR_CURVE_COUNT)}` : `≈ ${formatCount(crossingCount)}`)
const formatOrder = (order) => (order === null ? '—' : formatFixed(order, 4))
</script>

<template>
  <div class="slide-inner">
    <header class="reveal" style="--i: 0">
      <p class="eyebrow">Parts (f) and (h)</p>
      <h2>Error against n: how many slices do we need?</h2>
      <p class="lede">Each line is one method’s error as n grows (both axes are logarithmic). The dots mark our slider’s n. Slide the error threshold line down to demand more correct decimals.</p>
    </header>
    <div class="slide-grid">
      <div class="panel plot-panel reveal" style="--i: 1">
        <ErrorPlot show-error-threshold />
      </div>
      <div class="stack">
        <div class="panel stack reveal" style="--i: 2">
          <label class="error-threshold-control">
            <span><strong>Correct decimal places:</strong> <span class="num">{{ Number(deckState.decimalPlaces.toFixed(2)) }}</span></span>
            <input v-model.number="deckState.decimalPlaces" type="range" :min="MIN_DECIMAL_PLACES" :max="MAX_DECIMAL_PLACES" step="0.05" list="decimal-place-ticks" />
            <datalist id="decimal-place-ticks"><option v-for="tick in 5" :key="tick" :value="tick" /></datalist>
          </label>
          <MathEquation :latex-source="errorThresholdLatex" />
        </div>

        <div class="panel reveal" style="--i: 3">
          <h3>n needed to get below the line</h3>
          <ul class="crossing-list">
            <li v-for="methodName in METHOD_NAMES" :key="methodName">
              <span class="swatch" :style="{ background: `var(--color-${methodName})` }" />
              <span class="method-name">{{ METHOD_COPY[methodName].shortName }}</span>
              <span class="crossing-value num">{{ formatCrossing(errorThresholdCrossingsByMethod[methodName]) }}</span>
            </li>
          </ul>
          <p class="muted fine-print">
            At exactly 4 decimals, checking one n at a time gives
            <span v-for="(methodName, index) in METHOD_NAMES" :key="methodName" class="num"><strong>{{ formatCount(exactCountsForFourDecimals[methodName]) }}</strong> ({{ METHOD_COPY[methodName].shortName }})<span v-if="index < METHOD_NAMES.length - 1">, </span></span>.
          </p>
        </div>

        <div class="panel reveal" style="--i: 4">
          <h3>Convergence order p  <span class="muted fine-print">(error ∝ n<sup>−p</sup>)</span></h3>
          <table class="order-table num">
            <thead><tr><th /><th v-for="methodName in METHOD_NAMES" :key="methodName" :style="{ color: `var(--color-${methodName})` }">{{ METHOD_COPY[methodName].shortName }}</th></tr></thead>
            <tbody>
              <tr><th>at our n</th><td v-for="methodName in METHOD_NAMES" :key="methodName">{{ formatOrder(liveConvergenceOrders[methodName]) }}</td></tr>
              <tr><th>for large n</th><td v-for="methodName in METHOD_NAMES" :key="methodName">{{ formatOrder(asymptoticOrdersByMethod[methodName]) }}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.error-threshold-control { display: flex; flex-direction: column; gap: 0.35rem; }
.crossing-list { list-style: none; margin: 0.4rem 0 0; padding: 0; display: flex; flex-direction: column; gap: 0.3rem; }
.crossing-list li { display: grid; grid-template-columns: 0.9rem 1fr auto; align-items: center; gap: 0.6rem; }
.swatch { width: 0.9rem; height: 0.9rem; border-radius: 3px; }
.crossing-value { font-weight: 700; font-size: 1.15em; }
.fine-print { font-size: 0.72em; }
.order-table { width: 100%; border-collapse: collapse; font-size: 0.85em; }
.order-table th, .order-table td { text-align: left; padding: 0.15rem 0.4rem; font-weight: 600; }
.order-table td { font-weight: 500; }
</style>
