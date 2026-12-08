<script setup>
// Slide 9: the payoff. The bound needs |f''| <= K, but for the semicircle no such K exists.
import { METHOD_NAMES } from '../math/approxIntegrationMethods.js'
import { METHOD_COPY } from '../content.js'
import { computeGuaranteedN } from '../math/approxIntegration.js'
import {
  problem, exactCountsForFourDecimals, asymptoticOrdersByMethod, FOUR_DECIMAL_ERROR_THRESHOLD,
} from '../store.js'
import { buildSecondDerivativeLatex } from '../equations.js'
import { formatCount, formatFixed, formatSignificantLatex } from '../format.js'
import MathEquation from '../components/MathEquation.vue'
import DerivativePlot from '../components/DerivativePlot.vue'

defineProps({ slideIndex: { type: Number, required: true } })

const secondDerivativeLatex = buildSecondDerivativeLatex(problem)
const intervalLength = problem.intervalB - problem.intervalA
const midpointBoundLatex = String.raw`|E_M| \le \frac{K(b-a)^3}{24n^2} = \frac{${formatSignificantLatex(problem.k2nd)}\cdot ${intervalLength}^3}{24n^2} = ${formatSignificantLatex(problem.k2nd)}`
const guaranteedCountsForFourDecimals = Object.fromEntries(
  METHOD_NAMES.map((methodName) => [methodName, computeGuaranteedN(problem, methodName, FOUR_DECIMAL_ERROR_THRESHOLD)]))
</script>

<template>
  <div class="slide-inner">
    <header class="reveal" style="--i: 0">
      <p class="eyebrow">The twist</p>
      <h2>Then what's happening? The bound needs |f″| ≤ K</h2>
      <p class="lede">The textbook error bound assumes the derivative stays below some ceiling K. The semicircle has no ceiling.</p>
    </header>
    <div class="slide-grid">
      <div class="stack">
        <MathEquation class="reveal" style="--i: 1" :latex-source="secondDerivativeLatex" />
        <div class="panel plot-panel reveal" style="--i: 2"><DerivativePlot /></div>
      </div>
      <div class="stack">
        <MathEquation class="reveal" style="--i: 2" :latex-source="midpointBoundLatex" />
        <div class="panel reveal" style="--i: 3">
          <table class="twist-table">
            <thead>
              <tr><th /><th>Guaranteed n<br /><span class="muted">(from the bound)</span></th><th>Actual n<br /><span class="muted">(4 decimals)</span></th><th>Order p</th></tr>
            </thead>
            <tbody>
              <tr v-for="methodName in METHOD_NAMES" :key="methodName">
                <th :style="{ color: `var(--color-${methodName})` }">{{ METHOD_COPY[methodName].shortName }}</th>
                <td class="num">{{ formatCount(guaranteedCountsForFourDecimals[methodName]) }}</td>
                <td class="num"><strong>{{ formatCount(exactCountsForFourDecimals[methodName]) }}</strong></td>
                <td class="num">{{ formatFixed(asymptoticOrdersByMethod[methodName], 2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul class="plain-list reveal" style="--i: 4">
          <li>The bound promises nothing, but the methods still converge. They just all converge at the <strong>same slower rate</strong>.</li>
          <li>Simpson’s extra machinery has no smooth bending to cancel, so its advantage mostly disappears.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.twist-table { width: 100%; border-collapse: collapse; font-size: 0.85em; }
.twist-table th, .twist-table td { text-align: left; padding: 0.4rem 0.5rem; vertical-align: top; }
.twist-table thead th { font-size: 0.8em; border-bottom: 2px solid var(--border); }
.twist-table tbody tr + tr { border-top: 1px solid var(--border); }
</style>
