<script setup>
import { nextTick, reactive, ref, watch } from 'vue'
import { CalendarClock, X } from 'lucide-vue-next'

const props = defineProps({ open: Boolean, schedule: { type: Object, default: null }, busy: Boolean })
const emit = defineEmits(['close', 'save'])
const dialog = ref(null)
const error = ref('')
const form = reactive({ enabled: true, startTime: '23:00', weekdays: [0, 1, 2, 3, 4, 5, 6], targetSoc: 80, offPeakOnly: true })
const days = [{ value: 1, label: '一' }, { value: 2, label: '二' }, { value: 3, label: '三' }, { value: 4, label: '四' }, { value: 5, label: '五' }, { value: 6, label: '六' }, { value: 0, label: '日' }]

watch(() => props.open, async (open) => {
  if (open) {
    if (props.schedule) Object.assign(form, { ...props.schedule, weekdays: [...props.schedule.weekdays] })
    error.value = ''
    await nextTick()
    if (!dialog.value.open) dialog.value.showModal()
  } else if (dialog.value?.open) dialog.value.close()
})
function toggleDay(day) {
  const index = form.weekdays.indexOf(day)
  if (index >= 0) form.weekdays.splice(index, 1)
  else form.weekdays.push(day)
}
function save() {
  if (!form.startTime) { error.value = '请选择开始时间'; return }
  if (!form.weekdays.length) { error.value = '请至少选择一个星期'; return }
  emit('save', { ...form, weekdays: [...form.weekdays] })
}
let pressedOutside = false
function outside(event) {
  const rect = dialog.value.getBoundingClientRect()
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
}
function pointerUp(event) {
  if (pressedOutside && outside(event)) dialog.value.close()
}
</script>

<template>
  <dialog ref="dialog" class="schedule-dialog" closedby="any" aria-labelledby="schedule-title" @close="emit('close')" @cancel="error = ''" @pointerdown="pressedOutside = outside($event)" @pointerup="pointerUp">
    <div class="dialog-handle"></div>
    <header class="dialog-header"><span class="dialog-icon"><CalendarClock :size="21" /></span><div><h1 id="schedule-title">定时充电</h1><p>在合适的时间，使用更经济的电</p></div><button class="icon-button" aria-label="关闭定时充电" @click="dialog.close()"><X :size="18" /></button></header>

    <div class="dialog-body">
      <div class="schedule-enable"><div><strong>启用定时充电</strong><span>到达设定时间后自动开始</span></div><label class="switch-control"><input v-model="form.enabled" type="checkbox" role="switch" aria-label="启用定时充电" /><span class="switch-track"></span></label></div>

      <fieldset :disabled="!form.enabled" class="schedule-fields">
        <label class="time-field"><span>开始时间</span><input v-model="form.startTime" type="time" required autofocus aria-label="定时充电开始时间" /></label>
        <div class="field-group"><span class="field-label">重复</span><div class="weekday-picker"><button v-for="day in days" :key="day.value" type="button" :class="{ active: form.weekdays.includes(day.value) }" :aria-pressed="form.weekdays.includes(day.value)" @click="toggleDay(day.value)">{{ day.label }}</button></div></div>
        <div class="field-group"><div class="target-label"><span class="field-label">目标电量</span><strong>{{ form.targetSoc }}%</strong></div><input v-model.number="form.targetSoc" type="range" min="50" max="100" step="5" aria-label="定时充电目标电量" /><div class="range-labels"><span>50%</span><span>推荐 80%</span><span>100%</span></div></div>
        <label class="offpeak-row"><div><strong>仅低谷充电</strong><span>优先使用 ¥0.32/度的谷电</span></div><span class="switch-control"><input v-model="form.offPeakOnly" type="checkbox" role="switch" aria-label="仅低谷充电" /><span class="switch-track"></span></span></label>
      </fieldset>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="schedule-tip">若启用「仅低谷充电」，车辆会在电价低谷时段智能安排充电，并在目标时间前完成。</div>
    </div>
    <footer class="dialog-footer"><button class="secondary-button" :disabled="busy" @click="dialog.close()">取消</button><button class="primary-button" :disabled="busy" @click="save">{{ busy ? '正在保存…' : '保存定时' }}</button></footer>
  </dialog>
</template>

<style scoped>
.schedule-dialog { position: fixed; inset: auto 0 0; width: 100%; max-width: 430px; max-height: 90dvh; margin: auto auto 0; padding: 0; overflow: auto; overscroll-behavior: contain; border: 1px solid var(--line); border-bottom: 0; border-radius: 26px 26px 0 0; color: var(--ink); background: var(--surface); box-shadow: 0 -20px 70px rgba(0,0,0,.18); }
.schedule-dialog::backdrop { overflow: hidden; overscroll-behavior: contain; background: rgba(0,0,0,.45); backdrop-filter: blur(4px); }
.schedule-dialog[open] { animation: sheet-in .28s var(--ease); }
.dialog-handle { width: 36px; height: 4px; margin: 10px auto 0; border-radius: 4px; background: var(--line-strong); }
.dialog-header { display: flex; align-items: center; gap: 12px; padding: 18px 20px; border-bottom: 1px solid var(--line); }
.dialog-header > div { flex: 1; }
.dialog-header h1 { font-size: 19px; font-weight: 600; }
.dialog-header p { margin-top: 5px; color: var(--ink-soft); font-size: 10px; }
.dialog-icon { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 13px; background: var(--surface-soft); }
.dialog-header .icon-button { width: 36px; height: 36px; }
.dialog-body { padding: 0 20px; }
.schedule-enable, .offpeak-row { display: flex; align-items: center; justify-content: space-between; min-height: 72px; border-bottom: 1px solid var(--line); }
.schedule-enable strong, .offpeak-row strong { display: block; font-size: 13px; font-weight: 500; }
.schedule-enable span, .offpeak-row span { display: block; margin-top: 5px; color: var(--ink-soft); font-size: 9px; }
.schedule-fields { margin: 0; padding: 0; border: 0; }
.schedule-fields:disabled { opacity: .42; }
.time-field { display: flex; align-items: center; justify-content: space-between; min-height: 82px; border-bottom: 1px solid var(--line); font-size: 13px; }
.time-field input { min-width: 130px; padding: 6px 10px; border: 0; border-radius: 8px; color: var(--ink); background: var(--surface-soft); font-size: 26px; font-weight: 400; text-align: right; color-scheme: light dark; }
.field-group { padding: 18px 0; border-bottom: 1px solid var(--line); }
.field-label { font-size: 13px; }
.weekday-picker { display: grid; grid-template-columns: repeat(7, 1fr); gap: 7px; margin-top: 14px; }
.weekday-picker button { aspect-ratio: 1; border-radius: 50%; color: var(--ink-soft); background: var(--surface-soft); font-size: 11px; }
.weekday-picker button.active { color: white; background: var(--accent); }
.target-label { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.target-label strong { font-size: 19px; font-weight: 500; }
.range-labels { display: flex; justify-content: space-between; margin-top: 9px; color: var(--ink-faint); font-size: 8px; }
.offpeak-row { border-bottom: 0; }
.form-error { margin: 10px 0; color: var(--danger); font-size: 11px; }
.schedule-tip { margin: 4px 0 20px; padding: 12px; border-radius: 10px; color: var(--ink-soft); background: var(--surface-soft); font-size: 9px; line-height: 1.7; }
.dialog-footer { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; padding: 14px 20px calc(14px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line); background: var(--surface); }
@keyframes sheet-in { from { opacity: 0; transform: translateY(30px); } }
@media (min-width: 600px) { .schedule-dialog { bottom: 18px; border-bottom: 1px solid var(--line); border-radius: 26px; } }
@media (prefers-reduced-motion: reduce) { .schedule-dialog[open] { animation: none; } }
</style>
