# Programas dos vídeos e dos PDFs das aulas

Geram os arquivos de `prototipo/midia/`, usados nas Aulas 1 e 2 de "Matemática Financeira e HP12C":

| Aula | Vídeo | PDF de apoio |
|---|---|---|
| 1. Introdução à Matemática Financeira | `aula1-introducao-a-matematica-financeira.mp4` (2 min 49 s) | `aula1-introducao-a-matematica-financeira.pdf` (3 páginas) |
| 2. Juros Simples e Compostos | `aula2-juros-simples-e-compostos.mp4` (3 min 01 s) | `aula2-juros-simples-e-compostos.pdf` (3 páginas) |

Os vídeos têm narração, animações e diagramas. O protótipo **não** precisa desta pasta para funcionar. Ela só serve para refazer um vídeo ou um PDF.

## Como usar

Precisa do Node.js (o mesmo dos testes) e, para a narração, de internet. Troque `aula1` por `aula2` para a outra aula.

```bash
cd ferramentas/midia-aulas
npm install
node node_modules/ffmpeg-static/install.js   # só na primeira vez, se o npm não baixar o ffmpeg sozinho
node montar-video.js aula1 --quadros         # opcional: salva imagens de conferência em aula1/quadros/
node montar-video.js aula1                   # gera o vídeo em prototipo/midia (leva alguns minutos)
node aula1/pdf.js                            # gera o PDF em prototipo/midia
node atualizar-dados.js aula1                # leva os tempos das legendas e o tamanho dos arquivos para o protótipo
```

## Arquivos

| Arquivo | O que tem |
|---|---|
| `aula1/`, `aula2/` | Uma pasta por aula, com os três arquivos abaixo |
| `<aula>/conteudo.js` | O roteiro: o que a voz fala e o texto de cada legenda |
| `<aula>/cenas.js` | O desenho e a animação de cada cena (títulos, gráficos, diagramas) |
| `<aula>/pdf.js` | O conteúdo do PDF de apoio |
| `comum/desenho.js` | Peças de desenho usadas pelos vídeos: cores, fontes, caixas, setas, fundo, cabeçalho e rodapé |
| `comum/pdf.js` | Peças usadas pelos PDFs: faixa do topo, títulos, tabelas, fórmulas e rodapé |
| `montar-video.js` | Gera a narração, desenha os quadros e junta tudo no vídeo |
| `atualizar-dados.js` | Copia os tempos das legendas e o tamanho dos arquivos para a aula em `prototipo/js/dados.js` |

## Se mudar o roteiro

1. Altere as falas em `<aula>/conteudo.js` (e o desenho em `<aula>/cenas.js`, se precisar).
2. Rode `node montar-video.js <aula>`. Só as falas alteradas são narradas de novo.
3. Rode `node atualizar-dados.js <aula>`, para a legenda e a transcrição continuarem sincronizadas com o vídeo.
4. Se o número de legendas mudou, ajuste a contagem no teste `prototipo/tests/smoke-navegador.js` e suba `DADOS_VERSAO` em `prototipo/js/persistencia.js`.

## Para fazer uma aula nova

Copie a pasta de uma aula (por exemplo, `aula1` para `aula3`), troque o `nome` e as falas em `conteudo.js`, desenhe as cenas em `cenas.js` (cada cena do roteiro precisa de uma função com o mesmo `id`) e escreva o PDF em `pdf.js`. Depois, no protótipo, ligue os arquivos à aula em `prototipo/js/dados.js`, como está feito para as Aulas 1 e 2.

## Observações

- **Voz:** `pt-BR-FranciscaNeural`, voz neural da Microsoft (a do "Ler em voz alta" do navegador Edge), pelo pacote `msedge-tts`. É uma voz sintética, não uma pessoa. Para o sistema real, o ideal é gravar com um professor ou contratar um serviço de voz com licença de uso.
- **Visual:** cores e fontes do protótipo (Inter e JetBrains Mono, de `prototipo/vendor/fonts`).
- As pastas `audio/`, `<aula>/quadros/` e `node_modules/` e os arquivos `<aula>/legendas.json` são criados pelos programas e não vão para o repositório.
