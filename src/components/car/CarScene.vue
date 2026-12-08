<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Pause, Play, RotateCcw } from 'lucide-vue-next'
import { useTheme } from '../../composables/useTheme.js'

const props = defineProps({ locked: Boolean, climate: Boolean, frunk: Boolean, trunk: Boolean })
const container = ref(null)
const ready = ref(false)
const failed = ref(false)
const userPaused = ref(matchMedia('(prefers-reduced-motion: reduce)').matches)
const pageVisible = ref(true)
const { resolved } = useTheme()
let scene
let observer
let disposed = false
const effectivePaused = computed(() => userPaused.value || !pageVisible.value)

function syncState() {
  scene?.setState({ ...props, theme: resolved.value })
  scene?.setPaused(effectivePaused.value)
}
function visibility() { pageVisible.value = !document.hidden; syncState() }
function reset() { scene?.resetView() }

watch(() => [props.locked, props.climate, props.frunk, props.trunk, resolved.value], syncState)
watch(effectivePaused, syncState)

onMounted(async () => {
  document.addEventListener('visibilitychange', visibility)
  try {
    const { createCarScene } = await import('../../scene/createCarScene.js')
    if (disposed) return
    scene = createCarScene(container.value, { onError: () => { failed.value = true } })
    ready.value = true
    syncState()
  } catch {
    failed.value = true
  }
})

onUnmounted(() => {
  disposed = true
  observer?.disconnect()
  document.removeEventListener('visibilitychange', visibility)
  scene?.dispose()
})
</script>

<template>
  <section class="car-scene" aria-label="可交互三维车辆模型">
    <div ref="container" class="scene-canvas" role="img" aria-label="JISHAN S 三维轿跑，可拖动旋转查看"></div>
    <div v-if="!ready && !failed" class="scene-loading"><span></span><p>正在唤醒车辆</p></div>
    <div v-if="failed" class="scene-fallback">
      <svg viewBox="0 0 360 170" aria-label="车辆静态示意图"><path d="M47 111 67 78 127 63 169 31 238 37 280 72 316 87 323 113Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="103" cy="116" r="26" fill="var(--bg)" stroke="currentColor" stroke-width="3"/><circle cx="271" cy="116" r="26" fill="var(--bg)" stroke="currentColor" stroke-width="3"/><path d="m136 64 41-26 56 5 33 29Z" fill="var(--surface-soft)" stroke="currentColor"/></svg>
    </div>
    <div v-if="ready && !failed" class="scene-tools">
      <span>拖动旋转 · 双指缩放</span>
      <button :aria-label="userPaused ? '继续车辆动画' : '暂停车辆动画'" @click="userPaused = !userPaused"><component :is="userPaused ? Play : Pause" :size="13" /></button>
      <button aria-label="复位车辆视角" @click="reset"><RotateCcw :size="13" /></button>
    </div>
  </section>
</template>

<style scoped>
.car-scene { position: relative; height: 260px; margin: -2px -12px 0; }
.scene-canvas { position: absolute; inset: 0; touch-action: none; }
.scene-canvas :deep(canvas) { display: block; width: 100%; height: 100%; }
.scene-loading { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; color: var(--ink-faint); font-size: 10px; }
.scene-loading span { width: 24px; height: 24px; border: 1.5px solid var(--line); border-top-color: var(--ink); border-radius: 50%; animation: loading-spin 1s linear infinite; }
.scene-fallback { position: absolute; inset: 20px; display: grid; place-items: center; color: var(--ink-soft); }
.scene-tools { position: absolute; right: 12px; bottom: 4px; display: flex; align-items: center; gap: 5px; }
.scene-tools > span { margin-right: 3px; color: var(--ink-faint); font-size: 8px; }
.scene-tools button { display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--line); border-radius: 50%; color: var(--ink-soft); background: color-mix(in srgb, var(--bg) 70%, transparent); backdrop-filter: blur(8px); }
@keyframes loading-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .scene-loading span { animation: none; } }
</style>
