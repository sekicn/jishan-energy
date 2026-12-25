import express from 'express'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { control, getHistory, getSnapshot, setChargeLimit, setDemoState, setSchedule } from './simulator.js'

const app = express()
const port = Number(process.env.PORT || 3001)
const dirname = path.dirname(fileURLToPath(import.meta.url))
const dist = path.resolve(dirname, '../dist')

function requireBody(request) {
  const body = request.body
  if (body == null || typeof body !== 'object' || Array.isArray(body)) {
    throw Object.assign(new Error('请求体缺失或无效，请提供 JSON 对象'), { status: 400 })
  }
  return body
}

app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (_request, response) => response.json({ ok: true, service: 'JISHAN Energy API', mode: 'simulation' }))
app.get('/api/charger', (_request, response) => response.json(getSnapshot()))
app.post('/api/charger/demo-state', (request, response) => response.json(setDemoState(requireBody(request).state)))
app.post('/api/charger/control', (request, response) => response.json(control(requireBody(request).action)))
app.put('/api/charger/charge-limit', (request, response) => response.json(setChargeLimit(requireBody(request).limit)))
app.put('/api/charger/schedule', (request, response) => response.json(setSchedule(requireBody(request).schedule)))
app.get('/api/charging/history', (request, response) => response.json(getHistory(request.query.range || 'week')))
app.use('/api', (_request, response) => response.status(404).json({ message: '接口不存在' }))

if (existsSync(dist)) {
  app.use(express.static(dist))
  app.use((request, response, next) => {
    if (request.method !== 'GET') return next()
    response.sendFile(path.join(dist, 'index.html'))
  })
}

app.use((error, _request, response, _next) => {
  if (error.type === 'entity.parse.failed' || (error instanceof SyntaxError && error.status === 400 && 'body' in error)) {
    return response.status(400).json({ message: '请求 JSON 格式无效' })
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ message: '请求体过大，请缩小后重试' })
  }
  const status = error.status || 500
  response.status(status).json({ message: status < 500 ? error.message : '服务暂时不可用，请稍后重试' })
})

const launchedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (launchedDirectly) {
  app.listen(port, '0.0.0.0', () => {
    console.log(`JISHAN Energy API listening on http://localhost:${port}`)
  })
}

export { app }
