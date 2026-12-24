(() => {
  const form = document.getElementById("sim-config")
  const field = (name) => form.elements.namedItem(name)
  const display = (id) => document.getElementById(id)

  const graphics = {
    none: { label: "Sem placa dedicada" },
    nvidia: { label: "NVIDIA", memory: [2, 3, 4, 6, 8, 10, 11, 12, 16, 24, 32] },
    amd: { label: "AMD Radeon", memory: [2, 4, 6, 8, 10, 12, 16, 20, 24] },
    intel: { label: "Intel Arc", memory: [4, 6, 8, 10, 12, 16] },
  }
  const ramSizes = [4, 6, 8, 10, 12, 16, 20, 24, 32, 36, 40, 48, 64, 80, 96, 128, 192, 256]
  const coreCounts = [null, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 48, 64]
  const freeSpace = [null, 0, 2, 5, 8, 10, 15, 20, 25, 32, 50, 75, 100, 150, 250, 500, 1000]
  const processorPresets = {
    "i5-12400": { cores: 6, integrated: "intel" },
    "i5-12400f": { cores: 6, integrated: "none" },
    "5600g": { cores: 6, integrated: "amd" },
    "5600": { cores: 6, integrated: "none" },
  }

  const tools = window.P4C_DATA.tools
  const outcomes = {
    local: "Com opção local",
    review: "Com ajuste ou alternativa",
    blocked: "Sem opção neste perfil",
  }
  const featuredTools = new Map([
    ["remover-silencios", "pause-cut"],
    ["cortes-automaticos", "clips"],
    ["legendas", "captions"],
    ["tratamento-de-audio", "audio"],
  ])
  const rangeSettings = new Map()
  const rememberedVram = new Map()
  const results = display("sim-results")
  const category = display("sim-category")
  const outcome = display("sim-outcome")
  const seriesButtons = [...form.querySelectorAll("[data-nvidia-series]")]
  let nvidiaSeries = ""
  let previousProcessor = "unknown"

  function setNvidiaSeries(series) {
    nvidiaSeries = series
    for (const button of seriesButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.nvidiaSeries === series))
    }
  }

  const gb = (value) => `${value} GB`
  const cores = (value) => `${value} núcleos`

  function syncRange(name) {
    const input = field(name)
    const { values, format } = rangeSettings.get(name)
    const value = values[Number(input.value)]
    const label = value === null ? "Não sei" : format(value)
    input.setAttribute("aria-valuetext", label)
    input.style.setProperty("--sim-progress", `${input.max > 0 ? (Number(input.value) / Number(input.max)) * 100 : 0}%`)
    input.parentElement.querySelector("output").textContent = label
    return value
  }

  function setRange(name, values, selected, format = gb) {
    const input = field(name)
    rangeSettings.set(name, { values, format })
    input.max = values.length - 1
    input.value = Math.max(0, values.indexOf(selected))
    const limits = input.parentElement.querySelector(".sim-range-limits")
    const minimum = values.find((value) => value !== null)
    limits.replaceChildren()
    for (const value of [minimum, values.at(-1)]) {
      if (value === null || value === undefined) continue
      const bound = document.createElement("span")
      bound.textContent = format(value)
      limits.append(bound)
    }
    syncRange(name)
  }

  function configureGpu() {
    const gpu = field("gpu").value
    const sizes = graphics[gpu].memory
    display("sim-vram-fields").hidden = !sizes
    display("sim-nvidia-fields").hidden = gpu !== "nvidia"
    display("sim-igpu-fields").hidden = gpu !== "none"
    setRange("vram", [null, ...(sizes || [])], rememberedVram.get(gpu) ?? null)
  }

  function configureProcessor() {
    const processor = field("processor").value
    const previous = processorPresets[previousProcessor]
    const preset = processorPresets[processor]
    if (preset) {
      setRange("cores", coreCounts, preset.cores, cores)
      field("integrated").value = preset.integrated
    } else if (previous) {
      if (syncRange("cores") === previous.cores) setRange("cores", coreCounts, null, cores)
      if (field("integrated").value === previous.integrated) field("integrated").value = "unknown"
    }
    previousProcessor = processor
  }

  function profile() {
    const gpu = field("gpu").value
    const vram = syncRange("vram")
    return {
      gpu,
      vram,
      rtx: gpu === "nvidia" && nvidiaSeries === "rtx",
      integrated: field("integrated").value,
      processor: field("processor").value,
      ram: syncRange("ram"),
      cores: syncRange("cores"),
      space: syncRange("space"),
      disk: field("disk").value,
    }
  }

  const okay = { group: "local", label: "OK" }
  const review = (label, detail) => ({ group: "review", label, detail })
  const blocked = (label, detail) => ({ group: "blocked", label, detail })

  function assess(tool, pc) {
    if (pc.ram < 8) return blocked("Abaixo da RAM mínima", "Use 8 GB como referência mínima para executar a P4C.")
    if (pc.space !== null && pc.space < 5) return blocked("Pouco espaço para instalar", "Libere ao menos 5 GB iniciais e reserve espaço para os componentes e arquivos de trabalho.")

    if (tool.simKey === "actor" || tool.simKey === "images-local") {
      const isActor = tool.simKey === "actor"
      if (pc.gpu !== "nvidia" || (pc.vram !== null && pc.vram < 8)) {
        return isActor
          ? blocked("Requer NVIDIA de 8 GB+", "Trocar ator por avatar exige placa NVIDIA compatível com ao menos 8 GB de memória dedicada.")
          : review("Use um serviço de imagem", "A opção local requer NVIDIA compatível com 8 GB ou mais. Você pode conectar um serviço externo para gerar imagens.")
      }
      if (!pc.rtx || pc.vram === null) {
        return review("Confirme a placa", "Confira a série, a memória dedicada e o suporte da placa antes de instalar esse componente.")
      }
    }

    if (tool.diskGb && pc.space !== null && pc.space < 5 + tool.diskGb) {
      return review("Reserve mais espaço", "A instalação inicial e os componentes dessa ferramenta podem ocupar mais espaço do que o informado.")
    }
    if (pc.ram < tool.minRam) {
      return review(`${tool.minRam} GB sugeridos`, tool.apiOptional
        ? "Mais RAM ajuda no modo local. Essa ferramenta também aceita um serviço externo configurado por você."
        : "Mais RAM ajuda a carregar os componentes e trabalhar com arquivos maiores.")
    }

    const basicCpu = pc.cores !== null && pc.cores < 4 || ["intel-basic", "amd-basic"].includes(pc.processor)
    if (["actor", "images-local", "folder", "cpu-fast"].includes(tool.simKey)) return okay
    if (pc.rtx && pc.vram >= (["voice-clone", "llm-heavy", "llm-light"].includes(tool.simKey) ? 8 : 4)) {
      return okay
    }
    if (basicCpu && tool.simKey !== "llm-light") {
      return review("Pode demorar", tool.apiOptional
        ? "O processador informado pode limitar o modo local. Quando disponível, um serviço externo é uma alternativa."
        : "Em processadores mais simples, use arquivos menores e teste uma tarefa de cada vez.")
    }
    return okay
  }

  const processorLabel = () => field("processor").selectedOptions[0].textContent
  function renderProfile(pc, counts) {
    const gpuLabel = pc.gpu === "none" && !["none", "unknown"].includes(pc.integrated)
      ? field("integrated").selectedOptions[0].textContent
      : graphics[pc.gpu].label + (pc.vram === null ? "" : ` ${gb(pc.vram)}`)
    const labels = [gpuLabel, `${gb(pc.ram)} de RAM`]
    if (pc.processor !== "unknown") labels.push(processorLabel())
    if (pc.cores !== null) labels.push(cores(pc.cores))
    if (pc.disk !== "unknown") labels.push(pc.disk.toUpperCase())
    if (pc.space !== null) labels.push(`${gb(pc.space)} livres`)
    display("sim-profile-line").textContent = labels.join(" · ")

    for (const group of Object.keys(counts)) display(`sim-count-${group}`).textContent = counts[group]
    const notes = []
    if (pc.ram < 8) notes.push("O perfil está abaixo de 8 GB de RAM.")
    if (pc.space === null) notes.push("Informe o espaço livre para conferir a instalação.")
    else if (pc.space < 5) notes.push("Libere espaço antes de instalar.")
    else if (pc.space !== null && pc.space < 25) notes.push("Reserve espaço para componentes, arquivos e exportações.")
    if (pc.gpu === "intel") notes.push("A aceleração dedicada na Intel Arc está em desenvolvimento.")
    if (pc.gpu === "none" && !["none", "unknown"].includes(pc.integrated)) {
      notes.push("O vídeo integrado usa parte da RAM e fica separado da memória dedicada.")
    }
    if (pc.gpu === "none" && pc.integrated === "none") {
      notes.push("O perfil indica ausência de vídeo dedicado e integrado. Confira essas opções no Gerenciador de Tarefas.")
    }
    if (graphics[pc.gpu].memory && pc.vram === null) notes.push("Informe a memória da placa para detalhar a avaliação.")
    if (pc.disk === "hd") notes.push("No HD, abrir e salvar arquivos grandes pode levar mais tempo.")
    const note = display("sim-summary-desc")
    note.textContent = notes.join(" ")
    note.hidden = notes.length === 0
  }

  function statusBadge(verdict) {
    const label = document.createElement("span")
    label.className = `sim-status sim-status--${verdict.group}`
    label.textContent = verdict.label
    label.title = outcomes[verdict.group]
    if (verdict.group === "local") label.prepend(iconElement("check"))
    return label
  }

  function resultRow(tool, verdict, open) {
    const hasDetail = verdict.group !== "local"
    const row = document.createElement(hasDetail ? "details" : "div")
    row.className = "sim-row"
    row.dataset.tool = tool.slug
    const heading = document.createElement(hasDetail ? "summary" : "div")
    heading.className = "sim-row-heading"
    const name = document.createElement("strong")
    name.textContent = tool.name
    heading.append(name, statusBadge(verdict))
    row.append(heading)
    if (hasDetail) {
      row.open = open
      const detail = document.createElement("p")
      detail.textContent = verdict.detail
      row.append(detail)
    }
    return row
  }

  function iconElement(icon) {
    const ns = "http://www.w3.org/2000/svg"
    const svg = document.createElementNS(ns, "svg")
    svg.setAttribute("class", "sim-icon")
    svg.setAttribute("aria-hidden", "true")
    const use = document.createElementNS(ns, "use")
    use.setAttribute("href", `#sim-icon-${icon}`)
    svg.append(use)
    return svg
  }

  function featuredRow(tool, verdict, icon) {
    const row = document.createElement("li")
    row.dataset.outcome = verdict.group
    const name = document.createElement("strong")
    name.textContent = tool.name
    row.append(iconElement(icon), name, statusBadge(verdict))
    return row
  }

  function showSupportedSystem() {
    const os = field("os").value
    const supported = os === "windows"
    for (const id of ["sim-hardware", "sim-overview", "ferramentas-do-perfil"]) display(id).hidden = !supported
    display("sim-platform-notice").hidden = supported
    if (!supported) {
      const name = { legacy: "versões antigas do Windows", mac: "macOS", linux: "Linux" }[os]
      display("sim-platform-message").textContent =
        `A P4C ainda não tem instalador para ${name}. A versão disponível funciona em Windows 10 ou 11 de 64 bits.`
    }
    return supported
  }

  function render() {
    if (!showSupportedSystem()) return
    const pc = profile()
    const counts = { local: 0, review: 0, blocked: 0 }
    const open = new Set(Array.from(results.querySelectorAll("details[open]"), (row) => row.dataset.tool))
    const rows = []
    const featured = []
    for (const tool of tools) {
      const verdict = assess(tool, pc)
      counts[verdict.group]++
      if (featuredTools.has(tool.slug)) featured.push(featuredRow(tool, verdict, featuredTools.get(tool.slug)))
      if (category.value !== "all" && tool.category !== category.value) continue
      if (outcome.value !== "all" && verdict.group !== outcome.value) continue
      rows.push(resultRow(tool, verdict, open.has(tool.slug)))
    }
    results.replaceChildren(...rows)
    display("sim-featured-list").replaceChildren(...featured)
    display("sim-result-count").textContent = rows.length
      ? `${rows.length} de ${tools.length} ferramentas. Abra os avisos para ver o motivo.`
      : "Nenhuma ferramenta com esses filtros."
    renderProfile(pc, counts)
  }

  function resetRanges() {
    rememberedVram.clear()
    setNvidiaSeries("")
    previousProcessor = "unknown"
    setRange("ram", ramSizes, 8)
    setRange("cores", coreCounts, null, cores)
    setRange("space", freeSpace, null)
    configureGpu()
    render()
  }

  for (const button of seriesButtons) {
    button.addEventListener("click", () => {
      const series = button.dataset.nvidiaSeries
      setNvidiaSeries(series === nvidiaSeries ? "" : series)
      render()
    })
  }

  form.addEventListener("input", (event) => {
    if (event.target.name === "gpu") configureGpu()
    if (event.target.name === "processor") configureProcessor()
    if (event.target.name === "vram") rememberedVram.set(field("gpu").value, syncRange("vram"))
    render()
  })
  form.addEventListener("reset", () => {
    queueMicrotask(() => {
      category.value = "all"
      outcome.value = "all"
      resetRanges()
    })
  })
  form.addEventListener("submit", (event) => event.preventDefault())
  category.addEventListener("change", render)
  outcome.addEventListener("change", render)
  resetRanges()
})()
