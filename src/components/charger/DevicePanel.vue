<script setup>
import { computed, ref } from 'vue'
import { BadgeCheck, CalendarCheck, Check, Clipboard, Cpu, MapPin, RefreshCw, Router, ShieldCheck, Wrench } from 'lucide-vue-next'
import { fullDate } from '../../lib/format.js'
import { showToast } from '../../lib/toast.js'

const props = defineProps({ device: { type: Object, required: true } })
const checking = ref(false)
const checkComplete = ref(false)
const installedDuration = computed(() => {
  const days = Math.max(0, Math.floor((Date.now() - new Date(props.device.installedAt)) / 86400000))
  return `已稳定运行 ${Math.floor(days / 365)} 年 ${Math.floor(days % 365 / 30)} 个月`
})
async function copySerial() {
  try { await navigator.clipboard.writeText(props.device.serialNumber); showToast('设备序列号已复制') }
  catch { showToast(`序列号：${props.device.serialNumber}`) }
}
function selfCheck() {
  checking.value = true
  checkComplete.value = false
  setTimeout(() => {
    checking.value = false
    checkComplete.value = true
    showToast('自检完成：所有电气安全项目均正常')
  }, 600)
}
</script>

<template>
  <section class="device-view">
    <div class="device-heading"><p class="eyebrow">DEVICE PROFILE</p><h1>设备档案</h1><p>每一处细节，都清晰可控</p></div>

    <section class="device-identity card">
      <div class="device-visual"><div class="mini-charger"><span></span><i>J</i></div><div class="device-shadow"></div></div>
      <div class="device-identity-copy"><span class="status-pill"><span class="status-dot"></span>在线</span><h2>{{ device.model }}</h2><p>{{ device.ratedPower }} kW · 单相交流充电</p></div>
    </section>

    <section class="location-card card">
      <div class="location-map"><span class="road road-one"></span><span class="road road-two"></span><span class="road road-three"></span><span class="map-pin"><MapPin :size="19" /></span><small>B2</small></div>
      <div class="location-copy"><span>安装位置</span><h2>{{ device.address }}</h2><p>{{ device.locationDetail }}</p></div>
    </section>

    <div class="section-heading"><h2>设备信息</h2><span>Gen 3</span></div>
    <section class="list-card">
      <div class="list-row"><span class="list-row-icon"><CalendarCheck :size="17" /></span><div class="list-row-main"><div class="list-row-title">安装时间</div><div class="list-row-subtitle">{{ installedDuration }}</div></div><span class="list-row-value">{{ fullDate(device.installedAt) }}</span></div>
      <button class="list-row device-row" @click="copySerial"><span class="list-row-icon"><Clipboard :size="17" /></span><div class="list-row-main"><div class="list-row-title">设备序列号</div><div class="list-row-subtitle">{{ device.serialNumber }}</div></div><span class="list-row-value">复制</span></button>
      <div class="list-row"><span class="list-row-icon"><Cpu :size="17" /></span><div class="list-row-main"><div class="list-row-title">固件版本</div><div class="list-row-subtitle">已是最新版本</div></div><span class="list-row-value">{{ device.firmware }}</span></div>
      <div class="list-row"><span class="list-row-icon"><Router :size="17" /></span><div class="list-row-main"><div class="list-row-title">网络连接</div><div class="list-row-subtitle">远程管理已启用</div></div><span class="list-row-value">极佳</span></div>
    </section>

    <div class="section-heading"><h2>安全自检</h2><span class="safe-label"><ShieldCheck :size="12" /> {{ checkComplete ? '刚刚完成 · 全部正常' : '全部正常' }}</span></div>
    <section class="safety-card card">
      <div v-for="item in device.safety" :key="item.label" class="safety-item"><span><Check :size="12" />{{ item.label }}</span><strong>{{ item.value }}</strong></div>
      <button class="secondary-button full-button self-check" :disabled="checking" @click="selfCheck"><RefreshCw :size="14" :class="{ rotating: checking }" />{{ checking ? '正在自检…' : checkComplete ? '自检完成 · 再次检查' : '重新自检' }}</button>
    </section>

    <div class="section-heading"><h2>安装与服务</h2></div>
    <section class="list-card">
      <div class="list-row"><span class="list-row-icon"><Wrench :size="17" /></span><div class="list-row-main"><div class="list-row-title">安装服务商</div><div class="list-row-subtitle">{{ device.installer }}</div></div></div>
      <div class="list-row"><span class="list-row-icon"><BadgeCheck :size="17" /></span><div class="list-row-main"><div class="list-row-title">质保有效期</div><div class="list-row-subtitle">整机质保与远程诊断</div></div><span class="list-row-value">{{ fullDate(device.warrantyUntil) }}</span></div>
      <div class="list-row"><span class="list-row-icon"><ShieldCheck :size="17" /></span><div class="list-row-main"><div class="list-row-title">最近维护</div><div class="list-row-subtitle">电气检测与固件升级</div></div><span class="list-row-value">{{ fullDate(device.lastService) }}</span></div>
    </section>
    <p class="device-note">设备档案与位置均为演示数据。安装和维护信息以真实设备凭证为准。</p>
  </section>
</template>

<style scoped>
.device-heading { padding: 5px 1px 20px; }
.device-heading h1 { margin-top: 8px; font-size: 27px; font-weight: 500; letter-spacing: -.7px; }
.device-heading > p:last-child { margin-top: 9px; color: var(--ink-soft); font-size: 11px; }
.device-identity { display: flex; align-items: center; gap: 22px; padding: 24px 20px; overflow: hidden; }
.device-visual { position: relative; width: 72px; height: 112px; flex: 0 0 auto; }
.mini-charger { position: absolute; left: 10px; top: 0; width: 52px; height: 88px; padding: 5px; border-radius: 13px; background: light-dark(#d9dcdf, #626970); box-shadow: 4px 8px 16px rgba(0,0,0,.15); }
.mini-charger > span { display: block; width: 100%; height: 76px; border: 1px solid var(--success); border-radius: 10px; background: #11161a; box-shadow: inset 0 0 10px rgba(90,220,175,.13); }
.mini-charger i { position: absolute; top: 29px; left: 0; right: 0; color: #d5e1dc; font-size: 20px; font-style: normal; text-align: center; }
.device-shadow { position: absolute; left: 0; right: 0; bottom: 5px; height: 12px; border-radius: 50%; background: rgba(0,0,0,.15); filter: blur(6px); }
.device-identity-copy { min-width: 0; }
.device-identity-copy h2 { margin-top: 12px; font-size: 16px; line-height: 1.4; font-weight: 600; }
.device-identity-copy p { margin-top: 7px; color: var(--ink-soft); font-size: 10px; }
.location-card { margin-top: 14px; overflow: hidden; }
.location-map { position: relative; height: 112px; overflow: hidden; background: light-dark(#e4e5e1, #1b2022); }
.location-map::before { content: ""; position: absolute; inset: 0; opacity: .25; background-image: linear-gradient(var(--line-strong) 1px, transparent 1px), linear-gradient(90deg, var(--line-strong) 1px, transparent 1px); background-size: 26px 26px; transform: rotate(-12deg) scale(1.3); }
.road { position: absolute; height: 12px; background: var(--surface); border: 1px solid var(--line); transform: rotate(-20deg); }
.road-one { width: 420px; left: -20px; top: 52px; }
.road-two { width: 250px; left: 110px; top: 30px; transform: rotate(62deg); }
.road-three { width: 190px; left: -25px; top: 16px; transform: rotate(48deg); }
.map-pin { position: absolute; left: 53%; top: 28px; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50% 50% 50% 8px; color: white; background: var(--accent); transform: rotate(-45deg); box-shadow: 0 4px 12px rgba(40,80,170,.25); }
.map-pin svg { transform: rotate(45deg); }
.location-map small { position: absolute; left: 20px; bottom: 12px; color: var(--ink-faint); font-size: 9px; letter-spacing: 1px; }
.location-copy { padding: 16px 18px 18px; }
.location-copy > span { color: var(--ink-faint); font-size: 9px; }
.location-copy h2 { margin-top: 6px; font-size: 13px; font-weight: 500; }
.location-copy p { margin-top: 6px; color: var(--ink-soft); font-size: 10px; }
.device-row { width: 100%; text-align: left; }
.device-row .list-row-value { color: var(--accent); }
.safe-label { display: flex; align-items: center; gap: 4px; color: var(--success) !important; }
.safety-card { padding: 8px 16px 16px; }
.safety-item { display: flex; align-items: center; justify-content: space-between; min-height: 45px; border-bottom: 1px solid var(--line); font-size: 11px; }
.safety-item > span { display: flex; align-items: center; gap: 7px; color: var(--ink-soft); }
.safety-item svg { color: var(--success); }
.safety-item strong { font-weight: 500; }
.self-check { margin-top: 14px; min-height: 42px; font-size: 11px; }
.rotating { animation: rotate .9s linear infinite; }
.device-note { margin-top: 24px; color: var(--ink-faint); font-size: 9px; line-height: 1.7; text-align: center; }
@keyframes rotate { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .rotating { animation: none; } }
</style>
