<script setup>
import { ArrowUpRight, BatteryCharging, HousePlug, Leaf, Radio } from 'lucide-vue-next'
</script>

<template>
  <div class="page discover-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">JISHAN JOURNAL</p>
        <h1 class="page-title">探索</h1>
      </div>
      <span class="status-pill"><Radio :size="13" style="margin-right:5px" /> 灵感常在</span>
    </header>

    <section class="feature-story">
      <div class="story-orbit orbit-one"></div>
      <div class="story-orbit orbit-two"></div>
      <div class="feature-content">
        <span class="story-tag">ENERGY, REIMAGINED</span>
        <h2>不止于充电。<br />让能源自由流动。</h2>
        <p>连接车辆、家庭与每一度清洁电力。</p>
        <router-link to="/charger" class="story-link">探索家庭能源 <ArrowUpRight :size="17" /></router-link>
      </div>
      <HousePlug class="story-plug" :size="86" :stroke-width=".8" />
    </section>

    <div class="section-heading"><h2>为你精选</h2><span>本周更新</span></div>
    <section class="journal-list">
      <article class="journal-card">
        <div class="journal-art valley-art"><BatteryCharging :size="42" :stroke-width="1.1" /><span>23:00</span></div>
        <div class="journal-copy"><span>能源指南 · 4 分钟</span><h3>为什么谷电充电，更聪明？</h3><p>了解分时电价，让每一次出发都从容且经济。</p></div>
      </article>
      <article class="journal-card">
        <div class="journal-art green-art"><Leaf :size="40" :stroke-width="1.1" /><span>− 42 kg CO₂</span></div>
        <div class="journal-copy"><span>可持续 · 3 分钟</span><h3>这个月，你留下的绿色足迹</h3><p>从充电数据中，看见低碳生活的真实改变。</p></div>
      </article>
    </section>

    <div class="section-heading"><h2>JISHAN 生活</h2></div>
    <div class="brand-note card">
      <span class="brand-symbol">J</span>
      <div><h3>设计，服务于每一次连接</h3><p>极简形态之下，是对安全、效率与体验的持续追求。</p></div>
    </div>
  </div>
</template>

<style scoped>
.discover-page { padding-top: 4px; }
.feature-story { position: relative; height: 330px; margin-top: 18px; padding: 30px 26px; overflow: hidden; border-radius: 24px; color: #f4f5f6; background: #111417; }
.feature-content { position: relative; z-index: 2; }
.story-tag { color: #9ca5ac; font-size: 9px; letter-spacing: 1.6px; }
.feature-story h2 { margin-top: 22px; font-size: 29px; line-height: 1.35; font-weight: 500; letter-spacing: -.8px; }
.feature-story p { width: 200px; margin-top: 16px; color: #a9b0b5; font-size: 12px; line-height: 1.7; }
.story-link { display: inline-flex; align-items: center; gap: 7px; margin-top: 28px; padding-bottom: 5px; border-bottom: 1px solid #6c7378; font-size: 12px; }
.story-orbit { position: absolute; border: 1px solid #343d42; border-radius: 50%; }
.orbit-one { width: 300px; height: 300px; right: -130px; top: -60px; }
.orbit-two { width: 210px; height: 210px; right: -85px; top: -15px; }
.story-plug { position: absolute; right: 23px; top: 34px; color: #80d7c0; transform: rotate(-15deg); filter: drop-shadow(0 0 22px rgba(100,220,185,.2)); }
.journal-list { display: grid; gap: 14px; }
.journal-card { overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
.journal-art { display: flex; align-items: center; justify-content: space-between; height: 112px; padding: 24px; color: #dce5e9; background: #1b2227; }
.journal-art span { font-size: 20px; font-weight: 300; letter-spacing: -.5px; }
.valley-art { background: radial-gradient(circle at 20% 20%, #324758, #151a20 70%); }
.green-art { background: radial-gradient(circle at 20% 20%, #31544a, #141d1b 70%); }
.journal-copy { padding: 18px 20px 20px; }
.journal-copy > span { color: var(--ink-faint); font-size: 10px; }
.journal-copy h3 { margin-top: 7px; font-size: 16px; font-weight: 600; }
.journal-copy p { margin-top: 8px; color: var(--ink-soft); font-size: 12px; line-height: 1.6; }
.brand-note { display: flex; align-items: center; gap: 18px; padding: 22px; }
.brand-symbol { display: grid; place-items: center; width: 50px; height: 50px; flex: 0 0 auto; border-radius: 50%; color: var(--surface); background: var(--ink); font-size: 25px; font-weight: 300; }
.brand-note h3 { font-size: 14px; font-weight: 600; }
.brand-note p { margin-top: 6px; color: var(--ink-soft); font-size: 11px; line-height: 1.6; }
</style>
