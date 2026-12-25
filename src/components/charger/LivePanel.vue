<script setup>
import { computed, ref, watch } from 'vue'
import { CalendarClock, ChevronRight, CircleGauge, Clock3, Coins, Leaf, ShieldCheck, Zap } from 'lucide-vue-next'
import { duration, money, remainingTime } from '../../lib/format.js'
import { useCharger } from '../../composables/useCharger.js'
import { showToast } from '../../lib/toast.js'

const props = defineProps({ data: { type: Object, required: true } })
defineEmits(['schedule'])
const { state, control, setLimit } = useCharger()
const localLimit = ref(props.data.state.limit)
watch(() => props.data.state.limit, (value) => { localLimit.value = value })
const charging = computed(() => props.data.state.status === 'charging')
const reachedLimit = computed(() => props.data.state.soc >= props.data.state.limit)
const unavailable = computed(() => !charging.value && (props.data.state.status === 'idle' || reachedLimit.value))
const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const scheduleText = computed(() => {
  const schedule = props.data.schedule
  if (!schedule.enabled) return '未启用'
  const repeat = schedule.weekdays.length === 7 ? '每天' : schedule.weekdays.map((day) => weekdays[day]).join('、')
  return `${schedule.startTime} · ${repeat}`
})

async function toggleCharging() {
  const action = charging.value ? 'stop' : 'start'
  try {
    await control(action)
    showToast(action === 'stop' ? '充电已停止' : '充电已开始')
  } catch (error) { showToast(error.message) }
}
async function updateLimit() {
  try { await setLimit(localLimit.value); showToast(`充电上限已设为 ${localLimit.value}%`) }
  catch (error) { showToast(error.message); localLimit.value = props.data.state.limit }
}
</script>

<template>
  <section class="charge-overview card">
    <div class="charge-overview-top">
      <div class="soc-ring" :style="{ '--soc': data.state.soc }"><div><strong>{{ Math.round(data.state.soc) }}</strong><span>%</span><small>车辆电量</small></div></div>
      <div class="session-primary">
        <span class="metric-label">本次已充电</span>
        <div class="session-energy">{{ data.session.energy.toFixed(2) }} <small>kWh</small></div>
        <p><Clock3 :size="12" />{{ duration(data.session.elapsedMinutes) }}</p>
        <span class="session-saving"><Leaf :size="11" /> 已节省 {{ money(data.session.savings) }}</span>
      </div>
    </div>
    <div class="session-grid">
      <div><span>实时电流</span><strong>{{ data.state.current.toFixed(1) }} <small>A</small></strong></div>
      <div><span>电压</span><strong>{{ data.state.voltage.toFixed(1) }} <small>V</small></strong></div>
      <div><span>增加续航</span><strong>{{ data.session.rangeAdded }} <small>km</small></strong></div>
      <div><span>预计剩余</span><strong class="remaining-value">{{ charging ? remainingTime(data.session.remainingHours) : '—' }}</strong></div>
    </div>
    <div class="temperature-row"><ShieldCheck :size="13" /><span>设备温度 {{ data.state.temperature.toFixed(1) }}°C</span><span>电气状态正常</span></div>
  </section>

  <section class="cost-card card">
    <div class="card-title-row"><div><Coins :size="17" /><h2>本次电费</h2></div><span class="tariff-badge" :class="data.tariff.type">{{ data.tariff.label }} · ¥{{ data.tariff.price.toFixed(2) }}/度</span></div>
    <div class="cost-values"><div><strong>{{ money(data.session.cost) }}</strong><span>已产生费用</span></div><div><strong>{{ money(data.session.estimatedTotalCost) }}</strong><span>预计总费用</span></div></div>
    <div class="tariff-timeline" aria-label="24 小时峰平谷电价分布">
      <span v-for="period in data.tariff.periods" :key="period.start" :class="period.type" :style="{ flex: period.end - period.start }" :title="`${period.start}:00–${period.end}:00 ${period.label} ¥${period.price}`"></span>
    </div>
    <div class="tariff-axis"><span>00:00</span><span>07:00</span><span>15:00</span><span>21:00</span><span>24:00</span></div>
    <div class="next-valley"><Zap :size="12" /><span>下一谷电时段</span><strong>{{ data.tariff.nextValley }}</strong></div>
  </section>

  <section class="limit-card card">
    <div class="card-title-row"><div><CircleGauge :size="17" /><h2>充电上限</h2></div><strong class="limit-value">{{ localLimit }}%</strong></div>
    <input v-model.number="localLimit" type="range" min="50" max="100" step="5" aria-label="充电上限百分比" :disabled="state.busy" @change="updateLimit" />
    <div class="range-labels"><span>50%</span><span>日常 80%</span><span>长途 100%</span></div>
  </section>

  <button class="schedule-card card" @click="$emit('schedule')">
    <span class="schedule-icon"><CalendarClock :size="21" /></span>
    <span class="schedule-main"><strong>定时充电</strong><span>{{ scheduleText }}</span><small v-if="data.schedule.enabled">{{ data.schedule.offPeakOnly ? '仅低谷充电' : '按设定时间充电' }} · 目标 {{ data.schedule.targetSoc }}%</small></span>
    <span class="schedule-state">{{ data.schedule.enabled ? '已启用' : '已关闭' }}</span><ChevronRight :size="17" class="muted" />
  </button>

  <button class="primary-button full-button charge-action" :class="{ stop: charging }" :disabled="state.busy || unavailable" @click="toggleCharging">
    <Zap :size="17" />{{ state.busy ? '正在同步设备…' : charging ? '停止充电' : unavailable ? (data.state.status === 'idle' ? '请先插入充电枪' : '已达到充电上限') : '开始充电' }}
  </button>
  <p class="control-note">操作通过本地 Mock API 完成，不会控制真实设备</p>
</template>

<style scoped>
.card { padding: 18px; }
.charge-overview-top { display: flex; align-items: center; gap: 24px; }
.soc-ring { display: grid; place-items: center; width: 108px; height: 108px; flex: 0 0 auto; border-radius: 50%; background: conic-gradient(var(--energy) calc(var(--soc) * 1%), var(--surface-soft) 0); }
.soc-ring::before { content: ""; grid-area: 1/1; width: 92px; height: 92px; border-radius: 50%; background: var(--surface); }
.soc-ring > div { z-index: 1; grid-area: 1/1; text-align: center; }
.soc-ring strong { font-size: 30px; font-weight: 500; letter-spacing: -1px; }
.soc-ring > div > span { font-size: 14px; }
.soc-ring small { display: block; margin-top: 1px; color: var(--ink-faint); font-size: 8px; }
.session-primary { flex: 1; }
.session-energy { margin-top: 5px; font-size: 27px; font-weight: 500; letter-spacing: -.8px; }
.session-energy small { color: var(--ink-soft); font-size: 11px; font-weight: 400; }
.session-primary p { display: flex; align-items: center; gap: 5px; margin-top: 7px; color: var(--ink-soft); font-size: 10px; }
.session-saving { display: inline-flex; align-items: center; gap: 4px; margin-top: 10px; color: var(--success); font-size: 9px; }
.session-grid { display: grid; grid-template-columns: repeat(4, 1fr); margin-top: 20px; padding-top: 17px; border-top: 1px solid var(--line); }
.session-grid > div { padding-left: 12px; border-left: 1px solid var(--line); }
.session-grid > div:first-child { padding-left: 0; border-left: 0; }
.session-grid span { display: block; color: var(--ink-faint); font-size: 8px; white-space: nowrap; }
.session-grid strong { display: block; margin-top: 6px; font-size: 15px; font-weight: 500; white-space: nowrap; }
.session-grid small { color: var(--ink-soft); font-size: 8px; font-weight: 400; }
.session-grid .remaining-value { font-size: 10px; line-height: 20px; white-space: normal; }
.temperature-row { display: flex; align-items: center; gap: 5px; margin: 17px -18px -18px; padding: 10px 18px; border-top: 1px solid var(--line); color: var(--ink-soft); background: var(--surface-soft); border-radius: 0 0 var(--radius) var(--radius); font-size: 9px; }
.temperature-row span:last-child { margin-left: auto; color: var(--success); }
.cost-card, .limit-card, .schedule-card { margin-top: 14px; }
.card-title-row { display: flex; align-items: center; justify-content: space-between; }
.card-title-row > div { display: flex; align-items: center; gap: 8px; }
.card-title-row h2 { font-size: 14px; font-weight: 600; }
.tariff-badge { padding: 5px 8px; border-radius: 7px; font-size: 9px; }
.tariff-badge.valley { color: var(--success); background: color-mix(in srgb, var(--success) 9%, transparent); }
.tariff-badge.flat { color: var(--warning); background: color-mix(in srgb, var(--warning) 9%, transparent); }
.tariff-badge.peak { color: var(--danger); background: color-mix(in srgb, var(--danger) 9%, transparent); }
.cost-values { display: grid; grid-template-columns: 1fr 1fr; margin-top: 22px; }
.cost-values > div:last-child { padding-left: 20px; border-left: 1px solid var(--line); }
.cost-values strong { display: block; font-size: 24px; font-weight: 500; letter-spacing: -.7px; }
.cost-values span { display: block; margin-top: 5px; color: var(--ink-faint); font-size: 9px; }
.tariff-timeline { display: flex; gap: 2px; height: 7px; margin-top: 22px; overflow: hidden; border-radius: 5px; }
.tariff-timeline span.valley { background: var(--success); }
.tariff-timeline span.flat { background: var(--warning); }
.tariff-timeline span.peak { background: var(--danger); }
.tariff-axis { display: flex; justify-content: space-between; margin-top: 7px; color: var(--ink-faint); font-size: 7px; }
.next-valley { display: flex; align-items: center; gap: 6px; margin-top: 14px; color: var(--ink-soft); font-size: 9px; }
.next-valley strong { margin-left: auto; color: var(--ink); font-weight: 500; }
.limit-value { font-size: 23px; font-weight: 500; }
.limit-card input { margin-top: 22px; }
.range-labels { display: flex; justify-content: space-between; margin-top: 10px; color: var(--ink-faint); font-size: 8px; }
.schedule-card { display: flex; align-items: center; width: 100%; gap: 12px; text-align: left; }
.schedule-icon { display: grid; place-items: center; width: 42px; height: 42px; flex: 0 0 auto; border-radius: 13px; background: var(--surface-soft); }
.schedule-main { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.schedule-main strong { font-size: 13px; font-weight: 600; }
.schedule-main > span { margin-top: 4px; overflow: hidden; color: var(--ink-soft); font-size: 9px; text-overflow: ellipsis; white-space: nowrap; }
.schedule-main small { margin-top: 4px; color: var(--ink-faint); font-size: 8px; }
.schedule-state { color: var(--success); font-size: 9px; }
.charge-action { margin-top: 18px; }
.control-note { margin-top: 10px; color: var(--ink-faint); font-size: 8px; text-align: center; }
</style>
