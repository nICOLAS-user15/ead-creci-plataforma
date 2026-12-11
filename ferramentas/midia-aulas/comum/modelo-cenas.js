/*
 * Desenha qualquer aula a partir do roteiro em dados (cursos/<curso>.js), sem programar cena por cena.
 * Em todos os tipos de cena, cada elemento entra junto com a fala que fala dele.
 */
'use strict';
const { W, C, MONO, fonte, lim, suave, caixa, txt, entra, grad, pilula, quebra, criarDesenho } = require('./desenho.js');
const { icone } = require('./icone.js');

const X0 = 72, LARG = W - 144; // margem esquerda e largura útil
const BRANCO = { fundo: 'rgba(255,255,255,0.16)', borda: 'rgba(255,255,255,0.4)', cor: '#fff' };
const AZUL = { cor: C.tinta, fundo: 'rgba(59,130,246,0.22)', borda: 'rgba(127,178,255,0.5)' };
const OURO = { cor: C.ouro, fundo: 'rgba(230,195,106,0.12)', borda: 'rgba(230,195,106,0.55)' };

/* ---------- Peças ---------- */

/** Texto com quebra de linha; acima de maxLinhas, a letra diminui até caber. Devolve o y da linha seguinte. */
function paragrafo(ctx, s, x, y, maxW,
    { px = 19, peso = 500, cor = C.texto, maxLinhas = 4, alt = 1.42, align = 'left' } = {}) {
    let linhas;
    for (; px >= 13; px--) {
        ctx.font = fonte(px, peso); linhas = quebra(ctx, s, maxW); if (linhas.length <= maxLinhas) break;
    }
    linhas.forEach((l, k) => txt(ctx, l, x, y + k * px * alt, fonte(px, peso), cor, align));
    return y + linhas.length * px * alt;
}
/** Uma linha só: diminui a letra até caber na largura. Devolve o tamanho usado. */
function linha(ctx, s, x, y, maxW, px, peso, cor, align = 'left') {
    for (; px > 12; px--) { ctx.font = fonte(px, peso); if (ctx.measureText(s).width <= maxW) break; }
    txt(ctx, s, x, y, fonte(px, peso), cor, align);
    return px;
}
/** Ícone dentro de um círculo colorido. */
function selo(ctx, x, y, nome, cor = C.azulClaro, r = 32) {
    ctx.fillStyle = cor === C.ouro ? 'rgba(230,195,106,0.16)' : 'rgba(59,130,246,0.2)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    icone(ctx, nome, x, y, r * 1.06, cor, 2);
}
/**
 * Progresso (0 a 1) do item i de n, espalhado pelas falas "de" até "ate".
 * Com uma fala por item, o item entra quando a fala dele começa; senão, entram em tempos iguais.
 */
function vez(a, i, n, de, ate, d = 0.6) {
    ate = Math.max(de, ate);
    if (ate - de + 1 === n) return suave((a.t - a.F[de + i] - 0.15) / d);
    const t0 = a.F[de] + 0.25, t1 = a.F[ate] + a.D[ate] * 0.9;
    return suave((a.t - (t0 + (t1 - t0) * i / n)) / d);
}
// A cena tem uma fala de introdução antes dos itens? (quando sobra fala)
const intro = (falas, n, fecho) => (falas - fecho > n ? 1 : 0);
/** Faixa de observação no pé da cena; entra na última fala. */
function nota(ctx, a, cena, estilo = OURO) {
    if (!cena.nota) return;
    const m = cena.falas.length;
    entra(ctx, suave((a.t - a.F[m - 1] - 0.3) / 0.6), () => pilula(ctx, cena.nota, X0, 574,
        { ...estilo, ponto: estilo.cor === C.ouro ? C.ouro : C.azulClaro, f: fonte(20, 700), h: 48 }));
}

/* ---------- Tipos de cena ---------- */

const TIPOS = {
    // Abertura: nome do curso, título da aula, ícone do curso e os assuntos da aula.
    abertura(ctx, a, cena, aula, curso) {
        const { t } = a;
        entra(ctx, suave(t / 0.6),
            () => txt(ctx, `EAD CRECI  ·  ${curso.curso.toUpperCase()}`, 80, 178, fonte(17, 600, MONO), C.azulClaro));
        // Título em até 3 linhas, diminuindo a letra se preciso.
        let px = 66, linhas;
        for (; px >= 44; px -= 2) {
            ctx.font = fonte(px, 800); linhas = quebra(ctx, aula.titulo, 660); if (linhas.length <= 3) break;
        }
        const passo = px * 1.16, y0 = 262 - (linhas.length === 3 ? 14 : 0);
        linhas.forEach((l, k) => entra(ctx, suave((t - 0.25 - k * 0.2) / 0.7),
            () => txt(ctx, l, 76, y0 + k * passo, fonte(px, 800), k === 0 && linhas.length > 1 ? C.tinta : C.ouro), 26));
        const yb = y0 + (linhas.length - 1) * passo + 34;
        ctx.fillStyle = C.azul; ctx.fillRect(80, yb, 130 * suave((t - 1.0) / 0.6), 5);
        entra(ctx, suave((t - 1.2) / 0.6),
            () => txt(ctx, `Aula ${aula.n} de ${curso.total}`, 80, yb + 52, fonte(24, 500), C.texto));

        // Cartão com o ícone do curso dentro de um anel que se completa.
        const gx = 800, gy = 162, gw = 400, gh = 340;
        entra(ctx, suave((t - 0.6) / 0.7), () => {
            caixa(ctx, gx, gy, gw, gh, 18, C.cartao, C.linha);
            const cx = gx + gw / 2, cy = gy + 138, r = 92, p = suave(lim((t - 1.1) / 2.6));
            ctx.lineWidth = 14; ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            if (p > 0) {
                ctx.strokeStyle = grad(ctx, cx - r, cy - r, cx + r, cy + r, C.azul, C.ouro);
                ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p * 0.999); ctx.stroke();
            }
            icone(ctx, aula.icone || curso.icone, cx, cy, 92, C.tinta, 1.6);
            paragrafo(ctx, curso.curso, cx, gy + 284, gw - 48,
                { px: 19, peso: 600, cor: C.suave, maxLinhas: 2, align: 'center' });
        });

        // Os assuntos da aula, em pílulas, durante a última fala.
        const k0 = cena.falas.length - 1;
        ctx.font = fonte(20, 600);
        let x = 80, y = 548;
        (aula.topicos || []).forEach((s, k) => {
            const w = ctx.measureText(s).width + 60;
            if (x + w > W - 72) { x = 80; y += 56; }
            const p = suave((t - a.F[k0] - a.D[k0] * (0.25 + k * 0.15)) / 0.6), xx = x;
            ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 18);
            pilula(ctx, s, xx, y, { ponto: k % 2 ? C.ouro : C.azul });
            ctx.restore();
            x += w + 14; ctx.font = fonte(20, 600);
        });
    },

    // Cartões lado a lado (2 a 4): ícone, título e um texto curto. itens = [[ícone, título, texto], ...]
    cartoes(ctx, a, cena) {
        const n = cena.itens.length, m = cena.falas.length, fecho = cena.nota ? 1 : 0, i0 = intro(m, n, fecho);
        const esp = 24, w = (LARG - esp * (n - 1)) / n, y = 168, h = cena.nota ? 372 : 420;
        cena.itens.forEach(([ic, tit, texto], k) => {
            const x = X0 + k * (w + esp), ouro = k === cena.destaque;
            entra(ctx, vez(a, k, n, i0, m - 1 - fecho), () => {
                caixa(ctx, x, y, w, h, 16, C.cartao, ouro ? 'rgba(230,195,106,0.5)' : C.linha);
                const g = n === 4 ? 0 : 1; // com 2 ou 3 cartões há mais espaço: ícone e letras maiores
                selo(ctx, x + 28 + (g ? 42 : 34), y + (g ? 78 : 66), ic, ouro ? C.ouro : C.azulClaro, g ? 42 : 34);
                const yt = paragrafo(ctx, tit, x + 28, y + (g ? 176 : 148), w - 56,
                    { px: g ? 31 : 25, peso: 800, cor: ouro ? C.ouro : C.tinta, maxLinhas: 2, alt: 1.2 });
                paragrafo(ctx, texto, x + 28, yt + 16, w - 56, { px: g ? 23 : 19, maxLinhas: cena.nota ? 5 : 6 });
            });
        });
        nota(ctx, a, cena);
    },

    // Passo a passo numerado (3 a 5). itens = [[título, texto], ...]
    passos(ctx, a, cena) {
        const n = cena.itens.length, m = cena.falas.length, fecho = cena.nota ? 1 : 0, i0 = intro(m, n, fecho);
        const y0 = 176, alt = Math.min(104, ((cena.nota ? 392 : 440)) / n), xc = 104;
        // Linha que liga os números, crescendo com os passos.
        const ult = cena.itens.reduce((u, _, k) => (vez(a, k, n, i0, m - 1 - fecho) > 0 ? k : u), 0);
        ctx.strokeStyle = 'rgba(127,178,255,0.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(xc, y0 + 30); ctx.lineTo(xc, y0 + 30 + ult * alt); ctx.stroke();
        cena.itens.forEach(([tit, texto], k) => {
            const y = y0 + k * alt;
            entra(ctx, vez(a, k, n, i0, m - 1 - fecho), () => {
                ctx.fillStyle = '#0b2550'; ctx.beginPath(); ctx.arc(xc, y + 30, 27, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = C.azulClaro; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(xc, y + 30, 26, 0, Math.PI * 2); ctx.stroke();
                txt(ctx, String(k + 1), xc, y + 39, fonte(24, 800, MONO), C.tinta, 'center');
                linha(ctx, tit, 156, y + 28, LARG - 100, 26, 800, C.tinta);
                paragrafo(ctx, texto, 156, y + 58, LARG - 100, { px: 20, maxLinhas: alt >= 100 ? 2 : 1 });
            });
        });
        nota(ctx, a, cena);
    },

    // Dois lados comparados. a e b = { nome, icone, itens: [frases] }
    comparar(ctx, a, cena) {
        const m = cena.falas.length, fecho = cena.nota ? 1 : 0, i0 = m - fecho >= 3 ? 1 : 0;
        const w = (LARG - 24) / 2, y = 168, h = cena.nota ? 376 : 424;
        [cena.a, cena.b].forEach((lado, k) => {
            const x = X0 + k * (w + 24), cor = k ? C.ouro : C.azulClaro, f = Math.min(i0 + k, m - 1);
            entra(ctx, suave((a.t - a.F[f] - 0.15) / 0.6), () => {
                caixa(ctx, x, y, w, h, 16, k ? 'rgba(230,195,106,0.07)' : 'rgba(59,130,246,0.12)',
                    k ? 'rgba(230,195,106,0.45)' : 'rgba(127,178,255,0.45)');
                selo(ctx, x + 56, y + 58, lado.icone, cor, 28);
                linha(ctx, lado.nome, x + 100, y + 68, w - 128, 30, 800, k ? C.ouro : C.tinta);
            });
            let yy = y + 132;
            lado.itens.forEach((s, j) => {
                const p = suave((a.t - a.F[f] - a.D[f] * (0.18 + j * 0.74 / lado.itens.length)) / 0.5), y1 = yy;
                ctx.font = fonte(21, 500);
                const nl = Math.min(3, quebra(ctx, s, w - 92).length);
                entra(ctx, p, () => {
                    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x + 40, y1 - 7, 5, 0, Math.PI * 2); ctx.fill();
                    paragrafo(ctx, s, x + 60, y1, w - 92, { px: 21, cor: C.tinta, maxLinhas: 3, alt: 1.36 });
                }, 10);
                yy += nl * 21 * 1.36 + 20;
            });
        });
        nota(ctx, a, cena);
    },

    // Um número ou uma expressão em destaque, com os pontos ao lado. itens = [frases]
    destaque(ctx, a, cena) {
        const m = cena.falas.length, n = (cena.itens || []).length, y = 168, h = cena.nota ? 376 : 424, w = 480;
        entra(ctx, suave((a.t - a.F[0] - 0.2) / 0.6), () => {
            caixa(ctx, X0, y, w, h, 18, 'rgba(59,130,246,0.14)', 'rgba(127,178,255,0.4)');
            caixa(ctx, X0, y + 18, 5, h - 36, 3, C.ouro);
            if (cena.rotulo)
                linha(ctx, cena.rotulo.toUpperCase(), X0 + w / 2, y + 64, w - 60, 17, 600, C.azulClaro, 'center');
        });
        entra(ctx, suave((a.t - a.F[0] - a.D[0] * 0.3) / 0.7), () => {
            const px = linha(ctx, cena.grande, X0 + w / 2, y + h / 2 + 34, w - 56, 124, 800, C.ouro, 'center');
            if (cena.sub) paragrafo(ctx, cena.sub, X0 + w / 2, y + h / 2 + 34 + Math.max(46, px * 0.45), w - 70,
                { px: 21, cor: C.texto, maxLinhas: 3, align: 'center' });
        }, 24);
        const fecho = cena.nota ? 1 : 0, i0 = m - fecho > n ? 1 : 0, xr = X0 + w + 44, wr = LARG - w - 44;
        const altItem = Math.min(132, h / Math.max(1, n));
        (cena.itens || []).forEach((s, k) => {
            const yy = y + k * altItem + (h - n * altItem) / 2;
            entra(ctx, vez(a, k, n, i0, m - 1 - fecho), () => {
                selo(ctx, xr + 26, yy + altItem / 2, cena.icones ? cena.icones[k] : 'check',
                    k % 2 ? C.ouro : C.azulClaro, 24);
                ctx.font = fonte(23, 600);
                const nl = Math.min(3, quebra(ctx, s, wr - 76).length);
                paragrafo(ctx, s, xr + 70, yy + altItem / 2 + 8 - (nl - 1) * 16, wr - 76,
                    { px: 23, peso: 600, cor: C.tinta, maxLinhas: 3, alt: 1.38 });
            });
        });
        nota(ctx, a, cena);
    },

    // Tabela pequena (até 5 linhas). cab = [colunas]; linhas = [[células]]; larguras = frações (opcional)
    tabela(ctx, a, cena) {
        const m = cena.falas.length, n = cena.linhas.length, fecho = cena.nota ? 1 : 0, i0 = intro(m, n, fecho);
        const cols = cena.cab.length, fr = cena.larguras || cena.cab.map(() => 1 / cols);
        const y = 172, hc = 54, hl = Math.min(70, ((cena.nota ? 376 : 430) - hc) / n);
        const xs = fr.reduce((acc, f) => acc.concat(acc[acc.length - 1] + f * LARG), [X0]);
        entra(ctx, suave((a.t - a.F[0] - 0.15) / 0.6), () => {
            caixa(ctx, X0, y, LARG, hc, 12, 'rgba(59,130,246,0.26)', 'rgba(127,178,255,0.45)');
            cena.cab.forEach((s, c) =>
                linha(ctx, s.toUpperCase(), xs[c] + 22, y + 34, fr[c] * LARG - 34, 16, 700, C.azulClaro));
        });
        cena.linhas.forEach((cels, k) => {
            const yy = y + hc + 8 + k * hl;
            entra(ctx, vez(a, k, n, i0, m - 1 - fecho), () => {
                caixa(ctx, X0, yy, LARG, hl - 8, 10, k % 2 ? 'rgba(255,255,255,0.03)' : C.cartao, C.linha, 1);
                cels.forEach((s, c) => linha(ctx, s, xs[c] + 22, yy + (hl - 8) / 2 + 8, fr[c] * LARG - 34,
                    c ? 22 : 23, c ? 500 : 800, c ? C.texto : C.tinta));
            }, 12);
        });
        nota(ctx, a, cena);
    },

    // Resumo: os pontos da aula e, na última fala, o convite para o exercício e o PDF. itens = [[título, texto], ...]
    resumo(ctx, a, cena, aula) {
        const n = cena.itens.length, m = cena.falas.length;
        const esp = 22, w = (LARG - esp * (n - 1)) / n, y = 168, h = 244;
        cena.itens.forEach(([tit, texto], k) => {
            const x = X0 + k * (w + esp);
            entra(ctx, vez(a, k, n, 0, Math.max(0, m - 2)), () => {
                caixa(ctx, x, y, w, h, 16, C.cartao, C.linha);
                selo(ctx, x + 50, y + 52, 'check', k % 2 ? C.ouro : C.azulClaro, 24);
                const yt = paragrafo(ctx, tit, x + 26, y + 116, w - 52,
                    { px: n === 4 ? 23 : 25, peso: 800, cor: C.tinta, maxLinhas: 2, alt: 1.2 });
                paragrafo(ctx, texto, x + 26, yt + 10, w - 52, { px: 18, maxLinhas: 4 });
            });
        });
        const f = m - 1;
        entra(ctx, suave((a.t - a.F[f] - 0.2) / 0.6), () => {
            caixa(ctx, X0, 436, LARG, 176, 18, grad(ctx, X0, 0, X0 + LARG, 0, C.azulEsc, C.azul));
            txt(ctx, aula.exercicio ? 'Agora é com você' : 'Para continuar', 108, 498, fonte(40, 800), '#fff');
            linha(ctx, aula.proxima ? `Próxima aula: ${aula.proxima}` : 'Esta é a última aula do curso',
                1172, 498, 560, 22, 700, '#fff', 'right');
        });
        const rot = aula.exercicio ? 'Exercício da aula  ·  até 3 tentativas' : 'Esta aula não tem exercício';
        ctx.font = fonte(20, 700);
        const w1 = ctx.measureText(rot).width + 60; // largura da primeira pílula (texto + margens + ponto)
        entra(ctx, suave((a.t - a.F[f] - a.D[f] * 0.15) / 0.6),
            () => pilula(ctx, rot, 108, 532, { ...BRANCO, ponto: '#fff', f: fonte(20, 700), h: 48 }));
        entra(ctx, suave((a.t - a.F[f] - a.D[f] * 0.45) / 0.6),
            () => pilula(ctx, 'Material de apoio em PDF, abaixo do vídeo', 108 + w1 + 16, 532,
                { ...BRANCO, ponto: C.ouro, f: fonte(20, 700), h: 48 }));
    },
};

/** Monta a função que desenha os quadros de uma aula. A cena "sN" é a cena N do roteiro. */
function desenhoDaAula(aula, curso) {
    const CENAS = {};
    aula.cenas.forEach((cena, i) => {
        if (!TIPOS[cena.tipo]) throw new Error(`Tipo de cena desconhecido: ${cena.tipo}`);
        CENAS[`s${i}`] = (ctx, a) => TIPOS[cena.tipo](ctx, a, cena, aula, curso);
    });
    return criarDesenho(CENAS, `${curso.curso.toUpperCase()}  ·  AULA ${aula.n}`);
}

module.exports = { desenhoDaAula, TIPOS: Object.keys(TIPOS), AZUL };
