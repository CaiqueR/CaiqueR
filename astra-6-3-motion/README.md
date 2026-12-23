# GPT‑6.3 Astra: motion design

Vídeo de 47,2 s em 16:9 (1920×1080, 60 quadros por segundo), sem música, sem narração e sem efeitos sonoros. É um plano só: uma bolinha verde liga todas as cenas e nada sai por corte.

## Tempos para a narração

| Tempo | Cena | Texto na tela |
|---|---|---|
| 0:00 – 0:02,7 | Caixa de pesquisa | novo gpt → novo gpt 6.3 astra |
| 0:02,7 – 0:07,5 | O nome | GPT‑6.3 Astra · O novo modelo principal do ChatGPT |
| 0:07,5 – 0:11,0 | Ele vê | Agora ele vê. |
| 0:11,0 – 0:14,9 | Ele ouve | Agora ele ouve. · Vídeo e áudio nativos. Direto, sem transcrição. |
| 0:14,9 – 0:20,8 | Modo persistente | até 24 h na mesma tarefa · No Codex e na API |
| 0:20,8 – 0:23,9 | Código | Código mais forte. |
| 0:23,9 – 0:26,6 | Design | Design preferido. |
| 0:26,6 – 0:30,7 | Quatro de cinco | Preferido em quase 4 de cada 5 · Teste da OpenAI com 855 prompts de sites, contra o GPT‑6.2 Astra |
| 0:30,7 – 0:34,6 | Três vezes | 3× mais uso · nos planos Plus, Pro e Business |
| 0:34,6 – 0:38,9 | Onde usar | ChatGPT, Codex e API |
| 0:38,9 – 0:47,2 | Fechamento | o que você vai criar? → GPT‑6.3 Astra · Já disponível. |

Se a narração pedir outro ritmo, mude os segundos em `src/05-tempo.js` e renderize de novo. As cenas se ajustam a esses valores. Mantenha `ve` 0,45 s depois de `mergulho`.

## Renderizar

Precisa de Node, Playwright com Chromium e ffmpeg.

```bash
node tools/render.cjs saida/gpt-6.3-astra.mp4                 # filme inteiro
node tools/render.cjs saida/trecho.mp4 --de 14.8 --ate 20.8   # só um trecho
node tools/render.cjs saida/gpt-6.3-astra-4k.mp4 --escala 2   # 3840×2160
node tools/still.cjs folha.png --w 480 --cols 5 0:47:1        # folha de contato
node tools/saltos.cjs                                         # procura pulos de um quadro só
node tools/motion.cjs                                         # empacota para o Motion
```

O render usa desfoque de movimento de verdade: cada quadro soma de 3 a 63 instantes, conforme a velocidade em cada região da tela.

## Pastas

- `src/05-tempo.js`: tempos de todas as cenas.
- `src/10-core.js`: molas, curvas, cores e formas.
- `src/20-text.js`: as duas animações de letra, `leap` (salto luminoso) e `pixel` (pixelização).
- `src/30-ui.js`: cursor, setas, ícones e etiquetas.
- `src/40` a `src/85`: as cenas, na ordem do vídeo.
- `src/90-filme.js`: montagem e movimento de câmera.
- `src/00-glyphs.js`: contornos das letras, gerados por `tools/glyphs.cjs`.

## Fontes dos dados

- [Anúncio da OpenAI](https://openai.com/index/introducing-gpt-6-3-astra/)
- [Novidades do GPT‑6.3 Astra, na documentação da OpenAI](https://learn.chatgpt.com/docs/whats-new/gpt-63-astra)
- [Comunidade de desenvolvedores da OpenAI](https://community.openai.com/t/introducing-gpt-6-3-astra-with-stronger-coding-native-audio-and-video-understanding-and-persistent-mode/1429732)

## Marcas e letras

Todos os desenhos são originais. O vídeo não usa o logotipo da OpenAI nem telas copiadas do ChatGPT ou da Apple. As letras são Inter e JetBrains Mono; as licenças estão em `licencas/`.
