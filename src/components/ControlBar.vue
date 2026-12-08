<script setup>
// Bottom bar: slide dots + the shared n slider (visible on slides where n matters) + theme toggle.
import { computed } from 'vue'
import { SLIDES } from '../content.js'
import {
  deckState, MIN_SUBINTERVAL_COUNT, MAX_SUBINTERVAL_COUNT, SUBINTERVAL_COUNT_STEP, REFERENCE_SUBINTERVAL_COUNTS,
} from '../store.js'

const emit = defineEmits(['navigate'])

const showsSubintervalControl = computed(() => SLIDES[deckState.activeSlideIndex]?.showsSubintervalControl ?? false)

const SLIDER_THUMB_WIDTH_PIXELS = 16
/** CSS `left` that centers a tick button under the slider thumb for that count (the thumb never overhangs the track). */
function computeTickLeft(count) {
  const fraction = (count - MIN_SUBINTERVAL_COUNT) / (MAX_SUBINTERVAL_COUNT - MIN_SUBINTERVAL_COUNT)
  return `calc(${fraction * 100}% + ${(0.5 - fraction) * SLIDER_THUMB_WIDTH_PIXELS}px)`
}

function blurAfterPointerRelease(pointerEvent) {
  pointerEvent.target.blur() // hand the arrow keys back to slide navigation as soon as the slider is released
}
</script>

<template>
  <nav class="control-bar" aria-label="Presentation controls">
    <div class="bar-section bar-left">
      <button class="icon-button" aria-label="Previous slide" @click="emit('navigate', deckState.activeSlideIndex - 1)">←</button>
      <div class="dots">
        <button v-for="(slide, index) in SLIDES" :key="slide.id" class="dot" :class="{ active: index === deckState.activeSlideIndex }"
                :title="slide.label" :aria-label="`Go to slide ${index + 1}: ${slide.label}`"
                :aria-current="index === deckState.activeSlideIndex" @click="emit('navigate', index)" />
      </div>
      <button class="icon-button" aria-label="Next slide" @click="emit('navigate', deckState.activeSlideIndex + 1)">→</button>
    </div>

    <div class="bar-section bar-center" :class="{ hidden: !showsSubintervalControl }" :inert="!showsSubintervalControl">
      <label for="subinterval-slider" class="n-label">n&nbsp;=&nbsp;<span class="n-value num">{{ deckState.subintervalCount }}</span></label>
      <div class="slider-wrap">
        <input id="subinterval-slider" v-model.number="deckState.subintervalCount" type="range"
               :min="MIN_SUBINTERVAL_COUNT" :max="MAX_SUBINTERVAL_COUNT" :step="SUBINTERVAL_COUNT_STEP"
               @pointerup="blurAfterPointerRelease" />
        <div class="ticks">
          <button v-for="count in REFERENCE_SUBINTERVAL_COUNTS" :key="count" class="tick" :style="{ left: computeTickLeft(count) }"
                  @click="deckState.subintervalCount = count">{{ count }}</button>
        </div>
      </div>
    </div>

    <div class="bar-section bar-right">
      <span class="hint muted">← → navigate · F fullscreen · T theme</span>
      <button class="icon-button" :aria-label="deckState.isDarkTheme ? 'Switch to light theme' : 'Switch to dark theme'"
              @click="deckState.isDarkTheme = !deckState.isDarkTheme">{{ deckState.isDarkTheme ? '☀' : '☾' }}</button>
    </div>
  </nav>
</template>

<style scoped>
.control-bar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 10;
  height: var(--control-bar-height);
  display: grid; grid-template-columns: 1fr minmax(260px, 1.1fr) 1fr; align-items: center; gap: 1rem;
  padding: 0 clamp(1rem, 3vw, 3rem);
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--border);
}
.bar-section { display: flex; align-items: center; gap: 0.6rem; min-width: 0; }
.bar-right { justify-content: flex-end; }
.hint { font-size: 0.6em; white-space: nowrap; }
@media (max-width: 1100px) { .hint { display: none; } }

.icon-button {
  width: 2.1rem; height: 2.1rem; border-radius: 50%; cursor: pointer;
  border: 1px solid var(--border); background: var(--surface);
}
.icon-button:hover { background: var(--surface-2); }
.dots { display: flex; gap: 0.4rem; }
.dot { width: 0.7rem; height: 0.7rem; padding: 0; border-radius: 50%; border: 1px solid var(--text-muted); background: transparent; cursor: pointer; }
.dot.active { background: var(--text); border-color: var(--text); transform: scale(1.2); }

.bar-center { transition: opacity 0.25s ease; }
.bar-center.hidden { opacity: 0; pointer-events: none; }
.n-label { white-space: nowrap; font-weight: 600; }
.n-value { display: inline-block; min-width: 3ch; text-align: right; }
.slider-wrap { position: relative; flex: 1; padding-bottom: 1.1rem; }
.ticks { position: absolute; left: 0; right: 0; top: 1.35rem; }
.tick {
  position: absolute; transform: translateX(-50%); padding: 0 0.2rem; background: none; border: none; cursor: pointer;
  font-size: 0.62em; color: var(--text-muted); font-variant-numeric: tabular-nums;
}
.tick:hover { color: var(--text); text-decoration: underline; }
</style>
