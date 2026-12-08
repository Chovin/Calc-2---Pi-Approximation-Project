<script setup>
// Slide 6: parts (d) and (e). The required n = 10/50/100/500 rows, plus a row for the slider's n.
import { computed } from 'vue'
import { METHOD_NAMES, METHODS } from '../math/approxIntegrationMethods.js'
import { METHOD_COPY } from '../content.js'
import { problem, deckState, liveResults, referenceRows, REFERENCE_SUBINTERVAL_COUNTS } from '../store.js'
import { formatFixed, formatSignificantPlain } from '../format.js'

defineProps({ slideIndex: { type: Number, required: true } })

function findMostAccurateMethodName(resultsByMethod) {
  return [...METHOD_NAMES].sort((a, b) => resultsByMethod[a].absError - resultsByMethod[b].absError)[0]
}

const rows = computed(() => {
  const liveCount = deckState.subintervalCount
  const allRows = referenceRows.map((row) => ({ ...row, isHighlighted: row.n === liveCount, isLiveRow: false }))
  // if (!REFERENCE_SUBINTERVAL_COUNTS.includes(liveCount)) {
    allRows.push({ n: liveCount, resultsByMethod: liveResults.value, isHighlighted: true, isLiveRow: true })
  // }
  return allRows
    .sort((a, b) => a.n - b.n)
    .map((row) => ({ ...row, mostAccurateMethodName: findMostAccurateMethodName(row.resultsByMethod) }))
})

// part (e): is the ordering the same in every required row? (static: depends only on the reference rows)
const rankingPerReferenceRow = referenceRows.map((row) =>
  [...METHOD_NAMES].sort((a, b) => row.resultsByMethod[a].absError - row.resultsByMethod[b].absError))
const consistentRanking = rankingPerReferenceRow.every((ranking) => ranking.join() === rankingPerReferenceRow[0].join())
  ? rankingPerReferenceRow[0]
  : null
const exactValueText = formatFixed(problem.getExactResult(), 6)
</script>

<template>
  <div class="slide-inner">
    <header class="reveal" style="--i: 0">
      <p class="eyebrow">Parts (d) and (e)</p>
      <h2>Which method is most accurate for a fixed n?</h2>
      <p class="lede">Estimates of π (true value: {{ exactValueText }}), each with its absolute error. ▲ overestimates, ▼ underestimates. Our slider’s n gets its own row.</p>
    </header>

    <div class="panel table-panel reveal" style="--i: 1">
      <table class="results-table">
        <thead>
          <tr>
            <th scope="col">n</th>
            <th v-for="methodName in METHOD_NAMES" :key="methodName" scope="col" :style="{ color: `var(--color-${methodName})` }">
              {{ METHODS[methodName].displayName }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="row in rows" :key="row.n" :class="{ highlighted: row.isHighlighted, 'live-row': row.isLiveRow }">
            <th scope="row" class="num">{{ row.n }}
              <span 
                class="live-tag"
                :style="{ opacity: row.isLiveRow ? 1 : 0 }"
              >our n</span>
            </th>
            <td v-for="methodName in METHOD_NAMES" :key="methodName" :class="{ winner: row.mostAccurateMethodName === methodName }">
              <span class="estimate num">{{ formatFixed(row.resultsByMethod[methodName].scaledApprox, 6) }}</span>
              <span class="error num">
                <span :title="row.resultsByMethod[methodName].signedError > 0 ? 'overestimate' : 'underestimate'">{{ row.resultsByMethod[methodName].signedError > 0 ? '▲' : '▼' }}</span>
                |E| = {{ formatSignificantPlain(row.resultsByMethod[methodName].absError, 3) }}
              </span>
              <span v-if="row.mostAccurateMethodName === methodName" class="winner-tag">most accurate</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="takeaways reveal" style="--i: 3">
      <p v-if="consistentRanking" class="verdict">
        At every n in the table, the order from most to least accurate is the same:
        <strong>
          <template v-for="(methodName, index) in consistentRanking" :key="methodName">
            <span :style="{ color: `var(--color-${methodName})` }">{{ METHOD_COPY[methodName].shortName }}</span><span v-if="index < consistentRanking.length - 1"> → </span>
          </template>
        </strong>
      </p>
      <p v-else class="verdict">No single method wins every row.</p>
    </div>
  </div>
</template>

<style scoped>
.table-panel { padding: 0.4rem 0.8rem; overflow-x: auto; }
.results-table { width: 100%; border-collapse: collapse; }
th, td { padding: 0.55rem 0.7rem; text-align: left; vertical-align: top; }
thead th { font-size: 0.9em; border-bottom: 2px solid var(--border); }
tbody tr + tr { border-top: 1px solid var(--border); }
tbody th { font-size: 1.05em; white-space: nowrap; }
tr.highlighted { background: var(--surface-2); }
.estimate { display: block; font-weight: 650; font-size: 1.05em; }
.error { display: block; font-size: 0.72em; color: var(--text-muted); }
td.winner .estimate::after { content: ' ★'; color: #e0a800; font-size: 0.8em; }
.winner-tag { font-size: 0.6em; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; color: var(--text-muted); }
.live-row { color: var(--color-error-threshold) }
.live-tag { margin-left: 0.5rem; font-size: 0.55em; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.takeaways { display: flex; flex-direction: column; gap: 0.3rem; }
.verdict { font-size: 1.1em; }
</style>
