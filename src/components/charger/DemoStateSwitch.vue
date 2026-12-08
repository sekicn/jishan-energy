<script setup>
import { Cable, CircleCheck, PlugZap, Zap } from 'lucide-vue-next'
import { useCharger } from '../../composables/useCharger.js'
import { showToast } from '../../lib/toast.js'

const { state, setDemoState } = useCharger()
const states = [
  { value: 'unplugged', label: '未插枪', icon: Cable },
  { value: 'connected', label: '已插枪', icon: PlugZap },
  { value: 'charging', label: '充电中', icon: Zap },
  { value: 'complete', label: '已完成', icon: CircleCheck }
]
async function change(value) {
  if (value === state.data?.state?.status || (value === 'unplugged' && state.data?.state?.status === 'idle')) return
  try {
    await setDemoState(value)
    showToast(`已切换至「${states.find((item) => item.value === value).label}」场景`)
  } catch (error) { showToast(error.message) }
}
</script>

<template>
  <section class="demo-state" aria-label="演示场景切换">
    <div class="demo-state-label"><span>场景演示</span><small>MOCK DEVICE</small></div>
    <div class="demo-state-options">
      <button v-for="item in states" :key="item.value" :disabled="state.busy" :class="{ active: state.data?.state?.status === item.value || (item.value === 'unplugged' && state.data?.state?.status === 'idle') }" :aria-pressed="state.data?.state?.status === item.value || (item.value === 'unplugged' && state.data?.state?.status === 'idle')" @click="change(item.value)">
        <component :is="item.icon" :size="14" :stroke-width="1.7" /><span>{{ item.label }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.demo-state { margin: 5px 0 18px; padding: 12px; border: 1px dashed var(--line-strong); border-radius: 14px; }
.demo-state-label { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.demo-state-label span { color: var(--ink-soft); font-size: 10px; font-weight: 500; }
.demo-state-label small { color: var(--ink-faint); font-size: 7px; letter-spacing: 1.2px; }
.demo-state-options { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
.demo-state-options button { display: flex; align-items: center; justify-content: center; gap: 4px; min-height: 34px; padding: 0 3px; border-radius: 8px; color: var(--ink-soft); background: var(--surface-soft); font-size: 9px; transition: color .18s, background .18s; }
.demo-state-options button.active { color: var(--surface); background: var(--ink); }
</style>
