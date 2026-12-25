import { createInitialSession, createInitialState, device, history, initialSchedule, tariffs } from './data.js'

let state = createInitialState()
let session = createInitialSession()
let schedule = { ...initialSchedule, weekdays: [...initialSchedule.weekdays] }
let scheduleHoldWindowId = null
let clockMs = null

function now() {
  return clockMs == null ? Date.now() : clockMs
}

function nowDate() {
  return new Date(now())
}

function currentTariff() {
  const hour = nowDate().getHours()
  return tariffs.find((period) => hour >= period.start && hour < period.end) || tariffs[0]
}

function cloneSchedule(value = schedule) {
  return { ...value, weekdays: [...value.weekdays] }
}

function resetSession() {
  session = { id: `session-${now()}`, startedAt: null, stoppedAt: null, scheduled: false, energy: 0, cost: 0 }
}

function freezeElapsed() {
  if (!session.startedAt || session.stoppedAt) return
  session.stoppedAt = nowDate().toISOString()
}

function resumeElapsed() {
  if (!session.startedAt) {
    session.startedAt = nowDate().toISOString()
    session.stoppedAt = null
    return
  }
  if (!session.stoppedAt) return
  const paused = Math.max(0, now() - new Date(session.stoppedAt).getTime())
  session.startedAt = new Date(new Date(session.startedAt).getTime() + paused).toISOString()
  session.stoppedAt = null
}

function chargeTarget() {
  return session.scheduled ? Math.min(state.limit, schedule.targetSoc) : state.limit
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function scheduleWindowEnd(start) {
  if (!schedule.offPeakOnly) return new Date(start.getTime() + 24 * 60 * 60 * 1000)
  const end = new Date(start)
  const minutes = start.getHours() * 60 + start.getMinutes()
  if (minutes < 7 * 60) {
    end.setHours(7, 0, 0, 0)
    return end
  }
  end.setDate(end.getDate() + 1)
  end.setHours(7, 0, 0, 0)
  return end
}

function getActiveScheduleWindow(date = nowDate()) {
  if (!schedule.enabled) return null
  for (const offset of [0, -1]) {
    const start = new Date(date)
    start.setDate(start.getDate() + offset)
    const [hours, minutes] = schedule.startTime.split(':').map(Number)
    start.setHours(hours, minutes, 0, 0)
    if (start > date || !schedule.weekdays.includes(start.getDay())) continue
    const end = scheduleWindowEnd(start)
    if (date < end) {
      return {
        id: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}T${schedule.startTime}`,
        start,
        end
      }
    }
  }
  return null
}

function holdCurrentScheduleWindow() {
  const window = getActiveScheduleWindow()
  if (window) scheduleHoldWindowId = window.id
}

function markReadyIfBelowLimit() {
  if (state.plugged && state.status === 'complete' && state.soc < state.limit) {
    state.status = 'connected'
  }
}

function completeCharging() {
  state.status = 'complete'
  state.power = 0
  freezeElapsed()
  holdCurrentScheduleWindow()
}

function maybeStartScheduledCharge() {
  const window = getActiveScheduleWindow()
  if (!window || scheduleHoldWindowId === window.id) return
  if (!state.plugged || state.status === 'charging') return
  if (schedule.offPeakOnly && currentTariff().type !== 'valley') return
  const target = Math.min(state.limit, schedule.targetSoc)
  if (state.soc >= target) {
    scheduleHoldWindowId = window.id
    return
  }
  state.status = 'charging'
  session.scheduled = true
  resumeElapsed()
}

function advance() {
  const current = now()
  const hours = Math.max(0, Math.min((current - state.lastTick) / 3600000, .05))
  state.lastTick = current
  maybeStartScheduledCharge()
  const tariff = currentTariff()
  if (state.status === 'charging' && state.plugged) {
    if (!session.startedAt) resumeElapsed()
    state.power = Number((7.04 + Math.sin(current / 4300) * .09 + Math.sin(current / 1700) * .025).toFixed(2))
    const addedEnergy = state.power * hours
    session.energy += addedEnergy
    session.cost += addedEnergy * tariff.price
    const target = chargeTarget()
    state.soc = Math.min(target, state.soc + addedEnergy / 60 * 100)
    state.temperature = 32.2 + Math.sin(current / 15000) * .5
    if (state.soc >= target) completeCharging()
  } else {
    state.power = 0
    state.temperature = 24.8 + Math.sin(current / 18000) * .25
    if (state.status !== 'charging') freezeElapsed()
  }
  state.voltage = state.status === 'charging' ? Number((220.1 + Math.sin(current / 5200) * .7).toFixed(1)) : 0
  state.current = state.status === 'charging' ? Number((state.power * 1000 / state.voltage).toFixed(1)) : 0
}

export function getSnapshot() {
  advance()
  const tariff = currentTariff()
  const remainingEnergy = Math.max(0, (chargeTarget() - state.soc) * .6)
  const remainingHours = state.status === 'charging' && state.power > 0 ? remainingEnergy / state.power : 0
  const elapsedEnd = session.stoppedAt ? new Date(session.stoppedAt).getTime() : now()
  const elapsedMinutes = session.startedAt ? Math.max(0, (elapsedEnd - new Date(session.startedAt).getTime()) / 60000) : 0
  const valleyActive = tariff.type === 'valley'
  return {
    simulated: true,
    updatedAt: nowDate().toISOString(),
    device,
    state: {
      online: state.online,
      plugged: state.plugged,
      status: state.status,
      power: state.power,
      voltage: state.voltage,
      current: state.current,
      soc: Number(state.soc.toFixed(1)),
      limit: state.limit,
      temperature: Number(state.temperature.toFixed(1))
    },
    session: {
      ...session,
      energy: Number(session.energy.toFixed(2)),
      cost: Number(session.cost.toFixed(2)),
      elapsedMinutes: Math.round(elapsedMinutes),
      rangeAdded: Math.round(session.energy * 5.2),
      remainingHours,
      estimatedTotalCost: Number((session.cost + remainingEnergy * tariff.price).toFixed(2)),
      savings: Number((session.energy * (1.02 - session.cost / Math.max(session.energy, .01))).toFixed(2))
    },
    tariff: {
      ...tariff,
      nextValley: valleyActive ? '当前为谷电时段' : '今日 23:00 开始',
      periods: tariffs
    },
    schedule: cloneSchedule()
  }
}

export function setDemoState(value) {
  const allowed = ['unplugged', 'connected', 'charging', 'complete']
  if (!allowed.includes(value)) throw Object.assign(new Error('未知的演示状态'), { status: 400 })
  holdCurrentScheduleWindow()
  if (value === 'unplugged') {
    state.plugged = false
    state.status = 'idle'
    resetSession()
  } else {
    if (!state.plugged) resetSession()
    state.plugged = true
    state.status = value === 'connected' ? 'connected' : value
    if (value === 'charging') {
      if (state.soc >= state.limit) state.soc = Math.max(0, Math.min(68, state.limit - 1))
      session.scheduled = false
      resumeElapsed()
    }
    if (value === 'complete') {
      state.soc = state.limit
      freezeElapsed()
    }
    if (value === 'connected') freezeElapsed()
  }
  advance()
  return getSnapshot()
}

export function control(action) {
  if (action === 'start') {
    if (!state.plugged) throw Object.assign(new Error('请先插入充电枪，再开始充电'), { status: 409 })
    if (state.soc >= state.limit) throw Object.assign(new Error('已达到充电上限，无需继续充电'), { status: 409 })
    if (state.status === 'charging') throw Object.assign(new Error('充电桩已在充电中'), { status: 409 })
    state.status = 'charging'
    session.scheduled = false
    resumeElapsed()
  } else if (action === 'stop') {
    if (state.status !== 'charging') throw Object.assign(new Error('当前没有进行中的充电任务'), { status: 409 })
    state.status = 'connected'
    freezeElapsed()
    holdCurrentScheduleWindow()
  } else {
    throw Object.assign(new Error('不支持的充电操作'), { status: 400 })
  }
  return getSnapshot()
}

export function setChargeLimit(limit) {
  if (!Number.isInteger(limit) || limit < 50 || limit > 100) throw Object.assign(new Error('充电上限需为 50% 至 100% 的整数'), { status: 400 })
  state.limit = limit
  if (state.soc >= chargeTarget() && (state.status === 'charging' || state.status === 'connected')) completeCharging()
  else markReadyIfBelowLimit()
  return getSnapshot()
}

export function setSchedule(value) {
  if (!value || typeof value.enabled !== 'boolean' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.startTime)) {
    throw Object.assign(new Error('请填写有效的定时开始时间'), { status: 400 })
  }
  if (!Array.isArray(value.weekdays) || !value.weekdays.length || value.weekdays.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
    throw Object.assign(new Error('请至少选择一个重复日期'), { status: 400 })
  }
  if (!Number.isInteger(value.targetSoc) || value.targetSoc < 50 || value.targetSoc > 100 || typeof value.offPeakOnly !== 'boolean') {
    throw Object.assign(new Error('定时充电参数无效'), { status: 400 })
  }
  schedule = { enabled: value.enabled, startTime: value.startTime, weekdays: [...new Set(value.weekdays)].sort(), targetSoc: value.targetSoc, offPeakOnly: value.offPeakOnly }
  scheduleHoldWindowId = null
  return getSnapshot()
}

export function getHistory(range) {
  if (!['week', 'month'].includes(range)) throw Object.assign(new Error('统计范围仅支持 week 或 month'), { status: 400 })
  const start = nowDate()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (range === 'week' ? 6 : 29))
  const records = history.filter((record) => new Date(record.startedAt) >= start)
  const energy = records.reduce((sum, record) => sum + record.energy, 0)
  const cost = records.reduce((sum, record) => sum + record.cost, 0)
  const valleyEnergy = records.reduce((sum, record) => sum + record.energy * record.offPeakRatio, 0)
  const averagePower = records.reduce((sum, record) => sum + record.averagePower, 0) / Math.max(records.length, 1)
  return {
    range,
    records,
    summary: {
      energy: Number(energy.toFixed(1)),
      cost: Number(cost.toFixed(2)),
      count: records.length,
      averagePower: Number(averagePower.toFixed(2)),
      valleyRatio: Math.round(valleyEnergy / Math.max(energy, .01) * 100),
      savings: Number((energy * 1.02 - cost).toFixed(2)),
      carbonReduction: Number((energy * .52).toFixed(1))
    }
  }
}

export function setClockForTests(ms) {
  clockMs = ms
}

export function resetSimulatorForTests() {
  clockMs = null
  state = createInitialState()
  state.lastTick = now()
  session = { ...createInitialSession(), stoppedAt: null, scheduled: false }
  schedule = cloneSchedule(initialSchedule)
  scheduleHoldWindowId = null
}
