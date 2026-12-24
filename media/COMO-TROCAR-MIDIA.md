# Como adicionar seu vídeo, áudios e prints reais no site P4C

Você **não precisa mexer em nenhum código**. Basta salvar os arquivos abaixo dentro desta pasta (`site/media/`) com o **nome exato** da tabela — o site detecta e passa a exibir automaticamente!

| Arquivo nesta pasta (`site/media/`) | Onde aparece no site | Dica de tamanho/formato |
|---|---|---|
| `intro-p4c.mp4` | **Vídeo de introdução** logo na capa (Hero) da Home | 30 a 60 segundos, 1080p (16:9), MP4 leve (5–15 MB) |
| `intro-poster.png` | Capa estática do vídeo antes de clicar Play | Print 16:9 do app em 1920×1080 |
| `audio-original.mp3` | Comparador de áudio da Home — aba **Original** | Trecho curto (8–15s) com ruído ou duas pessoas falando |
| `audio-tratado.mp3` | Demonstração de áudio da Home, aba **Tratar áudio** | O mesmo trecho processado pelo tratamento de áudio, com a mesma duração |
| `audio-isolado.mp3` | Demonstração de áudio da Home, aba **Isolar vozes** | O mesmo trecho processado pelo isolamento de vozes, com a mesma duração |
| `tela-inicio-escuro.png` | Galeria e palco da Home (tema escuro) | Captura da tela inicial da P4C no tema escuro |
| `tela-inicio-claro.png` | Galeria (tema claro) | Captura da tela inicial da P4C no tema claro |
| `tela-ferramenta.png` | Seção Fluxo / Ferramentas | Print de uma ferramenta aberta com resultado pronto |
| `tela-computador.png` | Seção Requisitos / Painel do PC | Print da aba *Seu computador* mostrando componentes em 1 clique |

> **Passo final para ativar:** depois de colar seus arquivos nesta pasta, abra `site/media/manifest.json` no Bloco de Notas e troque `false` por `true` nos itens que você colocou (ex.: `"introVideo": true`, `"audioDemo": true`). Enquanto estiver `false`, o site exibe os visuais interativos integrados sem nenhum erro no navegador!

Com `"audioDemo": false`, a seção de voz mostra as capturas e a finalidade de cada ferramenta. Ao ativar `audioDemo`, o player nativo usa o arquivo da aba selecionada. Utilize amostras com autorização para publicação.
