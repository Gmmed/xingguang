// 氛围层：雪花 + 稀疏流星 + 左上角缓慢滑动的代码瀑布
// 独立 2D canvas，不碰 WebGL 场景，性能开销可控；prefers-reduced-motion 时退化为静态微量雪花

const CODE_LINES = [
  'const memory = await starlight.wrap(photo)',
  'uniform float uTime;  // 星海呼吸',
  'for (let i = 0; i < TREE_COUNT; i++) {',
  '  pos[i] += (target[i] - pos[i]) * 0.08',
  '}',
  'vec3 glow = mix(cold, warm, flicker)',
  'gl_PointSize = size * (300.0 / -mv.z)',
  'tex.glitter = load("./assets/glitter.png")',
  'if (wish === null) wish = wishBox.pick()',
  'matrix4.rotateY(autoSpin ? 0.16 * dt : 0)',
  'snowing: true, meteors: "sparse"',
  'light.place(recall, { tonemap: "aces" })',
  '// 把今年的回忆挂在光里',
  'diamond.ring.radius = lerp(r0, r1, easeOut(t))',
  'export default createStarlightScene',
]

export function createAtmosphere(options = {}) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ---------- 代码瀑布 ---------- */
  const drift = document.createElement('div')
  drift.className = 'code-drift'
  drift.setAttribute('aria-hidden', 'true')
  const track = document.createElement('div')
  track.className = 'code-drift-track'
  const lines = [...CODE_LINES, ...CODE_LINES]
  track.innerHTML = lines
    .map((line, i) => `<span class="code-line${i % 5 === 2 ? ' is-accent' : ''}">${line.replace(/</g, '&lt;')}</span>`)
    .join('')
  drift.appendChild(track)
  document.body.appendChild(drift)
  if (reduce) drift.classList.add('is-static')

  /* ---------- 雪 + 流星 ---------- */
  const canvas = document.createElement('canvas')
  canvas.className = 'weather-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')

  // 预渲染一枚柔光雪片，避免逐帧 shadowBlur
  const flakeSprite = document.createElement('canvas')
  flakeSprite.width = flakeSprite.height = 32
  {
    const sc = flakeSprite.getContext('2d')
    const g = sc.createRadialGradient(16, 16, 0, 16, 16, 16)
    g.addColorStop(0, 'rgba(255, 255, 255, 1)')
    g.addColorStop(0.35, 'rgba(232, 245, 255, 0.72)')
    g.addColorStop(0.72, 'rgba(200, 226, 255, 0.18)')
    g.addColorStop(1, 'rgba(190, 220, 255, 0)')
    sc.fillStyle = g
    sc.beginPath()
    sc.arc(16, 16, 16, 0, Math.PI * 2)
    sc.fill()
  }

  let w = 0
  let h = 0
  let dpr = 1
  let flakes = []
  let meteors = []
  let nextMeteorAt = 2200
  let last = performance.now()
  let raf = 0

  function spawnFlake(seedTop) {
    const depth = 0.35 + Math.random() * 0.65
    return {
      x: Math.random() * w,
      y: seedTop ? -Math.random() * h * 0.3 : Math.random() * h,
      r: 0.7 + depth * 1.7,
      vy: 10 + depth * 26,
      sway: 0.35 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.18 + depth * 0.42,
      depth,
    }
  }

  function spawnMeteor() {
    const fromLeft = Math.random() > 0.55
    const speed = 520 + Math.random() * 320
    const angle = (Math.random() * 14 + 16) * (Math.PI / 180) // 16°~30° 斜向下
    meteors.push({
      x: w * (fromLeft ? 0.08 + Math.random() * 0.45 : 0.42 + Math.random() * 0.5),
      y: h * (0.04 + Math.random() * 0.32),
      vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
      vy: Math.sin(angle) * speed,
      len: 120 + Math.random() * 150,
      life: 0,
      ttl: 0.75 + Math.random() * 0.5,
      width: 1.1 + Math.random() * 0.9,
    })
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = window.innerWidth
    h = window.innerHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const target = Math.round(Math.min(260, Math.max(70, (w * h) / 9200)))
    if (flakes.length === 0) {
      flakes = Array.from({ length: target }, () => spawnFlake(false))
    } else if (flakes.length > target) {
      flakes.length = target
    } else {
      while (flakes.length < target) flakes.push(spawnFlake(true))
    }
  }

  function drawSnow(dt, t) {
    ctx.globalCompositeOperation = 'source-over'
    for (const f of flakes) {
      f.y += f.vy * dt * (reduce ? 0.25 : 1)
      f.x += Math.sin(t * 0.00045 * f.sway + f.phase) * 10 * dt * f.depth
      if (f.y - f.r > h + 4) {
        f.y = -f.r - Math.random() * 20
        f.x = Math.random() * w
      }
      if (f.x < -20) f.x = w + 10
      if (f.x > w + 20) f.x = -10
      const size = f.r * 6.2
      ctx.globalAlpha = f.alpha
      ctx.drawImage(flakeSprite, f.x - size / 2, f.y - size / 2, size, size)
    }
    ctx.globalAlpha = 1
  }

  function drawMeteors(dt) {
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'lighter'
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i]
      m.life += dt
      if (m.life > m.ttl || m.y > h + 200) {
        meteors.splice(i, 1)
        continue
      }
      m.x += m.vx * dt
      m.y += m.vy * dt
      const fade = Math.sin(Math.min(1, m.life / m.ttl) * Math.PI) // 进/出都柔和
      const speed = Math.hypot(m.vx, m.vy) || 1
      const tx = m.x - (m.vx / speed) * m.len
      const ty = m.y - (m.vy / speed) * m.len
      const grad = ctx.createLinearGradient(m.x, m.y, tx, ty)
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * fade})`)
      grad.addColorStop(0.35, `rgba(198, 232, 255, ${0.4 * fade})`)
      grad.addColorStop(1, 'rgba(160, 210, 255, 0)')
      ctx.strokeStyle = grad
      ctx.lineWidth = m.width
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(m.x, m.y)
      ctx.lineTo(tx, ty)
      ctx.stroke()
      // 头部小光点
      ctx.beginPath()
      ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * fade})`
      ctx.arc(m.x, m.y, m.width * 0.9, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    ctx.clearRect(0, 0, w, h)
    drawSnow(dt, now)
    if (!reduce) {
      if (now > nextMeteorAt) {
        spawnMeteor()
        nextMeteorAt = now + 3800 + Math.random() * 5200 // 稀疏：4~9 秒一颗
      }
      drawMeteors(dt)
    }
    raf = requestAnimationFrame(frame)
  }

  resize()
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
    } else {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  })
  raf = requestAnimationFrame(frame)

  const api = {
    spawnMeteor,
    spawnFlake,
    get counts() { return { snow: flakes.length, meteors: meteors.length } },
    destroy() {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.remove()
      drift.remove()
    },
  }
  window.__atmosphere = api
  return api
}

// 作为独立模块被引入时自动挂上氛围层
if (typeof document !== 'undefined') createAtmosphere()
