import { createInitialSession, createInitialState, device, history, initialSchedule, tariffs } from './data.js'

const state = createInitialState()
let session = createInitialSession()
let schedule = { ...initialSchedule, weekdays: [...initialSchedule.weekdays] }

function currentTariff() {
  const hour = new Date().getHours()
  return tariffs.find((period) => hour >= period.start && hour < period.end) || tariffs[0]
}

function resetSession() {
  session = { id: `session-${Date.now()}`, startedAt: null, energy: 0, cost: 0 }
}

function advance() {
  const now = Date.now()
  const hours = Math.max(0, Math.min((now - state.lastTick) / 3600000, .05))
  state.lastTick = now
  const tariff = currentTariff()
  if (state.status === 'charging' && state.plugged) {
    state.power = Number((7.04 + Math.sin(now / 4300) * .09 + Math.sin(now / 1700) * .025).toFixed(2))
    const addedEnergy = state.power * hours
    session.energy += addedEnergy
    session.cost += addedEnergy * tariff.price
    state.soc = Math.min(state.limit, state.soc + addedEnergy / 60 * 100)
    state.temperature = 32.2 + Math.sin(now / 15000) * .5
    if (state.soc >= state.limit) {
      state.status = 'complete'
      state.power = 0
    }
  } else {
    state.power = 0
    state.temperature = 24.8 + Math.sin(now / 18000) * .25
  }
  state.voltage = state.status === 'charging' ? Number((220.1 + Math.sin(now / 5200) * .7).toFixed(1)) : 0
  state.current = state.status === 'charging' ? Number((state.power * 1000 / state.voltage).toFixed(1)) : 0
}

export function getSnapshot() {
  advance()
  const tariff = currentTariff()
  const remainingEnergy = Math.max(0, (state.limit - state.soc) * .6)
  const remainingHours = state.status === 'charging' && state.power > 0 ? remainingEnergy / state.power : 0
  const elapsedMinutes = session.startedAt ? Math.max(0, (Date.now() - new Date(session.startedAt).getTime()) / 60000) : 0
  const valleyActive = tariff.type === 'valley'
  return {
    simulated: true,
    updatedAt: new Date().toISOString(),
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
    schedule: { ...schedule, weekdays: [...schedule.weekdays] }
  }
}

export function setDemoState(value) {
  const allowed = ['unplugged', 'connected', 'charging', 'complete']
  if (!allowed.includes(value)) throw Object.assign(new Error('未知的演示状态'), { status: 400 })
  if (value === 'unplugged') {
    state.plugged = false
    state.status = 'idle'
    resetSession()
  } else {
    if (!state.plugged) resetSession()
    state.plugged = true
    state.status = value === 'connected' ? 'connected' : value
    if (value === 'charging') {
      if (state.soc >= state.limit) state.soc = 68
      if (!session.startedAt) session.startedAt = new Date().toISOString()
    }
    if (value === 'complete') state.soc = state.limit
  }
  advance()
  return getSnapshot()
}

export function control(action) {
  if (action === 'start') {
    if (!state.plugged) throw Object.assign(new Error('请先插入充电枪，再开始充电'), { status: 409 })
    if (state.status === 'complete' || state.soc >= state.limit) throw Object.assign(new Error('已达到充电上限，无需继续充电'), { status: 409 })
    if (state.status === 'charging') throw Object.assign(new Error('充电桩已在充电中'), { status: 409 })
    state.status = 'charging'
    if (!session.startedAt) session.startedAt = new Date().toISOString()
  } else if (action === 'stop') {
    if (state.status !== 'charging') throw Object.assign(new Error('当前没有进行中的充电任务'), { status: 409 })
    state.status = 'connected'
  } else {
    throw Object.assign(new Error('不支持的充电操作'), { status: 400 })
  }
  return getSnapshot()
}

export function setChargeLimit(limit) {
  if (!Number.isInteger(limit) || limit < 50 || limit > 100) throw Object.assign(new Error('充电上限需为 50% 至 100% 的整数'), { status: 400 })
  state.limit = limit
  schedule.targetSoc = limit
  if (state.soc >= limit && state.status === 'charging') state.status = 'complete'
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
  return getSnapshot()
}

export function getHistory(range) {
  if (!['week', 'month'].includes(range)) throw Object.assign(new Error('统计范围仅支持 week 或 month'), { status: 400 })
  const start = new Date()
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
