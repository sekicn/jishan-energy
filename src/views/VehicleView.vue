<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight, ChevronRight, Fan, Lock, LockOpen, MapPin, Snowflake, Zap } from 'lucide-vue-next'
import CarScene from '../components/car/CarScene.vue'
import { useCharger } from '../composables/useCharger.js'
import { showToast } from '../lib/toast.js'

const router = useRouter()
const { state: chargerState, refresh } = useCharger()
const controls = reactive({ locked: true, climate: false, frunk: false, trunk: false })
const temperature = ref(22)
const chargerText = computed(() => {
  const status = chargerState.data?.state?.status
  return status === 'charging' ? '正在充电' : status === 'connected' ? '已插枪 · 待充电' : status === 'complete' ? '充电已完成' : '在线 · 未插枪'
})
const energyBars = [48, 63, 52, 76, 58, 68, 45]
const weekdays = ['一', '二', '三', '四', '五', '六', '日']

onMounted(() => refresh(true))
function toggle(key, label) {
  controls[key] = !controls[key]
  showToast(`${label}已${controls[key] ? (key === 'locked' ? '锁定' : '开启') : (key === 'locked' ? '解锁' : '关闭')}`)
}
</script>

<template>
  <div class="page vehicle-page">
    <header class="vehicle-header">
      <div class="wordmark">JISHAN</div>
      <button class="icon-button location-button" aria-label="车辆位置" @click="showToast('车辆停放于上海市徐汇区 · 家用车位')"><MapPin :size="18" /></button>
    </header>

    <section class="vehicle-summary">
      <h1>JISHAN S</h1>
      <p><span class="online-dot"></span>{{ controls.locked ? '已锁定' : '已解锁' }}<span class="summary-separator">·</span>386 km</p>
    </section>

    <CarScene v-bind="controls" />

    <section class="vehicle-battery" aria-label="车辆电量">
      <div class="battery-track"><span style="width:72%"></span></div>
      <div><strong>72%</strong><span>剩余电量</span></div>
    </section>

    <section class="vehicle-controls" aria-label="车辆控制">
      <button @click="toggle('locked', '车辆')"><component :is="controls.locked ? Lock : LockOpen" :size="22" :stroke-width="1.5" /><span>{{ controls.locked ? '锁定' : '解锁' }}</span></button>
      <button :class="{ enabled: controls.climate }" @click="toggle('climate', '空调')"><Fan :size="23" :stroke-width="1.5" :class="{ spinning: controls.climate }" /><span>{{ controls.climate ? `${temperature}°C` : '空调' }}</span></button>
      <button :class="{ enabled: controls.frunk }" @click="toggle('frunk', '前备箱')"><span class="trunk-icon front-trunk"></span><span>前备箱</span></button>
      <button :class="{ enabled: controls.trunk }" @click="toggle('trunk', '后备箱')"><span class="trunk-icon rear-trunk"></span><span>后备箱</span></button>
    </section>

    <section v-if="controls.climate" class="climate-panel card">
      <div><Snowflake :size="17" /><span>车内温度</span><strong>{{ temperature }}°C</strong></div>
      <input v-model.number="temperature" type="range" min="16" max="28" step="1" aria-label="车内温度" />
      <div class="climate-labels"><span>16°C</span><span>28°C</span></div>
    </section>

    <div class="section-heading"><h2>近期电耗</h2><span>近 7 天</span></div>
    <section class="energy-card card">
      <div class="energy-summary"><div><strong>14.2</strong><span>kWh/100km</span></div><span class="efficiency-tag">较上周 −3.4%</span></div>
      <div class="energy-chart" aria-label="近七天电耗柱状图">
        <div v-for="(bar, index) in energyBars" :key="index" class="energy-column"><span :style="{ height: `${bar}%` }"></span><small>{{ weekdays[index] }}</small></div>
      </div>
    </section>

    <div class="section-heading"><h2>家庭能源</h2><span>1 台设备</span></div>
    <button class="charger-entry card" @click="router.push('/charger')">
      <div class="charger-entry-top">
        <span class="charger-entry-icon"><Zap :size="23" :stroke-width="1.5" /></span>
        <div><h3>家用充电桩</h3><p><span class="status-dot" :class="{ charging: chargerState.data?.state?.status === 'charging' }"></span>{{ chargerText }}</p></div>
        <ChevronRight :size="18" class="muted" />
      </div>
      <div class="charger-entry-bottom">
        <div><span>实时功率</span><strong>{{ chargerState.data?.state?.status === 'charging' ? chargerState.data.state.power.toFixed(2) : '0.00' }} <small>kW</small></strong></div>
        <span class="enter-charger">进入 3D 充电空间 <ArrowRight :size="15" /></span>
      </div>
    </button>
    <p class="vehicle-footnote">数据更新于刚刚 · 演示车辆</p>
  </div>
</template>

<style scoped>
.vehicle-page { padding-top: 0; }
.vehicle-header { display: flex; align-items: center; justify-content: space-between; height: 64px; padding-top: env(safe-area-inset-top); }
.wordmark { font-size: 16px; font-weight: 600; letter-spacing: 5px; }
.location-button { width: 38px; height: 38px; background: transparent; }
.vehicle-summary { text-align: center; }
.vehicle-summary h1 { font-size: 27px; font-weight: 500; letter-spacing: -.6px; }
.vehicle-summary p { display: flex; align-items: center; justify-content: center; margin-top: 9px; color: var(--ink-soft); font-size: 12px; }
.online-dot { width: 5px; height: 5px; margin-right: 6px; border-radius: 50%; background: var(--success); }
.summary-separator { margin: 0 7px; }
.vehicle-battery { display: flex; align-items: center; gap: 14px; margin: -6px 16px 0; }
.battery-track { position: relative; flex: 1; height: 5px; overflow: hidden; border-radius: 4px; background: var(--surface-soft); }
.battery-track span { display: block; height: 100%; border-radius: inherit; background: var(--ink); }
.vehicle-battery > div:last-child { display: flex; align-items: baseline; gap: 5px; }
.vehicle-battery strong { font-size: 13px; font-weight: 600; }
.vehicle-battery div > span { color: var(--ink-soft); font-size: 9px; }
.vehicle-controls { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 24px 0 0; }
.vehicle-controls button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; height: 72px; border-radius: 16px; color: var(--ink); background: var(--surface-soft); transition: background .2s, color .2s, transform .15s; }
.vehicle-controls button:active { transform: scale(.95); }
.vehicle-controls button.enabled { color: var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--surface)); }
.vehicle-controls button > span:last-child { font-size: 10px; }
.trunk-icon { position: relative; display: block; width: 29px; height: 17px; border: 1.5px solid currentColor; border-top: 0; border-radius: 3px 3px 7px 7px; }
.trunk-icon::before { content: ""; position: absolute; left: 3px; right: 3px; top: -4px; height: 5px; border-top: 1.5px solid currentColor; border-radius: 50%; }
.rear-trunk { transform: rotate(180deg); }
.spinning { animation: fan-spin 3s linear infinite; }
.climate-panel { margin-top: 14px; padding: 16px; }
.climate-panel > div:first-child { display: flex; align-items: center; gap: 8px; margin-bottom: 15px; font-size: 12px; }
.climate-panel strong { margin-left: auto; font-size: 16px; }
.climate-labels { display: flex; justify-content: space-between; margin-top: 8px; color: var(--ink-faint); font-size: 9px; }
.energy-card { padding: 20px 18px 15px; }
.energy-summary { display: flex; align-items: flex-start; justify-content: space-between; }
.energy-summary strong { font-size: 28px; font-weight: 500; letter-spacing: -1px; }
.energy-summary div > span { margin-left: 6px; color: var(--ink-soft); font-size: 10px; }
.efficiency-tag { padding: 5px 8px; border-radius: 8px; color: var(--success); background: color-mix(in srgb, var(--success) 9%, transparent); font-size: 9px; }
.energy-chart { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; height: 90px; margin-top: 20px; }
.energy-column { display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 8px; }
.energy-column > span { width: 100%; max-width: 18px; border-radius: 4px 4px 2px 2px; background: var(--line-strong); }
.energy-column:nth-child(6) > span { background: var(--accent); }
.energy-column small { color: var(--ink-faint); font-size: 9px; }
.charger-entry { display: block; width: 100%; padding: 18px; text-align: left; transition: transform .18s, border-color .18s; }
.charger-entry:active { transform: scale(.985); border-color: var(--line-strong); }
.charger-entry-top { display: flex; align-items: center; gap: 13px; }
.charger-entry-icon { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px; color: var(--surface); background: var(--ink); }
.charger-entry-top > div { flex: 1; }
.charger-entry h3 { font-size: 15px; font-weight: 600; }
.charger-entry p { margin-top: 5px; color: var(--ink-soft); font-size: 10px; }
.charger-entry-bottom { display: flex; align-items: flex-end; justify-content: space-between; margin-top: 18px; padding-top: 15px; border-top: 1px solid var(--line); }
.charger-entry-bottom div > span { display: block; color: var(--ink-faint); font-size: 9px; }
.charger-entry-bottom strong { display: block; margin-top: 4px; font-size: 21px; font-weight: 500; }
.charger-entry-bottom small { color: var(--ink-soft); font-size: 10px; font-weight: 400; }
.enter-charger { display: flex; align-items: center; gap: 5px; color: var(--accent); font-size: 10px; }
.vehicle-footnote { margin-top: 22px; color: var(--ink-faint); font-size: 9px; text-align: center; }
@keyframes fan-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinning { animation: none; } }
</style>
