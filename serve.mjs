// 星钻圣诞树 · 本地静态服务器（不依赖 Python，Node 22+ 即可）
// 用法： node serve.mjs [端口]
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { createReadStream, existsSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)))
const PORT = Number(process.argv[2] || process.env.PORT || 8932)
// 默认 0.0.0.0：电脑和手机同一个 WiFi 下，手机就能直接打开
const HOST = process.env.HOST || '0.0.0.0'

// 启动时把 photos/ 里的图片扫成 manifest.json，跟原来的 .bat 一样省事
function scanPhotos() {
  const dir = join(ROOT, 'photos')
  mkdirSync(dir, { recursive: true })
  const exts = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
  const files = readdirSync(dir)
    .filter((f) => !f.startsWith('.') && !f.startsWith('把你的') && exts.includes(extname(f).toLowerCase()))
    .sort()
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(files, null, 2), 'utf8')
  return files.length
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2'
}

createServer((req, res) => {
  let pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (pathname.endsWith('/')) pathname += 'index.html'
  const target = normalize(join(ROOT, pathname))
  if (!target.startsWith(ROOT) || !existsSync(target) || !statSync(target).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('404 ' + pathname)
    return
  }
  const size = statSync(target).size
  res.writeHead(200, {
    'content-type': MIME[extname(target).toLowerCase()] || 'application/octet-stream',
    'content-length': size,
    'cache-control': 'no-cache',
    // MediaPipe 的 SharedArrayBuffer 分支会看这两个头，给了更稳
    'cross-origin-opener-policy': 'same-origin',
    'cross-origin-embedder-policy': 'require-corp',
    'cross-origin-resource-policy': 'same-origin'
  })
  createReadStream(target).pipe(res)
}).listen(PORT, HOST, () => {
  const n = scanPhotos()
  const lan = Object.values(networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address)
  console.log(`✨ 星钻圣诞树已点亮： http://127.0.0.1:${PORT}/`)
  for (const ip of lan) console.log(`📱 手机（同一 WiFi）: http://${ip}:${PORT}/`)
  console.log(`   photos/ 已扫描 ${n} 张照片（也可以直接在网页「✦ 菜单 → ＋ 添加回忆照片」里选）`)
  console.log('   玩完后关掉这个窗口即可停止服务。')
})
