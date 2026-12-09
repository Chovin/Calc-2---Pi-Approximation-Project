<script setup>
import { ref, onMounted, onBeforeUnmount, watchEffect } from 'vue'
import { SLIDES } from './content.js'
import { deckState } from './store.js'
import ControlBar from './components/ControlBar.vue'
import TitleSlide from './slides/TitleSlide.vue'
import PiSlide from './slides/PiSlide.vue'
import SetupSlide from './slides/SetupSlide.vue'
import MethodSlide from './slides/MethodSlide.vue'
import ResultsSlide from './slides/ResultsSlide.vue'
import ErrorSlide from './slides/ErrorSlide.vue'
import TheorySlide from './slides/TheorySlide.vue'
import TwistSlide from './slides/TwistSlide.vue'
import ThanksSlide from './slides/ThanksSlide.vue'

const SLIDE_COMPONENTS = {
  title: TitleSlide,
  pi: PiSlide,
  setup: SetupSlide,
  midpoint: MethodSlide,
  trapezoidal: MethodSlide,
  simpsons: MethodSlide,
  results: ResultsSlide,
  error: ErrorSlide,
  theory: TheorySlide,
  twist: TwistSlide,
  thanks: ThanksSlide,
}

const deckElement = ref(null)
let slideVisibilityObserver = null

function goToSlide(slideIndex) {
  const clampedIndex = Math.max(0, Math.min(slideIndex, SLIDES.length - 1))
  deckElement.value?.querySelector(`[data-slide-index="${clampedIndex}"]`)?.scrollIntoView({ behavior: 'smooth' })
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen?.()
}

function handleKeydown(keyboardEvent) {
  if (keyboardEvent.metaKey || keyboardEvent.ctrlKey || keyboardEvent.altKey) return
  // a focused slider uses the arrow keys itself, so don't hijack them
  if (keyboardEvent.target.tagName === 'INPUT') return
  const nextKeys = ['ArrowRight', 'ArrowDown', 'PageDown', ' ']
  const previousKeys = ['ArrowLeft', 'ArrowUp', 'PageUp']
  if (nextKeys.includes(keyboardEvent.key)) {
    keyboardEvent.preventDefault()
    goToSlide(deckState.activeSlideIndex + 1)
  } else if (previousKeys.includes(keyboardEvent.key)) {
    keyboardEvent.preventDefault()
    goToSlide(deckState.activeSlideIndex - 1)
  } else if (keyboardEvent.key === 'Home') {
    keyboardEvent.preventDefault()
    goToSlide(0)
  } else if (keyboardEvent.key === 'End') {
    keyboardEvent.preventDefault()
    goToSlide(SLIDES.length - 1)
  } else if (keyboardEvent.key.toLowerCase() === 'f') {
    toggleFullscreen()
  } else if (keyboardEvent.key.toLowerCase() === 't') {
    deckState.isDarkTheme = !deckState.isDarkTheme
  }
}

// light/dark theme is one attribute on <html>; the CSS variables for the rest
watchEffect(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = SLIDES[deckState.activeSlideIndex]?.forceTheme || deckState.isDarkTheme ? 'dark' : 'light'
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  // the slide that is more than 60% visible is the "active" one (for entrance animations)
  slideVisibilityObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) deckState.activeSlideIndex = Number(entry.target.dataset.slideIndex)
    }),
    { root: deckElement.value, threshold: 0.6 },
  )
  deckElement.value.querySelectorAll('.slide').forEach((slideElement) => slideVisibilityObserver.observe(slideElement))
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  slideVisibilityObserver?.disconnect()
})
</script>

<template>
  <div ref="deckElement" class="deck">
    <section v-for="(slide, index) in SLIDES" :key="slide.id" class="slide" :class="{ 'is-active': deckState.activeSlideIndex === index }"
             :data-slide-index="index" :aria-label="slide.label">
      <component :is="SLIDE_COMPONENTS[slide.id]" :slide-index="index" v-bind="slide.props" />
    </section>
  </div>
  <ControlBar @navigate="goToSlide" />
</template>
