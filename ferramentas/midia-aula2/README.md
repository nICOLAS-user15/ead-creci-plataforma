# Programas do vídeo e do PDF da Aula 2

Geram os dois arquivos de `prototipo/midia/`, usados na Aula 2 de "Matemática Financeira e HP12C":

- `aula2-juros-simples-e-compostos.mp4`: vídeo de cerca de 3 minutos, com narração, animações e diagramas;
- `aula2-juros-simples-e-compostos.pdf`: material de apoio, 3 páginas.

O protótipo **não** precisa desta pasta para funcionar. Ela só serve para refazer o vídeo ou o PDF.

## Como usar

Precisa do Node.js (o mesmo dos testes) e, para a narração, de internet.

```bash
cd ferramentas/midia-aula2
npm install
node node_modules/ffmpeg-static/install.js   # só na primeira vez, se o npm não baixar o ffmpeg sozinho
node montar-video.js --quadros               # opcional: salva imagens de conferência em quadros/
node montar-video.js                         # gera o vídeo em prototipo/midia (leva alguns minutos)
node montar-pdf.js                           # gera o PDF em prototipo/midia
```

## Arquivos

| Arquivo | O que tem |
|---|---|
| `conteudo.js` | O roteiro: o que a voz fala e o texto de cada legenda |
| `cenas.js` | O desenho e a animação de cada cena (títulos, gráficos, diagramas) |
| `montar-video.js` | Gera a narração, desenha os quadros e junta tudo no vídeo |
| `montar-pdf.js` | Gera o PDF de apoio |
| `atualizar-dados.js` | Copia os tempos das legendas e o tamanho dos arquivos para `prototipo/js/dados.js` |

## Se mudar o roteiro

1. Altere as falas em `conteudo.js` (e o desenho em `cenas.js`, se precisar).
2. Rode `node montar-video.js`. Só as falas alteradas são narradas de novo.
3. Rode `node atualizar-dados.js`. Ele copia os tempos novos das legendas e o tamanho dos arquivos para a Aula 2 em `prototipo/js/dados.js`, para a legenda e a transcrição continuarem sincronizadas.
4. Se o número de legendas mudou, ajuste a contagem no teste `prototipo/tests/smoke-navegador.js` e suba `DADOS_VERSAO` em `prototipo/js/persistencia.js`.

## Observações

- **Voz:** `pt-BR-FranciscaNeural`, voz neural da Microsoft (a do "Ler em voz alta" do navegador Edge), pelo pacote `msedge-tts`. É uma voz sintética, não uma pessoa. Para o sistema real, o ideal é gravar com um professor ou contratar um serviço de voz com licença de uso.
- **Visual:** cores e fontes do protótipo (Inter e JetBrains Mono, de `prototipo/vendor/fonts`).
- As pastas `audio/`, `quadros/` e `node_modules/` são criadas pelos programas e não vão para o repositório.
