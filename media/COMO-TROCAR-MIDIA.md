# Como adicionar seu vídeo, áudios e prints reais no site P4C

Você **não precisa mexer em nenhum código**. Basta salvar os arquivos abaixo dentro desta pasta (`site/media/`) com o **nome exato** da tabela — o site detecta e passa a exibir automaticamente!

| Arquivo nesta pasta (`site/media/`) | Onde aparece no site | Dica de tamanho/formato |
|---|---|---|
| `intro-p4c.mp4` | **Vídeo de introdução** logo na capa (Hero) da Home | 30 a 60 segundos, 1080p (16:9), MP4 leve (5–15 MB) |
| `intro-poster.png` | Capa estática do vídeo antes de clicar Play | Print 16:9 do app em 1920×1080 |
| `voz-demo-original.mp4` | Comparação em vídeo da seção **Voz limpa, direto no seu PC** — aba **Original** | Trecho curto (8–15s) com duas pessoas falando e ruído de fundo |
| `voz-demo-tratado.mp4` | Seção Voz e Áudio — aba **Tratar áudio** | Mesmo trecho e duração com ruído reduzido pela P4C |
| `voz-demo-voz-1.mp4` e `voz-demo-voz-2.mp4` | Seção Voz e Áudio — aba **Isolar vozes** (**Entrevistador** / **Entrevistado**) | Mesmo trecho e duração com cada voz isolada pela P4C |
| `voz-demo-poster.webp` | Capa estática do player de Voz e Áudio antes de dar play | Quadro na mesma proporção dos MP4 de demonstração |
| `tela-inicio-escuro.png` | Galeria e palco da Home (tema escuro) | Captura da tela inicial da P4C no tema escuro |
| `tela-inicio-claro.png` | Galeria (tema claro) | Captura da tela inicial da P4C no tema claro |
| `tela-ferramenta.png` | Seção Fluxo / Ferramentas | Print de uma ferramenta aberta com resultado pronto |
| `tela-computador.png` | Seção Requisitos / Painel do PC | Print da aba *Seu computador* mostrando componentes em 1 clique |
| `tool-silencios.mp4` e `tool-silencios-poster.webp` | Demo de Remover silêncios na Home | MP4 quadrado e sem áudio, com capa da mesma proporção |
| `tool-cortes.mp4` e `tool-cortes-poster.webp` | Demo de Cortes automáticos na Home | MP4 quadrado e sem áudio, com as quatro telas animadas no próprio vídeo |
| `tool-legendas.mp4` e `tool-legendas-poster.webp` | Demo de Legendas na Home | Texto branco sem contorno e palavra ativa em laranja, incorporados ao MP4 quadrado sem áudio |
| `tool-audio.mp4` e `tool-audio-poster.webp` | Demo de Tratamento de áudio na vitrine da Home | Cena de praia com comparação visual entre voz e ruído, em MP4 quadrado sem áudio |

> **Passo final para ativar:** depois de colar seus arquivos nesta pasta, abra `site/media/manifest.json` no Bloco de Notas e troque `false` por `true` nos itens que você colocou (ex.: `"introVideo": true`, `"audioDemo": true`). Enquanto estiver `false`, o site exibe os visuais interativos integrados sem nenhum erro no navegador!

Com `"audioDemo": false`, a seção de voz mostra as capturas e a finalidade de cada ferramenta. Ao ativar `audioDemo`, o player nativo usa o arquivo da aba selecionada. Utilize amostras com autorização para publicação.
