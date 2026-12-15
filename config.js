// Configuração central do site P4C.
// 1) Para ativar o download automático via GitHub Releases, preencha `githubOwner` e `githubRepo`.
// 2) Para trocar vídeo, áudios Antes/Depois ou prints do app, basta salvar os arquivos na pasta `site/media/`
//    com os nomes indicados abaixo (veja `site/media/COMO-TROCAR-MIDIA.md`).
window.P4C_SITE_CONFIG = {
  // Repositório público de lançamentos (ex.: githubOwner: "seu-usuario", githubRepo: "p4c-releases")
  githubOwner: "DevZank",
  githubRepo: "p4c-releases",

  // Opcional: link direto para um instalador .exe (se preferir não usar GitHub Releases)
  directDownloadUrl: "",
  installerSha256: "",
  installerSizeText: "Windows 10/11 (64-bit)",

  // Versão de referência exibida antes de conectar o GitHub Releases
  fallbackVersion: "0.6.4",
  releaseDate: "14/12/2026",
  announcementText: "P4C para Windows · 14 dias grátis para testar, sem cartão de crédito",
  announcementHref: "download.html",

  // Contato e suporte oficial
  supportEmail: "p4c.suporte@gmail.com",

  // Slots prontos de mídia na pasta `site/media/` (coloque o arquivo lá e o site detecta automaticamente)
  media: {
    introVideo: "media/intro-p4c.mp4",
    introPoster: "media/intro-poster.png",
    audioOriginal: "media/audio-original.mp3",
    audioTreated: "media/audio-tratado.mp3",
    audioIsolated: "media/audio-isolado.mp3",
    screens: {
      inicioEscuro: "media/tela-inicio-escuro.png",
      inicioClaro: "media/tela-inicio-claro.png",
      ferramenta: "media/tela-ferramenta.png",
      computador: "media/tela-computador.png",
    },
  },
}
