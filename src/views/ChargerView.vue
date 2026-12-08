<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Info, RefreshCw } from 'lucide-vue-next'
import ChargerScene from '../components/charger/ChargerScene.vue'
import LivePanel from '../components/charger/LivePanel.vue'
import ScheduleDialog from '../components/charger/ScheduleDialog.vue'
import StatsPanel from '../components/charger/StatsPanel.vue'
import DevicePanel from '../components/charger/DevicePanel.vue'
import DemoStateSwitch from '../components/charger/DemoStateSwitch.vue'
import { useCharger } from '../composables/useCharger.js'
import { showToast } from '../lib/toast.js'

const route = useRoute()
const router = useRouter()
const { state, startPolling, stopPolling, saveSchedule, refresh } = useCharger()
const scheduleOpen = ref(false)
const activeTab = computed(() => ['stats', 'device'].includes(route.query.tab) ? route.query.tab : 'live')
const status = computed(() => ({
  idle: { title: '等待连接', subtitle: '插入充电枪即可开始', class: 'idle' },
  connected: { title: '已连接，待充电', subtitle: '充电枪已就绪', class: 'connected' },
  charging: { title: '正在充电', subtitle: `${state.data?.tariff?.label || ''}时段 · 一切正常`, class: 'charging' },
  complete: { title: '充电已完成', subtitle: '已达到设定充电上限', class: 'complete' }
}[state.data?.state?.status || 'idle']))

onMounted(startPolling)
onUnmounted(stopPolling)
function setTab(tab) { router.replace({ query: tab === 'live' ? {} : { tab } }) }
async function handleSchedule(value) {
  try {
    await saveSchedule(value)
    scheduleOpen.value = false
    showToast(value.enabled ? `定时充电已保存 · ${value.startTime}` : '定时充电已关闭')
  } catch (error) { showToast(error.message) }
}
</script>

<template>
  <div class="page charger-page">
    <header class="charger-header">
      <button class="icon-button" aria-label="返回车辆主页" @click="router.push('/vehicle')"><ArrowLeft :size="20" /></button>
      <div class="charger-wordmark">JISHAN <span>ENERGY</span></div>
      <button class="icon-button" aria-label="查看设备信息" @click="setTab('device')"><Info :size="19" /></button>
    </header>

    <nav class="segmented charger-tabs" aria-label="充电桩功能">
      <button :class="{ active: activeTab === 'live' }" @click="setTab('live')">充电</button>
      <button :class="{ active: activeTab === 'stats' }" @click="setTab('stats')">统计</button>
      <button :class="{ active: activeTab === 'device' }" @click="setTab('device')">设备</button>
    </nav>

    <div v-if="state.loading" class="charger-loading"><div class="skeleton" style="height:70px"></div><div class="skeleton" style="height:340px;border-radius:28px"></div><div class="skeleton" style="height:190px"></div></div>
    <div v-else-if="!state.data" class="load-error card"><RefreshCw :size="26" /><h2>暂时无法连接充电桩</h2><p>{{ state.error }}</p><button class="primary-button" @click="refresh">重新连接</button></div>

    <template v-else>
      <section v-if="activeTab === 'live'" class="live-view">
        <div class="charger-intro">
          <div><p class="eyebrow">HOME CHARGING</p><h1>{{ status.title }}</h1><p class="charger-subtitle"><span class="status-dot" :class="status.class"></span>{{ status.subtitle }}</p></div>
          <div class="live-power"><strong>{{ state.data.state.power.toFixed(2) }}</strong><span>kW</span><small>实时功率</small></div>
        </div>
        <ChargerScene :data="state.data" />
        <DemoStateSwitch />
        <LivePanel :data="state.data" @schedule="scheduleOpen = true" />
      </section>
      <StatsPanel v-else-if="activeTab === 'stats'" />
      <DevicePanel v-else :device="state.data.device" />
      <p v-if="state.error && activeTab === 'live'" class="inline-error" role="alert">{{ state.error }}</p>
    </template>

    <ScheduleDialog :open="scheduleOpen" :schedule="state.data?.schedule" :busy="state.busy" @close="scheduleOpen = false" @save="handleSchedule" />
  </div>
</template>

<style scoped>
.charger-page { padding-bottom: calc(38px + env(safe-area-inset-bottom)); }
.charger-header { display: flex; align-items: center; justify-content: space-between; height: 64px; padding-top: env(safe-area-inset-top); }
.charger-header .icon-button { width: 38px; height: 38px; background: transparent; }
.charger-wordmark { font-size: 12px; font-weight: 650; letter-spacing: 2.5px; }
.charger-wordmark span { color: var(--ink-faint); font-weight: 400; }
.charger-tabs { margin-bottom: 20px; }
.charger-intro { display: flex; align-items: flex-end; justify-content: space-between; padding: 5px 1px 0; }
.charger-intro h1 { margin-top: 8px; font-size: 27px; line-height: 1.2; font-weight: 500; letter-spacing: -.7px; }
.charger-subtitle { margin-top: 9px; color: var(--ink-soft); font-size: 11px; }
.charger-subtitle .status-dot { margin-right: 5px; }
.status-dot.idle { background: var(--ink-faint); }
.status-dot.connected { background: var(--accent); }
.live-power { display: grid; grid-template-columns: auto auto; align-items: baseline; text-align: right; }
.live-power strong { font-size: 26px; font-weight: 400; letter-spacing: -1px; font-variant-numeric: tabular-nums; }
.live-power > span { margin-left: 4px; color: var(--ink-soft); font-size: 10px; }
.live-power small { grid-column: 1 / -1; margin-top: 2px; color: var(--ink-faint); font-size: 9px; }
.charger-loading { display: grid; gap: 18px; }
.load-error { display: grid; justify-items: center; gap: 14px; margin-top: 70px; padding: 38px 24px; text-align: center; }
.load-error h2 { font-size: 18px; }
.load-error p { color: var(--ink-soft); font-size: 12px; }
.inline-error { margin-top: 16px; padding: 12px; border-radius: 10px; color: var(--danger); background: color-mix(in srgb, var(--danger) 8%, transparent); font-size: 12px; text-align: center; }
</style>
