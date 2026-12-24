// Configuração central do site P4C.
// 1) Para ativar o download automático via GitHub Releases, preencha `githubOwner` e `githubRepo`.
// 2) Para trocar vídeo, áudios Antes/Depois ou prints do app, basta salvar os arquivos na pasta `site/media/`
//    com os nomes indicados abaixo (veja `site/media/COMO-TROCAR-MIDIA.md`).
window.P4C_SITE_CONFIG = {
  // Repositório público de lançamentos (ex.: githubOwner: "seu-usuario", githubRepo: "p4c-releases")
  githubOwner: "DevZank",
  githubRepo: "p4c-releases",

  // Link direto de reserva para o .exe (garante download imediato sem abrir a página do GitHub)
  directDownloadUrl: "https://github.com/DevZank/p4c-releases/releases/download/v0.6.4/P4C-Setup-0.6.4.exe",
  installerSha256: "",
  installerSizeText: "307 MB · Windows 64-bit",

  // Versão de referência exibida antes de conectar o GitHub Releases
  fallbackVersion: "0.6.4",
  releaseDate: "14/12/2026",
  announcementText: "P4C para Windows · 14 dias grátis para testar, sem cartão de crédito",
  announcementHref: "/download",

  // Contato e suporte oficial
  supportEmail: "p4c.suporte@gmail.com",

  // Slots prontos de mídia na pasta `site/media/` (coloque o arquivo lá e o site detecta automaticamente)
  media: {
    introVideo: "media/intro-p4c.mp4",
    introPoster: "media/intro-poster.png",
    audioShowcase: {
      original: "media/voz-demo-original.mp4",
      tratado: "media/voz-demo-tratado.mp4",
      voz1: "media/voz-demo-voz-1.mp4",
      voz2: "media/voz-demo-voz-2.mp4",
      poster: "media/voz-demo-poster.webp",
    },
    screens: {
      inicioEscuro: "media/tela-inicio-escuro.png",
      inicioClaro: "media/tela-inicio-claro.png",
      ferramenta: "media/tela-ferramenta.png",
      computador: "media/tela-computador.png",
    },
    toolShowcaseVideos: {
      silencios: "media/tool-silencios.mp4",
      cortes: "media/tool-cortes.mp4",
      legendas: "media/tool-legendas.mp4",
      audio: "media/tool-audio.mp4",
    },
    toolShowcasePosters: {
      silencios: "media/tool-silencios-poster.webp",
      cortes: "media/tool-cortes-poster.webp",
      legendas: "media/tool-legendas-poster.webp",
      audio: "media/tool-audio-poster.webp",
    },
  },
}
