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
          <div class="container footer-line">
            <span>© ${new Date().getFullYear()} P4C</span>
            <div class="footer-links">
              <a href="/termos">Termos de uso</a>
              <a href="/privacidade">Privacidade</a>
              <button type="button" class="footer-copy-link" data-copy-literal="${email}" title="${email}"><span data-copy-label aria-live="polite">Copiar e-mail do suporte</span></button>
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
      el.textContent = sha256 || "Código indisponível para esta versão."
    })
    document.querySelectorAll('[data-copy-text="sha-display"]').forEach((button) => {
      button.hidden = !sha256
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
      banner.textContent = "Abra esta página no seu PC Windows para instalar a P4C."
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
        const label = btn.querySelector("[data-copy-label]") || btn
        clearTimeout(btn.copyFeedbackTimer)
        btn.copyFeedbackTimer = setTimeout(() => (label.textContent = btn.dataset.copyLabel), 1800)
        btn.dataset.copyLabel ??= label.textContent
        label.textContent = copied ? "Copiado ✓" : "Não foi possível copiar"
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
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span></span>'
        const UNMUTED_SVG =
          '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span></span>'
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
    const toolMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const toolVideoMap = [
      ["silencios", "Remover silêncios"],
      ["cortes", "Cortes automáticos"],
      ["legendas", "Legendas"],
      ["audio", "Tratamento de áudio"],
    ]
    for (const [key, label] of toolVideoMap) {
      const src = cfg.media?.toolShowcaseVideos?.[key]
      const poster = cfg.media?.toolShowcasePosters?.[key]
      const enabled = manifest.toolShowcaseVideos?.[key] ?? (location.protocol === "file:" && Boolean(poster))
      const slot = document.getElementById(`slot-tool-video-${key}`)
      if (!enabled || !src || !slot) continue

      const fallback = [...slot.childNodes]
      const video = document.createElement("video")
      video.className = "tool-square-video"
      video.muted = true
      video.defaultMuted = true
      video.loop = true
      video.playsInline = true
      video.preload = "none"
      video.setAttribute("aria-label", `Demonstração visual de ${label}`)
      if (poster) video.poster = poster

      const toggle = document.createElement("button")
      toggle.type = "button"
      toggle.className = "tool-video-toggle"
      toggle.setAttribute("aria-label", `Reproduzir demonstração de ${label}`)

      let canAutoplay = !toolMotion.matches
      const play = () => video.play().catch(() => {})
      const observer = "IntersectionObserver" in window
        ? new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) video.pause()
          else if (canAutoplay) play()
        }, { threshold: 0.35 })
        : null
      video.addEventListener("error", () => {
        observer?.disconnect()
        slot.replaceChildren(...fallback)
      }, { once: true })
      for (const event of ["play", "pause"]) {
        video.addEventListener(event, () => {
          toggle.classList.toggle("is-playing", !video.paused)
          toggle.setAttribute("aria-label", `${video.paused ? "Reproduzir" : "Pausar"} demonstração de ${label}`)
        })
      }
      toggle.addEventListener("click", () => {
        canAutoplay = video.paused
        if (video.paused) play()
        else video.pause()
      })

      video.src = src
      slot.replaceChildren(video, toggle)
      if (observer) observer.observe(slot)
      else if (canAutoplay) play()
    }

    // 5B. Comparação de áudio com o mesmo trecho de vídeo em todas as versões.
    const audioPanel = document.getElementById("audio-showcase")
    if (audioPanel) {
      const audioModes = {
        original: {
          label: "Áudio original",
          caption: "Duas pessoas conversam com ruído de fundo. Dê play para ouvir o original.",
          image: "tratamento-audio.png",
          height: 938,
        },
        tratado: {
          label: "Áudio tratado pela P4C",
          caption: "Ouça as mesmas duas pessoas com o ruído de fundo reduzido pela P4C.",
          image: "tratamento-audio.png",
          height: 938,
        },
        isolado: {
          label: "Voz isolada pela P4C",
          caption: "Alterne entre Participante 1 e Participante 2. O vídeo continua no mesmo ponto para você comparar.",
          image: "isolar-vozes.png",
          height: 1112,
        },
      }
      const tabs = [...document.querySelectorAll("button[data-audio-mode]")]
      const image = document.getElementById("audio-tool-image")
      const label = document.getElementById("audio-deck-label")
      const caption = document.getElementById("audio-caption")
      const preview = document.getElementById("audio-preview")
      const credit = document.getElementById("audio-deck-credit")
      const voices = document.getElementById("audio-voice-options")
      const voiceButtons = [...voices.querySelectorAll("[data-audio-voice]")]
      const sources = cfg.media?.audioShowcase
      const enabled = manifest.audioDemo ?? (location.protocol === "file:" && Boolean(sources?.original))
      let selectedVoice = voiceButtons[0]
      let pendingPlayback = null
      if (sources?.poster) preview.poster = sources.poster

      preview.addEventListener("loadedmetadata", () => {
        if (!pendingPlayback) return
        const { position, playing } = pendingPlayback
        pendingPlayback = null
        preview.currentTime = Math.min(position, Math.max(0, preview.duration - 0.05))
        if (playing) void preview.play().catch(() => {})
      })
      preview.addEventListener("error", () => {
        pendingPlayback = null
        preview.hidden = true
        image.hidden = false
        if (credit) credit.hidden = true
        caption.textContent = "Não foi possível carregar a amostra. Selecione uma opção para tentar de novo."
        preview.removeAttribute("src")
      })

      const selectAudio = (tab) => {
        const key = tab.dataset.audioMode
        const mode = audioModes[key]
        if (!mode) return
        for (const button of tabs) button.setAttribute("aria-selected", String(button === tab))
        audioPanel.setAttribute("aria-labelledby", tab.id)
        audioPanel.dataset.activeMode = key
        label.textContent = mode.label
        caption.textContent = mode.caption
        const separating = key === "isolado"
        const source = enabled ? sources?.[separating ? selectedVoice.dataset.audioVoice : key] : ""
        preview.hidden = !source
        if (credit) credit.hidden = !source
        image.hidden = Boolean(source)
        voices.hidden = !source || !separating
        if (!source) {
          preview.pause()
          image.src = `./assets/product/${mode.image}`
          image.height = mode.height
          image.alt = `Tela de ${mode.label}.`
          return
        }
        if (separating) label.textContent = `Voz isolada · ${selectedVoice.textContent}`
        if (preview.getAttribute("src") === source) return
        pendingPlayback ??= { position: preview.ended ? 0 : preview.currentTime, playing: !preview.paused }
        preview.src = source
      }
      for (const tab of tabs) tab.addEventListener("click", () => selectAudio(tab))
      for (const button of voiceButtons) {
        button.addEventListener("click", () => {
          selectedVoice = button
          for (const voice of voiceButtons) voice.setAttribute("aria-pressed", String(voice === button))
          selectAudio(tabs.find((tab) => tab.dataset.audioMode === "isolado"))
        })
      }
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

    // 5D. Grid de ferramentas com abas na Home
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
  const pageIcons = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16m10-16v16M3 10h4m-4 4h4m10-4h4m-4 4h4"/>',
    spark: '<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6z"/>',
    send: '<path d="m3 10 18-7-7 18-3-8zm8 3L21 3"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8 8 12 12M8 16l4-4m2-2 6-6"/>',
    captions: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 11h3m3 0h4M7 15h5m3 0h2"/>',
    audio: '<path d="M3 12h3l2-5 4 10 3-8 2 3h4"/>',
    text: '<path d="M7 3h8l4 4v14H5V3zm6 0v5h6M8 12h8m-8 4h8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 6"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.5-3.3 1.3 1.3 0 0 1 1-2.2H18a3 3 0 0 0 3-3.2A9.2 9.2 0 0 0 12 3Z"/><path d="M7.5 10h.1m3-3h.1m4.1 0h.1m3 3h.1"/>',
    avatar: '<circle cx="12" cy="9" r="3"/><path d="M6 18a6 6 0 0 1 12 0M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3M4 16v3a1 1 0 0 0 1 1h3m8 0h3a1 1 0 0 0 1-1v-3"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 7-7"/>',
    compress: '<path d="M3 8h5V3m13 5h-5V3M3 16h5v5m13-5h-5v5"/>',
    refresh: '<path d="M3 11a9 9 0 0 1 16-5l2 2m0-5v5h-5M3 21v-5h5m-5 0 2 2a9 9 0 0 0 16-5"/>',
    merge: '<path d="M4 5h3c5 0 4 7 9 7h4M4 19h3c5 0 4-7 9-7m1-3 3 3-3 3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    download: '<path d="M12 3v12m-4-4 4 4 4-4m-12 4v5h16v-5"/>',
    badge: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-14 5h3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8c-.7.4-1 .9-1 1.7m0 3.5h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  }
  const pageIcon = (name) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pageIcons[name]}</svg>`
  document.querySelectorAll("[data-page-icon]").forEach((slot) => {
    slot.innerHTML = pageIcon(slot.dataset.pageIcon)
  })
  const normalizeSearch = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()

  const initToolsPage = () => {
    const mount = document.getElementById("catalog-grid")
    if (!mount) return
    const categoryIcons = { todos: "grid", editar: "film", criar: "spark", publicar: "send", voz: "mic", arquivos: "folder" }
    const toolIcons = {
      "remover-silencios": "scissors", legendas: "captions", censura: "captions",
      "tratamento-de-audio": "audio", "isolar-vozes": "audio", roteiros: "text",
      "gerador-de-imagens": "image", "radar-de-tendencias": "radar", transcricao: "text",
      "clonagem-de-voz": "audio", "identidade-visual": "palette", "trocar-ator": "avatar",
      comprimir: "compress", converter: "refresh", dividir: "scissors", mesclar: "merge",
      "analisar-pasta": "search",
    }
    const categories = [{ id: "todos", short: "Todas" }, ...data.categories]
    const filterGroup = document.getElementById("catalog-filters")
    filterGroup.innerHTML = categories.map((cat) => {
      const count = cat.id === "todos" ? data.tools.length : data.tools.filter((tool) => tool.category === cat.id).length
      return `<button type="button" class="filter-chip guide-filter" data-cat-filter="${cat.id}" aria-pressed="false">${pageIcon(categoryIcons[cat.id])}<span>${cat.short}</span><small>${count}</small></button>`
    }).join("")
    const categoryNames = Object.fromEntries(data.categories.map((cat) => [cat.id, cat.label]))
    mount.innerHTML = data.tools.map((tool) => `
      <article class="guide-tool tool-card" data-tool="${tool.slug}" data-category="${tool.category}">
        <div class="guide-tool-top">
          <span class="guide-symbol">${pageIcon(toolIcons[tool.slug] || categoryIcons[tool.category])}</span>
          ${tool.nextCycle ? '<span class="guide-status">Ciclo 0.7</span>' : ""}
        </div>
        <span class="guide-tool-category">${categoryNames[tool.category]}</span>
        <h2>${tool.name}</h2>
        <p>${tool.summary}</p>
        <details class="guide-tool-detail">
          <summary>Como funciona</summary>
          <p>${tool.detail}</p>
          <p class="guide-example">${tool.beforeAfter}</p>
        </details>
      </article>`).join("")

    const searchInput = document.getElementById("tools-search")
    const empty = document.getElementById("catalog-empty")
    const resultCount = document.getElementById("catalog-count")
    const chips = [...filterGroup.querySelectorAll("button")]
    const cards = [...mount.children]
    const searchableText = data.tools.map((tool) =>
      normalizeSearch([tool.name, tool.summary, tool.detail, tool.beforeAfter, categoryNames[tool.category]].join(" ")))
    const readCategory = () => {
      const hash = location.hash.slice(1)
      return Object.hasOwn(categoryNames, hash) ? hash : "todos"
    }
    let activeCategory = readCategory()

    function applyFilter() {
      const terms = normalizeSearch(searchInput.value).split(/\s+/).filter(Boolean)
      let visible = 0
      for (const chip of chips) {
        const active = chip.dataset.catFilter === activeCategory
        chip.classList.toggle("is-active", active)
        chip.setAttribute("aria-pressed", String(active))
      }
      cards.forEach((card, index) => {
        const matchesCategory = activeCategory === "todos" || card.dataset.category === activeCategory
        card.hidden = !matchesCategory || !terms.every((term) => searchableText[index].includes(term))
        if (!card.hidden) visible++
      })
      empty.hidden = visible > 0
      resultCount.textContent = visible === 1 ? "1 ferramenta" : `${visible} ferramentas`
    }

    function chooseCategory(category) {
      activeCategory = category
      const hash = category === "todos" ? "" : `#${category}`
      if (location.hash !== hash) history.replaceState(null, "", location.href.split("#")[0] + hash)
      applyFilter()
    }

    for (const chip of chips) chip.addEventListener("click", () => chooseCategory(chip.dataset.catFilter))
    window.addEventListener("hashchange", () => {
      activeCategory = readCategory()
      searchInput.value = ""
      applyFilter()
    })
    searchInput.addEventListener("input", applyFilter)
    document.getElementById("catalog-clear").addEventListener("click", () => {
      searchInput.value = ""
      chooseCategory("todos")
      searchInput.focus()
    })
    applyFilter()
  }
  initToolsPage()

  // =========================================================================
  // 8. Página Novidades (novidades.html) & FAQs (home / ajuda)
  // =========================================================================
  const changelogMount = document.getElementById("changelog-mount")
  if (changelogMount) {
    changelogMount.innerHTML = data.changelog.map((entry, index) => `
      <details class="guide-release-entry" ${index === 0 ? "open" : ""}>
        <summary>
          <span class="guide-symbol">${pageIcon("refresh")}</span>
          <span>
            <span class="guide-release-date">v${entry.version} <span>${entry.date}</span></span>
            <strong>${entry.title}</strong>
          </span>
        </summary>
        <ul>${entry.items.map((item) => `<li>${item}</li>`).join("")}</ul>
      </details>`).join("")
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
    const helpFaqs = [
      {
        icon: "cpu",
        q: "Posso instalar no Mac, no Linux ou em um Windows antigo?",
        a: "O instalador atual é para Windows 10 ou 11 de 64 bits. Consulte a página de Desempenho para verificar também os requisitos das ferramentas que você quer usar.",
      },
      {
        icon: "refresh",
        q: "Por que uma ferramenta do catálogo não aparece no meu app?",
        a: "As ferramentas marcadas como Ciclo 0.7 fazem parte da próxima versão. A página Novidades separa o que está em preparação das versões do canal público.",
      },
    ]
    const faqs = currentPage === "ajuda" ? [...data.faqs, ...helpFaqs] : data.faqs
    faqMount.innerHTML = faqs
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
    const search = document.getElementById("faq-search")
    if (search) {
      const items = [...faqMount.children]
      const empty = document.getElementById("faq-empty")
      const searchText = faqs.map((faq) => normalizeSearch(`${faq.q} ${faq.a}`))
      search.addEventListener("input", () => {
        const terms = normalizeSearch(search.value).split(/\s+/).filter(Boolean)
        items.forEach((item, index) => {
          item.hidden = !terms.every((term) => searchText[index].includes(term))
        })
        empty.hidden = items.some((item) => !item.hidden)
      })
    }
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
