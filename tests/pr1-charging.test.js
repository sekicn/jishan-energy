import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { app } from '../server/index.js'
import {
  control,
  getSnapshot,
  resetSimulatorForTests,
  setChargeLimit,
  setClockForTests,
  setDemoState,
  setSchedule
} from '../server/simulator.js'
import { useCharger } from '../src/composables/useCharger.js'

const mondayValley = new Date(2026, 11, 21, 23, 30, 0).getTime()
const mondayPeak = new Date(2026, 11, 21, 10, 0, 0).getTime()
const tuesdayValley = new Date(2026, 11, 22, 1, 0, 0).getTime()

function at(ms) {
  setClockForTests(ms)
}

function schedule(overrides = {}) {
  return {
    enabled: true,
    startTime: '23:00',
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    targetSoc: 80,
    offPeakOnly: true,
    ...overrides
  }
}

function readyConnected() {
  setDemoState('unplugged')
  setDemoState('connected')
}

describe('PR1 simulator state machine', () => {
  beforeEach(() => {
    resetSimulatorForTests()
  })

  test('1. raising the charge limit after complete restores a startable connected state', () => {
    setDemoState('complete')
    assert.equal(getSnapshot().state.status, 'complete')
    const raised = setChargeLimit(100)
    assert.equal(raised.state.status, 'connected')
    assert.ok(raised.state.soc < raised.state.limit)
    const started = control('start')
    assert.equal(started.state.status, 'charging')
  })

  test('2. demo charging stays below a low charge limit', () => {
    setChargeLimit(50)
    const snapshot = setDemoState('charging')
    assert.equal(snapshot.state.status, 'charging')
    assert.ok(snapshot.state.soc < snapshot.state.limit)
    assert.equal(snapshot.state.limit, 50)
  })

  test('3. scheduled charging auto-starts and does not restart in the same window', () => {
    at(mondayValley)
    readyConnected()
    const started = setSchedule(schedule({ offPeakOnly: true, targetSoc: 80 }))
    assert.equal(started.state.status, 'charging')
    assert.equal(started.session.scheduled, true)

    const stopped = control('stop')
    assert.equal(stopped.state.status, 'connected')
    at(mondayValley + 5 * 60 * 1000)
    assert.equal(getSnapshot().state.status, 'connected')

    resetSimulatorForTests()
    at(mondayValley)
    readyConnected()
    assert.equal(setSchedule(schedule({ targetSoc: 80 })).state.status, 'charging')
    setChargeLimit(65)
    const completed = getSnapshot()
    assert.equal(completed.state.status, 'complete')
    at(mondayValley + 10 * 60 * 1000)
    assert.equal(getSnapshot().state.status, 'complete')
  })

  test('3b. schedule respects enabled, weekday, offPeakOnly, targetSoc and plug state', () => {
    at(mondayValley)
    readyConnected()
    assert.equal(setSchedule(schedule({ enabled: false })).state.status, 'connected')

    resetSimulatorForTests()
    at(mondayValley)
    readyConnected()
    assert.equal(setSchedule(schedule({ weekdays: [2] })).state.status, 'connected')

    resetSimulatorForTests()
    at(mondayPeak)
    readyConnected()
    assert.equal(setSchedule(schedule({ startTime: '08:00', offPeakOnly: true })).state.status, 'connected')
    at(mondayValley)
    assert.equal(getSnapshot().state.status, 'charging')

    resetSimulatorForTests()
    at(mondayValley)
    setDemoState('complete')
    setChargeLimit(100)
    assert.equal(setSchedule(schedule({ targetSoc: 80 })).state.status, 'connected')

    resetSimulatorForTests()
    at(mondayValley)
    setDemoState('unplugged')
    assert.equal(setSchedule(schedule()).state.status, 'idle')

    resetSimulatorForTests()
    at(tuesdayValley)
    readyConnected()
    assert.equal(setSchedule(schedule({ startTime: '23:00', weekdays: [1], offPeakOnly: true })).state.status, 'charging')
  })

  test('3c. scheduled charging stops at min(limit, targetSoc)', () => {
    at(mondayValley)
    setChargeLimit(100)
    readyConnected()
    let snapshot = setSchedule(schedule({ targetSoc: 70, offPeakOnly: true }))
    assert.equal(snapshot.state.status, 'charging')
    for (let i = 0; i < 40 && snapshot.state.status === 'charging'; i += 1) {
      at(mondayValley + (i + 1) * 3 * 60 * 1000)
      snapshot = getSnapshot()
    }
    assert.equal(snapshot.state.status, 'complete')
    assert.ok(snapshot.state.soc <= 70)
    assert.equal(snapshot.state.limit, 100)
    assert.equal(snapshot.schedule.targetSoc, 70)
  })

  test('4. elapsed duration freezes after stop or complete', () => {
    at(mondayPeak)
    setSchedule(schedule({ enabled: false }))
    readyConnected()
    control('start')
    at(mondayPeak + 5 * 60 * 1000)
    const charging = getSnapshot()
    assert.equal(charging.state.status, 'charging')
    assert.equal(charging.session.elapsedMinutes, 5)

    control('stop')
    at(mondayPeak + 15 * 60 * 1000)
    const stopped = getSnapshot()
    assert.equal(stopped.state.status, 'connected')
    assert.equal(stopped.session.elapsedMinutes, 5)

    control('start')
    at(mondayPeak + 18 * 60 * 1000)
    assert.equal(getSnapshot().session.elapsedMinutes, 8)

    setChargeLimit(50)
    const completed = getSnapshot()
    assert.equal(completed.state.status, 'complete')
    const frozen = completed.session.elapsedMinutes
    at(mondayPeak + 40 * 60 * 1000)
    assert.equal(getSnapshot().session.elapsedMinutes, frozen)
    assert.equal(getSnapshot().state.status, 'complete')
  })

  test('5. changing the charge limit does not overwrite schedule.targetSoc', () => {
    setSchedule(schedule({ targetSoc: 90 }))
    const afterLimit = setChargeLimit(70)
    assert.equal(afterLimit.state.limit, 70)
    assert.equal(afterLimit.schedule.targetSoc, 90)
    assert.equal(getSnapshot().schedule.targetSoc, 90)
  })
})

describe('PR1 Express API validation', () => {
  let server
  let base

  before(async () => {
    server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    base = `http://127.0.0.1:${server.address().port}`
  })

  after(async () => {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  })

  beforeEach(() => {
    resetSimulatorForTests()
  })

  async function post(path, options) {
    const response = await fetch(base + path, options)
    const payload = await response.json()
    return { status: response.status, payload }
  }

  test('6. missing or invalid JSON bodies return 400 Chinese errors', async () => {
    const missing = await post('/api/charger/control', { method: 'POST' })
    assert.equal(missing.status, 400)
    assert.match(missing.payload.message, /请求体缺失或无效/)

    const malformed = await post('/api/charger/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad'
    })
    assert.equal(malformed.status, 400)
    assert.equal(malformed.payload.message, '请求 JSON 格式无效')

    const emptyObject = await post('/api/charger/demo-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}'
    })
    assert.equal(emptyObject.status, 400)
    assert.equal(emptyObject.payload.message, '未知的演示状态')

    const limitMissing = await post('/api/charger/charge-limit', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: 'null'
    })
    assert.equal(limitMissing.status, 400)
    assert.match(limitMissing.payload.message, /请求/)
  })
})

describe('PR1 busy-state handling', () => {
  test('7. skipped busy actions throw instead of reporting success', async () => {
    const originalFetch = globalThis.fetch
    let release
    const snapshot = {
      state: { status: 'connected', soc: 68.4, limit: 80, plugged: true },
      session: { elapsedMinutes: 0 },
      schedule: schedule(),
      tariff: { type: 'flat', label: '平电', price: 0.58, periods: [] }
    }
    globalThis.fetch = async (_url, options = {}) => {
      if (!options.method) {
        return { ok: true, json: async () => snapshot }
      }
      await new Promise((resolve) => { release = resolve })
      return { ok: true, json: async () => ({ ...snapshot, state: { ...snapshot.state, status: 'charging' } }) }
    }
    try {
      const charger = useCharger()
      const first = charger.control('start')
      await new Promise((resolve) => setTimeout(resolve, 20))
      await assert.rejects(() => charger.control('stop'), /设备正在同步/)
      release()
      const result = await first
      assert.equal(result.state.status, 'charging')
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  test('7b. LivePanel disables the charge-limit slider while busy', async () => {
    const source = await readFile(new URL('../src/components/charger/LivePanel.vue', import.meta.url), 'utf8')
    assert.match(source, /aria-label="充电上限百分比"[^>]*:disabled="state.busy"/)
    assert.match(source, /reachedLimit/)
  })
})
