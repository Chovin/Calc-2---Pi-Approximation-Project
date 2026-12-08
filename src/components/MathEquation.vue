<script setup>
// Renders one LaTeX string with KaTeX. When latexSource changes (live numbers), it re-renders:
// KaTeX is fast enough (well under a millisecond for these short equations) that this is fine per slider tick.
import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import katex from 'katex'

const props = defineProps({
  latexSource: { type: String, required: true },
  isDisplayMode: { type: Boolean, default: true }, // true = big and centered, false = inline in a sentence
})

const containerRef = ref(null)
let observer = null

const renderedHtml = computed(() =>
  katex.renderToString(props.latexSource, {
    displayMode: props.isDisplayMode,
    throwOnError: false, // a LaTeX typo shows up as red text instead of crashing the slide
  }),
)

function fitToContainer() {
  const container = containerRef.value
  if (!container || !props.isDisplayMode) return

  const katexEl = container.querySelector('.katex-display') || container.querySelector('.katex')
  if (!katexEl) return

  // Reset scale and height to measure natural dimensions
  katexEl.style.transform = 'scale(1)'
  container.style.height = 'auto'

  const containerWidth = container.clientWidth
  const mathWidth = katexEl.scrollWidth

  if (containerWidth > 0 && mathWidth > containerWidth) {
    const scale = containerWidth / mathWidth
    katexEl.style.transform = `scale(${scale})`
    container.style.height = `${katexEl.offsetHeight * scale}px`
  }
}

// Re-run whenever the LaTeX string updates (e.g., slider ticks)
watch(
  renderedHtml,
  async () => {
    await nextTick()
    fitToContainer()
  },
  { immediate: true },
)

onMounted(() => {
  if (containerRef.value) {
    observer = new ResizeObserver(() => fitToContainer())
    observer.observe(containerRef.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
})
</script>

<template>
  <div
    v-if="isDisplayMode"
    ref="containerRef"
    class="math-block"
    v-html="renderedHtml"
  />
  <span v-else v-html="renderedHtml" />
</template>

<style scoped>
.math-block {
  width: 100%;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* :deep() is required in Vue scoped styles to target v-html content */
.math-block :deep(.katex-display) {
  margin: 0;
  transform-origin: center center;
}
</style>
