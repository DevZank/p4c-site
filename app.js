(() => {
  const cfg = window.P4C_SITE_CONFIG || {}
  const data = window.P4C_DATA || { categories: [], tools: [], workflow: [], changelog: [], faqs: [] }
  const currentPage = document.body.getAttribute("data-page") || "home"

  // URLs limpas (sem .html) quando servido via HTTP/HTTPS (GitHub Pages resolve /download → download.html)
  if (location.protocol !== "file:" && /\.html$/i.test(location.pathname)) {
    const cleanPath = location.pathname.replace(/\/index\.html$/i, "/").replace(/\.html$/i, "")
    try {
      history.replaceState(null, "", (cleanPath || "/") + location.search + location.hash)
    } catch {
      // ignora
    }
  }

  // =========================================================================
  // 1. Tema Escuro por padrão (Opção B) + alternância suave para Claro
  // =========================================================================
  const root = document.documentElement
  const savedTheme = localStorage.getItem("p4c-site-theme-v2")
  const setTheme = (mode) => {
    const isLight = mode === "light"
    root.classList.toggle("light", isLight)
    const btn = document.getElementById("theme-toggle")
    if (btn) {
      btn.setAttribute("aria-label", isLight ? "Mudar para tema escuro" : "Mudar para tema claro")
      btn.setAttribute("title", isLight ? "Ativar tema escuro" : "Ativar tema claro")
      btn.textContent = isLight ? "☾" : "☀"
    }
  }
  setTheme(savedTheme === "light" ? "light" : "dark")

  // =========================================================================
  // 2. Header & Footer compartilhados em todas as páginas
  // =========================================================================
  const mountShell = () => {
    const headerHost = document.getElementById("site-header-mount")
    if (headerHost) {
      const megaItems = data.categories
        .map(
          (c) => `
          <a class="mega-item" href="/ferramentas#${c.id}">
            <span class="mega-dot ${c.colorClass}"></span>
            <span>
              <strong>${c.label}</strong>
              <span>${c.description}</span>
            </span>
          </a>`,
        )
        .join("")

      headerHost.innerHTML = `
        <div class="announce-bar">
          <a href="${cfg.announcementHref || "/download"}">
            <span class="announce-pill">Windows</span>
            <span>${cfg.announcementText || "P4C para Windows · 14 dias grátis para testar"}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <header class="site-header">
          <div class="header-shell">
            <a href="/" class="brand-link" aria-label="P4C — Página inicial">
              <img src="./assets/Logomark.png" alt="P4C" class="brand-logo brand-logo-dark" />
              <img src="./assets/Logomark-tema-claro.png" alt="P4C" class="brand-logo brand-logo-light" />
            </a>

            <nav class="site-nav" aria-label="Navegação principal">
              <div class="nav-dropdown" id="tools-dropdown">
                <button type="button" class="nav-trigger ${currentPage === "ferramentas" ? "is-active" : ""}" aria-expanded="false" aria-haspopup="true">
                  Ferramentas <span aria-hidden="true" style="font-size:0.72rem">▾</span>
                </button>
                <div class="mega-menu" role="menu">
                  ${megaItems}
                  <div class="mega-footer">
                    <span>13 ferramentas integradas rodando no seu PC</span>
                    <a href="/ferramentas">Ver catálogo completo →</a>
                  </div>
                </div>
              </div>
              <a class="nav-link ${currentPage === "precos" ? "is-active" : ""}" href="/precos">Preços</a>
              <a class="nav-link ${currentPage === "requisitos" ? "is-active" : ""}" href="/requisitos">Meu PC roda?</a>
              <a class="nav-link ${currentPage === "novidades" ? "is-active" : ""}" href="/novidades">Novidades</a>
              <a class="nav-link ${currentPage === "ajuda" ? "is-active" : ""}" href="/ajuda">Ajuda</a>
            </nav>

            <div class="header-actions">
              <button id="theme-toggle" class="btn btn-icon" type="button" aria-label="Alternar tema">☀</button>
              <a href="/download" class="btn btn-primary">Baixar para Windows</a>
              <button id="mobile-menu-btn" class="btn btn-icon mobile-toggle" type="button" aria-label="Abrir menu">☰</button>
            </div>
          </div>

          <nav id="mobile-drawer" class="mobile-drawer" aria-label="Menu mobile">
            <a href="/" class="${currentPage === "home" ? "is-active" : ""}">Início</a>
            <a href="/ferramentas" class="${currentPage === "ferramentas" ? "is-active" : ""}">Ferramentas (13)</a>
            <a href="/precos" class="${currentPage === "precos" ? "is-active" : ""}">Preços</a>
            <a href="/requisitos" class="${currentPage === "requisitos" ? "is-active" : ""}">Requisitos · Meu PC roda?</a>
            <a href="/novidades" class="${currentPage === "novidades" ? "is-active" : ""}">Novidades</a>
            <a href="/ajuda" class="${currentPage === "ajuda" ? "is-active" : ""}">Ajuda</a>
            <a href="/download" class="btn btn-primary" style="margin-top:8px">Baixar para Windows</a>
          </nav>
        </header>
      `

      setTheme(root.classList.contains("light") ? "light" : "dark")

      document.getElementById("theme-toggle")?.addEventListener("click", () => {
        const next = root.classList.contains("light") ? "dark" : "light"
        localStorage.setItem("p4c-site-theme-v2", next)
        setTheme(next)
      })

      const dd = document.getElementById("tools-dropdown")
      const trigger = dd?.querySelector(".nav-trigger")
      const closeDropdown = () => {
        dd?.classList.remove("is-open")
        trigger?.setAttribute("aria-expanded", "false")
      }
      trigger?.addEventListener("click", (e) => {
        e.stopPropagation()
        const open = dd.classList.toggle("is-open")
        trigger.setAttribute("aria-expanded", String(open))
      })
      dd?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeDropdown)
      })
      document.addEventListener("click", closeDropdown)

      const mobBtn = document.getElementById("mobile-menu-btn")
      const drawer = document.getElementById("mobile-drawer")
      mobBtn?.addEventListener("click", () => {
        drawer?.classList.toggle("is-open")
      })
    }

    const footerHost = document.getElementById("site-footer-mount")
    if (footerHost) {
      const email = cfg.supportEmail || "p4c.suporte@gmail.com"
      footerHost.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="/" class="brand-link" style="margin-bottom:12px">
                  <img src="./assets/Logomark.png" alt="P4C" class="brand-logo brand-logo-dark" style="height:22px" />
                  <img src="./assets/Logomark-tema-claro.png" alt="P4C" class="brand-logo brand-logo-light" style="height:22px" />
                </a>
                <p style="margin:0 0 12px;max-width:290px;font-size:0.84rem">
                  Estúdio de produção e edição com IA rodando localmente no seu Windows — com ou sem placa NVIDIA.
                </p>
                <span class="mono" style="font-size:0.75rem">Windows 10/11 (64-bit)</span>
              </div>

              <div class="footer-col">
                <h4>Produto</h4>
                <ul>
                  <li><a href="/ferramentas">Ferramentas (13)</a></li>
                  <li><a href="/download">Download Windows</a></li>
                  <li><a href="/precos">Planos e preços</a></li>
                  <li><a href="/novidades">Novidades</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Recursos</h4>
                <ul>
                  <li><a href="/requisitos">Simulador "Meu PC roda?"</a></li>
                  <li><a href="/ajuda#primeiros-passos">Primeiros passos</a></li>
                  <li><a href="/ajuda#faq">Perguntas frequentes</a></li>
                  <li><a href="/download#atualizacoes">Atualização e segurança</a></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Conta e suporte</h4>
                <ul>
                  <li><a href="/ajuda#assinatura">Gerenciar assinatura</a></li>
                  <li><a href="/precos#garantia">Reembolso em 7 dias</a></li>
                  <li><button type="button" class="footer-copy-link" data-copy-literal="${email}" title="Clique para copiar o e-mail de suporte">${email}</button></li>
                </ul>
              </div>

              <div class="footer-col">
                <h4>Legal</h4>
                <ul>
                  <li><a href="/termos">Termos de Uso</a></li>
                  <li><a href="/privacidade">Política de Privacidade</a></li>
                </ul>
              </div>
            </div>

            <div class="footer-bottom">
              <span>© ${new Date().getFullYear()} P4C · Seus vídeos permanecem no seu computador.</span>
              <span class="mono" data-release-badge>Versão ${cfg.fallbackVersion || "0.6.4"}</span>
            </div>
          </div>
        </footer>
      `
    }
  }
  mountShell()

  // =========================================================================
  // 3. Resolução automática do Download / GitHub Releases + SHA-256
  // =========================================================================
  const formatMb = (bytes) => (bytes && bytes > 0 ? `${(bytes / (1024 * 1024)).toFixed(0)} MB` : "")

  const applyReleaseInfo = ({ url, version, sizeText, sha256 }) => {
    document.querySelectorAll("[data-release-version]").forEach((el) => {
      el.textContent = `Versão ${version}`
    })
    document.querySelectorAll("[data-release-badge]").forEach((el) => {
      el.textContent = `Versão ${version}`
    })
    document.querySelectorAll("[data-release-size]").forEach((el) => {
      el.textContent = sizeText || "Windows 10/11 (64-bit)"
    })
    document.querySelectorAll("[data-sha256-value]").forEach((el) => {
      el.textContent = sha256 || "Será exibido automaticamente após publicar a versão no GitHub Releases."
    })
    document.querySelectorAll("[data-direct-download]").forEach((btn) => {
      if (url) {
        btn.setAttribute("href", url)
        btn.setAttribute("download", "")
        btn.removeAttribute("data-pending")
      } else {
        btn.setAttribute("href", "/download#status-instalador")
        btn.setAttribute("data-pending", "true")
      }
    })
  }

  const initDownloads = () => {
    const fallbackVer = cfg.fallbackVersion || "0.6.4"
    const fallbackUrl =
      cfg.directDownloadUrl ||
      (cfg.githubOwner && cfg.githubRepo ? `https://github.com/${cfg.githubOwner}/${cfg.githubRepo}/releases/latest` : "")

    applyReleaseInfo({
      url: fallbackUrl,
      version: fallbackVer,
      sizeText: cfg.installerSizeText || "Windows 10/11 (64-bit)",
      sha256: cfg.installerSha256,
    })

    if (cfg.githubOwner && cfg.githubRepo) {
      fetch(`https://api.github.com/repos/${cfg.githubOwner}/${cfg.githubRepo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((rel) => {
          if (!rel) return
          const exe = (rel.assets || []).find((a) => /\.exe$/i.test(a.name || ""))
          const ver = String(rel.tag_name || "").replace(/^v/i, "") || fallbackVer
          const digestSha = String(exe?.digest || "").replace(/^sha256:/i, "")
          const shaMatch = String(rel.body || "").match(/\b[a-f0-9]{64}\b/i)
          applyReleaseInfo({
            url: exe?.browser_download_url || fallbackUrl || rel.html_url,
            version: ver,
            sizeText: exe?.size ? `${formatMb(exe.size)} · Windows 64-bit` : cfg.installerSizeText || "Windows 10/11 (64-bit)",
            sha256: digestSha || (shaMatch ? shaMatch[0] : cfg.installerSha256),
          })
        })
        .catch(() => {})
    }

    document.querySelectorAll("[data-direct-download]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (btn.getAttribute("data-pending") === "true" && currentPage === "download") {
          e.preventDefault()
          const box = document.getElementById("installer-pending-box")
          if (box) {
            box.hidden = false
            box.scrollIntoView({ behavior: "smooth", block: "nearest" })
          }
        }
      })
    })

    document.querySelectorAll("[data-copy-text], [data-copy-literal]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy-text")
        const text = targetId ? document.getElementById(targetId)?.textContent?.trim() : btn.getAttribute("data-copy-literal")
        if (!text) return
        try {
          await navigator.clipboard.writeText(text)
          const old = btn.textContent
          btn.textContent = "Copiado ✓"
          setTimeout(() => (btn.textContent = old), 1800)
        } catch {
          // Sem clipboard em contexto file:// restrito
        }
      })
    })
  }
  initDownloads()

  // =========================================================================
  // 4. Manifesto de Slots de Mídia (zero 404s no console; ligue em media/manifest.json)
  // =========================================================================
  const loadMediaManifest = async () => {
    try {
      const res = await fetch("./media/manifest.json")
      return res.ok ? await res.json() : {}
    } catch {
      return {}
    }
  }

  // =========================================================================
  // 5. Home: Palco Interativo + Vídeo Modal + Comparador de Áudio + Fluxo
  // =========================================================================
  const initHome = async () => {
    if (currentPage !== "home") return
    const manifest = await loadMediaManifest()

    // 5A. Palco da Hero (troca entre Visão geral / Edição / Painel do PC — ou usa prints reais se ativados)
    const stageTabs = document.querySelectorAll(".stage-tab")
    const stagePanels = document.querySelectorAll("[data-stage-panel]")
    stageTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-stage-tab")
        stageTabs.forEach((t) => t.classList.toggle("is-active", t === tab))
        stagePanels.forEach((p) => {
          p.hidden = p.getAttribute("data-stage-panel") !== key
        })
      })
    })

    // Vídeo real em site/media/intro-p4c.mp4 (basta ativar "introVideo": true em site/media/manifest.json)
    const hasIntroVideo = Boolean(manifest.introVideo && cfg.media?.introVideo)
    const videoModal = document.getElementById("intro-video-modal")
    const openVideoBtn = document.getElementById("open-intro-video")
    const closeVideoBtn = document.getElementById("close-intro-video")
    const modalBody = document.getElementById("intro-video-body")

    if (hasIntroVideo) {
      const videoTabBtn = document.querySelector('[data-stage-tab="video"]')
      if (videoTabBtn) videoTabBtn.hidden = false
      const videoContainer = document.getElementById("hero-video-container")
      if (videoContainer) {
        videoContainer.innerHTML = `<video src="${cfg.media.introVideo}" poster="${cfg.media.introPoster || ""}" controls playsinline></video>`
      }
    }

    openVideoBtn?.addEventListener("click", () => {
      if (!videoModal || !modalBody) return
      if (hasIntroVideo) {
        modalBody.innerHTML = `<video src="${cfg.media.introVideo}" controls autoplay playsinline style="width:100%;aspect-ratio:16/9;background:#000"></video>`
      } else {
        modalBody.innerHTML = `
          <div style="padding:40px 28px;text-align:center">
            <span class="pill-brand">Slot pronto para vídeo de introdução</span>
            <h3 style="margin:14px 0 8px;font-size:1.35rem">Adicione o vídeo oficial em <span class="mono">site/media/intro-p4c.mp4</span></h3>
            <p style="margin:0 auto 20px;max-width:520px;color:var(--fg-muted);font-size:0.92rem">
              Salve seu vídeo curto (30 a 60s, MP4) em <span class="mono">site/media/</span> e mude <span class="mono">"introVideo": true</span> em <span class="mono">site/media/manifest.json</span>. Este botão e o palco da capa passam a tocar o vídeo automaticamente.
            </p>
            <a href="/download" class="btn btn-primary">Ir para a página de Download</a>
          </div>`
      }
      videoModal.classList.add("is-open")
    })
    const closeModal = () => {
      if (!videoModal) return
      videoModal.classList.remove("is-open")
      const v = videoModal.querySelector("video")
      if (v) v.pause()
    }
    closeVideoBtn?.addEventListener("click", closeModal)
    videoModal?.addEventListener("click", (e) => {
      if (e.target === videoModal) closeModal()
    })

    // Prints reais em site/media/tela-*.png (ativados via manifest.json)
    const screenMap = [
      ["inicioEscuro", "slot-screen-inicio"],
      ["ferramenta", "slot-screen-ferramenta"],
      ["computador", "slot-screen-computador"],
    ]
    for (const [key, elId] of screenMap) {
      const src = cfg.media?.screens?.[key]
      if (manifest.screens?.[key] && src) {
        const el = document.getElementById(elId)
        if (el) el.innerHTML = `<img src="${src}" alt="Tela real do P4C" style="width:100%;height:auto;display:block" />`
      }
    }

    // 5B. Comparador de Áudio Estilo Screen Studio (MP3 reais sincronizados ou demonstração Web Audio)
    const audioBox = document.getElementById("audio-showcase")
    const playBtn = document.getElementById("audio-play-btn")
    const modeBtns = document.querySelectorAll(".audio-mode-btn")
    const captionEl = document.getElementById("audio-caption")
    const subnoteEl = document.getElementById("audio-subnote")

    const AUDIO_MODES = {
      original: {
        caption: "Microfone original da gravação — com ruído de ventilador, eco da sala e vozes misturadas.",
        src: cfg.media?.audioOriginal,
      },
      tratado: {
        caption: "Tratamento de áudio do P4C — ruído removido localmente com clareza natural na voz.",
        src: cfg.media?.audioTreated,
      },
      isolado: {
        caption: "Isolar vozes do P4C — cada participante separado em faixa individual pronta para exportar.",
        src: cfg.media?.audioIsolated,
      },
    }

    const hasRealAudio = Boolean(manifest.audioDemo && AUDIO_MODES.original.src && AUDIO_MODES.tratado.src)

    let activeMode = "original"
    let playing = false
    const realPlayers = {}
    let webAudioCtx = null
    let webAudioNodes = null

    if (hasRealAudio) {
      for (const [k, v] of Object.entries(AUDIO_MODES)) {
        if (v.src) {
          const a = new Audio(v.src)
          a.loop = true
          realPlayers[k] = a
        }
      }
      if (subnoteEl) subnoteEl.textContent = "Áudio real processado pelo P4C · alterne os modos enquanto ouve para comparar."
    }

    const stopWebAudio = () => {
      if (webAudioNodes) {
        try {
          webAudioNodes.stop()
        } catch {}
        webAudioNodes = null
      }
    }

    const startWebAudioDemo = (mode) => {
      stopWebAudio()
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      webAudioCtx ??= new AC()
      if (webAudioCtx.state === "suspended") void webAudioCtx.resume()

      const master = webAudioCtx.createGain()
      master.gain.value = 0.14
      master.connect(webAudioCtx.destination)

      // Tom vocal suave (demonstração ilustrativa limpa)
      const osc = webAudioCtx.createOscillator()
      osc.type = "triangle"
      osc.frequency.value = mode === "isolado" ? 210 : 185
      const voiceFilter = webAudioCtx.createBiquadFilter()
      voiceFilter.type = "bandpass"
      voiceFilter.frequency.value = mode === "tratado" ? 950 : 720
      voiceFilter.Q.value = 1.4
      osc.connect(voiceFilter)
      voiceFilter.connect(master)
      osc.start()

      // Ruído de fundo só no modo Original
      let noise = null
      if (mode === "original") {
        const len = webAudioCtx.sampleRate * 2
        const buf = webAudioCtx.createBuffer(1, len, webAudioCtx.sampleRate)
        const ch = buf.getChannelData(0)
        for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * 0.28
        noise = webAudioCtx.createBufferSource()
        noise.buffer = buf
        noise.loop = true
        const nf = webAudioCtx.createBiquadFilter()
        nf.type = "lowpass"
        nf.frequency.value = 1800
        noise.connect(nf)
        nf.connect(master)
        noise.start()
      }

      webAudioNodes = {
        stop: () => {
          osc.stop()
          if (noise) noise.stop()
          master.disconnect()
        },
      }
    }

    const syncPlayback = () => {
      audioBox?.classList.toggle("is-playing", playing)
      if (playBtn) playBtn.textContent = playing ? "❚❚" : "▶"
      if (hasRealAudio) {
        Object.entries(realPlayers).forEach(([k, a]) => {
          if (playing && k === activeMode) {
            void a.play().catch(() => {})
          } else {
            a.pause()
          }
        })
      } else if (playing) {
        startWebAudioDemo(activeMode)
      } else {
        stopWebAudio()
      }
    }

    playBtn?.addEventListener("click", () => {
      playing = !playing
      syncPlayback()
    })

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.getAttribute("data-audio-mode")
        if (!AUDIO_MODES[nextMode]) return
        const prevTime = hasRealAudio && realPlayers[activeMode] ? realPlayers[activeMode].currentTime : 0
        activeMode = nextMode
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn))
        if (captionEl) captionEl.textContent = AUDIO_MODES[activeMode].caption
        if (hasRealAudio && realPlayers[activeMode]) {
          realPlayers[activeMode].currentTime = prevTime
        }
        if (playing) syncPlayback()
      })
    })

    // 5C. Fluxo em 4 etapas (Descript-style)
    const wfPills = document.querySelectorAll(".workflow-pill")
    const renderWorkflow = (id) => {
      const item = data.workflow.find((w) => w.id === id) || data.workflow[0]
      if (!item) return
      wfPills.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-workflow") === item.id))
      const stepEl = document.getElementById("wf-step")
      const titleEl = document.getElementById("wf-title")
      const descEl = document.getElementById("wf-desc")
      const tagsEl = document.getElementById("wf-tags")
      const metricEl = document.getElementById("wf-metric")
      const visualEl = document.getElementById("wf-visual")
      if (stepEl) stepEl.textContent = `ETAPA ${item.step} · ${item.label.toUpperCase()}`
      if (titleEl) titleEl.textContent = item.title
      if (descEl) descEl.textContent = item.desc
      if (tagsEl) tagsEl.innerHTML = item.tools.map((t) => `<span class="tag-chip">${t}</span>`).join("")
      if (metricEl) metricEl.textContent = item.metric
      if (visualEl) {
        visualEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:var(--fg-muted)">
            <span class="mono">P4C · Etapa ${item.step}</span>
            <span class="pill-brand">100% no seu PC</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;margin:8px 0">
            ${item.tools
              .slice(0, 4)
              .map(
                (t, idx) => `
              <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border-radius:10px;background:var(--surface);border:1px solid var(--border);font-size:0.86rem">
                <strong>${t}</strong>
                <span class="mono" style="font-size:0.74rem;color:${idx === 0 ? "var(--brand-strong)" : "var(--success)"}">${idx === 0 ? "Ativa" : "Integrada"}</span>
              </div>`,
              )
              .join("")}
          </div>
          <div style="font-size:0.78rem;color:var(--fg-muted);border-top:1px solid var(--border);padding-top:12px">
            Resultado direto salvo na pasta do seu projeto — pronto para a próxima etapa.
          </div>`
      }
    }
    wfPills.forEach((p) => p.addEventListener("click", () => renderWorkflow(p.getAttribute("data-workflow"))))
    renderWorkflow("planejar")

    // 5D. Grid de 13 ferramentas com abas na Home (Screen Studio-style)
    const homeToolsMount = document.getElementById("home-tools-grid")
    if (homeToolsMount) {
      const catById = Object.fromEntries(data.categories.map((c) => [c.id, c]))
      homeToolsMount.innerHTML = data.tools
        .map((t) => {
          const cat = catById[t.category]
          return `
            <article class="tool-card" data-category="${t.category}">
              <div>
                <div class="tool-cat-badge"><span class="mock-dot ${cat.colorClass}"></span> ${cat.label}</div>
                <h3>${t.name}</h3>
                <p>${t.summary}</p>
              </div>
              <div class="tool-io mono">${t.beforeAfter}</div>
            </article>`
        })
        .join("")

      const homeChips = document.querySelectorAll("[data-home-filter]")
      const cards = homeToolsMount.querySelectorAll(".tool-card")
      homeChips.forEach((chip) => {
        chip.addEventListener("click", () => {
          const f = chip.getAttribute("data-home-filter")
          homeChips.forEach((c) => c.classList.toggle("is-active", c === chip))
          cards.forEach((card) => {
            card.hidden = f !== "todos" && card.getAttribute("data-category") !== f
          })
        })
      })
    }
  }
  void initHome()

  // =========================================================================
  // 6. Página Catálogo de Ferramentas (ferramentas.html)
  // =========================================================================
  const initToolsPage = () => {
    if (currentPage !== "ferramentas") return
    const mount = document.getElementById("catalog-grid")
    if (!mount) return
    const catById = Object.fromEntries(data.categories.map((c) => [c.id, c]))
    mount.innerHTML = data.tools
      .map((t) => {
        const cat = catById[t.category]
        return `
          <article class="tool-card" data-category="${t.category}" data-search="${(t.name + " " + t.summary + " " + t.detail).toLowerCase()}">
            <div>
              <div class="tool-cat-badge"><span class="mock-dot ${cat.colorClass}"></span> ${cat.label}</div>
              <h3>${t.name}</h3>
              <p style="margin-bottom:8px">${t.summary}</p>
              <p style="font-size:0.82rem;color:var(--fg-faint)">${t.detail}</p>
            </div>
            <div>
              <div class="tool-io mono" style="margin-bottom:10px">${t.beforeAfter}</div>
              <div class="tool-meta">
                <span class="meta-pill">${t.cpuMode}</span>
                <span class="meta-pill">RAM ${t.minRam} GB+</span>
                ${t.apiOptional ? '<span class="meta-pill">Chave API opcional</span>' : '<span class="meta-pill">100% local</span>'}
              </div>
            </div>
          </article>`
      })
      .join("")

    const readHashCat = () => {
      const h = (location.hash || "").replace("#", "")
      return ["editar", "criar", "publicar", "voz"].includes(h) ? h : "todos"
    }

    let activeCat = readHashCat()
    const searchInput = document.getElementById("tools-search")
    const chips = document.querySelectorAll("[data-cat-filter]")
    const cards = mount.querySelectorAll(".tool-card")
    const eyebrowEl = document.getElementById("catalog-eyebrow")
    const titleEl = document.getElementById("catalog-title")
    const leadEl = document.getElementById("catalog-lead")

    const HEADER_COPY = {
      todos: {
        eyebrow: "CATÁLOGO COMPLETO · 13 FERRAMENTAS",
        main: "13 ferramentas prontas.",
        muted: "Todas liberadas no mesmo app.",
        lead: "Filtre por área ou pesquise o que você precisa fazer. Cada ferramenta mostra como roda no seu computador e se aceita aceleração NVIDIA ou sua própria chave de API.",
      },
      editar: {
        eyebrow: "EDIÇÃO DE VÍDEO · 6 FERRAMENTAS",
        main: "Edição de vídeo.",
        muted: "Deixe o vídeo pronto sem abrir um editor pesado.",
        lead: "Remova silêncios, faça cortes automáticos, gere legendas, censure palavras, trate o áudio e isole vozes direto no seu Windows.",
      },
      criar: {
        eyebrow: "CRIAÇÃO COM IA · 2 FERRAMENTAS",
        main: "Criação com IA.",
        muted: "Do tema ao roteiro e imagens no seu PC.",
        lead: "Pesquise fatos reais para escrever roteiros completos e gere imagens com sua chave de API ou localmente com ComfyUI + SDXL.",
      },
      publicar: {
        eyebrow: "PUBLICAÇÃO · 2 FERRAMENTAS",
        main: "Publicação e tendências.",
        muted: "Pautas reais, títulos e descrições prontos.",
        lead: "Acompanhe assuntos em alta no Radar de tendências e otimize títulos, descrições e hashtags para cada plataforma.",
      },
      voz: {
        eyebrow: "VOZ · 3 FERRAMENTAS",
        main: "Voz no seu computador.",
        muted: "Narração, transcrição e clonagem local.",
        lead: "Converta roteiros em áudio com vozes locais gratuitas, transcreva vídeos offline com Whisper e clone sua voz autorizada com 15 segundos de referência.",
      },
    }

    const applyFilter = ({ syncHash = false } = {}) => {
      const q = (searchInput?.value || "").trim().toLowerCase()
      chips.forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-cat-filter") === activeCat))
      cards.forEach((card) => {
        const catOk = activeCat === "todos" || card.getAttribute("data-category") === activeCat
        const textOk = !q || (card.getAttribute("data-search") || "").includes(q)
        card.hidden = !(catOk && textOk)
      })
      const copy = HEADER_COPY[activeCat] || HEADER_COPY.todos
      if (eyebrowEl) eyebrowEl.textContent = copy.eyebrow
      if (titleEl) titleEl.innerHTML = `${copy.main} <span class="tone-muted">${copy.muted}</span>`
      if (leadEl) leadEl.textContent = copy.lead
      if (syncHash) {
        const targetHash = activeCat === "todos" ? "" : `#${activeCat}`
        try {
          if (location.hash !== targetHash) history.replaceState(null, "", targetHash || location.pathname)
        } catch {
          if (targetHash) location.hash = targetHash
        }
      }
    }

    chips.forEach((c) =>
      c.addEventListener("click", () => {
        activeCat = c.getAttribute("data-cat-filter") || "todos"
        applyFilter({ syncHash: true })
      }),
    )
    window.addEventListener("hashchange", () => {
      activeCat = readHashCat()
      if (searchInput) searchInput.value = ""
      applyFilter()
      window.scrollTo({ top: 0, behavior: "smooth" })
    })
    searchInput?.addEventListener("input", () => applyFilter())
    applyFilter()
  }
  initToolsPage()

  // =========================================================================
  // 7. Página Requisitos + Simulador "Meu PC roda?" (requisitos.html)
  // =========================================================================
  const initSimulator = () => {
    if (currentPage !== "requisitos") return
    const state = { gpu: "none", ram: 8, disk: "ssd" }

    const verdictFor = (tool) => {
      if (tool.simKey === "cpu-fast") {
        return state.gpu === "amd8"
          ? { cls: "fast", text: "Rápido (acelerado via AMD AMF)" }
          : { cls: "fast", text: "Roda rápido no seu PC" }
      }
      if (tool.simKey === "whisper") {
        if (state.gpu === "nvidia4" || state.gpu === "nvidia8") return { cls: "fast", text: "Muito rápido (GPU NVIDIA)" }
        return { cls: "cpu", text: "Roda no processador" }
      }
      if (tool.simKey === "audio-ai") {
        if (state.gpu === "nvidia4" || state.gpu === "nvidia8") return { cls: "fast", text: "Acelerado na NVIDIA" }
        return { cls: "cpu", text: "Roda no processador" }
      }
      if (tool.simKey === "llm-light") {
        if (state.gpu === "amd8") return { cls: "fast", text: "Acelerado na AMD (Ollama Vulkan/ROCm)" }
        return state.gpu === "nvidia8" || state.ram >= 16
          ? { cls: "fast", text: "Local fluido (Ollama)" }
          : { cls: "cpu", text: "Local leve ou sua chave API" }
      }
      if (tool.simKey === "llm-heavy") {
        if (state.gpu === "amd8" && state.ram >= 16) return { cls: "fast", text: "Acelerado na AMD (Ollama Vulkan/ROCm)" }
        if (state.ram >= 16 && state.gpu === "nvidia8") return { cls: "fast", text: "Local completo (16 GB + GPU)" }
        if (state.ram >= 16) return { cls: "cpu", text: "Local no processador (16 GB)" }
        return { cls: "api", text: "Recomendado usar chave API (8 GB)" }
      }
      if (tool.simKey === "voice-clone") {
        if (state.gpu === "nvidia8") return { cls: "fast", text: "Clonagem local rápida (GPU)" }
        if (state.gpu === "nvidia4") return { cls: "cpu", text: "Local moderado / API opcional" }
        return { cls: "api", text: "CPU (mais lento) ou chave API" }
      }
      if (tool.simKey === "images-local") {
        return state.gpu === "nvidia8"
          ? { cls: "fast", text: "ComfyUI + SDXL local liberado" }
          : { cls: "api", text: "Use via chave API (SDXL local pede NVIDIA 8 GB+)" }
      }
      return { cls: "cpu", text: "Compatível" }
    }

    const render = () => {
      const resultsEl = document.getElementById("sim-results")
      const summaryTitle = document.getElementById("sim-summary-title")
      const summaryDesc = document.getElementById("sim-summary-desc")
      const summaryDisk = document.getElementById("sim-summary-disk")
      if (!resultsEl) return

      let fastCount = 0
      resultsEl.innerHTML = data.tools
        .map((t) => {
          const v = verdictFor(t)
          if (v.cls === "fast") fastCount += 1
          return `
            <div class="sim-row">
              <strong>${t.name}</strong>
              <span class="sim-status ${v.cls}">${v.text}</span>
            </div>`
        })
        .join("")

      if (summaryTitle && summaryDesc && summaryDisk) {
        if (state.gpu === "nvidia8" && state.ram >= 16) {
          summaryTitle.textContent = "Excelente! Seu PC libera 100% do modo local com aceleração."
          summaryDesc.textContent = "Todas as 13 ferramentas rodam localmente, incluindo imagens SDXL, clonagem de voz e modelos maiores."
          summaryDisk.textContent = "Espaço sugerido: ~25 GB livres (instalando tudo)"
        } else if (state.gpu === "amd8") {
          summaryTitle.textContent = `Ótimo suporte com AMD Radeon: ${fastCount} ferramentas aceleradas na GPU.`
          summaryDesc.textContent =
            "Sua AMD acelera os modelos de texto com IA no Ollama (Vulkan/ROCm) e a renderização de vídeo (AMD AMF). Whisper e áudio rodam normalmente no processador; para imagens SDXL, basta usar chave de API."
          summaryDisk.textContent = "Espaço sugerido: ~12 a 16 GB livres"
        } else if (state.gpu !== "none") {
          summaryTitle.textContent = `Ótimo desempenho: ${fastCount} de 13 ferramentas aceleradas na GPU.`
          summaryDesc.textContent = "Legendas, áudio e isolamento ficam muito rápidos. Para imagens ou modelos pesados, você pode usar sua chave de API."
          summaryDisk.textContent = "Espaço sugerido: ~12 GB livres"
        } else {
          summaryTitle.textContent = "Seu PC roda o P4C sem placa dedicada!"
          summaryDesc.textContent =
            "Edição de silêncios, legendas, censura, narração, transcrição e tratamento de áudio funcionam no processador. Para imagens e modelos pesados, basta usar sua própria chave de API."
          summaryDisk.textContent = "Espaço sugerido: ~6 a 10 GB livres"
        }
      }
    }

    document.querySelectorAll("[data-sim-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.getAttribute("data-sim-group")
        const val = btn.getAttribute("data-sim-value")
        state[group] = group === "ram" ? Number(val) : val
        document.querySelectorAll(`[data-sim-group="${group}"]`).forEach((b) => b.classList.toggle("is-active", b === btn))
        render()
      })
    })
    render()
  }
  initSimulator()

  // =========================================================================
  // 8. Página Novidades (novidades.html) & FAQs (home / ajuda)
  // =========================================================================
  const changelogMount = document.getElementById("changelog-mount")
  if (changelogMount) {
    changelogMount.innerHTML = data.changelog
      .map(
        (entry) => `
        <article class="changelog-item">
          <div class="changelog-meta">
            <span class="pill-brand mono">v${entry.version}</span>
            <span>${entry.date}</span>
            <span>·</span>
            <span>${entry.tag}</span>
          </div>
          <h3>${entry.title}</h3>
          <ul>${entry.items.map((i) => `<li>${i}</li>`).join("")}</ul>
        </article>`,
      )
      .join("")
  }

  const faqMount = document.getElementById("faq-mount")
  if (faqMount) {
    faqMount.innerHTML = data.faqs
      .map(
        (f) => `
        <details class="faq-item">
          <summary>${f.q}</summary>
          <p>${f.a}</p>
        </details>`,
      )
      .join("")
  }

  // Garante rolagem correta para âncoras (#faq, #assinatura, #garantia, etc.) após montar o cabeçalho/conteúdo
  const scrollToHash = () => {
    const id = location.hash.replace(/^#/, "")
    if (!id) return
    const target = document.getElementById(id)
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" })
  }
  if (location.hash) {
    requestAnimationFrame(() => setTimeout(scrollToHash, 40))
  }
  window.addEventListener("hashchange", scrollToHash)
})()
