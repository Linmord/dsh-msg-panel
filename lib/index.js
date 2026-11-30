// dsh-msg-panel 宿主半：把 feedcli 抓取能力通过 /msg-panel-api 暴露给 Web 面板。
// feedcli.mjs 自己完成「抓取 + 按 id 合并 + 写回 feed-panel.json」，这里只负责
// 串行排队地 spawn 它，并把快照/运行状态以 JSON 返回；同时提供一键登录窗口路由。
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

// ---- 配置：环境变量优先，默认值适配默认安装路径 ----
const HOME = os.homedir()
const PANEL = process.env.DSH_MSG_PANEL_PANEL || path.join(HOME, '.dsh', 'state', 'feed-panel.json')
const FEEDCLI = process.env.DSH_MSG_PANEL_FEEDCLI || 'C:\\Users\\Cobayashi\\.dsh\\skills\\x-account\\scripts\\feedcli.mjs'
const NODEBIN = process.env.DSH_MSG_PANEL_NODE || process.execPath || 'C:\\Program Files\\nodejs\\node.exe'
const ROUTE = process.env.DSH_MSG_PANEL_ROUTE || '/msg-panel-api'
const RELOGIN = process.env.DSH_MSG_PANEL_RELOGIN || path.join(HOME, '.dsh', 'skills', 'x-account', 'scripts', 'relogin.ps1')
const RELOGIN_LOG = process.env.DSH_MSG_PANEL_RELOGIN_LOG || path.join(HOME, '.dsh', 'state', 'relogin.log')
const PSEXE = process.env.DSH_MSG_PANEL_PSEXE || 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe'
const PAGE_HTML = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\//, '')), 'page.html')
const SOURCES = new Set(['all','x','xtl','yt','ytrec','ytnotif','gh','ghtrend','health','diet','med','recipe','plan','note'])

function sendJson(res, status, payload) {
  try {
    res.statusCode = status
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.setHeader('cache-control', 'no-store')
    res.end(JSON.stringify(payload))
  } catch {}
}
function trusted(req) {
  const h = req?.headers ?? {}
  const host = String(h.host ?? '').trim().toLowerCase()
  const hn = host.replace(/:\d+$/, '')
  if (hn !== 'localhost' && hn !== '127.0.0.1' && hn !== '::1' && hn !== '[::1]') return false
  if (String(h['sec-fetch-site'] ?? '').toLowerCase() === 'cross-site') return false
  const origin = h.origin
  if (origin && origin !== 'null') {
    try { if (new URL(origin).host.toLowerCase() !== host) return false } catch { return false }
  }
  return true
}
function readPanel() {
  try {
    const raw = JSON.parse(fs.readFileSync(PANEL, 'utf8'))
    return { updatedAt: raw.updatedAt || '', sections: Array.isArray(raw.sections) ? raw.sections : [] }
  } catch { return { updatedAt: '', sections: [] } }
}

// 运行状态 + 最多 2 条排队。
const state = { running: null, queue: [], lastDone: null, error: null }
let reloginAt = 0
let reloginLog = ''
function statusPayload() {
  const job = state.running ? {
    src: state.running.src,
    elapsedMs: Date.now() - state.running.startedAt,
  } : null
  return {
    ...readPanel(),
    running: job,
    line: state.running ? '拉取中 · ' + state.running.src : '',
    queued: state.queue.slice(),
    lastDone: state.lastDone,
    error: state.error,
    reloginAt: reloginAt ? new Date(reloginAt).toISOString() : '',
    reloginLog,
  }
}
function pump() {
  if (state.running || state.queue.length === 0) return
  const src = state.queue.shift()
  const startedAt = Date.now()
  state.running = { src, startedAt }
  state.error = null
  const child = spawn(NODEBIN, [FEEDCLI, src, '--json'], {
    env: { ...process.env, XCLI_PROGRESS: '0' },
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let out = ''
  let err = ''
  child.stdout.on('data', (d) => { out += String(d) })
  child.stderr.on('data', (d) => { err += String(d) })
  let done = false
  const finish = (code) => {
    if (done) return
    done = true
    state.running = null
    state.lastDone = { src, at: new Date().toISOString(), ok: code === 0 }
    if (code !== 0) state.error = String(err || out || ('exit ' + code)).slice(0, 400)
    pump()
  }
  child.on('error', (e) => { state.error = String(e?.message || e); finish(-1) })
  child.on('close', (code) => finish(code))
}

function pageHtml() {
  try { return fs.readFileSync(PAGE_HTML, 'utf8') } catch { return '<meta charset="utf-8"><h3>page.html 缺失</h3>' }
}

function reloginHandler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method' })
  if (!trusted(req)) return sendJson(res, 403, { ok: false, error: 'untrusted' })
  let site = ''
  try { site = new URL(req.url || '/', 'http://localhost').searchParams.get('site') || '' } catch {}
  if (!/^(yt|google|x)$/.test(site)) return sendJson(res, 400, { ok: false, error: '未知站点：' + site })
  if (reloginAt && Date.now() - reloginAt < 30000) {
    return sendJson(res, 200, { ok: true, running: true, reloginAt: new Date(reloginAt).toISOString(), log: reloginLog })
  }
  try { fs.writeFileSync(RELOGIN_LOG, '') } catch {}
  reloginAt = Date.now()
  reloginLog = ''
  const env = {
    ...process.env,
    USERPROFILE: HOME,
    HOME: HOME,
    APPDATA: path.join(HOME, 'AppData', 'Roaming'),
    LOCALAPPDATA: path.join(HOME, 'AppData', 'Local'),
    SystemRoot: process.env.SystemRoot || 'C:\\Windows',
    TEMP: process.env.TEMP || path.join(HOME, 'AppData', 'Local', 'Temp'),
  }
  const child = spawn(PSEXE, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', RELOGIN, '-Site', site], {
    env,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  child.stdout.on('data', (d) => { reloginLog = (reloginLog + String(d)).slice(-400) })
  child.stderr.on('data', (d) => { reloginLog = (reloginLog + String(d)).slice(-400) })
  let done = false
  const finish = (code) => {
    if (done) return
    done = true
    if (code !== 0) reloginLog = '退出码 ' + code + ' | ' + reloginLog.slice(-300)
    try {
      fs.appendFileSync(RELOGIN_LOG, '[' + new Date().toISOString() + '] exit=' + code + ' site=' + site + ' log=' + reloginLog.slice(0, 200) + '\n')
    } catch {}
    if (Date.now() - reloginAt < 2500) {
      try {
        const cmd = spawn('cmd.exe', ['/c', 'start', '', PSEXE, '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', RELOGIN, '-Site', site], {
          env, windowsHide: true, stdio: 'ignore',
        })
        cmd.on('error', () => {})
        cmd.on('close', (c2) => { try { fs.appendFileSync(RELOGIN_LOG, '[retry cmd start] exit=' + c2 + '\n') } catch {} })
      } catch {}
    }
  }
  child.on('error', (e) => { reloginLog = 'spawn 失败：' + String(e?.message || e).slice(0, 200); finish(-1) })
  child.on('close', (code) => finish(code))
  return sendJson(res, 200, { ok: true, started: true, site })
}

export function apply(ctx, config) {
  const dataHandler = async (req, res) => {
    if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method' })
    if (!trusted(req)) return sendJson(res, 403, { ok: false, error: 'untrusted' })
    return sendJson(res, 200, statusPayload())
  }
  const refreshHandler = async (req, res) => {
    if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'method' })
    if (!trusted(req)) return sendJson(res, 403, { ok: false, error: 'untrusted' })
    let src = 'all'
    try { src = new URL(req.url || '/', 'http://localhost').searchParams.get('src') || 'all' } catch {}
    if (!SOURCES.has(src)) return sendJson(res, 400, { ok: false, error: 'bad src' })
    if (state.queue.length >= 2) return sendJson(res, 429, { ok: false, error: 'busy' })
    state.queue.push(src)
    pump()
    return sendJson(res, 200, { ok: true, queued: state.queue.length, running: !!state.running })
  }
  const pageHandler = async (req, res) => {
    if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method' })
    if (!trusted(req)) return sendJson(res, 403, { ok: false, error: 'untrusted' })
    try {
      res.statusCode = 200
      res.setHeader('content-type', 'text/html; charset=utf-8')
      res.end(pageHtml())
    } catch {}
  }
  const reloginGetHandler = async (req, res) => {
    if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'method' })
    if (!trusted(req)) return sendJson(res, 403, { ok: false, error: 'untrusted' })
    let site = ''
    try { site = new URL(req.url || '/', 'http://localhost').searchParams.get('site') || '' } catch {}
    if (!/^(yt|google|x)$/.test(site)) return sendJson(res, 400, { ok: false, error: '未知站点：' + site })
    res.statusCode = 200
    res.setHeader('content-type', 'text/html; charset=utf-8')
    res.end('<!doctype html><meta charset="utf-8"><title>登录窗口</title><body style="font-family:sans-serif;padding:30px">' +
      '<h3>登录请求已发出</h3><p>正在用 <b>' + site + '</b> 拉起登录窗口。若没弹出，请等几秒；还不行就手动打开 ShardX 浏览器登录。</p>' +
      '<p><a href="/msg-panel-api/page">返回消息面板</a></p></body>')
  }

  ctx.inject(['webServer'], (webCtx) => {
    const routes = [
      { kind: 'exact', path: ROUTE + '/data', handler: dataHandler },
      { kind: 'exact', path: ROUTE + '/refresh', handler: refreshHandler },
      { kind: 'exact', path: ROUTE + '/page', handler: pageHandler },
      { kind: 'exact', path: ROUTE + '/relogin', handler: (req, res) => {
        if (req.method === 'POST') return reloginHandler(req, res)
        return reloginGetHandler(req, res)
      } },
    ]
    webCtx.effect(() => {
      const disposers = routes.map((r) => {
        try { return webCtx.webServer.register(r) } catch { return () => {} }
      })
      return () => { for (const d of disposers) { try { d?.() } catch {} } }
    }, 'dsh-msg-panel: browser routes')
  })
}
