<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { CalendarDays, ChevronDown, CircleDollarSign, Clock3, Leaf, RefreshCw, TrendingDown, Zap } from 'lucide-vue-next'
import { chargerApi } from '../../lib/api.js'
import { duration, fullDate, money, shortDate, time } from '../../lib/format.js'

const range = ref('week')
const result = ref(null)
const loading = ref(true)
const error = ref('')
const expanded = ref(null)
const bars = computed(() => {
  if (!result.value) return []
  const records = [...result.value.records].reverse()
  const max = Math.max(...records.map((record) => record.energy), 1)
  const width = 328 / Math.max(records.length, 1)
  return records.map((record, index) => {
    const height = record.energy / max * 94
    return { id: record.id, x: 8 + index * width + width * .19, y: 114 - height, height, width: Math.min(18, width * .62), value: record.energy, label: shortDate(record.startedAt), showLabel: records.length <= 7 || index % 3 === 0 }
  })
})
async function load() {
  loading.value = true
  error.value = ''
  try { result.value = await chargerApi.history(range.value) }
  catch (reason) { error.value = reason.message }
  finally { loading.value = false }
}
watch(range, load)
onMounted(load)
</script>

<template>
  <section class="stats-view">
    <div class="stats-heading"><div><p class="eyebrow">ENERGY INSIGHTS</p><h1>充电统计</h1></div><span class="status-pill"><TrendingDown :size="12" style="margin-right:5px" /> 谷电更省</span></div>
    <div class="segmented stats-range"><button :class="{ active: range === 'week' }" @click="range = 'week'">近 7 天</button><button :class="{ active: range === 'month' }" @click="range = 'month'">近 30 天</button></div>

    <div v-if="loading" class="stats-loading"><div class="skeleton" style="height:160px"></div><div class="skeleton" style="height:230px"></div></div>
    <div v-else-if="error" class="stats-error card"><p>{{ error }}</p><button class="secondary-button" @click="load"><RefreshCw :size="14" /> 重试</button></div>
    <template v-else-if="result">
      <section class="stats-hero card">
        <div class="stats-hero-top"><div><span>{{ range === 'week' ? '本周' : '本月' }}充电量</span><strong>{{ result.summary.energy.toFixed(1) }} <small>kWh</small></strong><p><CalendarDays :size="12" /> 共 {{ result.summary.count }} 次充电</p></div><div class="stats-cost"><span>累计电费</span><strong>{{ money(result.summary.cost) }}</strong><small>节省 {{ money(result.summary.savings) }}</small></div></div>
        <svg class="history-chart" viewBox="0 0 344 151" role="img" aria-label="每次充电量柱状图">
          <line v-for="y in [20, 51, 82, 114]" :key="y" x1="8" :y1="y" x2="336" :y2="y" class="chart-grid" />
          <g v-for="bar in bars" :key="bar.id"><rect :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" rx="4" class="chart-bar"><title>{{ bar.label }} · {{ bar.value }} kWh</title></rect><text v-if="bar.showLabel" :x="bar.x + bar.width / 2" y="137" text-anchor="middle" class="chart-label">{{ bar.label }}</text></g>
        </svg>
      </section>

      <section class="insight-grid">
        <div class="insight-card card"><Zap :size="17" /><span>平均功率</span><strong>{{ result.summary.averagePower }} <small>kW</small></strong></div>
        <div class="insight-card card"><Leaf :size="17" /><span>减少碳排放</span><strong>{{ result.summary.carbonReduction }} <small>kg</small></strong></div>
      </section>

      <section class="valley-card card">
        <div class="valley-ring" :style="{ '--ratio': result.summary.valleyRatio }"><div><strong>{{ result.summary.valleyRatio }}</strong><span>%</span></div></div>
        <div><h2>谷电利用率</h2><p>{{ result.summary.valleyRatio >= 80 ? '优秀的充电习惯' : '试试定时谷电充电' }}</p><span>较全程峰电节省 {{ money(result.summary.savings) }}</span></div>
        <CircleDollarSign :size="25" class="valley-icon" />
      </section>

      <div class="section-heading"><h2>充电记录</h2><span>{{ result.records.length }} 条</span></div>
      <section v-if="result.records.length" class="history-list">
        <article v-for="record in result.records" :key="record.id" class="history-record card">
          <button class="record-summary" :aria-expanded="expanded === record.id" @click="expanded = expanded === record.id ? null : record.id">
            <div class="record-date"><strong>{{ shortDate(record.startedAt) }}</strong><span>{{ time(record.startedAt) }} – {{ time(record.endedAt) }}</span></div>
            <div class="record-energy"><strong>{{ record.energy.toFixed(1) }} kWh</strong><span>{{ money(record.cost) }}</span></div>
            <ChevronDown :size="15" :class="{ expanded: expanded === record.id }" />
          </button>
          <div v-if="expanded === record.id" class="record-detail">
            <div><span><Clock3 :size="11" /> 充电时长</span><strong>{{ duration(record.durationMinutes) }}</strong></div>
            <div><span>平均功率</span><strong>{{ record.averagePower }} kW</strong></div>
            <div><span>车辆电量</span><strong>{{ record.startSoc }}% → {{ record.endSoc }}%</strong></div>
            <div><span>谷电占比</span><strong>{{ Math.round(record.offPeakRatio * 100) }}%</strong></div>
            <p>{{ record.reason }} · {{ fullDate(record.startedAt) }}</p>
          </div>
        </article>
      </section>
      <div v-else class="empty-history card"><Zap :size="26" /><p>这个时间段还没有充电记录</p></div>
    </template>
  </section>
</template>

<style scoped>
.stats-heading { display: flex; align-items: flex-end; justify-content: space-between; padding: 5px 1px 18px; }
.stats-heading h1 { margin-top: 8px; font-size: 27px; font-weight: 500; letter-spacing: -.7px; }
.stats-heading .status-pill { color: var(--success); }
.stats-range { margin-bottom: 14px; }
.stats-loading { display: grid; gap: 14px; }
.stats-error { display: grid; justify-items: center; gap: 16px; padding: 30px; }
.stats-hero { padding: 20px 16px 12px; }
.stats-hero-top { display: flex; justify-content: space-between; }
.stats-hero-top span { color: var(--ink-soft); font-size: 10px; }
.stats-hero-top strong { display: block; margin-top: 7px; font-size: 28px; font-weight: 500; letter-spacing: -1px; }
.stats-hero-top small { color: var(--ink-soft); font-size: 10px; font-weight: 400; }
.stats-hero-top p { display: flex; align-items: center; gap: 5px; margin-top: 8px; color: var(--ink-faint); font-size: 9px; }
.stats-cost { text-align: right; }
.stats-cost strong { font-size: 21px; }
.stats-cost small { display: block; margin-top: 8px; color: var(--success); font-size: 9px; }
.history-chart { width: 100%; height: 155px; margin-top: 16px; overflow: visible; }
.chart-grid { stroke: var(--line); stroke-width: .7; }
.chart-bar { fill: var(--ink); opacity: .83; }
.chart-label { fill: var(--ink-faint); font-size: 7px; }
.insight-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 12px; }
.insight-card { display: grid; grid-template-columns: 1fr auto; gap: 8px; padding: 16px; }
.insight-card > svg { grid-column: 2; grid-row: 1 / 3; color: var(--ink-soft); }
.insight-card > span { color: var(--ink-soft); font-size: 9px; }
.insight-card strong { font-size: 20px; font-weight: 500; }
.insight-card small { color: var(--ink-soft); font-size: 9px; font-weight: 400; }
.valley-card { display: flex; align-items: center; gap: 16px; margin-top: 12px; padding: 18px; }
.valley-ring { display: grid; place-items: center; width: 72px; height: 72px; flex: 0 0 auto; border-radius: 50%; background: conic-gradient(var(--success) calc(var(--ratio) * 1%), var(--surface-soft) 0); }
.valley-ring::before { content: ""; grid-area: 1/1; width: 59px; height: 59px; border-radius: 50%; background: var(--surface); }
.valley-ring > div { z-index: 1; grid-area: 1/1; }
.valley-ring strong { font-size: 22px; font-weight: 500; }
.valley-ring span { font-size: 10px; }
.valley-card h2 { font-size: 14px; font-weight: 600; }
.valley-card p { margin-top: 5px; color: var(--ink-soft); font-size: 10px; }
.valley-card div > span { display: block; margin-top: 7px; color: var(--success); font-size: 9px; }
.valley-icon { margin-left: auto; color: var(--ink-faint); }
.history-list { display: grid; gap: 10px; }
.history-record { overflow: hidden; }
.record-summary { display: flex; align-items: center; width: 100%; padding: 16px; text-align: left; }
.record-date { flex: 1; }
.record-date strong, .record-energy strong { font-size: 13px; font-weight: 500; }
.record-date span, .record-energy span { display: block; margin-top: 5px; color: var(--ink-faint); font-size: 9px; }
.record-energy { margin-right: 14px; text-align: right; }
.record-energy span { color: var(--ink-soft); }
.record-summary > svg { color: var(--ink-faint); transition: transform .2s; }
.record-summary > svg.expanded { transform: rotate(180deg); }
.record-detail { padding: 0 16px 14px; border-top: 1px solid var(--line); }
.record-detail > div { display: flex; align-items: center; justify-content: space-between; padding-top: 11px; font-size: 10px; }
.record-detail span { display: flex; align-items: center; gap: 4px; color: var(--ink-soft); }
.record-detail strong { font-weight: 500; }
.record-detail p { margin-top: 13px; color: var(--ink-faint); font-size: 9px; }
.empty-history { display: grid; justify-items: center; gap: 12px; padding: 36px; color: var(--ink-faint); font-size: 11px; }
</style>
