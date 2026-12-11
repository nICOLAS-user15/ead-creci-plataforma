/*
 * Peças de desenho dos vídeos: cores, fontes, caixas, setas, fórmulas, fundo, cabeçalho e rodapé.
 * Cores e fontes seguem a identidade do protótipo (azul sobre azul-marinho, Inter e JetBrains Mono).
 */
'use strict';
const { createCanvas } = require('@napi-rs/canvas');

const W = 1280, H = 720; // tamanho do vídeo (720p)
const C = {
    bg0: '#051230', bg1: '#0b2550', azul: '#3b82f6', azulEsc: '#1d4ed8', azulClaro: '#7fb2ff', ouro: '#e6c36a',
    tinta: '#f3f6fc', texto: '#c9d5e8', suave: '#8fa4c4', cartao: 'rgba(255,255,255,0.06)',
    linha: 'rgba(255,255,255,0.14)', escuro: '#0b1424',
};
const SANS = 'Inter', MONO = 'JetBrains Mono';
const fonte = (px, peso = 500, fam = SANS) => `${peso} ${px}px "${fam}"`;
// lim prende o valor entre 0 e 1; suave faz a animação desacelerar no fim.
const lim = x => Math.max(0, Math.min(1, x));
const suave = x => 1 - Math.pow(1 - lim(x), 3);
const brl = (v, dec = 2) =>
    'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const num = (v, dec = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });

/* ---------- Peças básicas ---------- */

function caixa(ctx, x, y, w, h, r, fill, stroke, lw = 1.5) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function txt(ctx, s, x, y, f, cor, align = 'left') {
    ctx.font = f; ctx.fillStyle = cor; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(s, x, y);
    return ctx.measureText(s).width;
}
/** Elemento que entra: aparece aos poucos e sobe alguns pixels. */
function entra(ctx, p, fn, dy = 18) {
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * dy); fn(); ctx.restore();
}
function grad(ctx, x0, y0, x1, y1, a, b) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, a); g.addColorStop(1, b);
    return g;
}
/** Seta de (x1, y1) até (x2, y2) com ponta cheia; pode ser tracejada. */
function seta(ctx, x1, y1, x2, y2, cor, lw = 3, tracejada = false) {
    const ang = Math.atan2(y2 - y1, x2 - x1), t = 12;
    ctx.save(); ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = lw; ctx.lineCap = 'round';
    if (tracejada) ctx.setLineDash([10, 9]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(ang) * t, y2 - Math.sin(ang) * t); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(ang - 0.45) * t * 1.5, y2 - Math.sin(ang - 0.45) * t * 1.5);
    ctx.lineTo(x2 - Math.cos(ang + 0.45) * t * 1.5, y2 - Math.sin(ang + 0.45) * t * 1.5);
    ctx.closePath(); ctx.fill(); ctx.restore();
}
/** Etiqueta arredondada com texto e um ponto colorido opcional; devolve a largura. */
function pilula(ctx, s, x, y,
    { f = fonte(20, 600), cor = C.tinta, fundo = C.cartao, borda = C.linha, h = 44, pad = 20, ponto = null } = {}) {
    ctx.font = f;
    const w = ctx.measureText(s).width + pad * 2 + (ponto ? 20 : 0);
    caixa(ctx, x, y, w, h, h / 2, fundo, borda);
    if (ponto) {
        ctx.fillStyle = ponto; ctx.beginPath(); ctx.arc(x + pad + 5, y + h / 2, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = cor;
    ctx.fillText(s, x + pad + (ponto ? 20 : 0), y + h / 2 + 1);
    return w;
}
/** Quebra o texto em linhas de até maxW pixels, com a fonte já escolhida no ctx. */
function quebra(ctx, s, maxW) {
    const linhas = [];
    let atual = '';
    s.split(' ').forEach(p => {
        const t = atual ? atual + ' ' + p : p;
        if (ctx.measureText(t).width > maxW && atual) { linhas.push(atual); atual = p; } else atual = t;
    });
    if (atual) linhas.push(atual);
    return linhas;
}
/** Fórmula numa linha: partes = [[texto, tipo]], com tipo 'sup' (expoente) ou 'ouro'; devolve o x final. */
function formula(ctx, x, y, partes, px = 44) {
    partes.forEach(([s, tipo]) => {
        if (tipo === 'sup') { x += txt(ctx, s, x + 2, y - px * 0.42, fonte(px * 0.58, 800), C.tinta) + 6; }
        else x += txt(ctx, s, x, y, fonte(px, 800), tipo === 'ouro' ? C.ouro : C.tinta);
    });
    return x;
}
/** Cartão azul com barra à esquerda, usado de fundo para fórmulas. */
function cartaoFormula(ctx, x, y, w, h) {
    caixa(ctx, x, y, w, h, 14, 'rgba(59,130,246,0.14)', 'rgba(127,178,255,0.35)');
    caixa(ctx, x, y + 14, 5, h - 28, 3, C.azul);
}

/* ---------- Fundo, cabeçalho e rodapé ---------- */

let fundoPronto = null;
/** Fundo dos quadros (degradê, brilho e grade); desenhado uma vez e reaproveitado. */
function fundo() {
    if (fundoPronto) return fundoPronto;
    const cv = createCanvas(W, H), ctx = cv.getContext('2d');
    ctx.fillStyle = grad(ctx, 0, 0, W * 0.35, H, C.bg0, C.bg1); ctx.fillRect(0, 0, W, H);
    const luz = ctx.createRadialGradient(W * 0.86, H * 0.08, 0, W * 0.86, H * 0.08, 620);
    luz.addColorStop(0, 'rgba(59,130,246,0.24)'); luz.addColorStop(1, 'rgba(59,130,246,0)');
    ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.03)'; ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 64) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
    ctx.fillStyle = grad(ctx, 0, 0, W, 0, C.azulEsc, '#60a5fa'); ctx.fillRect(0, 0, W, 6);
    return (fundoPronto = cv);
}
function cabecalho(ctx, rotulo, titulo, p) {
    entra(ctx, p, () => {
        txt(ctx, rotulo, 72, 62, fonte(15, 600, MONO), C.azulClaro);
        txt(ctx, titulo, 72, 118, fonte(46, 800), C.tinta);
    }, -14);
}
// Rodapé com o número da cena e a barra de progresso do vídeo.
function rodape(ctx, i, n, fracao) {
    txt(ctx, 'EAD CRECI', 72, 684, fonte(14, 700, MONO), C.suave);
    txt(ctx, `${i + 1} / ${n}`, W - 72, 684, fonte(14, 600, MONO), C.suave, 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(0, 708, W, 4);
    ctx.fillStyle = C.azul; ctx.fillRect(0, 708, W * fracao, 4);
}

/* ---------- Desenho de uma aula ---------- */

/**
 * Cria a função que desenha cada quadro, chamando CENAS[cena.id](ctx, a).
 * t = segundos desde o começo da cena; fracao = quanto do vídeo já passou (barra de baixo).
 */
function criarDesenho(CENAS, rotulo) {
    return function desenhar(ctx, cena, i, n, t, fracao) {
        ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(fundo(), 0, 0);
        // Tempos que a cena usa para animar seus elementos, presos às falas.
        const a = {
            t, F: cena.F, D: cena.D, dur: cena.dur,
            // Entra "atraso" segundos depois de a fala k começar.
            on: (k, atraso = 0, d = 0.6) => suave((t - cena.F[k] - atraso) / d),
            // Entra quando a fala k chega a essa fração.
            em: (k, frac, d = 0.6) => suave((t - cena.F[k] - frac * cena.D[k]) / d),
            // Avanço (de 0 a 1) dentro de um trecho da fala k.
            linear: (k, de, ate) => lim((t - cena.F[k] - de * cena.D[k]) / ((ate - de) * cena.D[k])),
        };
        // A cena aparece no começo e some no fim.
        const visivel = suave(t / 0.45) * (1 - suave((t - (cena.dur - 0.28)) / 0.28));
        ctx.save(); ctx.globalAlpha = visivel;
        // A abertura (primeira cena) desenha o próprio título.
        if (i > 0) cabecalho(ctx, rotulo, cena.titulo, suave(t / 0.5));
        CENAS[cena.id](ctx, a);
        ctx.restore();
        rodape(ctx, i, n, fracao);
    };
}

module.exports = {
    W, H, C, SANS, MONO, fonte, lim, suave, brl, num, caixa, txt, entra, grad, seta, pilula, quebra, formula,
    cartaoFormula, criarDesenho
};
