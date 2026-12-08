<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { Box, Pause, Play, RotateCcw } from 'lucide-vue-next'
import { useTheme } from '../../composables/useTheme.js'

const props = defineProps({ data: { type: Object, default: null } })
const container = ref(null)
const ready = ref(false)
const failed = ref(false)
const visible = ref(true)
const pageVisible = ref(true)
const userPaused = ref(matchMedia('(prefers-reduced-motion: reduce)').matches)
const { resolved } = useTheme()
let scene
let observer
let disposed = false
const effectivePaused = computed(() => userPaused.value || !visible.value || !pageVisible.value)

function syncState() {
  if (!scene || !props.data) return
  scene.setState({ ...props.data.state, theme: resolved.value })
  scene.setPaused(effectivePaused.value)
}
function visibility() { pageVisible.value = !document.hidden; syncState() }
watch(() => [props.data?.state, resolved.value], syncState, { deep: true })
watch(effectivePaused, () => scene?.setPaused(effectivePaused.value))

onMounted(async () => {
  document.addEventListener('visibilitychange', visibility)
  observer = new IntersectionObserver(([entry]) => {
    visible.value = entry.isIntersecting
    scene?.setPaused(effectivePaused.value)
  }, { rootMargin: '160px' })
  observer.observe(container.value)
  try {
    const { createChargerScene } = await import('../../scene/createChargerScene.js')
    if (disposed) return
    scene = createChargerScene(container.value, { onError: () => { failed.value = true } })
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
  <section class="charger-scene" :class="{ charging: data?.state?.status === 'charging' }" aria-label="可交互三维充电桩">
    <div class="scene-aura"></div>
    <div ref="container" class="scene-canvas" role="img" :aria-label="`充电桩三维模型，当前${data?.state?.plugged ? '已插枪' : '未插枪'}，可拖动旋转`"></div>
    <div class="live-badge"><Box :size="12" /> LIVE 3D</div>
    <div v-if="!ready && !failed" class="scene-loading"><span></span><p>正在构建充电空间</p></div>
    <div v-if="failed" class="scene-fallback">
      <svg viewBox="0 0 220 270" aria-label="充电桩静态示意图"><rect x="53" y="22" width="108" height="166" rx="25" fill="var(--surface)" stroke="currentColor" stroke-width="2"/><rect x="64" y="33" width="86" height="140" rx="18" fill="var(--ink)"/><path d="M107 167c-4 48 75 31 65 81" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><rect x="161" y="218" width="24" height="43" rx="8" fill="var(--surface)" stroke="currentColor" stroke-width="2"/><path d="m112 64-18 37h17l-7 31 23-42h-17l9-26Z" fill="var(--energy)"/></svg>
      <p>当前设备以静态模式展示，数据与控制仍可正常使用。</p>
    </div>
    <div v-if="ready && !failed" class="scene-toolbar">
      <span>360° 拖动查看</span>
      <button :aria-label="userPaused ? '继续充电动画' : '暂停充电动画'" @click="userPaused = !userPaused"><component :is="userPaused ? Play : Pause" :size="14" /></button>
      <button aria-label="复位充电桩视角" @click="scene?.resetView()"><RotateCcw :size="14" /></button>
    </div>
  </section>
</template>

<style scoped>
.charger-scene { position: relative; height: 340px; margin: 0 -20px; overflow: hidden; background: radial-gradient(ellipse at 50% 65%, var(--scene-glow), transparent 66%); }
.scene-aura { position: absolute; left: 50%; bottom: 36px; width: 250px; height: 44px; transform: translateX(-50%); border-radius: 50%; background: var(--scene-glow); filter: blur(24px); opacity: .5; }
.charging .scene-aura { opacity: 1; }
.scene-canvas { position: absolute; inset: 0; touch-action: none; }
.scene-canvas :deep(canvas) { display: block; width: 100%; height: 100%; }
.live-badge { position: absolute; top: 12px; right: 20px; display: flex; align-items: center; gap: 5px; padding: 6px 9px; border: 1px solid var(--line); border-radius: 8px; color: var(--ink-soft); background: color-mix(in srgb, var(--bg) 75%, transparent); backdrop-filter: blur(8px); font-size: 8px; letter-spacing: 1px; }
.scene-loading { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 12px; color: var(--ink-faint); font-size: 10px; }
.scene-loading span { width: 28px; height: 28px; border: 1.5px solid var(--line); border-top-color: var(--energy); border-radius: 50%; animation: loading-spin 1s linear infinite; }
.scene-fallback { position: absolute; inset: 16px 70px 30px; display: grid; place-items: center; color: var(--ink-soft); }
.scene-fallback svg { width: 100%; height: 240px; }
.scene-fallback p { color: var(--ink-faint); font-size: 9px; line-height: 1.5; text-align: center; }
.scene-toolbar { position: absolute; left: 20px; right: 20px; bottom: 8px; display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.scene-toolbar > span { margin-right: auto; color: var(--ink-faint); font-size: 9px; letter-spacing: .3px; }
.scene-toolbar button { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid var(--line); border-radius: 50%; color: var(--ink-soft); background: color-mix(in srgb, var(--surface) 75%, transparent); backdrop-filter: blur(10px); }
@keyframes loading-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .scene-loading span { animation: none; } }
</style>
