(() => {
  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const hasFinePointer = () => window.matchMedia("(pointer: fine) and (hover: hover)").matches

  // =========================================================================
  // 1. Canvas HTML Scroll-Driven (inspirado em moonshot.ai)
  //    Ondas harmônicas de estúdio + partículas e marcadores de timeline
  //    reagindo suavemente ao progresso do scroll.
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
    let pointerX = 0.5
    let pointerY = 0.35
    let rafId = 0
    let time = 0

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 37 + 11) % 100) / 100,
      radius: 1.2 + (i % 4) * 0.65,
      speed: 0.25 + (i % 5) * 0.14,
      accent: i % 3 === 0,
    }))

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
      const phase = p * Math.PI * 5 + (staticPass ? 0 : time * 0.35)
      const parallaxX = (pointerX - 0.5) * 28
      const parallaxY = (pointerY - 0.5) * 18

      // 1) Halo sutil de foco que desliza com o scroll
      const gx = width * (0.2 + p * 0.62) + parallaxX
      const gy = height * (0.24 + Math.sin(p * Math.PI * 2) * 0.16) + parallaxY
      const glow = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(width, height) * 0.42)
      glow.addColorStop(0, isLight ? "rgba(255, 122, 61, 0.085)" : "rgba(255, 122, 61, 0.11)")
      glow.addColorStop(0.55, isLight ? "rgba(124, 92, 255, 0.04)" : "rgba(124, 92, 255, 0.055)")
      glow.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      // 2) Três fitas de forma de onda / timeline guiadas pelo scroll
      const ribbons = [
        {
          yBase: 0.24 + p * 0.18,
          amp: 26 + p * 22,
          freq: 0.0042,
          shift: 0,
          color: isLight ? "rgba(217, 84, 26, 0.18)" : "rgba(255, 122, 61, 0.22)",
          lineWidth: 1.5,
        },
        {
          yBase: 0.54 - p * 0.12,
          amp: 20 + Math.sin(p * Math.PI) * 24,
          freq: 0.0056,
          shift: 1.6,
          color: isLight ? "rgba(124, 92, 255, 0.14)" : "rgba(124, 92, 255, 0.18)",
          lineWidth: 1.2,
        },
        {
          yBase: 0.78 - p * 0.15,
          amp: 16 + p * 14,
          freq: 0.0034,
          shift: 3.1,
          color: isLight ? "rgba(15, 23, 42, 0.07)" : "rgba(255, 255, 255, 0.08)",
          lineWidth: 1,
        },
      ]

      const step = Math.max(18, Math.floor(width / 54))
      for (const r of ribbons) {
        ctx.beginPath()
        for (let x = -step; x <= width + step; x += step) {
          const y =
            height * r.yBase +
            Math.sin(x * r.freq + phase + r.shift) * r.amp +
            Math.cos(x * r.freq * 0.45 - phase * 0.6) * (r.amp * 0.35) +
            parallaxY * 0.35
          if (x === -step) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = r.color
        ctx.lineWidth = r.lineWidth
        ctx.stroke()
      }

      // 3) Régua discreta de timeline + cursor vertical de progresso na borda inferior
      const rulerY = height - 22
      const playheadX = 24 + (width - 48) * p
      ctx.strokeStyle = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.07)"
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(24, rulerY)
      ctx.lineTo(width - 24, rulerY)
      ctx.stroke()

      ctx.fillStyle = isLight ? "rgba(217, 84, 26, 0.55)" : "rgba(255, 122, 61, 0.65)"
      ctx.beginPath()
      ctx.arc(playheadX, rulerY, 3, 0, Math.PI * 2)
      ctx.fill()

      // 4) Partículas sutis em paralaxe de rolagem
      for (const pt of particles) {
        const px = ((pt.x * width + p * 120 * pt.speed + parallaxX * pt.speed) % (width + 40) + width + 40) % (width + 40) - 20
        const py = ((pt.y * height - p * 160 * pt.speed + parallaxY * pt.speed) % (height + 40) + height + 40) % (height + 40) - 20
        ctx.fillStyle = pt.accent
          ? isLight
            ? "rgba(217, 84, 26, 0.28)"
            : "rgba(255, 140, 87, 0.34)"
          : isLight
            ? "rgba(15, 23, 42, 0.12)"
            : "rgba(255, 255, 255, 0.14)"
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
            pointerX = e.clientX / Math.max(1, width)
            pointerY = e.clientY / Math.max(1, height)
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
      'a, button, summary, [role="tab"], input[type="range"], label, .pillar-card, .bento-card, .demo-layer-pill'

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

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return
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
        if (!rafId) rafId = requestAnimationFrame(loop)
      },
      { passive: true },
    )

    window.addEventListener("pointerdown", () => ring.classList.add("is-pressed"), { passive: true })
    window.addEventListener("pointerup", () => ring.classList.remove("is-pressed"), { passive: true })
    document.addEventListener("mouseleave", () => {
      visible = false
      ring.classList.remove("is-visible")
      dot.classList.remove("is-visible")
    })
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
            silenceMode === "depois" ? "09:42 · −32% pausas removidas (FFmpeg local)" : "14:20 · 4 pausas longas detectadas"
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
        summary: "Depois · Kokoro-82M ONNX PT-BR (Apache 2.0 · CPU sem placa NVIDIA)",
        quote: "“Bem-vindo ao canal! Hoje eu vou te mostrar como editar seu vídeo em metade do tempo — direto no PC.”",
        meta: "Vozes nativas PT-BR (Dora, Alex, Santa) · ~340 MB · R$ 0 por caractere",
      },
      chatterbox: {
        summary: "Depois · Chatterbox Multilingual v2 (MIT · Voz clonada expressiva)",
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

  initScrollCanvas()
  initCustomCursor()
  initInteractiveDemos()
})()
