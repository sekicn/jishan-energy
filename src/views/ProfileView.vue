<script setup>
import { ref } from 'vue'
import { Bell, CarFront, ChevronRight, CircleHelp, HousePlug, Moon, ShieldCheck, Sun, SunMoon } from 'lucide-vue-next'
import { useTheme } from '../composables/useTheme.js'
import { showToast } from '../lib/toast.js'

const { preference } = useTheme()
const notifications = ref(true)
const themes = [
  { value: 'light', label: '浅色', icon: Sun },
  { value: 'dark', label: '深色', icon: Moon },
  { value: 'system', label: '自动', icon: SunMoon }
]
function help() { showToast('演示帮助：从车辆主页进入 3D 充电桩') }
</script>

<template>
  <div class="page profile-page">
    <header class="page-header"><div><p class="eyebrow">PERSONAL SPACE</p><h1 class="page-title">我的</h1></div></header>

    <section class="profile-identity">
      <div class="avatar">J</div>
      <div><h2>JISHAN 车主</h2><p>智能能源体验账户</p></div>
      <span class="demo-badge">DEMO</span>
    </section>

    <div class="section-heading"><h2>我的设备</h2><span>2 台在线</span></div>
    <div class="list-card">
      <router-link to="/vehicle" class="list-row">
        <span class="list-row-icon"><CarFront :size="19" /></span>
        <div class="list-row-main"><div class="list-row-title">JISHAN S</div><div class="list-row-subtitle">车辆在线 · 续航 386 km</div></div>
        <ChevronRight :size="17" class="muted" />
      </router-link>
      <router-link to="/charger" class="list-row">
        <span class="list-row-icon"><HousePlug :size="19" /></span>
        <div class="list-row-main"><div class="list-row-title">家用充电桩</div><div class="list-row-subtitle">Wall Connector · 已联网</div></div>
        <ChevronRight :size="17" class="muted" />
      </router-link>
    </div>

    <div class="section-heading"><h2>外观</h2><span>3D 场景同步切换</span></div>
    <section class="appearance-card card">
      <div class="segmented" aria-label="外观主题">
        <button v-for="theme in themes" :key="theme.value" :class="{ active: preference === theme.value }" :aria-pressed="preference === theme.value" @click="preference = theme.value">
          <component :is="theme.icon" :size="15" style="display:inline-block;vertical-align:-3px;margin-right:5px" />{{ theme.label }}
        </button>
      </div>
      <div class="theme-preview" :class="preference">
        <div class="preview-light"><Sun :size="18" /><span>纯粹明亮</span></div>
        <div class="preview-dark"><Moon :size="18" /><span>沉浸深色</span></div>
      </div>
    </section>

    <div class="section-heading"><h2>偏好与支持</h2></div>
    <div class="list-card">
      <div class="list-row">
        <span class="list-row-icon"><Bell :size="18" /></span>
        <div class="list-row-main"><div class="list-row-title">充电通知</div><div class="list-row-subtitle">开始、完成与异常提醒</div></div>
        <label class="switch-control"><input v-model="notifications" type="checkbox" role="switch" aria-label="充电通知" @change="showToast(notifications ? '充电通知已开启' : '充电通知已关闭')" /><span class="switch-track"></span></label>
      </div>
      <router-link to="/charger?tab=device" class="list-row">
        <span class="list-row-icon"><ShieldCheck :size="18" /></span>
        <div class="list-row-main"><div class="list-row-title">设备与安全</div><div class="list-row-subtitle">固件、质保与电气自检</div></div>
        <ChevronRight :size="17" class="muted" />
      </router-link>
      <button class="list-row help-row" @click="help">
        <span class="list-row-icon"><CircleHelp :size="18" /></span>
        <div class="list-row-main"><div class="list-row-title">演示指南</div><div class="list-row-subtitle">了解项目亮点与操作方式</div></div>
        <ChevronRight :size="17" class="muted" />
      </button>
    </div>
    <p class="demo-note">JISHAN Energy 是原创面试演示项目。车辆、充电桩与费用均为模拟数据，不连接真实设备。</p>
  </div>
</template>

<style scoped>
.profile-page { padding-top: 4px; }
.profile-identity { display: flex; align-items: center; gap: 14px; padding: 20px 2px 8px; }
.avatar { display: grid; place-items: center; width: 54px; height: 54px; border-radius: 50%; color: var(--surface); background: var(--ink); font-size: 23px; font-weight: 400; }
.profile-identity h2 { font-size: 17px; font-weight: 600; }
.profile-identity p { margin-top: 5px; color: var(--ink-soft); font-size: 12px; }
.demo-badge { margin-left: auto; padding: 4px 7px; border: 1px solid var(--line-strong); border-radius: 5px; color: var(--ink-soft); font-size: 8px; letter-spacing: 1px; }
.appearance-card { padding: 12px; }
.theme-preview { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
.theme-preview > div { display: flex; align-items: center; justify-content: center; gap: 8px; height: 76px; border: 1px solid var(--line); border-radius: 12px; font-size: 11px; }
.preview-light { color: #363a40; background: #f3f3f1; }
.preview-dark { color: #e9eaec; background: #131518; }
.help-row { width: 100%; text-align: left; }
.demo-note { padding: 26px 16px 0; color: var(--ink-faint); font-size: 10px; line-height: 1.7; text-align: center; }
</style>
