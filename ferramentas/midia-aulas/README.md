# Programas dos vídeos e dos PDFs das aulas

Geram os arquivos de `prototipo/midia/`: o vídeo e o PDF de apoio de **todas as aulas dos cursos nacionais** (34 aulas, em 10 cursos).

Os vídeos têm narração, animações e legendas. O protótipo **não** precisa desta pasta para funcionar. Ela só serve para refazer um vídeo ou um PDF.

Há dois jeitos de escrever uma aula:

| Jeito | Onde fica | Usado em |
|---|---|---|
| **Aula em dados** | `cursos/<curso>.js`: um arquivo por curso, com as falas, as cenas, o PDF e as perguntas de cada aula. O desenho vem pronto do modelo de cenas. | 32 aulas (todas, menos as duas abaixo) |
| **Aula desenhada à mão** | `aula1/`, `aula2/`: uma pasta por aula, com cada cena desenhada em código. | Aulas 1 e 2 de "Matemática Financeira e HP12C" |

Cada aula em dados tem uma chave: `c2-1` é a Aula 1 do curso `c2` (o código do curso é o mesmo de `prototipo/js/dados.js`).

## Como usar

Precisa do Node.js (o mesmo dos testes) e, para a narração, de internet.

```bash
cd ferramentas/midia-aulas
npm install
node node_modules/ffmpeg-static/install.js   # só na primeira vez, se o npm não baixar o ffmpeg sozinho
```

**Aulas em dados** (cursos nacionais):

```bash
node conferir.js                  # confere os roteiros: ícones, tipos de cena, perguntas e nomes de arquivo
node montar-video.js c2-1 --quadros   # opcional: salva imagens de conferência em quadros/c2-1/
node montar-tudo.js               # monta o vídeo e o PDF de tudo o que ainda não foi montado (3 aulas por vez)
node montar-tudo.js c4 c9-2       # só o curso c4 e a Aula 2 do c9
node gerar-dados.js               # leva vídeos, PDFs, legendas e perguntas ao protótipo (prototipo/js/dados-aulas.js)
```

**Aulas desenhadas à mão** (troque `aula1` por `aula2` para a outra aula):

```bash
node montar-video.js aula1 --quadros         # opcional: salva imagens de conferência em aula1/quadros/
node montar-video.js aula1                   # gera o vídeo em prototipo/midia (leva alguns minutos)
node aula1/pdf.js                            # gera o PDF em prototipo/midia
node atualizar-dados.js aula1                # leva os tempos das legendas e o tamanho dos arquivos para o protótipo
```

## Arquivos

| Arquivo | O que tem |
|---|---|
| `cursos/<curso>.js` | Aulas em dados: falas, cenas, conteúdo do PDF e perguntas do exercício de cada aula do curso |
| `cursos/pdf-pratica.js` | Parte prática dos PDFs de cada aula: "Na prática" e "Exercício resolvido" |
| `comum/narracao.js` | A narração: lê cada cena de uma vez e usa o tempo de cada palavra para sincronizar animação e legendas |
| `amostras-de-voz.js` | Gera amostras do mesmo trecho em cada voz disponível, para escolher a narração |
| `comum/curso.js` | Carrega uma aula em dados; define as vozes e divide as falas em legendas |
| `comum/modelo-cenas.js` | O modelo de cenas: desenha e anima os sete tipos de cena (abertura, cartões, passos, comparação, destaque, tabela e resumo) |
| `comum/icone.js` | Desenha no vídeo os mesmos ícones do protótipo (Lucide) |
| `comum/desenho.js` | Peças de desenho usadas pelos vídeos: cores, fontes, caixas, setas, fundo, cabeçalho e rodapé |
| `comum/pdf.js` | Peças usadas pelos PDFs: faixa do topo, títulos, tabelas, fórmulas, destaques e rodapé |
| `montar-video.js` | Gera a narração, desenha os quadros e junta tudo no vídeo (serve aos dois jeitos de aula) |
| `montar-pdf.js` | Gera o PDF de apoio de uma aula em dados |
| `montar-tudo.js` | Monta o vídeo e o PDF de várias aulas em dados de uma vez |
| `gerar-dados.js` | Escreve `prototipo/js/dados-aulas.js`, que liga cada aula ao vídeo, ao PDF, às legendas e às perguntas |
| `conferir.js` | Confere os roteiros antes de montar |
| `folha-de-quadros.js` | Junta as imagens de conferência de uma aula em uma folha só |
| `aula1/`, `aula2/` | Aulas desenhadas à mão: `conteudo.js` (roteiro), `cenas.js` (desenho) e `pdf.js` (PDF) |
| `atualizar-dados.js` | Para as aulas desenhadas à mão: copia os tempos das legendas e o tamanho dos arquivos para `prototipo/js/dados.js` |

## Se mudar o roteiro de uma aula em dados

1. Altere a aula em `cursos/<curso>.js` e rode `node conferir.js`.
2. Rode `node montar-tudo.js <chave>` (por exemplo, `c2-1`). Só as falas alteradas são narradas de novo.
3. Rode `node gerar-dados.js`, para a legenda, a transcrição e as perguntas acompanharem o vídeo.
4. Suba `DADOS_VERSAO` em `prototipo/js/persistencia.js`.

## Como escrever uma aula em dados

Abra `cursos/c2.js` como exemplo. No começo do arquivo ficam o código do curso, o nome (igual ao de `prototipo/js/dados.js`; o `conferir.js` avisa se for diferente), a voz e o ícone. Cada aula tem:

- `titulo`, `arquivo` (nome do vídeo e do PDF, começando por `<curso>-aula<número>-`), `proxima` e `topicos`;
- `cenas`: cada cena tem um `tipo`, o que aparece na tela e as `falas` da narração. As falas também viram as legendas;
- `pdf`: blocos de título, parágrafo, lista, tabela e destaque. A parte prática ("Na prática" e "Exercício resolvido") fica em `cursos/pdf-pratica.js`; o "Resumo da aula" e o fecho são montados sozinhos;
- `perguntas`: três perguntas, com três alternativas cada e o número da alternativa certa (começando em 0). Aula sem exercício não tem perguntas.

Quando o que se fala é diferente do que se escreve, use chaves na fala: `{Lei 8.245/91|lei oito mil duzentos e quarenta e cinco}`. A legenda mostra a primeira parte e a voz lê a segunda.

## Se mudar o roteiro de uma aula desenhada à mão

1. Altere as falas em `<aula>/conteudo.js` (e o desenho em `<aula>/cenas.js`, se precisar).
2. Rode `node montar-video.js <aula>`. Só as falas alteradas são narradas de novo.
3. Rode `node atualizar-dados.js <aula>`, para a legenda e a transcrição continuarem sincronizadas com o vídeo.
4. Se o número de legendas mudou, ajuste a contagem no teste `prototipo/tests/smoke-navegador.js` e suba `DADOS_VERSAO` em `prototipo/js/persistencia.js`.

## Observações

- **Voz:** vozes neurais da Microsoft (as do "Ler em voz alta" do navegador Edge), pelo pacote `msedge-tts`: Francisca (feminina) e Antonio (masculina), escolhidas a partir das amostras de `node amostras-de-voz.js` (que cria `amostras/index.html`). A voz de cada curso está no começo de `cursos/<curso>.js`. Cada cena é narrada de uma vez, para a entonação seguir natural de uma frase para a outra (`comum/narracao.js`). São vozes sintéticas, não pessoas. Para o sistema real, o ideal é gravar com um professor ou contratar um serviço de voz com licença de uso.
- **Conteúdo:** as aulas são material de demonstração, com o básico de cada assunto. Antes de virar curso de verdade, o conteúdo precisa ser revisado por quem ensina a matéria (em especial as citações de leis e os valores).
- O serviço de voz às vezes derruba a conexão. O programa tenta de novo sozinho; se uma aula falhar, rode `node montar-tudo.js` outra vez: ele monta só o que faltou.
- **Visual:** cores e fontes do protótipo (Inter e JetBrains Mono, de `prototipo/vendor/fonts`).
- As pastas `audio/`, `amostras/`, `legendas/`, `quadros/` e `node_modules/` (e, nas aulas desenhadas à mão, `<aula>/quadros/` e `<aula>/legendas.json`) são criadas pelos programas e não vão para o repositório.
