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

  const bindDialog = (dialog) => {
    let pressedBackdrop = false
    dialog.addEventListener("pointerdown", (e) => {
      pressedBackdrop = e.target === dialog
    })
    dialog.addEventListener("click", (e) => {
      if (pressedBackdrop && e.target === dialog) dialog.close()
    })
    dialog.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return
      const controls = [...dialog.querySelectorAll('a[href], button, input, video[controls], [tabindex]')]
        .filter((el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length)
      const edge = e.shiftKey ? controls[0] : controls.at(-1)
      if (document.activeElement === edge) {
        const next = e.shiftKey ? controls.at(-1) : controls[0]
        e.preventDefault()
        next?.focus()
      }
    })
    dialog.querySelector("[data-dialog-close]")?.addEventListener("click", () => dialog.close())
  }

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
        <div class="announce-bar" aria-hidden="true"></div>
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
                    <span>Todas as ferramentas integradas rodando no seu PC</span>
                    <a href="/ferramentas">Ver catálogo completo →</a>
                  </div>
                </div>
              </div>
              <a class="nav-link ${currentPage === "precos" ? "is-active" : ""}" href="/precos">Preços</a>
              <a class="nav-link ${currentPage === "requisitos" ? "is-active" : ""}" href="/requisitos">Desempenho</a>
              <a class="nav-link ${currentPage === "novidades" ? "is-active" : ""}" href="/novidades">Novidades</a>
              <a class="nav-link ${currentPage === "ajuda" ? "is-active" : ""}" href="/ajuda">Ajuda</a>
            </nav>

            <div class="header-actions">
              <button id="theme-toggle" class="btn btn-icon" type="button" aria-label="Alternar tema">☀</button>
              <a href="/download" data-direct-download class="btn btn-primary header-download"><span>Baixar<span class="header-download-platform"> para Windows</span></span></a>
              <button id="mobile-menu-btn" class="btn btn-icon mobile-toggle" type="button" aria-label="Abrir menu" aria-controls="mobile-drawer" aria-haspopup="dialog" aria-expanded="false">☰</button>
            </div>
          </div>

          <dialog id="mobile-drawer" class="site-dialog drawer-dialog" aria-label="Menu principal">
            <nav class="mobile-drawer dialog-panel" aria-label="Navegação principal">
              <button type="button" class="btn btn-icon drawer-close" aria-label="Fechar menu" data-dialog-close>✕</button>
              <a href="/" class="${currentPage === "home" ? "is-active" : ""}">Início</a>
              <a href="/ferramentas" class="${currentPage === "ferramentas" ? "is-active" : ""}">Ferramentas (13)</a>
              <a href="/precos" class="${currentPage === "precos" ? "is-active" : ""}">Preços</a>
              <a href="/requisitos" class="${currentPage === "requisitos" ? "is-active" : ""}">Desempenho</a>
              <a href="/novidades" class="${currentPage === "novidades" ? "is-active" : ""}">Novidades</a>
              <a href="/ajuda" class="${currentPage === "ajuda" ? "is-active" : ""}">Ajuda</a>
              <a href="/download" data-direct-download class="btn btn-primary drawer-download">Baixar para Windows</a>
            </nav>
          </dialog>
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
        drawer.showModal()
        mobBtn.setAttribute("aria-expanded", "true")
      })
      bindDialog(drawer)
      drawer.addEventListener("close", () => {
        mobBtn.setAttribute("aria-expanded", "false")
      })
      drawer.addEventListener("click", (e) => {
        if (e.target.closest("a") && drawer.open) drawer.close()
      })
      const closeDesktopDrawer = () => {
        if (drawer.open && getComputedStyle(mobBtn).display === "none") drawer.close()
      }
      window.addEventListener("resize", closeDesktopDrawer, { passive: true })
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
                  Estúdio de vídeo, áudio e IA rodando direto no seu Windows. Compatível com NVIDIA, AMD, Intel e PCs comuns.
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
                  <li><a href="/requisitos">Desempenho</a></li>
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

  const extractSizeOnly = (text) => {
    const m = String(text || "").match(/\d+(?:[.,]\d+)?\s*(?:MB|GB)/i)
    return m ? m[0] : ""
  }

  const applyReleaseInfo = ({ url, version, sizeText, sizeOnlyText, sha256 }) => {
    document.querySelectorAll("[data-release-version]").forEach((el) => {
      el.textContent = `Versão ${version}`
    })
    document.querySelectorAll("[data-release-badge]").forEach((el) => {
      el.textContent = `Versão ${version}`
    })
    document.querySelectorAll("[data-release-size]").forEach((el) => {
      el.textContent = sizeText || "Windows 10/11 (64-bit)"
    })
    const resolvedSizeOnly = sizeOnlyText || extractSizeOnly(sizeText)
    if (resolvedSizeOnly) {
      document.querySelectorAll("[data-release-size-only]").forEach((el) => {
        el.textContent = resolvedSizeOnly
      })
    }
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
        btn.removeAttribute("download")
        btn.setAttribute("data-pending", "true")
      }
    })
  }

  const detectPlatform = (nav) => {
    const platform = nav.userAgentData?.platform || ""
    const ua = nav.userAgent || ""
    const reportedPlatform = nav.platform || ""
    if (/iPad/i.test(ua) || (/Mac/i.test(platform || reportedPlatform) && nav.maxTouchPoints > 1)) return "tablet"
    if (/iPhone|iPod/i.test(ua) || /^iOS$/i.test(platform)) return "mobile_ios"
    if (/Android/i.test(platform || ua)) {
      return (nav.userAgentData?.mobile ?? /Mobile/i.test(ua)) ? "mobile_android" : "tablet"
    }
    if (/Chrome\s?OS|CrOS/i.test(platform || ua)) return "chromeos"
    if (/Windows Phone/i.test(ua) || nav.userAgentData?.mobile) return "mobile"
    const desktop = platform || ua || reportedPlatform
    if (/Windows|^Win32/i.test(desktop)) return "windows"
    if (/Mac/i.test(desktop)) return "macos"
    if (/Linux/i.test(desktop)) return "linux"
    return "unknown"
  }

  const copyText = async (text, host = document.body) => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      const focused = document.activeElement
      const input = document.createElement("textarea")
      input.value = text
      input.readOnly = true
      input.className = "clipboard-proxy"
      host.append(input)
      input.select()
      let copied = false
      try {
        copied = document.execCommand("copy")
      } catch {
        // O navegador pode restringir a área de transferência.
      } finally {
        input.remove()
        focused?.focus({ preventScroll: true })
      }
      return copied
    }
  }

  const initDownloadDialog = (platform) => {
    const mobile = ["mobile_android", "mobile_ios", "mobile", "tablet"].includes(platform)
    const desktopName = { macos: "Mac", linux: "Linux", chromeos: "ChromeOS" }[platform]
    const title = mobile
      ? (platform === "tablet" ? "Você está em um tablet" : "Você está no celular")
      : (desktopName ? `Ainda não disponível para ${desktopName}` : "Instalador para Windows")
    const message = mobile
      ? "A P4C é um aplicativo para computador com Windows 10 e 11. Abra este link no seu PC para baixar e instalar."
      : `Hoje a P4C funciona apenas em computadores com Windows 10 e 11 (64 bits).${desktopName
        ? (platform === "macos" ? " A versão para macOS ainda não foi lançada." : ` Ainda não temos versão nativa para ${desktopName}.`)
        : ""}`
    const downloadPage = "https://p4c.site/download"
    const dialog = document.createElement("dialog")
    dialog.className = "site-dialog download-dialog"
    dialog.setAttribute("aria-labelledby", "download-dialog-title")
    dialog.setAttribute("aria-describedby", "download-dialog-description")
    dialog.innerHTML = `
      <div class="download-dialog-panel dialog-panel">
        <div class="download-dialog-head">
          <h2 id="download-dialog-title">${title}</h2>
          <button type="button" class="btn btn-icon" aria-label="Fechar aviso de download" data-dialog-close>✕</button>
        </div>
        <p id="download-dialog-description">${message}</p>
        <div class="download-dialog-actions">
          ${mobile ? `<button type="button" class="btn btn-primary" data-share-download>Enviar link para meu PC</button>
            <button type="button" class="btn btn-secondary" data-copy-download>Copiar link de download</button>`
          : `<button type="button" class="btn btn-primary" data-copy-download>Copiar link para abrir no Windows</button>
            <a href="/novidades" class="btn btn-secondary">${platform === "macos" ? "Ver novidades e atualizações" : "Ver novidades"}</a>`}
        </div>
        <p class="download-feedback" role="status"></p>
        <input class="download-copy-field" aria-label="Link de download" value="${downloadPage}" readonly hidden />
        <a class="download-override" data-download-override>${mobile ? "Baixar instalador .exe mesmo assim" : "Baixar instalador Windows (.exe) mesmo assim"}</a>
      </div>`
    document.body.append(dialog)
    bindDialog(dialog)

    const feedback = dialog.querySelector(".download-feedback")
    const manualCopy = dialog.querySelector(".download-copy-field")
    const override = dialog.querySelector("[data-download-override]")
    const copyLink = async () => {
      const copied = await copyText(downloadPage, dialog)
      if (!dialog.open) return
      feedback.textContent = copied ? "Link copiado!" : "Selecione e copie o link abaixo."
      manualCopy.hidden = copied
      if (!copied) {
        manualCopy.focus()
        manualCopy.select()
      }
    }
    dialog.querySelector("[data-copy-download]").addEventListener("click", copyLink)
    dialog.querySelector("[data-share-download]")?.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: "Baixar a P4C para Windows", url: downloadPage })
          return
        } catch (error) {
          if (error.name === "AbortError") return
        }
      }
      if (dialog.open) await copyLink()
    })

    const banner = document.getElementById("download-platform-banner")
    if (banner) {
      banner.textContent = "Instalador para Windows 10 e 11 (64 bits). Abra esta página no seu PC Windows para instalar a P4C."
      banner.hidden = false
    }

    return (link) => {
      feedback.textContent = ""
      manualCopy.hidden = true
      override.hidden = link.hasAttribute("data-pending")
      override.href = link.href
      override.toggleAttribute("download", link.hasAttribute("download"))
      dialog.showModal()
    }
  }

  const initDownloads = () => {
    const platform = detectPlatform(navigator)
    const openDownloadDialog = platform === "windows" ? null : initDownloadDialog(platform)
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
            sizeOnlyText: exe?.size ? formatMb(exe.size) : extractSizeOnly(cfg.installerSizeText),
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
          return
        }
        if (openDownloadDialog && btn.getAttribute("data-pending") !== "true") {
          e.preventDefault()
          const drawer = btn.closest("dialog")
          if (drawer?.open) drawer.close()
          openDownloadDialog(btn)
        }
      })
    })

    document.querySelectorAll("[data-copy-text], [data-copy-literal]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const targetId = btn.getAttribute("data-copy-text")
        const text = targetId ? document.getElementById(targetId)?.textContent?.trim() : btn.getAttribute("data-copy-literal")
        if (!text) return
        const copied = await copyText(text)
        clearTimeout(btn.copyFeedbackTimer)
        btn.copyFeedbackTimer = setTimeout(() => (btn.textContent = btn.dataset.copyLabel), 1800)
        btn.dataset.copyLabel ??= btn.textContent
        btn.textContent = copied ? "Copiado ✓" : "Não foi possível copiar"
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
    const stageCaptionTitle = document.getElementById("stage-caption-title")
    const stageCaptionDesc = document.getElementById("stage-caption-desc")
    stageTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-stage-tab")
        stageTabs.forEach((t) => {
          const active = t === tab
          t.classList.toggle("is-active", active)
          t.setAttribute("aria-selected", String(active))
        })
        stagePanels.forEach((p) => {
          p.hidden = p.getAttribute("data-stage-panel") !== key
        })
        if (stageCaptionTitle && tab.dataset.stageTitle) {
          stageCaptionTitle.textContent = tab.dataset.stageTitle
        }
        if (stageCaptionDesc && tab.dataset.stageDesc) {
          stageCaptionDesc.textContent = tab.dataset.stageDesc
        }
      })
    })

    // Vídeo real em site/media/intro-p4c.mp4 (já embutido direto no HTML do palco + compatível com manifest.json)
    const hasInlineIntroVideo = Boolean(document.getElementById("p4c-intro-video"))
    const hasIntroVideo = hasInlineIntroVideo || Boolean(manifest.introVideo && cfg.media?.introVideo)
    const videoModal = document.getElementById("intro-video-modal")
    const openVideoBtn = document.getElementById("open-intro-video")
    const modalBody = document.getElementById("intro-video-body")

    if (hasIntroVideo) {
      const videoContainer = document.getElementById("hero-video-container") || document.getElementById("slot-screen-inicio")
      const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (videoContainer && !document.getElementById("p4c-intro-video")) {
        videoContainer.innerHTML = `<video id="p4c-intro-video" src="${cfg.media.introVideo}" poster="${cfg.media.introPoster || ""}" ${reducedMotion ? "" : "autoplay"} muted loop playsinline preload="metadata" style="width:100%;height:auto;display:block"></video>`
      }
      const vid = document.getElementById("p4c-intro-video")
      if (vid && !vid.dataset.controlsBound) {
        vid.dataset.controlsBound = "1"
        if (reducedMotion) {
          vid.removeAttribute("autoplay")
          vid.pause()
        }
        const toggleBtn = document.getElementById("stage-video-toggle")
        const restartBtn = document.getElementById("stage-video-restart")
        const soundBtn = document.getElementById("stage-video-sound")
        const progBar = document.getElementById("stage-video-progress-bar")
        const PAUSE_SVG =
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
        const PLAY_SVG =
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>'
        const MUTED_SVG =
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span>Som</span>'
        const UNMUTED_SVG =
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span>Com som</span>'
        const syncIcon = () => {
          if (!toggleBtn) return
          toggleBtn.innerHTML = vid.paused ? PLAY_SVG : PAUSE_SVG
          toggleBtn.setAttribute("aria-label", vid.paused ? "Reproduzir vídeo" : "Pausar vídeo")
        }
        const syncSound = () => {
          if (!soundBtn) return
          const on = !vid.muted
          soundBtn.classList.toggle("is-unmuted", on)
          soundBtn.setAttribute("aria-pressed", String(on))
          soundBtn.setAttribute("aria-label", on ? "Silenciar vídeo" : "Ativar som do vídeo")
          soundBtn.innerHTML = on ? UNMUTED_SVG : MUTED_SVG
        }
        vid.addEventListener("play", syncIcon)
        vid.addEventListener("pause", syncIcon)
        vid.addEventListener("volumechange", syncSound)
        vid.addEventListener("timeupdate", () => {
          if (progBar && vid.duration > 0) {
            progBar.style.width = `${((vid.currentTime / vid.duration) * 100).toFixed(2)}%`
          }
        })
        toggleBtn?.addEventListener("click", () => {
          if (vid.paused) void vid.play().catch(() => {})
          else vid.pause()
        })
        restartBtn?.addEventListener("click", () => {
          vid.currentTime = 0
          void vid.play().catch(() => {})
        })
        const toggleSound = () => {
          vid.muted = !vid.muted
          if (!vid.muted) {
            vid.volume = 0.85
            if (vid.paused) void vid.play().catch(() => {})
          }
          syncSound()
        }
        soundBtn?.addEventListener("click", toggleSound)
        const touchVideo = window.matchMedia("(pointer: coarse), (hover: none)")
        vid.addEventListener("click", () => {
          if (touchVideo.matches || vid.muted) {
            toggleSound()
          } else if (vid.paused) {
            void vid.play().catch(() => {})
          } else {
            vid.pause()
          }
        })
        if (!reducedMotion && "IntersectionObserver" in window) {
          const vio = new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) void vid.play().catch(() => {})
              else vid.pause()
            },
            { threshold: 0.15 },
          )
          vio.observe(vid)
        }
        syncIcon()
        syncSound()
      }
    }

    if (videoModal) bindDialog(videoModal)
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
      videoModal.showModal()
    })
    videoModal?.addEventListener("close", () => {
      videoModal.querySelector("video")?.pause()
    })

    // Prints reais em site/media/tela-*.png (ativados via manifest.json)
    const screenMap = [
      ["inicioEscuro", "slot-screen-inicio"],
      ["ferramenta", "slot-screen-ferramenta"],
      ["computador", "slot-screen-computador"],
    ]
    for (const [key, elId] of screenMap) {
      if (key === "inicioEscuro" && hasIntroVideo) continue
      const src = cfg.media?.screens?.[key]
      if (manifest.screens?.[key] && src) {
        const el = document.getElementById(elId)
        if (el) el.innerHTML = `<img src="${src}" alt="Tela real da P4C" style="width:100%;height:auto;display:block" />`
      }
    }

    // Vídeos quadrados 1:1 da seção de ferramentas em destaque (ativados via manifest.json)
    const toolVideoMap = [
      ["silencios", "slot-tool-video-silencios"],
      ["cortes", "slot-tool-video-cortes"],
      ["legendas", "slot-tool-video-legendas"],
      ["audio", "slot-tool-video-audio"],
    ]
    for (const [key, elId] of toolVideoMap) {
      const src = cfg.media?.toolShowcaseVideos?.[key]
      if (manifest.toolShowcaseVideos?.[key] && src) {
        const el = document.getElementById(elId)
        if (el) {
          el.innerHTML = `<video class="tool-square-video" src="${src}" autoplay loop muted playsinline></video>`
        }
      }
    }

    // 5B. Ferramentas de áudio e amostras de mídia configuradas.
    const audioPanel = document.getElementById("audio-showcase")
    if (audioPanel) {
      const audioModes = {
        original: {
          label: "Tratamento de áudio na P4C",
          caption: "Comece pela faixa original do vídeo e escolha o trecho que quer tratar.",
          image: "tratamento-audio.png",
          height: 938,
          src: cfg.media?.audioOriginal,
        },
        tratado: {
          label: "Tratamento de áudio na P4C",
          caption: "Reduza o ruído ou a música de fundo e preserve a fala.",
          image: "tratamento-audio.png",
          height: 938,
          src: cfg.media?.audioTreated,
        },
        isolado: {
          label: "Isolar vozes na P4C",
          caption: "Separe a conversa em faixas individuais para ouvir e editar cada voz.",
          image: "isolar-vozes.png",
          height: 1112,
          src: cfg.media?.audioIsolated,
        },
      }
      const tabs = [...document.querySelectorAll("button[data-audio-mode]")]
      const image = document.getElementById("audio-tool-image")
      const label = document.getElementById("audio-deck-label")
      const caption = document.getElementById("audio-caption")
      const preview = document.getElementById("audio-preview")
      const selectAudio = (tab) => {
        const mode = audioModes[tab.dataset.audioMode]
        if (!mode) return
        for (const button of tabs) button.setAttribute("aria-selected", String(button === tab))
        audioPanel.setAttribute("aria-labelledby", tab.id)
        audioPanel.dataset.activeMode = tab.dataset.audioMode
        image.src = `./assets/product/${mode.image}`
        image.height = mode.height
        image.alt = `Tela de ${mode.label}.`
        label.textContent = mode.label
        caption.textContent = mode.caption
        const source = manifest.audioDemo ? mode.src : ""
        preview.hidden = !source
        if (!source) {
          preview.pause()
          return
        }
        if (preview.getAttribute("src") === source) return
        const position = preview.currentTime
        const wasPlaying = !preview.paused
        preview.onloadedmetadata = () => {
          preview.currentTime = Math.min(position, preview.duration)
          if (wasPlaying) void preview.play().catch(() => {})
        }
        preview.src = source
      }
      for (const tab of tabs) tab.addEventListener("click", () => selectAudio(tab))
      selectAudio(tabs[0])
    }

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
        lead: "Pesquise fatos reais para escrever roteiros completos e gere imagens com sua chave de API ou no seu PC com um modelo de imagens.",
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
        lead: "Converta roteiros em áudio com vozes locais gratuitas, transcreva vídeos offline e clone sua voz autorizada com 15 segundos de referência.",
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
    const FAQ_ICONS = {
      cpu: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
      shield: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
      package: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/></svg>',
      key: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6M15.5 7.5 18 10"/></svg>',
      refresh: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M8 16H3v5"/></svg>',
      badge: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M7 15h3"/></svg>',
    }
    faqMount.innerHTML = data.faqs
      .map(
        (f) => `
        <details class="faq-item">
          <summary>
            <span class="faq-q-wrap">
              <span class="faq-icon" aria-hidden="true">${FAQ_ICONS[f.icon] || FAQ_ICONS.badge}</span>
              <span>${f.q}</span>
            </span>
          </summary>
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
