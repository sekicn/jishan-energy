import { reactive } from 'vue'
import { chargerApi } from '../lib/api.js'

const state = reactive({ data: null, loading: true, error: '', busy: false })
let timer = null
let subscribers = 0

async function refresh(silent = false) {
  if (!silent) state.loading = !state.data
  try {
    state.data = await chargerApi.get()
    state.error = ''
  } catch (error) {
    state.error = error.message
  } finally {
    state.loading = false
  }
  return state.data
}

function startPolling() {
  subscribers += 1
  refresh()
  clearInterval(timer)
  timer = setInterval(() => {
    if (!document.hidden) refresh(true)
  }, 2000)
}

function stopPolling() {
  subscribers = Math.max(0, subscribers - 1)
  if (!subscribers) clearInterval(timer)
}

async function run(action) {
  if (state.busy) {
    throw Object.assign(new Error('设备正在同步，请稍后再试'), { skipped: true })
  }
  state.busy = true
  state.error = ''
  try {
    state.data = await action()
    return state.data
  } catch (error) {
    state.error = error.message
    throw error
  } finally {
    state.busy = false
  }
}

export function useCharger() {
  return {
    state,
    refresh,
    startPolling,
    stopPolling,
    setDemoState: (value) => run(() => chargerApi.demoState(value)),
    control: (value) => run(() => chargerApi.control(value)),
    setLimit: (value) => run(() => chargerApi.limit(value)),
    saveSchedule: (value) => run(() => chargerApi.schedule(value))
  }
}
