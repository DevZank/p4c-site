(() => {
  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const hasFinePointer = () => window.matchMedia("(pointer: fine) and (hover: hover)").matches

  // =========================================================================
  // 1. Canvas HTML Scroll-Driven — Identidade de Estúdio P4C
  //    Feixe harmônico de ondas de áudio/vídeo com pulsos, nós de keyframe,
  //    feixes diagonais de estúdio, partículas em 2 planos de parallax e
  //    régua de timeline com playhead + timecode reagindo ao scroll e mouse.
  // =========================================================================
  const initScrollCanvas = () => {
    const canvas = document.getElementById("p4c-scroll-canvas")
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = prefersReducedMotion()
    canvas.dataset.motionMode = reduced ? "reduced" : "active"

    let width = 0
    let height = 0
    let dpr = 1
    let scrollTarget = 0
    let scrollCurrent = 0
    let pointerTargetX = 0.5
    let pointerTargetY = 0.35
    let pointerX = 0.5
    let pointerY = 0.35
    let rafId = 0
    let time = 0

    // Partículas em 2 planos de profundidade (fundo lento + primeiro plano responsivo)
    const particles = Array.from({ length: 34 }, (_, i) => {
      const near = i % 3 === 0
      return {
        x: ((i * 67 + 19) % 100) / 100,
        y: ((i * 41 + 7) % 100) / 100,
        radius: near ? 1.5 + (i % 3) * 0.55 : 0.85 + (i % 3) * 0.35,
        depth: near ? 1.35 : 0.55,
        accent: i % 4 === 0,
      }
    })

    // Formata o progresso da rolagem como timecode de estúdio (00:00:00 -> 00:59:29)
    const formatTimecode = (progress) => {
      const totalFrames = Math.round(Math.min(1, Math.max(0, progress)) * (59 * 30 + 29))
      const frames = totalFrames % 30
      const secs = Math.floor(totalFrames / 30) % 60
      const mins = Math.floor(totalFrames / 1800)
      const pad2 = (n) => String(n).padStart(2, "0")
      return `${pad2(mins)}:${pad2(secs)}:${pad2(frames)}`
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(true)
    }

    const updateScrollTarget = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / maxScroll))
    }

    const draw = (staticPass = false) => {
      const isLight = document.documentElement.classList.contains("light")
      ctx.clearRect(0, 0, width, height)

      const p = scrollCurrent
      const t = staticPass ? 0 : time
      const pxShift = (pointerX - 0.5) * 38
      const pyShift = (pointerY - 0.5) * 26

      // ---------------------------------------------------------------------
      // 1) Atmosfera de estúdio: feixe diagonal quente + halo difuso guiado
      // ---------------------------------------------------------------------
      const gx = width * (0.24 + p * 0.54) + pxShift * 1.15
      const gy = height * (0.26 + Math.sin(p * Math.PI * 1.6) * 0.14) + pyShift * 1.15
      const glowRadius = Math.max(width, height) * 0.48
      const glow = ctx.createRadialGradient(gx, gy, 8, gx, gy, glowRadius)
      glow.addColorStop(0, isLight ? "rgba(255, 122, 61, 0.095)" : "rgba(255, 122, 61, 0.125)")
      glow.addColorStop(0.45, isLight ? "rgba(255, 150, 102, 0.038)" : "rgba(255, 122, 61, 0.045)")
      glow.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      // Feixe diagonal anamórfico sutil que desliza com o scroll e inclina no mouse
      ctx.save()
      const beamCenterX = width * (0.68 - p * 0.36) + pxShift * 0.9
      const beamCenterY = height * (0.42 + p * 0.14) + pyShift * 0.6
      ctx.translate(beamCenterX, beamCenterY)
      ctx.rotate(-0.52 + (pointerX - 0.5) * 0.06)
      const beamW = Math.max(width, height) * 1.35
      const beamH = Math.max(220, height * 0.34)
      const beamGrad = ctx.createLinearGradient(0, -beamH / 2, 0, beamH / 2)
      beamGrad.addColorStop(0, "rgba(255, 122, 61, 0)")
      beamGrad.addColorStop(0.46, isLight ? "rgba(217, 84, 26, 0.032)" : "rgba(255, 122, 61, 0.048)")
      beamGrad.addColorStop(0.52, isLight ? "rgba(15, 23, 42, 0.02)" : "rgba(255, 255, 255, 0.032)")
      beamGrad.addColorStop(1, "rgba(255, 122, 61, 0)")
      ctx.fillStyle = beamGrad
      ctx.fillRect(-beamW / 2, -beamH / 2, beamW, beamH)
      ctx.restore()

      // ---------------------------------------------------------------------
      // 2) Feixe Harmônico P4C — Fita de Estúdio (5 filamentos acoplados
      //    com envoltória de voz/áudio, batidas viajando e reação ao mouse)
      // ---------------------------------------------------------------------
      const ribbonBaseY = height * (0.56 - p * 0.16) + pyShift * 0.45
      const ribbonSlope = (0.09 - p * 0.14) * height
      const phase = p * Math.PI * 5.2 + t * 0.48
      const pulseCenter1 = ((0.18 + p * 0.68 + t * 0.035) % 1.2) - 0.1
      const pulseCenter2 = ((0.76 - p * 0.52 + t * 0.022) % 1.2) - 0.1

      const sampleRibbonY = (normX, strandIdx, totalStrands) => {
        const strandNorm = totalStrands > 1 ? strandIdx / (totalStrands - 1) - 0.5 : 0
        // Envoltória suave nas bordas laterais + dois pulsos vocais viajando ao longo da fita
        const edgeFade = Math.sin(Math.min(1, Math.max(0, normX)) * Math.PI)
        const d1 = (normX - pulseCenter1) / 0.15
        const d2 = (normX - pulseCenter2) / 0.19
        const vocalBurst = Math.exp(-d1 * d1) * 1.15 + Math.exp(-d2 * d2) * 0.72

        // Interação suave com a posição do mouse ao longo da onda
        const dMouse = (normX - pointerX) / 0.17
        const mouseLift = Math.exp(-dMouse * dMouse) * (pointerY - 0.5) * -36

        const primaryWave =
          Math.sin(normX * Math.PI * 3.4 + phase + strandNorm * 0.85) * (20 + vocalBurst * 26)
        const harmonicWave =
          Math.cos(normX * Math.PI * 6.8 - phase * 0.72 + strandNorm * 1.7) * (7 + vocalBurst * 11)
        const strandSpread = strandNorm * (24 + vocalBurst * 30 + Math.sin(normX * Math.PI * 2 + phase * 0.5) * 12)

        const baseline = ribbonBaseY + (normX - 0.5) * ribbonSlope
        return baseline + (primaryWave + harmonicWave + strandSpread) * (0.25 + edgeFade * 0.75) + mouseLift * edgeFade
      }

      const step = Math.max(12, Math.floor(width / 92))
      const totalStrands = 5

      // Gradiente horizontal da fita principal (transparente nas pontas -> laranja P4C -> brilho branco central)
      const mainStrokeGrad = ctx.createLinearGradient(0, 0, width, 0)
      mainStrokeGrad.addColorStop(0, "rgba(255, 122, 61, 0)")
      mainStrokeGrad.addColorStop(0.16, isLight ? "rgba(217, 84, 26, 0.2)" : "rgba(255, 122, 61, 0.24)")
      mainStrokeGrad.addColorStop(0.46, isLight ? "rgba(217, 84, 26, 0.42)" : "rgba(255, 148, 96, 0.52)")
      mainStrokeGrad.addColorStop(0.56, isLight ? "rgba(15, 23, 42, 0.22)" : "rgba(255, 255, 255, 0.44)")
      mainStrokeGrad.addColorStop(0.84, isLight ? "rgba(217, 84, 26, 0.18)" : "rgba(255, 122, 61, 0.2)")
      mainStrokeGrad.addColorStop(1, "rgba(255, 122, 61, 0)")

      const softStrokeGrad = ctx.createLinearGradient(0, 0, width, 0)
      softStrokeGrad.addColorStop(0, "rgba(255, 255, 255, 0)")
      softStrokeGrad.addColorStop(0.22, isLight ? "rgba(15, 23, 42, 0.065)" : "rgba(255, 255, 255, 0.09)")
      softStrokeGrad.addColorStop(0.5, isLight ? "rgba(217, 84, 26, 0.16)" : "rgba(255, 122, 61, 0.19)")
      softStrokeGrad.addColorStop(0.78, isLight ? "rgba(15, 23, 42, 0.065)" : "rgba(255, 255, 255, 0.09)")
      softStrokeGrad.addColorStop(1, "rgba(255, 255, 255, 0)")

      // Desenha os 5 filamentos acoplados do feixe de áudio
      for (let s = 0; s < totalStrands; s++) {
        const isCore = s === 2
        const isInner = s === 1 || s === 3
        ctx.beginPath()
        for (let x = 0; x <= width + step; x += step) {
          const normX = x / Math.max(1, width)
          const y = sampleRibbonY(normX, s, totalStrands)
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = isCore ? mainStrokeGrad : softStrokeGrad
        ctx.lineWidth = isCore ? 1.55 : isInner ? 1.0 : 0.75
        ctx.stroke()
      }

      // Micro-barras verticais de espectro discretas acopladas ao pulso principal
      const spectrumCount = width < 640 ? 22 : 42
      ctx.lineWidth = 1
      for (let i = 1; i < spectrumCount; i++) {
        const normX = i / spectrumCount
        const x = normX * width
        const d1 = (normX - pulseCenter1) / 0.14
        const d2 = (normX - pulseCenter2) / 0.16
        const energy = Math.exp(-d1 * d1) + Math.exp(-d2 * d2) * 0.65
        if (energy < 0.12) continue
        const yTop = sampleRibbonY(normX, 0, totalStrands)
        const yBot = sampleRibbonY(normX, totalStrands - 1, totalStrands)
        const alpha = Math.min(0.28, energy * (isLight ? 0.16 : 0.22))
        ctx.strokeStyle = i % 3 === 0
          ? isLight
            ? `rgba(217, 84, 26, ${alpha})`
            : `rgba(255, 122, 61, ${alpha})`
          : isLight
            ? `rgba(15, 23, 42, ${alpha * 0.55})`
            : `rgba(255, 255, 255, ${alpha * 0.55})`
        ctx.beginPath()
        ctx.moveTo(x, yTop)
        ctx.lineTo(x, yBot)
        ctx.stroke()
      }

      // 3 nós de keyframe (losangos de edição) viajando sobre o filamento central
      const keyframes = [0.22 + p * 0.12, 0.5 + Math.sin(p * Math.PI) * 0.08, 0.78 - p * 0.12]
      for (let k = 0; k < keyframes.length; k++) {
        const kx = keyframes[k] * width
        const ky = sampleRibbonY(keyframes[k], 2, totalStrands)
        const size = k === 1 ? 4.2 : 3.2
        ctx.save()
        ctx.translate(kx, ky)
        ctx.rotate(Math.PI / 4)
        ctx.fillStyle = k === 1
          ? isLight
            ? "rgba(217, 84, 26, 0.75)"
            : "rgba(255, 122, 61, 0.85)"
          : isLight
            ? "rgba(15, 23, 42, 0.28)"
            : "rgba(255, 255, 255, 0.52)"
        ctx.fillRect(-size / 2, -size / 2, size, size)
        ctx.restore()
      }

      // ---------------------------------------------------------------------
      // 3) Marcas sutis de enquadramento (viewfinder de câmera nas bordas)
      // ---------------------------------------------------------------------
      if (width >= 760) {
        const markAlpha = isLight ? 0.11 : 0.09
        ctx.strokeStyle = isLight ? `rgba(15, 23, 42, ${markAlpha})` : `rgba(255, 255, 255, ${markAlpha})`
        ctx.lineWidth = 1
        const mx = 28 + pxShift * 0.18
        const my = 124 + pyShift * 0.18
        const crosses = [
          [mx, my],
          [width - mx, my],
          [mx, height - 58 + pyShift * 0.18],
          [width - mx, height - 58 + pyShift * 0.18],
        ]
        for (const [cx, cy] of crosses) {
          ctx.beginPath()
          ctx.moveTo(cx - 5, cy)
          ctx.lineTo(cx + 5, cy)
          ctx.moveTo(cx, cy - 5)
          ctx.lineTo(cx, cy + 5)
          ctx.stroke()
        }
      }

      // ---------------------------------------------------------------------
      // 4) Régua real de Timeline de Edição + Playhead + Timecode na base
      // ---------------------------------------------------------------------
      const rulerY = height - 22
      const padX = 28
      const trackW = Math.max(1, width - padX * 2)
      const playheadX = padX + trackW * p

      // Linha base da régua
      ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.09)" : "rgba(255, 255, 255, 0.08)"
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(padX, rulerY)
      ctx.lineTo(width - padX, rulerY)
      ctx.stroke()

      // Progresso percorrido em laranja suave
      const progGrad = ctx.createLinearGradient(padX, 0, Math.max(padX + 1, playheadX), 0)
      progGrad.addColorStop(0, "rgba(255, 122, 61, 0.08)")
      progGrad.addColorStop(1, isLight ? "rgba(217, 84, 26, 0.55)" : "rgba(255, 122, 61, 0.62)")
      ctx.strokeStyle = progGrad
      ctx.beginPath()
      ctx.moveTo(padX, rulerY)
      ctx.lineTo(playheadX, rulerY)
      ctx.stroke()

      // Ticks de frames na régua
      const tickStep = width < 640 ? 28 : 22
      const totalTicks = Math.floor(trackW / tickStep)
      ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.11)" : "rgba(255, 255, 255, 0.1)"
      ctx.beginPath()
      for (let i = 0; i <= totalTicks; i++) {
        const tx = padX + i * tickStep
        const isMajor = i % 5 === 0
        const hTick = isMajor ? 6 : 3
        ctx.moveTo(tx, rulerY - hTick)
        ctx.lineTo(tx, rulerY + (isMajor ? 2 : 0))
      }
      ctx.stroke()

      // Playhead vertical P4C (haste + losango/ponto branco-laranja)
      ctx.strokeStyle = isLight ? "rgba(217, 84, 26, 0.72)" : "rgba(255, 122, 61, 0.85)"
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(playheadX, rulerY - 9)
      ctx.lineTo(playheadX, rulerY + 5)
      ctx.stroke()

      ctx.fillStyle = isLight ? "#d9541a" : "#ffffff"
      ctx.beginPath()
      ctx.arc(playheadX, rulerY - 9, 2.3, 0, Math.PI * 2)
      ctx.fill()

      // Timecode discreto acompanhando o playhead em telas desktop
      if (width >= 640) {
        ctx.font = '500 10px "Geist Mono", ui-monospace, monospace'
        ctx.fillStyle = isLight ? "rgba(15, 23, 42, 0.42)" : "rgba(255, 255, 255, 0.36)"
        const tc = formatTimecode(p)
        const textAlignRight = playheadX > width - 110
        ctx.textAlign = textAlignRight ? "right" : "left"
        ctx.fillText(tc, textAlignRight ? playheadX - 8 : playheadX + 8, rulerY - 8)
      }

      // ---------------------------------------------------------------------
      // 5) Partículas sutis em 2 planos de parallax (profundidade 3D)
      // ---------------------------------------------------------------------
      for (const pt of particles) {
        const px =
          (((pt.x * width + p * 110 * pt.depth + pxShift * pt.depth) % (width + 40)) + width + 40) %
            (width + 40) -
          20
        const py =
          (((pt.y * height - p * 145 * pt.depth + pyShift * pt.depth) % (height + 40)) + height + 40) %
            (height + 40) -
          20
        ctx.fillStyle = pt.accent
          ? isLight
            ? "rgba(217, 84, 26, 0.28)"
            : "rgba(255, 134, 78, 0.34)"
          : isLight
            ? `rgba(15, 23, 42, ${pt.depth > 1 ? 0.14 : 0.08})`
            : `rgba(255, 255, 255, ${pt.depth > 1 ? 0.18 : 0.09})`
        ctx.beginPath()
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const tick = () => {
      if (document.hidden) {
        rafId = 0
        return
      }
      time += 0.016
      scrollCurrent += (scrollTarget - scrollCurrent) * 0.09
      pointerX += (pointerTargetX - pointerX) * 0.08
      pointerY += (pointerTargetY - pointerY) * 0.08
      draw(false)
      rafId = requestAnimationFrame(tick)
    }

    resize()
    updateScrollTarget()
    scrollCurrent = scrollTarget
    draw(true)

    window.addEventListener("resize", resize, { passive: true })
    window.addEventListener(
      "scroll",
      () => {
        updateScrollTarget()
        if (reduced) {
          scrollCurrent = scrollTarget
          draw(true)
        }
      },
      { passive: true },
    )

    if (!reduced) {
      if (hasFinePointer()) {
        window.addEventListener(
          "pointermove",
          (e) => {
            pointerTargetX = e.clientX / Math.max(1, width)
            pointerTargetY = e.clientY / Math.max(1, height)
          },
          { passive: true },
        )
      }
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && !rafId) rafId = requestAnimationFrame(tick)
      })
      rafId = requestAnimationFrame(tick)
    }
  }

  // =========================================================================
  // 2. Cursor Customizado Suave (inspirado em moonshot.ai)
  //    Ativo somente em desktop com ponteiro fino e sem reduced-motion.
  // =========================================================================
  const initCustomCursor = () => {
    if (prefersReducedMotion() || !hasFinePointer()) {
      document.documentElement.dataset.customCursor = "disabled"
      return
    }

    const ring = document.createElement("div")
    ring.id = "p4c-cursor-ring"
    ring.className = "p4c-cursor-ring"
    ring.setAttribute("aria-hidden", "true")

    const dot = document.createElement("div")
    dot.id = "p4c-cursor-dot"
    dot.className = "p4c-cursor-dot"
    dot.setAttribute("aria-hidden", "true")

    document.body.append(ring, dot)
    document.documentElement.dataset.customCursor = "active"

    let targetX = -100
    let targetY = -100
    let ringX = -100
    let ringY = -100
    let visible = false
    let rafId = 0

    const interactiveSelector =
      'a, button, summary, [role="tab"], input, select, textarea, label, .pillar-card, .bento-card, .demo-layer-pill'
    const lightSurfaceSelector =
      ".p4c-band--paper, .p4c-band--paper-grid, .p4c-band--paper-vault, .plan-sheet--paper, .request-sheet, .audio-preview img"
    const darkIslandSelector =
      ".plan-sheet--ink, .cta-ed-btn-primary, .flows-cta-primary, .flows-recipe-btn.is-active, .p4c-band--matte, .p4c-band--ink, .stage-frame"

    const computeOnLight = (x, y, fallbackTarget) => {
      const el =
        x >= 0 && y >= 0 && typeof document.elementFromPoint === "function"
          ? document.elementFromPoint(x, y) || fallbackTarget
          : fallbackTarget
      if (!el || !el.closest) return document.documentElement.classList.contains("light")

      // Cortina clara "Produza" ativa sobre o Hero
      const curtain = el.closest(".stage-curtain")
      if (curtain && parseFloat(getComputedStyle(curtain).opacity || "0") > 0.35) return true

      const darkHit = el.closest(darkIslandSelector)
      const lightHit = el.closest(lightSurfaceSelector)

      if (darkHit && lightHit) {
        // O ancestral mais interno vence (ex.: card preto .plan-sheet--ink dentro do papel #planos)
        return darkHit.contains(lightHit)
      }
      if (lightHit) return true
      if (darkHit) return false
      return document.documentElement.classList.contains("light")
    }

    const syncContrast = (x, y, fallbackTarget) => {
      const onLight = computeOnLight(x, y, fallbackTarget)
      ring.classList.toggle("is-on-light", onLight)
      dot.classList.toggle("is-on-light", onLight)
      document.documentElement.dataset.cursorContrast = onLight ? "dark-on-light" : "light-on-dark"
    }

    const hideCursor = () => {
      visible = false
      ring.classList.remove("is-visible", "is-hover", "is-pressed")
      dot.classList.remove("is-visible", "is-hover")
    }

    const loop = () => {
      ringX += (targetX - ringX) * 0.18
      ringY += (targetY - ringY) * 0.18
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`
      if (visible && !document.hidden) {
        rafId = requestAnimationFrame(loop)
      } else {
        rafId = 0
      }
    }

    const updateFromPointer = (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        hideCursor()
        document.documentElement.dataset.customCursor = "disabled"
        return
      }
      if (document.documentElement.dataset.customCursor !== "active") {
        document.documentElement.dataset.customCursor = "active"
      }
      targetX = e.clientX
      targetY = e.clientY
      if (!visible) {
        ringX = targetX
        ringY = targetY
        visible = true
        ring.classList.add("is-visible")
        dot.classList.add("is-visible")
      }
      const overInteractive = Boolean(e.target && e.target.closest && e.target.closest(interactiveSelector))
      ring.classList.toggle("is-hover", overInteractive)
      dot.classList.toggle("is-hover", overInteractive)
      syncContrast(targetX, targetY, e.target)
      if (!rafId) rafId = requestAnimationFrame(loop)
    }

    window.addEventListener("pointermove", updateFromPointer, { passive: true })
    window.addEventListener(
      "scroll",
      () => {
        if (visible) syncContrast(targetX, targetY, null)
      },
      { passive: true },
    )
    window.addEventListener(
      "pointerdown",
      (e) => {
        updateFromPointer(e)
        if (!e.pointerType || e.pointerType === "mouse" || e.pointerType === "pen") {
          ring.classList.add("is-pressed")
        }
      },
      { passive: true },
    )
    window.addEventListener("pointerup", () => ring.classList.remove("is-pressed"), { passive: true })
    document.addEventListener("mouseleave", hideCursor)
    window.addEventListener("blur", hideCursor)
  }

  // =========================================================================
  // 3. Demonstrações Interativas Antes × Depois (inspiradas em fish.audio)
  // =========================================================================
  const initInteractiveDemos = () => {
    const root = document.getElementById("p4c-interactive-demos")
    if (!root) return

    const tabButtons = Array.from(root.querySelectorAll("[data-demo-tab]"))
    const panels = Array.from(root.querySelectorAll("[data-demo-panel]"))

    const activateTab = (name) => {
      tabButtons.forEach((btn) => {
        const active = btn.getAttribute("data-demo-tab") === name
        btn.classList.toggle("is-active", active)
        btn.setAttribute("aria-selected", String(active))
      })
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute("data-demo-panel") !== name
      })
      if (name === "silencios") renderSilenceWave()
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn.getAttribute("data-demo-tab")))
    })

    // --- Demo 1: Remoção de Silêncios (Antes × Depois + Canvas Timeline) ---
    let silenceMode = "antes"
    const silenceCanvas = document.getElementById("demo-silence-canvas")
    const silenceMetric = document.getElementById("demo-silence-metric")
    const silenceCaption = document.getElementById("demo-silence-caption")

    // Blocos: [duração relativa, isSpeech]
    const segments = [
      [0.14, true],
      [0.11, false],
      [0.16, true],
      [0.13, false],
      [0.15, true],
      [0.09, false],
      [0.14, true],
      [0.08, false],
    ]

    const renderSilenceWave = () => {
      if (!silenceCanvas) return
      const ctx = silenceCanvas.getContext("2d")
      if (!ctx) return
      const w = silenceCanvas.clientWidth || 540
      const h = silenceCanvas.clientHeight || 128
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      silenceCanvas.width = Math.max(1, Math.floor(w * dpr))
      silenceCanvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const isLight = document.documentElement.classList.contains("light")
      const mid = h / 2
      const activeSegments = silenceMode === "depois" ? segments.filter(([, speech]) => speech) : segments
      const total = activeSegments.reduce((acc, [d]) => acc + d, 0)
      const pad = 12
      const usableW = w - pad * 2
      let cursorX = pad

      activeSegments.forEach(([dur, speech], idx) => {
        const segW = (dur / total) * usableW
        // Fundo do trecho
        ctx.fillStyle = speech
          ? isLight
            ? "rgba(22, 163, 74, 0.14)"
            : "rgba(74, 222, 128, 0.14)"
          : isLight
            ? "rgba(239, 68, 68, 0.12)"
            : "rgba(248, 113, 113, 0.16)"
        ctx.fillRect(cursorX + 2, 16, Math.max(4, segW - 4), h - 32)

        // Barras de amplitude
        const bars = Math.max(4, Math.floor(segW / 7))
        for (let i = 0; i < bars; i++) {
          const bx = cursorX + 4 + (i / bars) * Math.max(4, segW - 8)
          const bh = speech
            ? 14 + Math.abs(Math.sin(idx * 2.1 + i * 0.72)) * (h * 0.34)
            : 2 + (i % 2) * 2
          ctx.fillStyle = speech ? "#ff7a3d" : isLight ? "rgba(220, 38, 38, 0.45)" : "rgba(248, 113, 113, 0.55)"
          ctx.fillRect(bx, mid - bh, 3.5, bh * 2)
        }
        cursorX += segW
      })
    }

    root.querySelectorAll("[data-silence-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        silenceMode = btn.getAttribute("data-silence-mode")
        root
          .querySelectorAll("[data-silence-mode]")
          .forEach((b) => b.classList.toggle("is-active", b === btn))
        if (silenceMetric) {
          silenceMetric.textContent =
            silenceMode === "depois" ? "09:42 · −32% pausas removidas no seu PC" : "14:20 · 4 pausas longas detectadas"
        }
        if (silenceCaption) {
          silenceCaption.textContent =
            silenceMode === "depois"
              ? "Depois da P4C: silêncios e respirações longas cortados mantendo transições naturais sem estalos."
              : "Antes da P4C: pausas longas em vermelho derrubam a retenção nos primeiros segundos do vídeo."
        }
        renderSilenceWave()
      })
    })
    window.addEventListener("resize", renderSilenceWave, { passive: true })
    renderSilenceWave()

    // --- Demo 2: Legendas Personalizadas ao vivo ---
    const subStageText = document.getElementById("demo-sub-text")
    const subStateBadge = document.getElementById("demo-sub-badge")
    let subMode = "depois"
    let subPreset = "pop"

    const applySubDemo = () => {
      if (!subStageText) return
      subStageText.hidden = subMode === "antes"
      subStageText.dataset.preset = subPreset
      if (subStateBadge) {
        subStateBadge.textContent =
          subMode === "antes"
            ? "Antes · Vídeo sem legenda"
            : subPreset === "pop"
              ? "Depois · Shorts Pop (contorno preto)"
              : subPreset === "poppins"
                ? "Depois · Poppins Azul (sem borda)"
                : "Depois · Podcast Clean"
      }
    }

    root.querySelectorAll("[data-sub-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        subMode = btn.getAttribute("data-sub-mode")
        root.querySelectorAll("[data-sub-mode]").forEach((b) => b.classList.toggle("is-active", b === btn))
        applySubDemo()
      })
    })
    root.querySelectorAll("[data-sub-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        subPreset = btn.getAttribute("data-sub-preset")
        subMode = "depois"
        root.querySelectorAll("[data-sub-mode]").forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-sub-mode") === "depois"))
        root.querySelectorAll("[data-sub-preset]").forEach((b) => b.classList.toggle("is-active", b === btn))
        applySubDemo()
      })
    })
    applySubDemo()

    // --- Demo 3: Narração Local v2 (Kokoro-82M PT-BR / Chatterbox) ---
    const ttsSummary = document.getElementById("demo-tts-summary")
    const ttsQuote = document.getElementById("demo-tts-quote")
    const ttsMeta = document.getElementById("demo-tts-meta")
    const ttsConfigs = {
      antes: {
        summary: "Antes · TTS robótico genérico (monótono, pausas artificiais)",
        quote: "“Bem... vindo... ao... nosso... canal... hoje... vamos... falar... de... edição.”",
        meta: "Entonação plana · sem controle de estilo · soa sintético em vídeos longos",
      },
      kokoro: {
        summary: "Depois · Narração em português no processador",
        quote: "“Bem-vindo ao canal! Hoje eu vou te mostrar como editar seu vídeo em metade do tempo — direto no PC.”",
        meta: "Vozes nativas PT-BR (Dora, Alex, Santa) · ~340 MB · R$ 0 por caractere",
      },
      chatterbox: {
        summary: "Depois · Voz clonada com entonação expressiva",
        quote: "“Olha a diferença na entonação: ritmo vivo, pausas naturais e a sua própria voz narrando o roteiro!”",
        meta: "Estilos Neutro / Calmo / Animado / Profissional · 100% local com consentimento",
      },
    }
    root.querySelectorAll("[data-tts-engine]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-tts-engine")
        const cfg = ttsConfigs[key]
        if (!cfg) return
        root.querySelectorAll("[data-tts-engine]").forEach((b) => b.classList.toggle("is-active", b === btn))
        if (ttsSummary) ttsSummary.textContent = cfg.summary
        if (ttsQuote) ttsQuote.textContent = cfg.quote
        if (ttsMeta) ttsMeta.textContent = cfg.meta
      })
    })

    // --- Demo 4: Identidade Visual em Camadas SVG Editáveis ---
    const svgRoot = document.getElementById("demo-brand-svg")
    const svgPaletteStatus = document.getElementById("demo-brand-palette")
    const palettes = {
      padaria: { bg: "#2b1912", primary: "#f59e0b", accent: "#fff3e0", label: "Padaria Trigo & Brasa · #2B1912 / #F59E0B / #FFF3E0" },
      tech: { bg: "#0f172a", primary: "#ff7a3d", accent: "#38bdf8", label: "Estúdio Pulse · #0F172A / #FF7A3D / #38BDF8" },
      barbearia: { bg: "#141417", primary: "#d97706", accent: "#e5e7eb", label: "Barbearia Navalha Fina · #141417 / #D97706 / #E5E7EB" },
    }

    root.querySelectorAll("[data-brand-palette]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-brand-palette")
        const pal = palettes[key]
        if (!pal || !svgRoot) return
        root.querySelectorAll("[data-brand-palette]").forEach((b) => b.classList.toggle("is-active", b === btn))
        svgRoot.querySelector("#layer-bg")?.setAttribute("fill", pal.bg)
        svgRoot.querySelector("#layer-symbol")?.setAttribute("fill", pal.primary)
        svgRoot.querySelector("#layer-accent")?.setAttribute("fill", pal.accent)
        svgRoot.querySelector("#layer-text")?.setAttribute("fill", pal.accent)
        if (svgPaletteStatus) svgPaletteStatus.textContent = pal.label
      })
    })

    root.querySelectorAll("[data-svg-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const layerId = btn.getAttribute("data-svg-layer")
        const el = svgRoot?.querySelector(`#${layerId}`)
        if (!el) return
        const isHidden = btn.getAttribute("aria-pressed") === "false"
        btn.setAttribute("aria-pressed", String(isHidden))
        btn.classList.toggle("is-off", !isHidden)
        el.style.opacity = isHidden ? "1" : "0.08"
      })
    })
  }

  // =========================================================================
  // 4. Parallax 3D de Scroll na Galeria Editorial das 4 Ferramentas
  //    Os ícones 3D à frente dos quadrados deslizam em velocidade diferente
  //    ao rolar a página, com leve rotação orgânica e reação ao mouse.
  // =========================================================================
  const initToolsParallax = () => {
    const items = Array.from(document.querySelectorAll(".tool-float-3d"))
    if (!items.length) return

    if (prefersReducedMotion()) {
      items.forEach((el) => {
        el.style.transform = "translate3d(0, 0, 0)"
      })
      return
    }

    const states = items.map((el) => ({
      el,
      stage: el.closest(".tool-square-stage") || el.parentElement,
      speedY: parseFloat(el.dataset.parallaxSpeed || "-70"),
      maxRot: parseFloat(el.dataset.parallaxRot || "-8"),
      shiftX: parseFloat(el.dataset.parallaxX || "0"),
      curY: 0,
      curX: 0,
      curR: 0,
    }))

    let pointerNx = 0
    let pointerNy = 0
    let rafId = 0
    const compact = window.matchMedia("(max-width: 1024px), (pointer: coarse), (hover: none)")

    const step = () => {
      if (document.hidden) {
        rafId = 0
        return
      }
      if (compact.matches) {
        states.forEach(({ el }) => { el.style.transform = "" })
        rafId = 0
        return
      }
      const vh = window.innerHeight || 800
      let needsMore = false

      for (const s of states) {
        const rect = s.stage.getBoundingClientRect()
        // Progresso normalizado: -1 (entrando por baixo) -> 0 (centro) -> +1 (saindo por cima)
        const center = rect.top + rect.height * 0.5
        const raw = (vh * 0.5 - center) / (vh * 0.65)
        const progress = Math.max(-1.25, Math.min(1.25, raw))

        const targetY = progress * s.speedY + pointerNy * 8
        const targetX = progress * s.shiftX + pointerNx * 10
        const targetR = progress * s.maxRot + pointerNx * 2.5

        s.curY += (targetY - s.curY) * 0.11
        s.curX += (targetX - s.curX) * 0.11
        s.curR += (targetR - s.curR) * 0.11

        if (
          Math.abs(targetY - s.curY) > 0.08 ||
          Math.abs(targetX - s.curX) > 0.08 ||
          Math.abs(targetR - s.curR) > 0.03
        ) {
          needsMore = true
        }

        s.el.style.transform = `translate3d(${s.curX.toFixed(2)}px, ${s.curY.toFixed(2)}px, 0) rotate(${s.curR.toFixed(2)}deg)`
      }

      if (needsMore) {
        rafId = requestAnimationFrame(step)
      } else {
        rafId = 0
      }
    }

    const requestTick = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(step)
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true })
    window.addEventListener("resize", requestTick, { passive: true })
    compact.addEventListener("change", requestTick)
    if (hasFinePointer()) {
      window.addEventListener(
        "pointermove",
        (e) => {
          pointerNx = e.clientX / Math.max(1, window.innerWidth) - 0.5
          pointerNy = e.clientY / Math.max(1, window.innerHeight) - 0.5
          requestTick()
        },
        { passive: true },
      )
    }
    requestTick()
  }

  // =========================================================================
  // 5. Transição Cinematográfica do Palco / Vídeo ("Produza" + Entrada 3D)
  //    Scroll-driven nativo com position: sticky (zero scroll-hijacking):
  //    0.00-0.28: Cortina "Produza" preenche a tela sob o header e abre
  //    0.20-0.48: Palco entra em perspectiva 3D + frase manifesto
  //    0.48-0.76: Palco plano 100% interativo (dock + legendas clicáveis)
  //    0.76-1.00: Palco sobe suavemente revelando frase ponte das ferramentas
  // =========================================================================
  const initStageCinema = () => {
    const track = document.getElementById("palco-demo")
    const heroInner = document.querySelector(".hero-inner")
    const curtain = document.getElementById("stage-curtain")
    const stage = document.getElementById("stage-cinema-stage")
    const quote = document.getElementById("stage-cinema-quote")
    const dockWrap = document.getElementById("stage-dock-wrap")
    const outro = document.getElementById("stage-cinema-outro")
    if (!track || !curtain || !stage) return

    const clamp01 = (v) => Math.max(0, Math.min(1, v))
    const seg = (p, a, b) => clamp01((p - a) / Math.max(0.0001, b - a))
    const smooth = (t) => t * t * (3 - 2 * t)
    const lerp = (a, b, t) => a + (b - a) * t

    let targetP = 0
    let currentP = 0
    let targetEntry = 0
    let currentEntry = 0
    let rafId = 0

    const isDisabled = () => prefersReducedMotion() || window.innerWidth <= 1024 || !hasFinePointer()

    const resetStyles = () => {
      stage.style.transform = ""
      stage.style.opacity = ""
      curtain.style.transform = ""
      curtain.style.opacity = ""
      if (quote) {
        quote.style.opacity = "0"
        quote.style.transform = ""
      }
      if (outro) {
        outro.style.opacity = "0"
        outro.style.transform = ""
      }
      if (dockWrap) dockWrap.style.opacity = "1"
      if (heroInner) {
        heroInner.style.transform = ""
        heroInner.style.opacity = ""
      }
    }

    const computeTargets = () => {
      const rect = track.getBoundingClientRect()
      const vh = Math.max(1, window.innerHeight)
      const scrollable = Math.max(1, track.offsetHeight - vh)
      targetEntry = clamp01((vh - rect.top) / vh)
      targetP = clamp01(-rect.top / scrollable)
    }

    const applyFrame = (p, entry) => {
      // 0) Hero recua suavemente atrás enquanto a tela "Produza" sobe substituindo-a
      if (heroInner) {
        const cover = smooth(entry)
        const hScale = lerp(1, 0.94, cover)
        const hOpacity = lerp(1, 0.15, cover)
        heroInner.style.transform = `scale(${hScale.toFixed(3)})`
        heroInner.style.opacity = hOpacity.toFixed(3)
      }

      // 1) Cortina "Produza": entra firme de baixo para cima e some entre p=0.13..0.29
      const curtainExit = smooth(seg(p, 0.13, 0.29))
      const curtainOpacity = 1 - curtainExit
      const curtainY = -curtainExit * 14
      curtain.style.opacity = curtainOpacity.toFixed(3)
      curtain.style.transform = `translate3d(0, ${curtainY.toFixed(2)}%, 0)`
      curtain.style.visibility = curtainOpacity < 0.01 ? "hidden" : "visible"

      const curtainInner = curtain.firstElementChild
      if (curtainInner) {
        const wordScale = lerp(0.92, 1.0, smooth(entry)) * lerp(1.0, 1.08, curtainExit)
        const wordY = lerp(24, 0, smooth(entry)) - curtainExit * 28
        curtainInner.style.transform = `translate3d(0, ${wordY.toFixed(1)}px, 0) scale(${wordScale.toFixed(3)})`
      }

      // 2) Entrada cinematográfica suave e ágil (p: 0.17 -> 0.40), estável e plana (0.40 -> 0.84), saída limpa (0.84 -> 0.99)
      const inT = smooth(seg(p, 0.17, 0.4))
      const outT = smooth(seg(p, 0.84, 0.99))

      const rotY = lerp(-7, 0, inT)
      const rotX = lerp(7.5, 0, inT) + lerp(0, 4, outT)
      const scale = lerp(0.86, 1, inT) * lerp(1, 0.95, outT)
      const transY = lerp(42, 0, inT) - lerp(0, window.innerHeight * 0.34, outT)
      const stageOpacity = smooth(seg(p, 0.16, 0.28)) * (1 - smooth(seg(p, 0.88, 0.99)))

      stage.style.opacity = stageOpacity.toFixed(3)
      stage.style.transform = `translate3d(0, ${transY.toFixed(1)}px, 0) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`
      stage.style.pointerEvents = stageOpacity > 0.6 && outT < 0.25 ? "auto" : "none"

      // 3) Frase manifesto sobreposta durante a aproximação 3D (p: 0.26 -> 0.48)
      if (quote) {
        const qIn = smooth(seg(p, 0.25, 0.34))
        const qOut = 1 - smooth(seg(p, 0.41, 0.49))
        const qAlpha = qIn * qOut
        const qY = lerp(16, 0, qIn) - (1 - qOut) * 14
        quote.style.opacity = qAlpha.toFixed(3)
        quote.style.transform = `translate3d(0, ${qY.toFixed(1)}px, 0)`
      }

      // 4) Dock interativo entra nítido quando o palco assenta plano
      if (dockWrap) {
        const dockAlpha = smooth(seg(p, 0.4, 0.5)) * (1 - smooth(seg(p, 0.76, 0.88)))
        dockWrap.style.opacity = dockAlpha.toFixed(3)
      }

      // 5) Frase ponte na saída (p: 0.80 -> 1.00)
      if (outro) {
        const oIn = smooth(seg(p, 0.8, 0.92))
        const oY = lerp(26, 0, oIn)
        outro.style.opacity = oIn.toFixed(3)
        outro.style.transform = `translate3d(0, ${oY.toFixed(1)}px, 0)`
      }
    }

    const tick = () => {
      if (isDisabled()) {
        resetStyles()
        rafId = 0
        return
      }
      computeTargets()
      const deltaP = targetP - currentP
      if (Math.abs(deltaP) > 0.35) {
        currentP = targetP
        currentEntry = targetEntry
      } else {
        currentP += deltaP * 0.26
        currentEntry += (targetEntry - currentEntry) * 0.26
      }
      applyFrame(currentP, currentEntry)

      if (Math.abs(targetP - currentP) > 0.0008 || Math.abs(targetEntry - currentEntry) > 0.001) {
        rafId = requestAnimationFrame(tick)
      } else {
        currentP = targetP
        currentEntry = targetEntry
        applyFrame(currentP, currentEntry)
        rafId = 0
      }
    }

    const requestTick = () => {
      if (isDisabled()) {
        resetStyles()
        return
      }
      computeTargets()
      if (Math.abs(targetP - currentP) > 0.35) {
        currentP = targetP
        currentEntry = targetEntry
        applyFrame(currentP, currentEntry)
      }
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick)
      }
    }

    computeTargets()
    currentP = targetP
    currentEntry = targetEntry
    if (!isDisabled()) applyFrame(currentP, currentEntry)

    window.addEventListener("scroll", requestTick, { passive: true })
    window.addEventListener("resize", requestTick, { passive: true })
  }

  // =========================================================================
  // 6. Parallax Suave das 3 Fotos Editoriais na Seção CRIE (#crie-local)
  // =========================================================================
  const initCreateParallax = () => {
    const photos = Array.from(document.querySelectorAll("[data-create-parallax]"))
    if (!photos.length || prefersReducedMotion()) return

    const states = photos.map((el) => ({
      el,
      speed: parseFloat(el.dataset.createParallax || "0"),
      curY: 0,
    }))

    let rafId = 0
    const step = () => {
      if (document.hidden || window.innerWidth <= 820) {
        rafId = 0
        return
      }
      const vh = window.innerHeight || 800
      let more = false
      for (const s of states) {
        const rect = s.el.getBoundingClientRect()
        const center = rect.top + rect.height * 0.5
        const progress = Math.max(-1.2, Math.min(1.2, (vh * 0.5 - center) / (vh * 0.7)))
        const targetY = progress * s.speed
        s.curY += (targetY - s.curY) * 0.11
        if (Math.abs(targetY - s.curY) > 0.08) more = true
        s.el.style.transform = `translate3d(0, ${s.curY.toFixed(2)}px, 0)`
      }
      rafId = more ? requestAnimationFrame(step) : 0
    }

    const requestTick = () => {
      if (!rafId && !document.hidden && window.innerWidth > 820) {
        rafId = requestAnimationFrame(step)
      }
    }

    window.addEventListener("scroll", requestTick, { passive: true })
    window.addEventListener("resize", requestTick, { passive: true })
    requestTick()
  }

  // =========================================================================
  // 7. Globo Terrestre 3D Pontilhado em Canvas (Tradução, Legendas & Dublagem)
  //    Continentes reais em grade halftone 3D (lat/lon -> esfera), arcos de
  //    luz laranja P4C saindo do Brasil para o mundo, rotação suave + arraste
  //    e foco animado ao selecionar qualquer idioma.
  // =========================================================================
  const initGlobalGlobe = () => {
    const canvas = document.getElementById("p4c-globe-canvas")
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = prefersReducedMotion()
    const DEG = Math.PI / 180

    // Polígonos simplificados reais dos continentes [lon, lat]
    const CONTINENTS = [
      // América do Norte + Central
      [
        [-168, 66], [-162, 70], [-140, 70], [-125, 70], [-105, 68], [-88, 63], [-78, 53], [-64, 59],
        [-55, 51], [-66, 44], [-71, 41], [-76, 35], [-81, 25], [-83, 30], [-90, 29], [-97, 26],
        [-97, 19], [-88, 21], [-83, 15], [-79, 9], [-84, 9], [-92, 15], [-105, 20], [-112, 24],
        [-117, 32], [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-164, 55],
      ],
      // Groenlândia
      [[-52, 60], [-42, 60], [-20, 70], [-18, 81], [-45, 83], [-68, 76], [-56, 68]],
      // América do Sul
      [
        [-78, 9], [-72, 12], [-61, 10], [-50, 1], [-35, -6], [-38, -14], [-41, -22], [-48, -26],
        [-53, -34], [-62, -40], [-66, -54], [-72, -55], [-74, -46], [-71, -30], [-70, -18],
        [-81, -5], [-79, 2],
      ],
      // Europa
      [
        [-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 62], [18, 70],
        [32, 70], [42, 66], [48, 56], [40, 47], [28, 41], [23, 37], [16, 39], [12, 44], [5, 43],
        [-2, 37],
      ],
      // Reino Unido & Irlanda
      [[-10, 51], [-5, 50], [2, 51], [0, 58], [-6, 58]],
      // África
      [
        [-17, 15], [-13, 28], [-6, 36], [10, 37], [16, 32], [32, 31], [38, 21], [43, 12],
        [51, 12], [41, -2], [40, -15], [33, -26], [28, -33], [18, -34], [14, -22], [12, -6],
        [9, 4], [2, 6], [-8, 5], [-15, 11],
      ],
      // Madagascar
      [[44, -25], [47, -25], [50, -13], [44, -17]],
      // Ásia + Oriente Médio + Índia + Sudeste Asiático
      [
        [27, 41], [40, 42], [48, 46], [56, 56], [62, 68], [85, 73], [115, 73], [145, 71],
        [176, 66], [162, 58], [142, 54], [135, 44], [129, 35], [122, 39], [122, 30], [116, 22],
        [108, 16], [109, 10], [103, 2], [98, 16], [90, 22], [80, 14], [77, 8], [72, 20],
        [66, 25], [56, 26], [59, 22], [45, 13], [35, 29], [36, 36],
      ],
      // Japão
      [[130, 31], [136, 34], [141, 36], [145, 44], [140, 43], [136, 37], [130, 34]],
      // Indonésia / Filipinas (principais ilhas)
      [[95, 5], [106, -6], [120, -8], [118, 0], [104, 1]],
      [[120, 12], [126, 7], [123, 18], [120, 18]],
      // Austrália
      [[114, -22], [122, -17], [131, -12], [142, -11], [153, -26], [150, -37], [140, -38], [131, -32], [115, -34]],
      // Nova Zelândia
      [[167, -46], [174, -41], [178, -37], [173, -35], [168, -43]],
    ]

    const pointInPoly = (lon, lat, poly) => {
      let inside = false
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1]
        const xj = poly[j][0], yj = poly[j][1]
        const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi
        if (intersect) inside = !inside
      }
      return inside
    }

    const isLand = (lon, lat) => {
      for (const poly of CONTINENTS) {
        if (pointInPoly(lon, lat, poly)) return true
      }
      return false
    }

    const latLonToVec = (latDeg, lonDeg) => {
      const lat = latDeg * DEG
      const lon = lonDeg * DEG
      const cosLat = Math.cos(lat)
      return {
        x: cosLat * Math.sin(lon),
        y: -Math.sin(lat),
        z: cosLat * Math.cos(lon),
      }
    }

    // Polígonos geográficos individuais dos 8 países (para pintar a área demarcada com a bandeira real!)
    const COUNTRY_POLYS = {
      pt: [
        [
          [-73.5, -7.2], [-70.0, -4.2], [-69.8, 1.4], [-64.0, 2.2], [-60.0, 5.2], [-56.0, 1.8],
          [-51.5, 4.2], [-49.8, 0.2], [-45.0, -1.5], [-40.0, -2.8], [-35.0, -5.8], [-34.8, -8.5],
          [-38.5, -13.0], [-39.2, -18.0], [-41.0, -22.5], [-46.5, -24.0], [-48.5, -27.5],
          [-53.4, -33.7], [-57.6, -30.2], [-54.5, -25.5], [-57.8, -22.0], [-57.6, -17.5],
          [-60.5, -15.0], [-65.3, -10.5], [-69.5, -10.9], [-73.5, -7.2],
        ],
      ],
      en: [
        // Estados Unidos contíguo
        [
          [-124.7, 48.4], [-117.0, 49.0], [-104.0, 49.0], [-95.1, 49.0], [-89.0, 48.0],
          [-84.0, 46.5], [-82.5, 42.5], [-79.0, 43.2], [-75.0, 45.0], [-71.0, 45.2],
          [-67.0, 47.2], [-67.0, 44.8], [-70.0, 41.8], [-74.0, 40.5], [-75.5, 35.5],
          [-80.2, 25.4], [-82.5, 28.0], [-84.5, 30.0], [-89.5, 29.2], [-94.0, 29.6],
          [-97.2, 26.0], [-100.5, 29.0], [-104.5, 29.5], [-106.5, 31.8], [-111.0, 31.4],
          [-114.8, 32.7], [-117.2, 32.5], [-120.5, 34.5], [-122.5, 37.8], [-124.4, 40.5],
          [-124.6, 46.2],
        ],
        // Alasca
        [
          [-166.0, 60.0], [-162.0, 66.5], [-156.5, 71.2], [-141.0, 69.6], [-141.0, 60.2],
          [-150.0, 60.2], [-156.0, 57.0], [-163.0, 55.2],
        ],
      ],
      es: [
        [
          [-9.3, 43.0], [-7.5, 43.8], [-1.8, 43.4], [3.3, 42.4], [1.2, 40.8],
          [-0.4, 38.2], [-2.2, 36.7], [-5.6, 36.0], [-7.4, 37.2], [-7.0, 39.6],
          [-6.8, 41.8], [-8.9, 41.9],
        ],
      ],
      fr: [
        [
          [-4.8, 48.4], [-1.8, 49.7], [2.1, 51.0], [5.8, 49.5], [8.2, 49.0],
          [7.5, 47.6], [6.8, 45.8], [7.5, 43.8], [5.0, 43.3], [3.2, 42.4],
          [-1.8, 43.4], [-1.2, 45.6], [-2.5, 47.4],
        ],
      ],
      de: [
        [
          [6.0, 51.0], [7.2, 53.6], [8.8, 54.9], [10.0, 54.8], [13.8, 54.1],
          [14.7, 52.0], [15.0, 50.8], [12.3, 50.2], [13.8, 48.7], [12.8, 47.5],
          [10.2, 47.3], [7.6, 47.6], [7.8, 49.0], [6.2, 49.5],
        ],
      ],
      ja: [
        // Honshu + Kyushu
        [
          [130.0, 31.2], [131.6, 32.8], [134.8, 34.0], [136.8, 34.4], [139.8, 35.0],
          [140.9, 36.8], [141.9, 39.8], [141.3, 41.4], [140.0, 40.8], [139.0, 38.0],
          [136.6, 37.1], [133.2, 35.5], [130.8, 34.0], [129.6, 32.8],
        ],
        // Hokkaido
        [
          [140.0, 41.6], [142.8, 42.0], [145.6, 43.4], [144.6, 44.6], [141.7, 45.4],
          [140.2, 43.2],
        ],
      ],
      ko: [
        [
          [126.1, 37.8], [128.4, 38.5], [129.4, 36.8], [129.2, 35.1],
          [127.6, 34.6], [126.3, 34.5], [126.1, 36.4],
        ],
      ],
      it: [
        [
          [6.7, 45.9], [9.8, 46.6], [12.4, 46.8], [13.9, 45.6], [12.5, 44.2],
          [14.2, 42.4], [16.2, 41.8], [18.5, 40.2], [16.6, 38.9], [15.6, 37.9],
          [15.6, 39.6], [13.8, 41.2], [11.2, 42.6], [9.0, 44.4], [7.5, 43.8],
          [6.6, 44.8],
        ],
      ],
    }

    const pointInCountry = (key, lon, lat) => {
      const polys = COUNTRY_POLYS[key]
      if (!polys) return false
      for (const poly of polys) {
        if (pointInPoly(lon, lat, poly)) return true
      }
      return false
    }

    // Amostra cor exata da bandeira na coordenada normalizada (u: 0..1 oeste->leste, v: 0..1 norte->sul)
    const sampleFlagColor = (key, u, v) => {
      switch (key) {
        case "pt": {
          const dx = u - 0.5
          const dy = v - 0.5
          const r2 = dx * dx + dy * dy
          if (r2 < 0.025) {
            if (Math.abs(dy + dx * 0.25) < 0.022) return "#ffffff"
            return "#1d4ed8"
          }
          if (Math.abs(dx) / 0.4 + Math.abs(dy) / 0.36 < 1) return "#ffdf00"
          return "#00b84c"
        }
        case "en": {
          if (u < 0.43 && v < 0.53) {
            const gx = (u * 14) % 1
            const gy = (v * 11) % 1
            if (gx > 0.32 && gx < 0.68 && gy > 0.32 && gy < 0.68) return "#ffffff"
            return "#2563eb"
          }
          return Math.floor(v * 9) % 2 === 0 ? "#ef4444" : "#ffffff"
        }
        case "es":
          return v < 0.26 || v > 0.74 ? "#ef4444" : "#facc15"
        case "fr":
          return u < 0.34 ? "#2563eb" : u < 0.67 ? "#ffffff" : "#ef4444"
        case "de":
          return v < 0.33 ? "#3f3f46" : v < 0.67 ? "#ef4444" : "#facc15"
        case "ja": {
          const dx = u - 0.5
          const dy = v - 0.5
          return dx * dx + dy * dy < 0.068 ? "#ef4444" : "#ffffff"
        }
        case "ko": {
          const dx = u - 0.5
          const dy = v - 0.5
          if (dx * dx + dy * dy < 0.068) return dy < 0 ? "#ef4444" : "#2563eb"
          return "#ffffff"
        }
        case "it":
          return u < 0.34 ? "#22c55e" : u < 0.67 ? "#ffffff" : "#ef4444"
        default:
          return "#ffffff"
      }
    }

    // Pré-amostra pontos de alta densidade pintados com a bandeira dentro do contorno de cada país
    const countryFlagData = {}
    for (const [key, polys] of Object.entries(COUNTRY_POLYS)) {
      // Calcula bounding box do polígono principal (para mapear a bandeira perfeitamente no território principal)
      const mainPoly = polys[0]
      let minLon = 180, maxLon = -180, minLat = 90, maxLat = -90
      for (const [lo, la] of mainPoly) {
        if (lo < minLon) minLon = lo
        if (lo > maxLon) maxLon = lo
        if (la < minLat) minLat = la
        if (la > maxLat) maxLat = la
      }
      // Bounding box total (inclui ilhas/Alasca para varredura)
      let scanMinLon = minLon, scanMaxLon = maxLon, scanMinLat = minLat, scanMaxLat = maxLat
      for (const poly of polys) {
        for (const [lo, la] of poly) {
          if (lo < scanMinLon) scanMinLon = lo
          if (lo > scanMaxLon) scanMaxLon = lo
          if (la < scanMinLat) scanMinLat = la
          if (la > scanMaxLat) scanMaxLat = la
        }
      }
      const isLarge = key === "pt" || key === "en"
      const stepDeg = isLarge ? 1.55 : 0.92
      const pts = []
      for (let lat = scanMinLat; lat <= scanMaxLat; lat += stepDeg) {
        const cosLat = Math.max(0.25, Math.cos(lat * DEG))
        const lonStep = stepDeg / cosLat
        for (let lon = scanMinLon; lon <= scanMaxLon; lon += lonStep) {
          if (pointInCountry(key, lon, lat)) {
            const u = Math.max(0, Math.min(1, (lon - minLon) / Math.max(0.1, maxLon - minLon)))
            const v = Math.max(0, Math.min(1, (maxLat - lat) / Math.max(0.1, maxLat - minLat)))
            const vec = latLonToVec(lat, lon)
            pts.push({
              x: vec.x,
              y: vec.y,
              z: vec.z,
              color: sampleFlagColor(key, u, v),
            })
          }
        }
      }
      const borderPolys = polys.map((poly) => poly.map(([lo, la]) => latLonToVec(la, lo)))
      countryFlagData[key] = { points: pts, borderPolys, isLarge }
    }

    // Pré-amostra grade halftone esférica dos continentes (~1.700 pontos) marcando se pertence a algum país
    const landPoints = []
    for (let lat = -60; lat <= 82; lat += 3.2) {
      const cosLat = Math.max(0.18, Math.cos(lat * DEG))
      const lonStep = 3.2 / cosLat
      for (let lon = -180; lon < 180; lon += lonStep) {
        if (isLand(lon, lat)) {
          const v = latLonToVec(lat, lon)
          let owner = null
          for (const key of Object.keys(COUNTRY_POLYS)) {
            if (pointInCountry(key, lon, lat)) {
              owner = key
              break
            }
          }
          landPoints.push({
            x: v.x,
            y: v.y,
            z: v.z,
            owner,
            twinkle: (Math.abs(Math.sin(lat * 12.7 + lon * 7.3)) * 100) % 1,
          })
        }
      }
    }
    canvas.dataset.globePoints = String(landPoints.length)
    canvas.dataset.countryFlagPoints = String(
      Object.values(countryFlagData).reduce((acc, d) => acc + d.points.length, 0),
    )

    // Origem (Brasil) e idiomas suportados pela P4C com saudação traduzida para as caixinhas do globo
    const ORIGIN = { lat: -15.5, lon: -49.5, label: "Brasil", greeting: "Olá" }
    const LANGS = {
      pt: {
        name: "Português (Brasil)",
        greeting: "Olá",
        lat: -15.5,
        lon: -52.0,
        focusLon: -38.0,
        focusLat: 10.0,
        offset: { dx: 14, dy: 24 },
      },
      en: {
        name: "Inglês",
        greeting: "Hello",
        lat: 39.5,
        lon: -96.0,
        focusLon: -74.0,
        focusLat: 16.0,
        offset: { dx: -8, dy: -26 },
      },
      es: {
        name: "Espanhol",
        greeting: "Hola",
        lat: 40.4,
        lon: -3.7,
        focusLon: -18.0,
        focusLat: 22.0,
        offset: { dx: -36, dy: 14 },
      },
      fr: {
        name: "Francês",
        greeting: "Bonjour",
        lat: 46.8,
        lon: 2.3,
        focusLon: -12.0,
        focusLat: 26.0,
        offset: { dx: -26, dy: -26 },
      },
      de: {
        name: "Alemão",
        greeting: "Hallo",
        lat: 51.2,
        lon: 10.4,
        focusLon: 2.0,
        focusLat: 30.0,
        offset: { dx: 26, dy: -28 },
      },
      ja: {
        name: "Japonês",
        greeting: "こんにちは",
        lat: 36.2,
        lon: 138.2,
        focusLon: 136.0,
        focusLat: 28.0,
        offset: { dx: 10, dy: -26 },
      },
      ko: {
        name: "Coreano",
        greeting: "안녕하세요",
        lat: 36.5,
        lon: 127.8,
        focusLon: 128.0,
        focusLat: 28.0,
        offset: { dx: -16, dy: -26 },
      },
      it: {
        name: "Italiano",
        greeting: "Ciao",
        lat: 42.8,
        lon: 12.6,
        focusLon: 4.0,
        focusLat: 26.0,
        offset: { dx: 34, dy: 16 },
      },
    }

    const originVec = latLonToVec(ORIGIN.lat, ORIGIN.lon)
    const arcs = Object.entries(LANGS)
      .filter(([key]) => key !== "pt")
      .map(([key, info], idx) => {
        const endVec = latLonToVec(info.lat, info.lon)
        const dot = Math.max(-0.999, Math.min(0.999, originVec.x * endVec.x + originVec.y * endVec.y + originVec.z * endVec.z))
        const omega = Math.acos(dot)
        const sinOmega = Math.sin(omega) || 1
        const samples = []
        const steps = 44
        for (let i = 0; i <= steps; i++) {
          const t = i / steps
          const w1 = Math.sin((1 - t) * omega) / sinOmega
          const w2 = Math.sin(t * omega) / sinOmega
          const x = originVec.x * w1 + endVec.x * w2
          const y = originVec.y * w1 + endVec.y * w2
          const z = originVec.z * w1 + endVec.z * w2
          const lift = 1 + Math.sin(t * Math.PI) * 0.2
          samples.push({ x: x * lift, y: y * lift, z: z * lift })
        }
        return { key, info, endVec, samples, phaseOffset: idx * 0.17 }
      })

    let activeLang = "en"
    let width = 460
    let height = 460
    let dpr = 1
    // Ângulo inicial enquadrando Brasil + Estados Unidos de frente
    let rotY = 74 * DEG
    let rotX = 16 * DEG * 0.55
    let targetRotY = null
    let targetRotX = rotX
    let dragPointer = null
    let dragStartX = 0
    let dragStartY = 0
    let inView = true
    let rafId = 0
    let time = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.round(rect.width || 460)
      height = Math.round(rect.height || 460)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const project = (vx, vy, vz, cosY, sinY, cosX, sinX) => {
      const x1 = vx * cosY + vz * sinY
      const z1 = -vx * sinY + vz * cosY
      const y2 = vy * cosX - z1 * sinX
      const z2 = vy * sinX + z1 * cosX
      return { x: x1, y: y2, z: z2 }
    }

    // Desenha o território demarcado de um país pintado com a sua bandeira em pontos halftone 3D
    const drawFlagCountry = (countryKey, cx, cy, radius, cosY, sinY, cosX, sinX) => {
      const data = countryFlagData[countryKey]
      if (!data) return

      // 1) Contorno sutil demarcando o território do país na esfera
      ctx.save()
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)"
      ctx.lineWidth = 0.9
      for (const poly of data.borderPolys) {
        ctx.beginPath()
        let started = false
        for (let i = 0; i <= poly.length; i++) {
          const v = poly[i % poly.length]
          const p = project(v.x, v.y, v.z, cosY, sinY, cosX, sinX)
          if (p.z <= 0.02) {
            started = false
            continue
          }
          const sx = cx + p.x * radius
          const sy = cy + p.y * radius
          if (!started) {
            ctx.moveTo(sx, sy)
            started = true
          } else {
            ctx.lineTo(sx, sy)
          }
        }
        ctx.stroke()
      }
      ctx.restore()

      // 2) Pontos halftone de alta densidade pintados com as cores reais da bandeira
      const pts = data.points
      const baseSize = data.isLarge ? 2.2 : 2.35
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i]
        const p = project(pt.x, pt.y, pt.z, cosY, sinY, cosX, sinX)
        if (p.z <= 0.02) continue
        const facing = Math.max(0, p.z)
        const alpha = Math.min(1, 0.35 + facing * 0.65)
        const size = baseSize * (0.65 + facing * 0.55)
        const sx = cx + p.x * radius
        const sy = cy + p.y * radius
        ctx.globalAlpha = alpha
        ctx.fillStyle = pt.color
        ctx.fillRect(sx - size * 0.5, sy - size * 0.5, size, size)
      }
      ctx.globalAlpha = 1
    }

    const draw = () => {
      const isLight = document.documentElement.classList.contains("light")
      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.5
      const cy = height * 0.5
      const radius = Math.min(width, height) * 0.42

      const cosY = Math.cos(rotY)
      const sinY = Math.sin(rotY)
      const cosX = Math.cos(rotX)
      const sinX = Math.sin(rotX)

      // Halo atmosférico discreto atrás da esfera
      const atmo = ctx.createRadialGradient(cx - radius * 0.18, cy - radius * 0.14, radius * 0.15, cx, cy, radius * 1.18)
      atmo.addColorStop(0, isLight ? "rgba(255, 122, 61, 0.08)" : "rgba(255, 122, 61, 0.07)")
      atmo.addColorStop(0.62, isLight ? "rgba(15, 23, 42, 0.04)" : "rgba(255, 255, 255, 0.025)")
      atmo.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = atmo
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2)
      ctx.fill()

      // Contorno sutilíssimo da esfera
      ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.09)" : "rgba(255, 255, 255, 0.06)"
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.stroke()

      // Países que recebem pintura de bandeira:
      // - Brasil selecionado ("pt"): pinta TODOS os 8 países (Brasil + todos os destinos)
      // - País único selecionado: pinta somente o Brasil (origem) + o país selecionado
      const paintedSet =
        activeLang === "pt"
          ? new Set(Object.keys(COUNTRY_POLYS))
          : new Set(["pt", activeLang])
      canvas.dataset.paintedCountries = String(paintedSet.size)

      // 1) Pontos halftone brancos do restante do mundo (pulando os países pintados para não misturar)
      for (let i = 0; i < landPoints.length; i++) {
        const pt = landPoints[i]
        if (pt.owner && paintedSet.has(pt.owner)) continue
        const p = project(pt.x, pt.y, pt.z, cosY, sinY, cosX, sinX)
        if (p.z <= -0.06) continue

        const facing = Math.max(0, p.z)
        const shade = Math.max(0, p.x * -0.22 + p.y * -0.35 + p.z * 0.92)
        const alpha = Math.min(0.92, (0.1 + facing * 0.72) * (0.45 + shade * 0.62))
        if (alpha < 0.05) continue

        const size = 1.05 + facing * 1.38 + (pt.twinkle > 0.88 ? 0.5 : 0)
        const sx = cx + p.x * radius
        const sy = cy + p.y * radius

        ctx.fillStyle = isLight
          ? `rgba(18, 20, 26, ${alpha.toFixed(2)})`
          : `rgba(245, 245, 247, ${alpha.toFixed(2)})`
        ctx.fillRect(sx - size * 0.5, sy - size * 0.5, size, size)
      }

      // 1b) Territórios pintados com suas bandeiras reais
      for (const key of paintedSet) {
        drawFlagCountry(key, cx, cy, radius, cosY, sinY, cosX, sinX)
      }

      // 2) Arcos com seta saindo do Brasil + coleta de caixinhas de saudação ("Olá" -> "Hello", "Hallo", etc.)
      const visibleArcs = activeLang === "pt" ? arcs : arcs.filter((a) => a.key === activeLang)
      canvas.dataset.visibleArcs = String(visibleArcs.length)
      canvas.dataset.originGreeting = ORIGIN.greeting
      canvas.dataset.activeGreeting = activeLang === "pt" ? "all" : LANGS[activeLang]?.greeting || ""
      const isSingleFocus = activeLang !== "pt"
      const callouts = []

      for (const arc of visibleArcs) {
        const projected = arc.samples.map((s) => project(s.x, s.y, s.z, cosY, sinY, cosX, sinX))
        const strokeColor = isLight ? "rgba(217, 84, 26, 0.96)" : "rgba(255, 134, 72, 0.98)"

        ctx.beginPath()
        let started = false
        for (let i = 0; i < projected.length; i++) {
          const p = projected[i]
          if (p.z < 0.02) {
            started = false
            continue
          }
          const sx = cx + p.x * radius
          const sy = cy + p.y * radius
          if (!started) {
            ctx.moveTo(sx, sy)
            started = true
          } else {
            ctx.lineTo(sx, sy)
          }
        }
        ctx.strokeStyle = strokeColor
        ctx.lineWidth = isSingleFocus ? 2.4 : 1.9
        ctx.stroke()

        // Partícula luminosa viajando ao longo do arco
        if (!reduced) {
          const travel = (time * (isSingleFocus ? 0.44 : 0.34) + arc.phaseOffset) % 1
          const idx = Math.min(projected.length - 1, Math.floor(travel * (projected.length - 1)))
          const p = projected[idx]
          if (p.z > 0.02) {
            const sx = cx + p.x * radius
            const sy = cy + p.y * radius
            ctx.fillStyle = "#ffffff"
            ctx.beginPath()
            ctx.arc(sx, sy, isSingleFocus ? 3.2 : 2.4, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Ponta de seta direcional no destino
        const ep = projected[projected.length - 1]
        const prev = projected[Math.max(0, projected.length - 3)]
        if (ep && ep.z > 0.04) {
          const ex = cx + ep.x * radius
          const ey = cy + ep.y * radius
          const px = cx + prev.x * radius
          const py = cy + prev.y * radius
          const angle = Math.atan2(ey - py, ex - px)
          const arrowLen = isSingleFocus ? 10.5 : 8.2
          const arrowHalfW = isSingleFocus ? 4.8 : 3.7

          // Pulso suave no destino selecionado
          if (isSingleFocus && !reduced) {
            const pulseR = 6 + ((time * 12) % 10)
            const pulseA = Math.max(0, 1 - (pulseR - 6) / 10) * 0.62
            ctx.strokeStyle = `rgba(255, 122, 61, ${pulseA.toFixed(2)})`
            ctx.lineWidth = 1.5
            ctx.beginPath()
            ctx.arc(ex, ey, pulseR, 0, Math.PI * 2)
            ctx.stroke()
          }

          // Cabeça da seta apontando na direção exata da chegada ao país destino
          ctx.save()
          ctx.translate(ex, ey)
          ctx.rotate(angle)
          ctx.fillStyle = strokeColor
          ctx.beginPath()
          ctx.moveTo(2, 0)
          ctx.lineTo(-arrowLen, -arrowHalfW)
          ctx.lineTo(-arrowLen * 0.72, 0)
          ctx.lineTo(-arrowLen, arrowHalfW)
          ctx.closePath()
          ctx.fill()
          ctx.restore()

          const off = arc.info.offset || { dx: 0, dy: -26 }
          callouts.push({
            text: arc.info.greeting,
            ax: ex,
            ay: ey,
            x: ex + (isSingleFocus ? 0 : off.dx),
            y: ey + (isSingleFocus ? -28 : off.dy),
            isOrigin: false,
          })
        }
      }

      // 3) Origem: Brasil (marcador luminoso + caixinha "Olá")
      const op = project(originVec.x, originVec.y, originVec.z, cosY, sinY, cosX, sinX)
      if (op.z > 0.05) {
        const ox = cx + op.x * radius
        const oy = cy + op.y * radius
        ctx.fillStyle = "#ff7a3d"
        ctx.beginPath()
        ctx.arc(ox, oy, 4.6, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = "#ffffff"
        ctx.beginPath()
        ctx.arc(ox, oy, 2.0, 0, Math.PI * 2)
        ctx.fill()

        callouts.push({
          text: ORIGIN.greeting,
          ax: ox,
          ay: oy,
          x: ox + 10,
          y: oy + 26,
          isOrigin: true,
        })
      }

      // 4) Renderiza as caixinhas de saudação com separação automática para zero sobreposição
      if (callouts.length) {
        ctx.save()
        const fontSize = isSingleFocus ? 12.5 : 11
        ctx.font = `600 ${fontSize}px "Inter", "Segoe UI", "Yu Gothic UI", "Malgun Gothic", sans-serif`
        const boxH = isSingleFocus ? 26 : 22
        const padX = isSingleFocus ? 11 : 8
        const margin = 8

        for (const c of callouts) {
          c.w = Math.ceil(ctx.measureText(c.text).width + padX * 2)
          c.h = boxH
          c.x = Math.max(margin + c.w * 0.5, Math.min(width - margin - c.w * 0.5, c.x))
          c.y = Math.max(margin + c.h * 0.5, Math.min(height - margin - c.h * 0.5, c.y))
        }

        // Separa caixas próximas (ex.: Europa quando Brasil mostra todos)
        for (let iter = 0; iter < 6; iter++) {
          for (let i = 0; i < callouts.length; i++) {
            for (let j = i + 1; j < callouts.length; j++) {
              const a = callouts[i]
              const b = callouts[j]
              const dx = b.x - a.x
              const dy = b.y - a.y
              const minX = (a.w + b.w) * 0.5 + 6
              const minY = (a.h + b.h) * 0.5 + 5
              if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
                const pushY = (minY - Math.abs(dy)) * 0.55
                const dirY = dy >= 0 ? 1 : -1
                a.y -= dirY * pushY
                b.y += dirY * pushY
                const pushX = (minX - Math.abs(dx)) * 0.22
                const dirX = dx >= 0 ? 1 : -1
                a.x -= dirX * pushX
                b.x += dirX * pushX
              }
            }
          }
          for (const c of callouts) {
            c.x = Math.max(margin + c.w * 0.5, Math.min(width - margin - c.w * 0.5, c.x))
            c.y = Math.max(margin + c.h * 0.5, Math.min(height - margin - c.h * 0.5, c.y))
          }
        }

        const drawRoundedRect = (rx, ry, rw, rh, rr) => {
          ctx.beginPath()
          ctx.moveTo(rx + rr, ry)
          ctx.lineTo(rx + rw - rr, ry)
          ctx.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rr)
          ctx.lineTo(rx + rw, ry + rh - rr)
          ctx.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rr, ry + rh)
          ctx.lineTo(rx + rr, ry + rh)
          ctx.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rr)
          ctx.lineTo(rx, ry + rr)
          ctx.quadraticCurveTo(rx, ry, rx + rr, ry)
          ctx.closePath()
        }

        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        for (const c of callouts) {
          const left = c.x - c.w * 0.5
          const top = c.y - c.h * 0.5

          // Haste fina ligando a caixinha ao ponto exato no mapa
          ctx.strokeStyle = c.isOrigin
            ? isLight
              ? "rgba(18, 20, 26, 0.35)"
              : "rgba(255, 255, 255, 0.35)"
            : "rgba(255, 134, 72, 0.65)"
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(c.ax, c.ay)
          ctx.lineTo(c.x, c.y)
          ctx.stroke()

          // Caixa arredondada com fundo fosco legível e borda destacada
          ctx.shadowColor = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(0, 0, 0, 0.55)"
          ctx.shadowBlur = 12
          ctx.shadowOffsetY = 3
          drawRoundedRect(left, top, c.w, c.h, 8)
          ctx.fillStyle = isLight ? "rgba(255, 255, 255, 0.94)" : "rgba(12, 12, 16, 0.9)"
          ctx.fill()

          ctx.shadowColor = "transparent"
          ctx.shadowBlur = 0
          ctx.shadowOffsetY = 0
          ctx.strokeStyle = c.isOrigin
            ? isLight
              ? "rgba(18, 20, 26, 0.22)"
              : "rgba(255, 255, 255, 0.32)"
            : "rgba(255, 134, 72, 0.85)"
          ctx.lineWidth = 1.15
          ctx.stroke()

          ctx.fillStyle = isLight ? "#111318" : "#ffffff"
          ctx.fillText(c.text, c.x, c.y + 0.5)
        }
        ctx.restore()
      }
    }

    const tick = () => {
      if (document.hidden || !inView || reduced) {
        rafId = 0
        return
      }
      time += 0.016
      if (dragPointer === null) {
        if (targetRotY !== null) {
          const diff = Math.atan2(Math.sin(targetRotY - rotY), Math.cos(targetRotY - rotY))
          rotY += diff * 0.08
          rotX += (targetRotX - rotX) * 0.08
          if (Math.abs(diff) < 0.01) targetRotY = null
        } else {
          rotY += 0.0028
        }
      }
      draw()
      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!rafId && inView && !document.hidden && !reduced) {
        rafId = requestAnimationFrame(tick)
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || dragPointer !== null) return
      dragPointer = e.pointerId
      targetRotY = null
      dragStartX = e.clientX
      dragStartY = e.clientY
      canvas.setPointerCapture(e.pointerId)
    })
    canvas.addEventListener("pointermove", (e) => {
      if (dragPointer !== e.pointerId) return
      const dx = e.clientX - dragStartX
      const dy = e.clientY - dragStartY
      dragStartX = e.clientX
      dragStartY = e.clientY
      rotY += dx * 0.0085
      rotX = Math.max(-0.65, Math.min(0.65, rotX + dy * 0.0065))
      if (reduced) draw()
    })
    const stopDrag = (e) => {
      if (dragPointer !== e.pointerId) return
      dragPointer = null
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    }
    canvas.addEventListener("pointerup", stopDrag)
    canvas.addEventListener("pointercancel", stopDrag)
    canvas.addEventListener("lostpointercapture", stopDrag)

    const langBtns = Array.from(document.querySelectorAll("[data-globe-lang]"))

    const selectLang = (key) => {
      const info = LANGS[key]
      if (!info) return
      activeLang = key
      langBtns.forEach((b) => {
        const on = b.getAttribute("data-globe-lang") === key
        b.classList.toggle("is-active", on)
        b.setAttribute("aria-selected", String(on))
      })
      targetRotY = -(info.focusLon ?? info.lon) * DEG
      targetRotX = Math.max(-0.45, Math.min(0.45, (info.focusLat ?? info.lat) * DEG * 0.55))
      if (reduced) {
        rotY = targetRotY
        rotX = targetRotX
        draw()
      } else {
        draw()
        startLoop()
      }
    }

    langBtns.forEach((btn) => {
      const key = btn.getAttribute("data-globe-lang")
      btn.addEventListener("pointerup", (e) => {
        if (e.isPrimary && e.pointerType === "touch" && btn.contains(document.elementFromPoint(e.clientX, e.clientY))) {
          selectLang(key)
        }
      })
      btn.addEventListener("click", (e) => {
        if (e.pointerType !== "touch" || e.detail === 0) selectLang(key)
      })
    })

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView) startLoop()
        },
        { threshold: 0.05 },
      )
      io.observe(canvas)
    }

    window.addEventListener("resize", resize, { passive: true })
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startLoop()
    })
    resize()
    startLoop()
  }

  // =========================================================================
  // 8. Motor Híbrido & Compatibilidade (#motor-local — Canvas Circuito Vivo)
  //    Conecta dinamicamente as logos de hardware (NVIDIA, AMD, Intel Arc) ao
  //    núcleo P4C e aos modos (Recursos da máquina, IA Local, APIs opcionais)
  //    com curvas Bezier luminosas e pulsos viajantes em tempo real.
  // =========================================================================
  const initEngineCanvas = () => {
    const stage = document.getElementById("p4c-engine-stage")
    const canvas = document.getElementById("p4c-engine-canvas")
    const coreEl = document.getElementById("p4c-engine-core")
    const statusEl = document.getElementById("p4c-engine-status")
    const detailEl = document.getElementById("p4c-engine-detail")
    if (!stage || !canvas || !coreEl) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = prefersReducedMotion()
    const nodeEls = Array.from(stage.querySelectorAll("[data-engine-node]")).filter((el) => el !== coreEl)

    const META = {
      all: { color: "#ff7a3d", status: statusEl?.textContent, detail: detailEl?.textContent },
      nvidia: { color: "#76b900", status: "NVIDIA", detail: "Uma placa NVIDIA compatível pode acelerar tarefas como legendagem. O modelo e a memória da placa influenciam o desempenho." },
      amd: { color: "#ef4444", status: "AMD Radeon", detail: "Uma Radeon compatível pode acelerar a exportação de vídeo. Outras tarefas podem continuar no processador." },
      intel: { color: "#38bdf8", status: "Intel Arc", detail: "A aceleração dedicada está em desenvolvimento. Em computadores com essa placa, confira no simulador as opções que rodam no processador." },
      maquina: { color: "#f59e0b", status: "Processador", detail: "Você pode remover pausas e fazer outras tarefas locais em computadores sem placa dedicada. O tempo depende do seu PC e do arquivo." },
      "ia-local": { color: "#ff7a3d", status: "IA local", detail: "Ferramentas compatíveis rodam no seu PC depois da instalação dos componentes necessários." },
      apis: { color: "#a78bfa", status: "Serviço externo", detail: "Conecte sua própria conta quando quiser usar um serviço compatível. A cobrança desse serviço segue as condições da sua conta." },
    }

    let pinnedFocus = null
    let hoverFocus = null
    let activeFocus = "all"
    let width = 960
    let height = 340
    let dpr = 1
    let paths = []
    let corePos = { x: 480, y: 170 }
    let inView = true
    let rafId = 0
    let time = 0

    const measure = () => {
      const sRect = canvas.getBoundingClientRect()
      width = Math.round(sRect.width || 960)
      height = Math.round(sRect.height || 340)
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const cRect = coreEl.getBoundingClientRect()
      corePos = {
        x: cRect.left - sRect.left + cRect.width * 0.5,
        y: cRect.top - sRect.top + cRect.height * 0.5,
      }

      const stacked = getComputedStyle(stage).gridTemplateColumns.split(" ").length === 1
      const coreRadius = coreEl.offsetWidth / 2
      paths = nodeEls.map((el, idx) => {
        const key = el.getAttribute("data-engine-node") || "all"
        const r = el.getBoundingClientRect()
        const isLeft = el.closest(".engine-col--left") !== null
        let sx, sy, ex, ey, c1x, c1y, c2x, c2y

        if (stacked) {
          sx = r.left - sRect.left + r.width * 0.5
          sy = isLeft ? r.bottom - sRect.top : r.top - sRect.top
          ex = corePos.x
          ey = isLeft ? corePos.y - coreRadius : corePos.y + coreRadius
          const midY = (sy + ey) * 0.5
          c1x = sx
          c1y = midY
          c2x = ex
          c2y = midY
        } else if (isLeft) {
          sx = r.right - sRect.left
          sy = r.top - sRect.top + r.height * 0.5
          ex = corePos.x - 58
          ey = corePos.y
          const dx = Math.max(40, (ex - sx) * 0.52)
          c1x = sx + dx
          c1y = sy
          c2x = ex - dx * 0.72
          c2y = ey
        } else {
          // Fluxo sai do núcleo P4C para o modo de processamento à direita
          sx = corePos.x + 58
          sy = corePos.y
          ex = r.left - sRect.left
          ey = r.top - sRect.top + r.height * 0.5
          const dx = Math.max(40, (ex - sx) * 0.52)
          c1x = sx + dx * 0.72
          c1y = sy
          c2x = ex - dx
          c2y = ey
        }

        return {
          key,
          isLeft,
          color: (META[key] || META.all).color,
          sx,
          sy,
          c1x,
          c1y,
          c2x,
          c2y,
          ex,
          ey,
          phase: idx * 0.19,
        }
      })

      canvas.dataset.enginePaths = String(paths.length)
      canvas.dataset.engineFocus = activeFocus
      draw()
    }

    const cubicPoint = (p, t) => {
      const u = 1 - t
      const tt = t * t
      const uu = u * u
      const uuu = uu * u
      const ttt = tt * t
      return {
        x: uuu * p.sx + 3 * uu * t * p.c1x + 3 * u * tt * p.c2x + ttt * p.ex,
        y: uuu * p.sy + 3 * uu * t * p.c1y + 3 * u * tt * p.c2y + ttt * p.ey,
      }
    }

    const draw = () => {
      const isLight = document.documentElement.classList.contains("light")
      ctx.clearRect(0, 0, width, height)

      const focusColor = (META[activeFocus] || META.all).color

      // 1) Aura respirante e anéis orbitais atrás do núcleo P4C
      const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.1)
      const glowR = 96 + pulse * 16
      const aura = ctx.createRadialGradient(corePos.x, corePos.y, 18, corePos.x, corePos.y, glowR)
      aura.addColorStop(0, isLight ? "rgba(255, 122, 61, 0.2)" : "rgba(255, 122, 61, 0.24)")
      aura.addColorStop(0.55, isLight ? "rgba(255, 122, 61, 0.06)" : "rgba(255, 122, 61, 0.06)")
      aura.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = aura
      ctx.beginPath()
      ctx.arc(corePos.x, corePos.y, glowR, 0, Math.PI * 2)
      ctx.fill()

      ctx.save()
      ctx.translate(corePos.x, corePos.y)
      ctx.rotate(time * 0.32)
      ctx.strokeStyle = isLight ? "rgba(18, 20, 26, 0.14)" : "rgba(255, 255, 255, 0.12)"
      ctx.lineWidth = 1
      ctx.setLineDash([4, 8])
      ctx.beginPath()
      ctx.arc(0, 0, 74, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // 2) Trilhas Bezier luminosas + pulsos viajantes entre Hardware -> Núcleo P4C -> Modos
      for (const p of paths) {
        const highlighted = activeFocus === "all" || activeFocus === p.key
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(p.sx, p.sy)
        ctx.bezierCurveTo(p.c1x, p.c1y, p.c2x, p.c2y, p.ex, p.ey)

        ctx.strokeStyle = highlighted
          ? p.color
          : isLight
            ? "rgba(18, 20, 26, 0.16)"
            : "rgba(255, 255, 255, 0.12)"
        ctx.globalAlpha = highlighted ? (activeFocus === "all" ? 0.52 : 0.92) : 0.35
        ctx.lineWidth = highlighted ? (activeFocus === "all" ? 1.7 : 2.5) : 1.15
        ctx.stroke()

        // 2 pulsos de energia fluindo ao longo da curva
        if (!reduced && highlighted) {
          for (let k = 0; k < 2; k++) {
            const t = (time * 0.42 + p.phase + k * 0.5) % 1
            const head = cubicPoint(p, t)
            const tail = cubicPoint(p, Math.max(0, t - 0.12))

            const grad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y)
            grad.addColorStop(0, "rgba(255, 255, 255, 0)")
            grad.addColorStop(0.7, p.color)
            grad.addColorStop(1, "#ffffff")

            ctx.globalAlpha = activeFocus === "all" ? 0.82 : 1
            ctx.strokeStyle = grad
            ctx.lineWidth = activeFocus === "all" ? 2.4 : 3.1
            ctx.lineCap = "round"
            ctx.beginPath()
            ctx.moveTo(tail.x, tail.y)
            ctx.lineTo(head.x, head.y)
            ctx.stroke()

            ctx.fillStyle = "#ffffff"
            ctx.beginPath()
            ctx.arc(head.x, head.y, activeFocus === "all" ? 2.3 : 3.0, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // Terminal de conexão no nó
        ctx.globalAlpha = highlighted ? 0.95 : 0.35
        ctx.fillStyle = highlighted ? p.color : focusColor
        ctx.beginPath()
        ctx.arc(p.isLeft ? p.sx : p.ex, p.isLeft ? p.sy : p.ey, highlighted ? 3.2 : 2.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    const tick = () => {
      if (document.hidden || !inView || reduced) {
        rafId = 0
        return
      }
      time += 0.016
      draw()
      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!rafId && inView && !document.hidden && !reduced) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const syncFocus = (remeasure = false) => {
      const next = hoverFocus || pinnedFocus || "all"
      activeFocus = META[next] ? next : "all"
      canvas.dataset.engineFocus = activeFocus
      nodeEls.forEach((el) => {
        const key = el.getAttribute("data-engine-node")
        el.classList.toggle("is-active", key === activeFocus)
        el.setAttribute("aria-pressed", String(key === pinnedFocus))
      })
      coreEl.classList.toggle("is-active", activeFocus === "all")
      if (statusEl) statusEl.textContent = META[activeFocus].status
      if (detailEl) detailEl.textContent = META[activeFocus].detail
      if (remeasure) measure()
      else draw()
      startLoop()
    }

    nodeEls.forEach((el) => {
      const key = el.getAttribute("data-engine-node")
      const explanation = document.createElement("span")
      explanation.className = "engine-node-detail"
      explanation.setAttribute("aria-hidden", "true")
      explanation.textContent = META[key].detail
      el.querySelector(".engine-node-text").append(explanation)
      el.addEventListener("click", () => {
        pinnedFocus = pinnedFocus === key ? null : key
        hoverFocus = null
        syncFocus(true)
      })
      el.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" || !hasFinePointer()) return
        hoverFocus = key
        syncFocus()
      })
      el.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse" || hoverFocus !== key) return
        if (hoverFocus === key) hoverFocus = null
        syncFocus()
      })
    })
    coreEl.addEventListener("click", () => {
      pinnedFocus = null
      hoverFocus = null
      syncFocus(true)
    })

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView) {
            measure()
            startLoop()
          }
        },
        { threshold: 0.05 },
      )
      io.observe(stage)
    }

    window.addEventListener("resize", measure, { passive: true })
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startLoop()
    })
    measure()
    syncFocus()
  }

  // Comparação, exemplos de pedidos e perfis da Home.
  const initStoryWidgets = () => {
    const bind = (selector, render) => {
      const buttons = Array.from(document.querySelectorAll(selector))
      for (const button of buttons) {
        button.addEventListener("click", () => {
          for (const tab of buttons) tab.setAttribute("aria-selected", String(tab === button))
          render(button)
        })
      }
    }

    const comparison = document.getElementById("p4c-comparison")
    bind("button[data-chaos-mode]", (button) => {
      comparison.dataset.mode = button.dataset.chaosMode
      for (const panel of comparison.children) panel.hidden = panel.id !== button.getAttribute("aria-controls")
    })

    const requests = {
      podcast: {
        prompt: "“Tira as pausas, limpa o áudio e me dá cinco cortes legendados.”",
        steps: ["Remover silêncios do episódio", "Tratar o áudio da gravação", "Criar cinco cortes verticais com legenda"],
        result: "Resultado esperado: cinco vídeos 9:16, prontos para revisar.",
      },
      dark: {
        prompt: "“Escreve um roteiro sobre a origem do café, cria imagens e gera a narração.”",
        steps: ["Escrever o roteiro", "Criar as imagens das cenas", "Gerar a narração em português"],
        result: "Resultado esperado: roteiro, imagens e faixa de narração para montar o vídeo.",
      },
      global: {
        prompt: "“Dubla esta entrevista para inglês e espanhol e gera as legendas.”",
        steps: ["Traduzir as falas", "Gerar as legendas em inglês e espanhol", "Dublar o vídeo nos dois idiomas"],
        result: "Resultado esperado: o original e duas versões dubladas, com legendas.",
      },
    }

    const requestPanel = document.getElementById("p4c-chat-sim")
    const prompt = document.getElementById("chat-sim-prompt")
    const steps = document.getElementById("chat-sim-steps")
    const result = document.getElementById("chat-sim-result")
    bind("button[data-chat-preset]", (button) => {
      const request = requests[button.dataset.chatPreset]
      requestPanel.setAttribute("aria-labelledby", button.id)
      prompt.textContent = request.prompt
      steps.replaceChildren(...request.steps.map((text) => {
        const item = document.createElement("li")
        item.textContent = text
        return item
      }))
      result.textContent = request.result
    })

    const audiences = {
      youtube: ["Do episódio completo aos cortes da semana", "Uma gravação longa de entrevista ou podcast.", "Episódio editado e cortes verticais legendados."],
      dark: ["Da ideia ao vídeo narrado", "Um tema que você quer explicar sem aparecer na câmera.", "Roteiro, imagens por cena e uma faixa de narração."],
      shorts: ["De uma gravação horizontal a vários vídeos verticais", "Um trecho de aula, conversa ou bastidor.", "Cortes 9:16 com pausas removidas e legendas."],
      agencias: ["Da gravação do cliente a versões em mais idiomas", "Um vídeo já aprovado em português.", "Versões legendadas e dubladas para os idiomas da entrega."],
    }
    const audiencePanel = document.getElementById("p4c-audience-stage")
    const audienceFields = ["audience-headline", "audience-desc", "audience-gain"].map((id) => document.getElementById(id))
    bind("button[data-audience]", (button) => {
      audiencePanel.setAttribute("aria-labelledby", button.id)
      audiences[button.dataset.audience].forEach((text, index) => { audienceFields[index].textContent = text })
    })

    for (const list of document.querySelectorAll(".product-switch")) {
      const tabs = Array.from(list.querySelectorAll('[role="tab"]'))
      const syncTabStops = () => {
        for (const tab of tabs) tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1
      }
      list.addEventListener("click", syncTabStops)
      list.addEventListener("keydown", (event) => {
        const current = tabs.indexOf(event.target)
        if (current < 0) return
        const last = tabs.length - 1
        const next = { Home: 0, End: last, ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1, ArrowUp: current - 1 }[event.key]
        if (next === undefined) return
        event.preventDefault()
        const tab = tabs[(next + tabs.length) % tabs.length]
        tab.focus()
        tab.click()
      })
      syncTabStops()
    }
  }

  // =========================================================================
  // 12. Fluxos · Exclusivo Pro (#fluxos-pro — Canvas de Nós em Cadeia)
  //     Anima um fluxo visual de nós conectados com token de execução ao vivo
  //     percorrendo cada etapa sequencialmente e marcando ✓ em tempo real.
  // =========================================================================
  const initFlowsCanvas = () => {
    const canvas = document.getElementById("p4c-flows-canvas")
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduced = prefersReducedMotion()
    const btns = Array.from(document.querySelectorAll("[data-flow-recipe]"))

    // Nós fielmente modelados a partir do editor real FlowCanvas.tsx da P4C
    const RECIPES = {
      cortes: {
        name: "Fábrica de Cortes",
        nodes: [
          { title: "Pasta de vídeos", sub: "12 vídeos · MP4", icon: "folder", grad: ["#f59e0b", "#ea580c"] },
          { title: "Remover silêncios", sub: "Margem 0.3s", icon: "scissors", grad: ["#f97316", "#d94f14"] },
          { title: "Tratar áudio", sub: "Estúdio · 48 kHz", icon: "wave", grad: ["#06b6d4", "#0284c7"] },
          { title: "Cortes + Legendas", sub: "9:16 automático", icon: "captions", grad: ["#8b5cf6", "#6366f1"] },
          { title: "Salvar na pasta", sub: "Pronto p/ postar", icon: "save", grad: ["#10b981", "#059669"] },
        ],
      },
      dark: {
        name: "Canal Dark Automático",
        nodes: [
          { title: "Tema no Chat", sub: "Gatilho manual", icon: "chat", grad: ["#f59e0b", "#ea580c"] },
          { title: "Roteiro pronto", sub: "Estrutura completa", icon: "doc", grad: ["#8b5cf6", "#6366f1"] },
          { title: "Imagens de cena", sub: "100% local", icon: "image", grad: ["#f97316", "#d94f14"] },
          { title: "Voz clonada", sub: "Sua própria voz", icon: "mic", grad: ["#ec4899", "#9333ea"] },
          { title: "Salvar na pasta", sub: "Vídeo narrado", icon: "save", grad: ["#10b981", "#059669"] },
        ],
      },
      global: {
        name: "Pacote Global",
        nodes: [
          { title: "Vídeo em PT-BR", sub: "Entrada local", icon: "folder", grad: ["#f59e0b", "#ea580c"] },
          { title: "Traduzir falas", sub: "EN · ES · FR", icon: "globe", grad: ["#06b6d4", "#0284c7"] },
          { title: "Gerar legendas", sub: "3 idiomas", icon: "captions", grad: ["#f97316", "#d94f14"] },
          { title: "Dublar vídeo", sub: "Áudio de estúdio", icon: "mic", grad: ["#8b5cf6", "#6366f1"] },
          { title: "Salvar por idioma", sub: "3 pastas prontas", icon: "save", grad: ["#10b981", "#059669"] },
        ],
      },
    }

    let activeKey = "cortes"
    let width = 1040
    let height = 340
    let dpr = 1
    let inView = true
    let rafId = 0
    let time = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.round(rect.width || 1040)
      height = Math.max(260, Math.round(rect.height || 340))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const rPath = (x, y, w, h, r) => {
      const rr = Math.min(r, w * 0.5, h * 0.5)
      ctx.beginPath()
      ctx.moveTo(x + rr, y)
      ctx.lineTo(x + w - rr, y)
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr)
      ctx.lineTo(x + w, y + h - rr)
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h)
      ctx.lineTo(x + rr, y + h)
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr)
      ctx.lineTo(x, y + rr)
      ctx.quadraticCurveTo(x, y, x + rr, y)
      ctx.closePath()
    }

    const drawNodeIcon = (kind, cx, cy) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.strokeStyle = "#ffffff"
      ctx.fillStyle = "#ffffff"
      ctx.lineWidth = 1.65
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      switch (kind) {
        case "folder":
          ctx.beginPath()
          ctx.moveTo(-6, -4.5)
          ctx.lineTo(-1.5, -4.5)
          ctx.lineTo(0, -2.5)
          ctx.lineTo(6, -2.5)
          ctx.lineTo(6, 5)
          ctx.lineTo(-6, 5)
          ctx.closePath()
          ctx.stroke()
          break
        case "scissors":
          ctx.beginPath()
          ctx.arc(-3.5, -3.5, 2.1, 0, Math.PI * 2)
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(-3.5, 3.5, 2.1, 0, Math.PI * 2)
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(-1.5, -2.5)
          ctx.lineTo(5.5, 4)
          ctx.moveTo(-1.5, 2.5)
          ctx.lineTo(5.5, -4)
          ctx.stroke()
          break
        case "wave":
          for (const [bx, bh] of [[-5, 2.8], [-2.5, 5.5], [0, 7.2], [2.5, 4.6], [5, 2.8]]) {
            ctx.beginPath()
            ctx.moveTo(bx, -bh)
            ctx.lineTo(bx, bh)
            ctx.stroke()
          }
          break
        case "captions":
          ctx.strokeRect(-6.5, -4.5, 13, 9)
          ctx.beginPath()
          ctx.moveTo(-4, 0.5)
          ctx.lineTo(0.5, 0.5)
          ctx.moveTo(2.2, 0.5)
          ctx.lineTo(4.2, 0.5)
          ctx.moveTo(-4, 2.6)
          ctx.lineTo(3.8, 2.6)
          ctx.stroke()
          break
        case "save":
          ctx.beginPath()
          ctx.moveTo(-6, -4.5)
          ctx.lineTo(-1.5, -4.5)
          ctx.lineTo(0, -2.5)
          ctx.lineTo(6, -2.5)
          ctx.lineTo(6, 5)
          ctx.lineTo(-6, 5)
          ctx.closePath()
          ctx.stroke()
          ctx.beginPath()
          ctx.moveTo(-2.5, 1.4)
          ctx.lineTo(-0.5, 3.3)
          ctx.lineTo(3.2, -0.5)
          ctx.stroke()
          break
        case "chat":
          ctx.strokeRect(-6, -4.5, 12, 8)
          ctx.beginPath()
          ctx.moveTo(-3, 3.5)
          ctx.lineTo(-5, 6)
          ctx.moveTo(-3.2, -1.2)
          ctx.lineTo(3.2, -1.2)
          ctx.moveTo(-3.2, 1.1)
          ctx.lineTo(1.2, 1.1)
          ctx.stroke()
          break
        case "doc":
          ctx.strokeRect(-4.8, -5.8, 9.6, 11.6)
          ctx.beginPath()
          ctx.moveTo(-2.4, -2)
          ctx.lineTo(2.4, -2)
          ctx.moveTo(-2.4, 0.6)
          ctx.lineTo(2.4, 0.6)
          ctx.moveTo(-2.4, 3.2)
          ctx.lineTo(1, 3.2)
          ctx.stroke()
          break
        case "image":
          ctx.strokeRect(-6, -4.8, 12, 9.6)
          ctx.beginPath()
          ctx.arc(-2.5, -1.8, 1.1, 0, Math.PI * 2)
          ctx.fill()
          ctx.beginPath()
          ctx.moveTo(-5.2, 3.8)
          ctx.lineTo(-1, -0.2)
          ctx.lineTo(1.5, 2)
          ctx.lineTo(3.2, 0.4)
          ctx.lineTo(5.4, 3.8)
          ctx.stroke()
          break
        case "mic":
          ctx.strokeRect(-2.4, -6, 4.8, 7.6)
          ctx.beginPath()
          ctx.arc(0, 0.6, 4.6, 0, Math.PI)
          ctx.moveTo(0, 5.2)
          ctx.lineTo(0, 7)
          ctx.stroke()
          break
        case "globe":
          ctx.beginPath()
          ctx.arc(0, 0, 5.6, 0, Math.PI * 2)
          ctx.moveTo(-5.6, 0)
          ctx.lineTo(5.6, 0)
          ctx.ellipse(0, 0, 2.7, 5.6, 0, 0, Math.PI * 2)
          ctx.stroke()
          break
        default:
          break
      }
      ctx.restore()
    }

    const drawRealP4CNode = (x, y, w, h, node, state, progress, idx, total, isLight, stacked) => {
      ctx.save()
      const rx = x - w * 0.5
      const ry = y - h * 0.5
      const r = 13

      // Cartão real do FlowCanvas.tsx (limpo, sombra sutil física, zero neon blur!)
      rPath(rx, ry, w, h, r)
      ctx.fillStyle = isLight ? "#ffffff" : "#18181c"
      ctx.shadowColor = isLight ? "rgba(20, 20, 19, 0.08)" : "rgba(0, 0, 0, 0.42)"
      ctx.shadowBlur = state === "running" ? 18 : 10
      ctx.shadowOffsetY = 4
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.shadowOffsetY = 0

      ctx.strokeStyle =
        state === "running"
          ? "#d94f14"
          : state === "done"
            ? isLight
              ? "rgba(22, 163, 74, 0.55)"
              : "rgba(34, 197, 94, 0.55)"
            : isLight
              ? "rgba(20, 20, 19, 0.16)"
              : "rgba(255, 255, 255, 0.14)"
      ctx.lineWidth = state === "running" ? 1.8 : 1.15
      ctx.stroke()

      // Quadradinho de ícone gradiente igual ao real da P4C (size-9 rounded-xl)
      const iconSz = w < 164 ? 26 : 30
      const iconX = rx + 10
      const iconY = ry + (state === "running" ? 11 : (h - iconSz) * 0.5)
      const grad = ctx.createLinearGradient(iconX, iconY, iconX + iconSz, iconY + iconSz)
      grad.addColorStop(0, node.grad[0])
      grad.addColorStop(1, node.grad[1])
      rPath(iconX, iconY, iconSz, iconSz, 8)
      ctx.fillStyle = grad
      ctx.fill()
      drawNodeIcon(node.icon, iconX + iconSz * 0.5, iconY + iconSz * 0.5)

      // Título + ícone de status + subtítulo (exatamente como FlowCanvas.tsx linhas 750–793)
      const tx = iconX + iconSz + 9
      const titleY = iconY + 9.5
      const subY = iconY + 22.5

      ctx.textAlign = "left"
      ctx.textBaseline = "middle"
      ctx.font = `600 ${w < 164 ? 10.4 : 11.4}px "Geist", "Inter", sans-serif`
      ctx.fillStyle = isLight ? "#141413" : "#f5f5f7"
      ctx.fillText(node.title, tx, titleY, rx + w - tx - 22)

      ctx.font = `500 ${w < 164 ? 9 : 10}px "Geist", "Inter", sans-serif`
      ctx.fillStyle = state === "done" ? (isLight ? "#15803d" : "#4ade80") : isLight ? "#6b6962" : "#9a9aa6"
      ctx.fillText(state === "done" ? "Concluído" : state === "running" ? "Processando…" : node.sub, tx, subY, rx + w - tx - 10)

      // Selo de status no canto direito superior (folga garantida em relação ao título)
      const stX = rx + w - 12
      const stY = titleY
      if (state === "done") {
        ctx.fillStyle = isLight ? "#15803d" : "#22c55e"
        ctx.beginPath()
        ctx.arc(stX, stY, 6.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = "#ffffff"
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(stX - 2.6, stY + 0.2)
        ctx.lineTo(stX - 0.6, stY + 2.2)
        ctx.lineTo(stX + 2.8, stY - 2)
        ctx.stroke()
      } else if (state === "running") {
        ctx.strokeStyle = "#d94f14"
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.arc(stX, stY, 5.2, time * 5, time * 5 + Math.PI * 1.35)
        ctx.stroke()
      }

      // Barra de progresso inferior real do FlowCanvas.tsx quando o nó está executando
      if (state === "running") {
        const barX = rx + 11
        const barW = w - 22
        const barY = ry + h - 10
        rPath(barX, barY, barW, 4, 2)
        ctx.fillStyle = isLight ? "rgba(20, 20, 19, 0.08)" : "rgba(255, 255, 255, 0.1)"
        ctx.fill()
        rPath(barX, barY, Math.max(10, barW * progress), 4, 2)
        ctx.fillStyle = "#d94f14"
        ctx.fill()
      }

      // Portas reais do FlowCanvas.tsx: horizontais no desktop, verticais (topo/base) no mobile empilhado
      const portBorder = isLight ? "#faf8f4" : "#121216"
      if (idx > 0) {
        const inX = stacked ? x : rx
        const inY = stacked ? ry : y
        ctx.fillStyle = state === "done" ? "#16a34a" : state === "running" ? "#d94f14" : isLight ? "#a8a29e" : "#52525b"
        ctx.strokeStyle = portBorder
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(inX, inY, 5.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
      if (idx < total - 1) {
        const outX = stacked ? x : rx + w
        const outY = stacked ? ry + h : y
        ctx.fillStyle = state === "done" ? "#16a34a" : state === "running" ? "#d94f14" : "#141413"
        ctx.strokeStyle = portBorder
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(outX, outY, 6.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.strokeStyle = "#ffffff"
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(outX - 2.4, outY)
        ctx.lineTo(outX + 2.4, outY)
        ctx.moveTo(outX, outY - 2.4)
        ctx.lineTo(outX, outY + 2.4)
        ctx.stroke()
      }

      ctx.restore()
    }

    const draw = () => {
      const isLight =
        document.documentElement.classList.contains("light") ||
        Boolean(canvas.closest(".p4c-band--paper, .p4c-band--paper-grid, .p4c-band--paper-vault"))
      ctx.clearRect(0, 0, width, height)

      // Grade pontilhada sutil igual ao FlowCanvas da P4C
      ctx.save()
      ctx.fillStyle = isLight ? "rgba(20, 20, 19, 0.1)" : "rgba(255, 255, 255, 0.08)"
      for (let gx = 16; gx < width; gx += 22) {
        for (let gy = 16; gy < height; gy += 22) {
          ctx.fillRect(gx, gy, 1.3, 1.3)
        }
      }
      ctx.restore()

      const recipe = RECIPES[activeKey] || RECIPES.cortes
      const nodes = recipe.nodes
      const n = nodes.length
      const stacked = width < 820

      // Barra discreta no topo esquerdo e zoom no canto inferior direito (editor real P4C)
      ctx.save()
      ctx.font = '600 9.5px "Geist Mono", ui-monospace, monospace'
      ctx.fillStyle = isLight ? "#52514c" : "#9a9aa6"
      ctx.textAlign = "left"
      ctx.textBaseline = "middle"
      const headerY = width < 370 ? 14 : 18
      ctx.fillText(`P4C FLUXOS · ${recipe.name.toUpperCase()}`, 16, headerY, width - 32)

      ctx.textAlign = "right"
      ctx.fillText("5 NÓS · 100% LOCAL", width - 16, width < 370 ? 30 : headerY)
      if (!stacked) {
        ctx.fillText("ZOOM 100%", width - 16, height - 15)
      }
      ctx.restore()

      const nodeW = stacked ? Math.min(256, width - 48) : Math.min(194, (width - 44) / n - 14)
      const nodeH = stacked ? 54 : 72

      const coords = nodes.map((node, i) => {
        if (stacked) {
          const padY = width < 370 ? 68 : 60
          const stepY = (height - padY - 38) / Math.max(1, n - 1)
          return { x: width * 0.5, y: padY + i * stepY, node }
        }
        const padX = nodeW * 0.5 + 22
        const stepX = (width - padX * 2) / Math.max(1, n - 1)
        const waveY = i % 2 === 0 ? -24 : 26
        return { x: padX + i * stepX, y: height * 0.52 + waveY, node }
      })

      const cycle = reduced ? n - 0.3 : (time * 0.65) % (n + 1.4)

      // 1) Cabos Bezier reais do FlowCanvas.tsx (dx = max(36, |x2-x1| * 0.48))
      for (let i = 0; i < n - 1; i++) {
        const a = coords[i]
        const b = coords[i + 1]
        const sx = stacked ? a.x : a.x + nodeW * 0.5 + 7
        const sy = stacked ? a.y + nodeH * 0.5 : a.y
        const ex = stacked ? b.x : b.x - nodeW * 0.5 - 5
        const ey = stacked ? b.y - nodeH * 0.5 : b.y

        const dx = Math.max(32, Math.abs(ex - sx) * 0.48)
        const c1x = stacked ? sx : sx + dx
        const c1y = stacked ? sy + (ey - sy) * 0.5 : sy
        const c2x = stacked ? ex : ex - dx
        const c2y = stacked ? ey - (ey - sy) * 0.5 : ey

        const segProgress = Math.max(0, Math.min(1, cycle - i))
        const active = segProgress > 0

        ctx.save()
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey)
        ctx.strokeStyle = active
          ? segProgress >= 1
            ? isLight
              ? "#15803d"
              : "#22c55e"
            : "#d94f14"
          : isLight
            ? "rgba(20, 20, 19, 0.22)"
            : "rgba(255, 255, 255, 0.2)"
        ctx.lineWidth = active ? 2.2 : 1.5
        ctx.stroke()

        // Marcador de fluxo nítido (sem halo borrado de IA)
        if (!reduced && segProgress > 0 && segProgress < 1) {
          const t = segProgress
          const u = 1 - t
          const px = u * u * u * sx + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * ex
          const py = u * u * u * sy + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * ey
          ctx.fillStyle = "#d94f14"
          ctx.strokeStyle = "#ffffff"
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.arc(px, py, 4.2, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
        ctx.restore()
      }

      // 2) Desenha os 5 nós reais da P4C
      for (let i = 0; i < n; i++) {
        const c = coords[i]
        const state = cycle >= i + 0.85 ? "done" : cycle >= i - 0.15 ? "running" : "idle"
        const localProg = Math.max(0.15, Math.min(1, cycle - (i - 0.15)))
        drawRealP4CNode(c.x, c.y, nodeW, nodeH, c.node, state, localProg, i, n, isLight, stacked)
      }

      canvas.dataset.flowRecipe = activeKey
      canvas.dataset.flowNodes = String(n)
    }

    const tick = () => {
      if (document.hidden || !inView || reduced) {
        rafId = 0
        return
      }
      time += 0.016
      draw()
      rafId = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!rafId && inView && !document.hidden && !reduced) {
        rafId = requestAnimationFrame(tick)
      }
    }

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-flow-recipe")
        if (!RECIPES[key]) return
        activeKey = key
        time = 0
        btns.forEach((b) => {
          const on = b === btn
          b.classList.toggle("is-active", on)
          b.setAttribute("aria-selected", String(on))
        })
        draw()
        startLoop()
      })
    })

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView) startLoop()
        },
        { threshold: 0.05 },
      )
      io.observe(canvas)
    }

    window.addEventListener("resize", resize, { passive: true })
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startLoop()
    })
    resize()
    startLoop()
  }

  // =========================================================================
  // 13. Coreografia GSAP + ScrollTrigger (Escrita Mascarada + Entradas Suaves)
  //     Ativa somente com GSAP carregado e movimento permitido; usa clearProps
  //     para nunca conflitar com hover, parallax 3D ou palco sticky.
  // =========================================================================
  const initGsapAnimations = () => {
    const gsap = window.gsap
    const ScrollTrigger = window.ScrollTrigger
    if (!gsap || !ScrollTrigger || prefersReducedMotion()) {
      document.documentElement.dataset.gsapState = prefersReducedMotion() ? "reduced" : "unavailable"
      return
    }

    gsap.registerPlugin(ScrollTrigger)
    gsap.ticker.lagSmoothing(500, 33)
    document.documentElement.dataset.gsapState = "active"

    // Divide apenas nós de texto em palavras mascaradas preservando <br> e <span> internos
    const splitWordsSafe = (el) => {
      if (!el || el.dataset.gsapSplit === "1") return []
      const plain = el.textContent?.replace(/\s+/g, " ").trim() || ""
      if (plain && !el.getAttribute("aria-label")) el.setAttribute("aria-label", plain)
      const words = []
      const walk = (node) => {
        if (node.nodeType === 3) {
          const text = node.nodeValue
          if (!text || !text.trim()) return
          const frag = document.createDocumentFragment()
          const tokens = text.split(/(\s+)/)
          for (const tok of tokens) {
            if (!tok) continue
            if (/^\s+$/.test(tok)) {
              frag.appendChild(document.createTextNode(tok))
            } else {
              const mask = document.createElement("span")
              mask.className = "gsap-word-mask"
              mask.setAttribute("aria-hidden", "true")
              const inner = document.createElement("span")
              inner.className = "gsap-word"
              inner.textContent = tok
              mask.appendChild(inner)
              frag.appendChild(mask)
              words.push(inner)
            }
          }
          node.parentNode.replaceChild(frag, node)
        } else if (node.nodeType === 1 && node.tagName !== "BR") {
          Array.from(node.childNodes).forEach(walk)
        }
      }
      Array.from(el.childNodes).forEach(walk)
      el.dataset.gsapSplit = "1"
      return words
    }

    let totalWords = 0

    // 1) Abertura ágil do Hero (escrita palavra por palavra + cascata simultânea sem tela vazia)
    const heroTitle = document.querySelector(".hero-title")
    const heroWords = splitWordsSafe(heroTitle)
    totalWords += heroWords.length

    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } })
    if (heroWords.length) {
      heroTl.from(
        heroWords,
        {
          yPercent: 78,
          opacity: 0,
          duration: 0.56,
          stagger: 0.045,
          clearProps: "transform,opacity",
        },
        0,
      )
    }
    heroTl
      .from(
        ".hero-lead",
        { y: 16, opacity: 0, duration: 0.48, clearProps: "transform,opacity" },
        0.1,
      )
      .from(
        ".hero-download-stack",
        { y: 14, opacity: 0, scale: 0.98, duration: 0.46, clearProps: "transform,opacity" },
        0.18,
      )
      .from(
        ".hero-feature-card",
        { y: 14, opacity: 0, duration: 0.46, clearProps: "transform,opacity" },
        0.24,
      )

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh())
    }

    // 2) Escrita mascarada nos títulos das dobras animadas
    const headlineSelectors = [
      ".chaos-title",
      ".tools-editorial-heading",
      ".global-voice-title",
      ".flows-title",
      ".engine-title",
      ".pricing-ed-title",
      ".faq-ed-title",
      ".cta-ed-title",
    ]
    headlineSelectors.forEach((sel) => {
      const el = document.querySelector(sel)
      if (!el) return
      const words = splitWordsSafe(el)
      totalWords += words.length
      if (!words.length) return
      gsap.from(words, {
        yPercent: 64,
        opacity: 0,
        duration: 0.38,
        stagger: 0.022,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 95%",
          once: true,
        },
      })
    })
    document.documentElement.dataset.gsapWords = String(totalWords)

    // Helper para entradas em cascata controladas por scroll (sem tocar nos parallaxes 3D!)
    const staggerIn = (triggerSel, targetSel, fromVars = {}) => {
      const trigger = document.querySelector(triggerSel)
      const targets = document.querySelectorAll(targetSel)
      if (!trigger || !targets.length) return
      gsap.from(targets, {
        y: 18,
        opacity: 0,
        duration: 0.46,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
        ...fromVars,
        scrollTrigger: {
          trigger,
          start: "top 92%",
          once: true,
        },
      })
    }

    staggerIn("#ferramentas-destaque", "#ferramentas-destaque .tool-square-media, #ferramentas-destaque .tool-showcase-meta", {
      y: 26,
      stagger: 0.08,
    })
    staggerIn("#alcance-global", "#alcance-global .global-flag-btn", {
      y: 14,
      scale: 0.88,
      stagger: 0.04,
      ease: "back.out(1.6)",
    })
    staggerIn("#alcance-global", "#alcance-global .global-globe-canvas-wrap", { scale: 0.94, y: 12 })
    staggerIn("#fluxos-pro", "#fluxos-pro .flows-recipe-btn", { y: 12, stagger: 0.06 })
    staggerIn("#fluxos-pro", "#fluxos-pro .flows-canvas-stage, #fluxos-pro .flows-pro-bar", {
      y: 24,
      stagger: 0.12,
    })
    staggerIn("#motor-local", "#motor-local .engine-col--left .engine-node", { x: -22, y: 0, stagger: 0.08 })
    staggerIn("#motor-local", "#motor-local .engine-core-col", { scale: 0.86, y: 0, ease: "back.out(1.4)" })
    staggerIn("#motor-local", "#motor-local .engine-col--right .engine-node", { x: 22, y: 0, stagger: 0.08 })
    staggerIn("#motor-local", "#motor-local .engine-api-item", { y: 10, stagger: 0.05 })
    staggerIn("#motor-local", "#motor-local .engine-no-gpu-bar", { y: 14, duration: 0.42 })
    staggerIn("#planos", "#planos .plan-sheet", { y: 20, stagger: 0.09 })
    staggerIn("#planos", "#planos .pricing-ledger-item", { y: 12, stagger: 0.05 })
    staggerIn("#faq", "#faq .faq-item", { y: 12, stagger: 0.05 })
    staggerIn("#cta-final", "#cta-final .cta-ed-bar", { y: 14, duration: 0.44 })
  }

  initScrollCanvas()
  initCustomCursor()
  initInteractiveDemos()
  initToolsParallax()
  initStageCinema()
  initCreateParallax()
  initGlobalGlobe()
  initEngineCanvas()
  initStoryWidgets()
  initFlowsCanvas()
  initGsapAnimations()
})()
