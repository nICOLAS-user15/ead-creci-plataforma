// Desenho das cenas do vídeo da Aula 2. Cada cena é uma função que desenha um quadro (1280 x 720) no instante t.
// As animações acompanham a narração: cada elemento entra quando a fala correspondente começa.
// Cores e fontes seguem a identidade do protótipo (azul sobre azul-marinho, Inter e JetBrains Mono).
'use strict';
const { createCanvas } = require('@napi-rs/canvas');

const W = 1280, H = 720;
const C = {
    bg0: '#051230', bg1: '#0b2550', azul: '#3b82f6', azulEsc: '#1d4ed8', azulClaro: '#7fb2ff', ouro: '#e6c36a',
    tinta: '#f3f6fc', texto: '#c9d5e8', suave: '#8fa4c4', cartao: 'rgba(255,255,255,0.06)', linha: 'rgba(255,255,255,0.14)', escuro: '#0b1424',
};
const SANS = 'Inter', MONO = 'JetBrains Mono';
const fonte = (px, peso = 500, fam = SANS) => `${peso} ${px}px "${fam}"`;
const lim = x => Math.max(0, Math.min(1, x));
const suave = x => 1 - Math.pow(1 - lim(x), 3);
const brl = (v, dec = 2) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const num = (v, dec = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const simples = n => 100000 * (1 + 0.01 * n);
const composto = n => 100000 * Math.pow(1.01, n);

/* ---------- peças de desenho ---------- */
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
// Elemento que entra: aparece aos poucos e sobe alguns pixels
function entra(ctx, p, fn, dy = 18) {
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * dy); fn(); ctx.restore();
}
function grad(ctx, x0, y0, x1, y1, a, b) { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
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
function pilula(ctx, s, x, y, { f = fonte(20, 600), cor = C.tinta, fundo = C.cartao, borda = C.linha, h = 44, pad = 20, ponto = null } = {}) {
    ctx.font = f;
    const w = ctx.measureText(s).width + pad * 2 + (ponto ? 20 : 0);
    caixa(ctx, x, y, w, h, h / 2, fundo, borda);
    if (ponto) { ctx.fillStyle = ponto; ctx.beginPath(); ctx.arc(x + pad + 5, y + h / 2, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = cor; ctx.fillText(s, x + pad + (ponto ? 20 : 0), y + h / 2 + 1);
    return w;
}
function quebra(ctx, s, maxW) {
    const linhas = []; let atual = '';
    s.split(' ').forEach(p => { const t = atual ? atual + ' ' + p : p; if (ctx.measureText(t).width > maxW && atual) { linhas.push(atual); atual = p; } else atual = t; });
    if (atual) linhas.push(atual);
    return linhas;
}
// Fórmula com expoente: base, expoente (menor e mais alto) e o resto, na mesma linha
function formula(ctx, x, y, partes, px = 44) {
    partes.forEach(([s, tipo]) => {
        if (tipo === 'sup') { x += txt(ctx, s, x + 2, y - px * 0.42, fonte(px * 0.58, 800), C.tinta) + 6; }
        else x += txt(ctx, s, x, y, fonte(px, 800), tipo === 'ouro' ? C.ouro : C.tinta);
    });
    return x;
}
function cartaoFormula(ctx, x, y, w, h) {
    caixa(ctx, x, y, w, h, 14, 'rgba(59,130,246,0.14)', 'rgba(127,178,255,0.35)');
    caixa(ctx, x, y + 14, 5, h - 28, 3, C.azul);
}

/* ---------- fundo, cabeçalho e rodapé ---------- */
let fundoPronto = null;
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
function cabecalho(ctx, titulo, p) {
    entra(ctx, p, () => {
        txt(ctx, 'MATEMÁTICA FINANCEIRA E HP12C  ·  AULA 2', 72, 62, fonte(15, 600, MONO), C.azulClaro);
        txt(ctx, titulo, 72, 118, fonte(46, 800), C.tinta);
    }, -14);
}
function rodape(ctx, i, n, fracao) {
    txt(ctx, 'EAD CRECI', 72, 684, fonte(14, 700, MONO), C.suave);
    txt(ctx, `${i + 1} / ${n}`, W - 72, 684, fonte(14, 600, MONO), C.suave, 'right');
    ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(0, 708, W, 4);
    ctx.fillStyle = C.azul; ctx.fillRect(0, 708, W * fracao, 4);
}

/* ---------- cenas ---------- */
const CENAS = {
    abertura(ctx, a) {
        const { t } = a;
        entra(ctx, suave(t / 0.6), () => txt(ctx, 'EAD CRECI  ·  MATEMÁTICA FINANCEIRA E HP12C', 80, 196, fonte(17, 600, MONO), C.azulClaro));
        entra(ctx, suave((t - 0.25) / 0.7), () => txt(ctx, 'Juros Simples', 76, 296, fonte(84, 800), C.tinta), 26);
        entra(ctx, suave((t - 0.5) / 0.7), () => { const w = txt(ctx, 'e ', 76, 392, fonte(84, 800), C.tinta); txt(ctx, 'Compostos', 76 + w, 392, fonte(84, 800), C.ouro); }, 26);
        ctx.fillStyle = C.azul; ctx.fillRect(80, 428, 130 * suave((t - 0.9) / 0.6), 5);
        entra(ctx, suave((t - 1.1) / 0.6), () => txt(ctx, 'Aula 2  ·  cerca de 3 minutos', 80, 482, fonte(24, 500), C.texto));

        // gráfico decorativo: a reta dos juros simples e a curva dos compostos sendo desenhadas
        const gx = 780, gy = 170, gw = 420, gh = 330;
        entra(ctx, suave((t - 0.6) / 0.7), () => {
            caixa(ctx, gx, gy, gw, gh, 18, C.cartao, C.linha);
            const x0 = gx + 46, x1 = gx + gw - 40, yb = gy + gh - 46, yt = gy + 50;
            ctx.strokeStyle = C.linha; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(x0, yt - 14); ctx.lineTo(x0, yb); ctx.lineTo(x1 + 10, yb); ctx.stroke();
            const p = lim((t - 1.2) / 3.2);
            const desenha = (fy, cor) => {
                ctx.strokeStyle = cor; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
                for (let k = 0; k <= 60 * p; k++) { const u = k / 60, x = x0 + u * (x1 - x0), y = yb - fy(u) * (yb - yt); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
                ctx.stroke();
                const u = p; ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x0 + u * (x1 - x0), yb - fy(u) * (yb - yt), 7, 0, Math.PI * 2); ctx.fill();
            };
            desenha(u => 0.12 + 0.42 * u, C.azul);
            desenha(u => 0.12 + 0.42 * u + 0.44 * u * u * u, C.ouro);
            entra(ctx, suave((t - 4.2) / 0.5), () => {
                txt(ctx, 'compostos', x1 - 4, yt + 2, fonte(17, 700), C.ouro, 'right');
                txt(ctx, 'simples', x1 - 4, yb - 0.54 * (yb - yt) + 34, fonte(17, 700), C.azulClaro, 'right');
            }, 8);
            txt(ctx, 'tempo', x1 + 8, yb + 26, fonte(13, 600, MONO), C.suave, 'right');
        });

        // o que a aula cobre
        let x = 80;
        ['Capital, taxa, prazo e montante', 'Simples × compostos', 'O que muda no financiamento'].forEach((s, k) => {
            const p = a.on(1, 0.3 + k * 0.35);
            ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 18);
            x += pilula(ctx, s, x, 566, { ponto: k === 2 ? C.ouro : C.azul }) + 14;
            ctx.restore();
        });
    },

    termos(ctx, a) {
        const yb = 500, cx = 170, cw = 120, ch = 170, rx = 970, jh = 62;
        ctx.strokeStyle = C.linha; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(130, yb); ctx.lineTo(1150, yb); ctx.stroke();
        // C: capital
        const pc = a.em(0, 0.42);
        entra(ctx, pc, () => {
            caixa(ctx, cx, yb - ch * pc, cw, ch * pc, 8, grad(ctx, 0, yb - ch, 0, yb, C.azul, C.azulEsc));
            txt(ctx, 'C', cx + cw / 2, yb - ch / 2 + 16, fonte(46, 800), '#fff', 'center');
            txt(ctx, 'Capital', cx + cw / 2, yb + 36, fonte(22, 700), C.tinta, 'center');
            txt(ctx, 'o valor inicial', cx + cw / 2, yb + 62, fonte(17, 500), C.suave, 'center');
        }, 0);
        // i: taxa
        const pi = a.em(1, 0.02);
        if (pi > 0) {
            ctx.save(); ctx.globalAlpha *= pi;
            seta(ctx, cx + cw + 24, 415, cx + cw + 24 + (rx - 24 - cx - cw - 24) * pi, 415, C.azulClaro, 3, true);
            ctx.restore();
            entra(ctx, a.em(1, 0.1), () => {
                ctx.font = fonte(20, 600); const s = 'i  ·  taxa: 1% ao mês'; const w = ctx.measureText(s).width + 40;
                pilula(ctx, s, 630 - w / 2, 345, { cor: C.tinta, fundo: 'rgba(59,130,246,0.22)', borda: 'rgba(127,178,255,0.5)' });
            });
        }
        // n: prazo (12 períodos)
        const pn = a.linear(1, 0.62, 0.95);
        for (let k = 0; k < 12; k++) {
            const p = lim(pn * 12 - k); if (p <= 0) continue;
            const x = 330 + k * (600 / 11);
            ctx.globalAlpha = p; ctx.fillStyle = C.azulClaro; ctx.fillRect(x - 1.5, yb - 12, 3, 24);
            txt(ctx, String(k + 1), x, yb + 44, fonte(13, 600, MONO), C.suave, 'center'); ctx.globalAlpha = 1;
        }
        entra(ctx, a.em(1, 0.7), () => txt(ctx, 'n  ·  prazo: 12 meses', 630, yb + 84, fonte(20, 600), C.tinta, 'center'));
        // barra da direita: capital + juros = montante
        entra(ctx, a.em(1, 0.02), () => caixa(ctx, rx, yb - ch, cw, ch, 8, 'rgba(59,130,246,0.45)'), 0);
        const pj = a.em(2, 0.02, 0.9);
        if (pj > 0) {
            caixa(ctx, rx, yb - ch - jh * pj, cw, jh * pj + 6, 8, C.ouro);
            ctx.fillStyle = 'rgba(59,130,246,0.45)'; ctx.fillRect(rx, yb - ch, cw, 8);
            entra(ctx, pj, () => {
                txt(ctx, 'J', rx + cw / 2, yb - ch - jh / 2 + 13, fonte(34, 800), C.escuro, 'center');
                txt(ctx, 'Juros', rx + cw + 18, yb - ch - jh / 2 + 2, fonte(22, 700), C.ouro);
                txt(ctx, 'quanto rendeu', rx + cw + 18, yb - ch - jh / 2 + 26, fonte(16, 500), C.suave);
            }, 0);
        }
        entra(ctx, a.em(2, 0.5), () => {
            caixa(ctx, rx - 10, yb - ch - jh - 10, cw + 20, ch + jh + 14, 12, null, C.tinta, 2.5);
            txt(ctx, 'M', rx + cw / 2, yb - ch / 2 + 16, fonte(46, 800), '#fff', 'center');
            txt(ctx, 'Montante', rx + cw / 2, yb + 36, fonte(22, 700), C.tinta, 'center');
            txt(ctx, 'M = C + J', rx + cw / 2, yb + 62, fonte(17, 600, MONO), C.suave, 'center');
        }, 0);
    },

    simples(ctx, a) {
        entra(ctx, a.on(0, 0.3), () => { cartaoFormula(ctx, 72, 170, 448, 96); formula(ctx, 104, 234, [['J = C × i × n']]); });
        entra(ctx, a.em(0, 0.5), () => txt(ctx, 'Juros sempre sobre o capital inicial.', 76, 306, fonte(21, 500), C.texto));
        [['C', '= R$ 100.000,00'], ['i', '= 1% ao mês'], ['n', '= 12 meses']].forEach(([l, v], k) => entra(ctx, a.on(1, 0.2 + k * 0.3), () => {
            txt(ctx, l, 80, 366 + k * 40, fonte(25, 800), C.azulClaro); txt(ctx, v, 110, 366 + k * 40, fonte(24, 500), C.tinta);
        }));
        const pr = a.on(2, 0.2);
        entra(ctx, pr, () => {
            caixa(ctx, 72, 482, 448, 132, 14, C.cartao, C.linha);
            const q = a.linear(2, 0.05, 0.45);
            txt(ctx, `J = ${brl(12000 * suave(q))}`, 100, 530, fonte(27, 600), C.tinta);
            txt(ctx, `M = ${brl(100000 + 12000 * suave(q))}`, 100, 584, fonte(38, 800), C.ouro);
        });

        // gráfico: juros acumulados, mês a mês (degraus iguais)
        const x0 = 600, x1 = 1208, yb = 600, hmax = 350, bw = 36, passo = (x1 - x0 - bw) / 11;
        entra(ctx, a.on(1, 0), () => {
            txt(ctx, 'JUROS ACUMULADOS, MÊS A MÊS', x0, 190, fonte(14, 600, MONO), C.suave);
            ctx.strokeStyle = C.linha; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 10, yb); ctx.lineTo(x1 + 10, yb); ctx.stroke();
            for (let k = 0; k < 12; k++) txt(ctx, String(k + 1), x0 + k * passo + bw / 2, yb + 26, fonte(14, 600, MONO), C.suave, 'center');
        }, 0);
        const q = a.linear(1, 0.3, 0.98) * 12;
        for (let k = 0; k < 12; k++) {
            const p = suave(q - k); if (p <= 0) continue;
            const h = (k + 1) / 12 * hmax * p, x = x0 + k * passo, deg = hmax / 12;
            caixa(ctx, x, yb - h, bw, h, 5, C.azulEsc);
            caixa(ctx, x, yb - h, bw, Math.min(h, deg), 5, C.azulClaro); // o degrau do mês: sempre do mesmo tamanho
        }
        entra(ctx, a.em(1, 0.5), () => pilula(ctx, '+ R$ 1.000,00 por mês, sempre igual', x0, 212, { cor: C.tinta, fundo: 'rgba(59,130,246,0.22)', borda: 'rgba(127,178,255,0.5)', ponto: C.azulClaro }));
        const pl = a.on(2, 0.3, 0.9);
        if (pl > 0) {
            ctx.save(); ctx.strokeStyle = C.tinta; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]); ctx.globalAlpha *= 0.85;
            const xa = x0 + bw / 2, ya = yb - hmax / 12, xb = x0 + 11 * passo + bw / 2, yz = yb - hmax;
            ctx.beginPath(); ctx.moveTo(xa, ya - 10); ctx.lineTo(xa + (xb - xa) * pl, ya - 10 + (yz - ya) * pl); ctx.stroke(); ctx.restore();
            entra(ctx, a.on(2, 0.9), () => txt(ctx, 'R$ 12.000,00', x1, yb - hmax - 22, fonte(22, 800), C.tinta, 'right'));
        }
    },

    compostos(ctx, a) {
        entra(ctx, a.on(0, 0.3), () => { cartaoFormula(ctx, 72, 170, 448, 96); formula(ctx, 104, 236, [['M = C × (1 + i)'], ['n', 'sup']]); });
        entra(ctx, a.em(0, 0.45), () => {
            txt(ctx, 'Os juros de cada mês entram', 76, 306, fonte(21, 500), C.texto);
            txt(ctx, 'na conta do mês seguinte.', 76, 334, fonte(21, 500), C.texto);
        });
        // mês a mês: a base de cálculo cresce
        const x = 580, w = 628, h = 78;
        const linhas = [[1, 100000], [2, 101000], [3, 102010]];
        const quando = [0.0, 0.2, 0.5];
        linhas.forEach(([mes, base], r) => {
            const y = 170 + r * 100;
            entra(ctx, a.em(1, quando[r]), () => {
                caixa(ctx, x, y, w, h, 12, C.cartao, C.linha);
                txt(ctx, `MÊS ${mes}`, x + 22, y + 46, fonte(15, 700, MONO), C.azulClaro);
                txt(ctx, brl(base), x + 108, y + 48, fonte(26, 700), r ? C.ouro : C.tinta);
                txt(ctx, '× 1%', x + 338, y + 48, fonte(21, 500), C.suave);
                txt(ctx, `+ ${brl(base * 0.01)}`, x + w - 22, y + 48, fonte(26, 700), C.ouro, 'right');
            });
            if (r < 2) entra(ctx, a.em(1, quando[r + 1] - 0.04), () => {
                seta(ctx, x + 64, y + h + 1, x + 64, y + 99, C.ouro, 3);
                txt(ctx, 'capital + juros do mês anterior', x + 84, y + h + 16, fonte(13, 600, MONO), C.ouro);
            }, 0);
        });
        entra(ctx, a.em(1, 0.78), () => pilula(ctx, 'É o "juros sobre juros"', x, 478, { cor: C.ouro, fundo: 'rgba(230,195,106,0.12)', borda: 'rgba(230,195,106,0.55)', ponto: C.ouro, f: fonte(21, 700) }));
        entra(ctx, a.on(2, 0.2), () => {
            caixa(ctx, 72, 482, 448, 132, 14, C.cartao, C.linha);
            const q = suave(a.linear(2, 0.25, 0.7));
            txt(ctx, 'Depois de 12 meses', 100, 522, fonte(18, 600, MONO), C.suave);
            txt(ctx, `M = ${brl(100000 + (composto(12) - 100000) * q)}`, 100, 578, fonte(38, 800), C.ouro);
        });
        entra(ctx, a.em(2, 0.8), () => txt(ctx, `${brl(composto(12) - simples(12))} a mais que nos juros simples`, x, 580, fonte(22, 600), C.tinta));
    },

    diferenca(ctx, a) {
        const x0 = 150, x1 = 1190, yb = 592, yt = 196, vmin = 100000, vmax = 340000;
        const X = m => x0 + m / 120 * (x1 - x0), Y = v => yb - (v - vmin) / (vmax - vmin) * (yb - yt);
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.09)';
        [100, 150, 200, 250, 300].forEach(v => {
            ctx.beginPath(); ctx.moveTo(x0, Y(v * 1000)); ctx.lineTo(x1, Y(v * 1000)); ctx.stroke();
            txt(ctx, `${v} mil`, x0 - 14, Y(v * 1000) + 5, fonte(14, 600, MONO), C.suave, 'right');
        });
        [0, 2, 4, 6, 8, 10].forEach(ano => txt(ctx, ano ? `${ano} anos` : 'hoje', X(ano * 12), yb + 28, fonte(14, 600, MONO), C.suave, 'center'));
        ctx.strokeStyle = C.linha; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, yt - 6); ctx.lineTo(x0, yb); ctx.lineTo(x1 + 8, yb); ctx.stroke();

        // até que mês o gráfico já foi desenhado: 6 meses, depois 5 anos, depois 10 anos (acompanha a narração)
        const mm = 6 * suave(a.linear(0, 0.2, 0.75)) + 54 * a.linear(1, 0.15, 0.7) + 60 * a.linear(2, 0.0, 0.32);
        const passos = Math.max(1, Math.ceil(mm));
        const pts = f => { const p = []; for (let k = 0; k <= passos; k++) { const m = Math.min(mm, k); p.push([X(m), Y(f(m))]); } return p; };
        const ps = pts(simples), pc = pts(composto);
        ctx.beginPath(); pc.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); [...ps].reverse().forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath();
        ctx.fillStyle = 'rgba(230,195,106,0.20)'; ctx.fill();
        [[ps, C.azul], [pc, C.ouro]].forEach(([p, cor]) => {
            ctx.strokeStyle = cor; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); p.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
            const [x, y] = p[p.length - 1]; ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
        });
        // a distância entre as duas linhas, no ponto atual
        const dif = composto(mm) - simples(mm);
        if (Y(simples(mm)) - Y(composto(mm)) > 14) {
            ctx.save(); ctx.strokeStyle = C.tinta; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
            ctx.beginPath(); ctx.moveTo(X(mm), Y(simples(mm)) - 9); ctx.lineTo(X(mm), Y(composto(mm)) + 9); ctx.stroke(); ctx.restore();
        }
        // legenda e leitura da diferença
        entra(ctx, a.on(0, 0.2), () => {
            ctx.fillStyle = C.azul; ctx.beginPath(); ctx.arc(x0 + 34, yt + 24, 7, 0, Math.PI * 2); ctx.fill();
            txt(ctx, 'Juros simples', x0 + 50, yt + 30, fonte(18, 600), C.texto);
            ctx.fillStyle = C.ouro; ctx.beginPath(); ctx.arc(x0 + 34, yt + 56, 7, 0, Math.PI * 2); ctx.fill();
            txt(ctx, 'Juros compostos', x0 + 50, yt + 62, fonte(18, 600), C.texto);
        });
        entra(ctx, a.em(0, 0.35), () => {
            caixa(ctx, x0 + 250, yt + 2, 372, 104, 14, 'rgba(5,18,48,0.82)', 'rgba(230,195,106,0.55)');
            const prazo = mm < 12 ? `${Math.round(mm)} ${Math.round(mm) === 1 ? 'mês' : 'meses'}` : `${Math.floor(mm / 12 + 1e-9)} ${mm < 24 ? 'ano' : 'anos'}`;
            txt(ctx, `DIFERENÇA EM ${prazo.toUpperCase()}`, x0 + 274, yt + 38, fonte(14, 700, MONO), C.suave);
            txt(ctx, `+ ${brl(dif)}`, x0 + 274, yt + 84, fonte(36, 800), C.ouro);
        });
        txt(ctx, 'Montante de R$ 100.000,00 a 1% ao mês', x1, yb + 58, fonte(14, 600, MONO), C.suave, 'right');
    },

    mercado(ctx, a) {
        const pv = 300000, i = 0.008;
        const caso = n => { const parcela = pv * i / (1 - Math.pow(1 + i, -n)); return { n, parcela, juros: parcela * n - pv }; };
        const A = caso(240), B = caso(360);
        entra(ctx, a.on(0, 0.4), () => {
            caixa(ctx, 72, 172, 470, 96, 14, 'rgba(230,195,106,0.10)', 'rgba(230,195,106,0.5)');
            txt(ctx, 'Financiamento imobiliário', 98, 208, fonte(19, 500), C.texto);
            txt(ctx, '= juros compostos', 98, 248, fonte(31, 800), C.ouro);
        });
        entra(ctx, a.on(1, 0.1), () => {
            txt(ctx, 'EXEMPLO', 76, 312, fonte(14, 700, MONO), C.azulClaro);
            txt(ctx, 'R$ 300.000,00 financiados', 76, 348, fonte(26, 700), C.tinta);
            txt(ctx, '0,8% ao mês · parcelas fixas (Tabela Price)', 76, 378, fonte(17, 500), C.suave);
        });
        entra(ctx, a.em(1, 0.55), () => {
            caixa(ctx, 72, 404, 470, 78, 12, C.cartao, C.linha);
            txt(ctx, 'De 20 para 30 anos, a parcela cai', 96, 434, fonte(17, 500), C.texto);
            txt(ctx, `− ${brl(A.parcela - B.parcela)}`, 96, 468, fonte(27, 800), C.azulClaro);
        });
        entra(ctx, a.on(2, 0.3), () => {
            caixa(ctx, 72, 494, 470, 78, 12, 'rgba(230,195,106,0.10)', 'rgba(230,195,106,0.5)');
            txt(ctx, 'mas o total de juros sobe', 96, 524, fonte(17, 500), C.texto);
            txt(ctx, `+ ${brl((B.juros - A.juros) * suave(a.linear(2, 0.05, 0.35)))}`, 96, 558, fonte(27, 800), C.ouro);
        });
        entra(ctx, a.em(2, 0.55), () => pilula(ctx, 'Mostre a parcela e o total pago', 72, 590, { ponto: C.azul, f: fonte(19, 600) }));

        // duas barras: valor financiado (azul) + juros (dourado)
        const yb = 580, esc = 330 / (pv + B.juros), bw = 190;
        ctx.strokeStyle = C.linha; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(620, yb); ctx.lineTo(1208, yb); ctx.stroke();
        [[A, 670], [B, 968]].forEach(([c, x], k) => {
            const pb = a.em(1, 0.12 + k * 0.1, 0.8), hb = pv * esc * pb;
            entra(ctx, pb, () => {
                caixa(ctx, x, yb - hb, bw, hb, 6, grad(ctx, 0, yb - hb, 0, yb, C.azul, C.azulEsc));
                txt(ctx, 'Valor financiado', x + bw / 2, yb - hb / 2 - 4, fonte(14, 600), '#dbe7ff', 'center');
                txt(ctx, 'R$ 300 mil', x + bw / 2, yb - hb / 2 + 20, fonte(20, 800), '#fff', 'center');
                txt(ctx, `${c.n / 12} anos`, x + bw / 2, yb + 32, fonte(23, 800), C.tinta, 'center');
                txt(ctx, `parcela de ${brl(c.parcela)}`, x + bw / 2, yb + 58, fonte(16, 500), C.texto, 'center');
            }, 0);
            const pj = suave(a.linear(2, 0.02 + k * 0.05, 0.35 + k * 0.05)), hj = c.juros * esc * pj;
            if (pj > 0) {
                caixa(ctx, x, yb - pv * esc - hj, bw, hj + 5, 6, C.ouro);
                ctx.fillStyle = C.azul; ctx.fillRect(x, yb - pv * esc, bw, 6);
                if (pj > 0.5) {
                    ctx.save(); ctx.globalAlpha *= (pj - 0.5) * 2;
                    const ym = yb - pv * esc - c.juros * esc / 2;
                    txt(ctx, 'Juros', x + bw / 2, ym - 4, fonte(14, 700), C.escuro, 'center');
                    txt(ctx, `R$ ${Math.round(c.juros / 1000)} mil`, x + bw / 2, ym + 22, fonte(22, 800), C.escuro, 'center');
                    ctx.restore();
                }
            }
        });
    },

    taxa(ctx, a) {
        const cartao = (x, grande, pequeno, p) => entra(ctx, p, () => {
            caixa(ctx, x, 176, 380, 150, 16, C.cartao, C.linha);
            txt(ctx, grande, x + 190, 268, fonte(80, 800), C.tinta, 'center');
            txt(ctx, pequeno, x + 190, 306, fonte(22, 500), C.texto, 'center');
        });
        cartao(170, '1%', 'ao mês', a.on(0, 0.3));
        cartao(730, '12%', 'ao ano', a.em(0, 0.5));
        const pn = a.em(0, 0.62, 0.5);
        if (pn > 0) { // o sinal de "diferente" salta no meio
            ctx.save(); ctx.translate(640, 252); const s = 0.4 + 0.6 * pn + 0.25 * Math.sin(pn * Math.PI); ctx.scale(s, s); ctx.globalAlpha *= pn;
            ctx.fillStyle = C.ouro; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();
            txt(ctx, '≠', 0, 24, fonte(70, 800), C.escuro, 'center'); ctx.restore();
        }
        entra(ctx, a.on(1, 0.2), () => {
            cartaoFormula(ctx, 170, 352, 940, 92);
            formula(ctx, 204, 414, [['(1 + 0,01)'], ['12', 'sup'], [' − 1 = '], ['12,68% ao ano', 'ouro']], 40);
        });
        // barras: taxa nominal x taxa efetiva
        const x0 = 330, larg = 640;
        [['Nominal', 12, C.azul, '12,00%', 468], ['Efetiva', (Math.pow(1.01, 12) - 1) * 100, C.ouro, '12,68%', 520]].forEach(([nome, v, cor, rot, y], k) => {
            const p = a.em(1, 0.3 + k * 0.12, 0.9);
            entra(ctx, p, () => {
                txt(ctx, nome, 170, y + 26, fonte(21, 700), C.tinta);
                caixa(ctx, x0, y, larg, 36, 8, 'rgba(255,255,255,0.05)');
                caixa(ctx, x0, y, v / 12.68 * larg * p, 36, 8, cor);
                if (k) { ctx.fillStyle = C.azul; ctx.fillRect(x0, y, Math.min(12 / 12.68 * larg, v / 12.68 * larg * p) - 3, 36); caixa(ctx, x0, y, 12, 36, 8, C.azul); }
                txt(ctx, rot, x0 + larg + 18, y + 27, fonte(23, 800, MONO), cor === C.azul ? C.azulClaro : C.ouro);
            }, 0);
        });
        entra(ctx, a.em(1, 0.62), () => txt(ctx, 'Compare sempre taxas do mesmo período: ao mês com ao mês, ao ano com ao ano.', 170, 590, fonte(18, 500), C.texto));
        entra(ctx, a.on(2, 0.2), () => {
            const w = pilula(ctx, 'Próxima aula: essa conta na HP12C', 170, 608, { ponto: C.ouro, f: fonte(19, 700), fundo: 'rgba(59,130,246,0.22)', borda: 'rgba(127,178,255,0.5)', h: 46 });
            seta(ctx, 170 + w + 14, 631, 170 + w + 54, 631, C.azulClaro, 3);
        });
    },

    resumo(ctx, a) {
        const w = 362, h = 236, y = 172;
        const mini = (x, tipo) => { // desenho pequeno no alto de cada cartão
            const bx = x + 26, by = y + 96, bw = 130, bh = 62;
            ctx.lineWidth = 4; ctx.lineCap = 'round';
            const linha = (f, cor) => { ctx.strokeStyle = cor; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const u = k / 30; k ? ctx.lineTo(bx + u * bw, by - f(u) * bh) : ctx.moveTo(bx, by - f(0) * bh); } ctx.stroke(); };
            if (tipo !== 1) linha(u => 0.1 + 0.45 * u, C.azul);
            if (tipo !== 0) linha(u => 0.1 + 0.45 * u + 0.45 * u * u * u, C.ouro);
        };
        [['Juros simples', 'Os juros incidem sempre sobre o capital inicial.', a.on(0, 0.4)],
         ['Juros compostos', 'Os juros incidem sobre o montante acumulado: juros sobre juros.', a.em(0, 0.6)],
         ['O prazo', 'É o prazo que faz a diferença entre os dois crescer.', a.on(1, 0.1)]].forEach(([tit, texto, p], k) => {
            const x = 72 + k * (w + 25);
            entra(ctx, p, () => {
                caixa(ctx, x, y, w, h, 16, C.cartao, k === 1 ? 'rgba(230,195,106,0.5)' : C.linha);
                mini(x, k);
                txt(ctx, tit, x + 26, y + 142, fonte(26, 800), k === 1 ? C.ouro : C.tinta);
                ctx.font = fonte(18, 500);
                quebra(ctx, texto, w - 52).forEach((l, n) => txt(ctx, l, x + 26, y + 174 + n * 25, fonte(18, 500), C.texto));
            });
        });
        entra(ctx, a.on(2, 0.2), () => {
            caixa(ctx, 72, 436, 1136, 176, 18, grad(ctx, 72, 0, 1208, 0, C.azulEsc, C.azul));
            txt(ctx, 'Agora é com você', 108, 498, fonte(40, 800), '#fff');
        });
        entra(ctx, a.em(2, 0.18), () => pilula(ctx, 'Exercício da aula  ·  até 3 tentativas', 108, 532, { fundo: 'rgba(255,255,255,0.16)', borda: 'rgba(255,255,255,0.4)', cor: '#fff', ponto: '#fff', f: fonte(20, 700), h: 48 }));
        entra(ctx, a.em(2, 0.5), () => pilula(ctx, 'Material de apoio em PDF, abaixo do vídeo', 560, 532, { fundo: 'rgba(255,255,255,0.16)', borda: 'rgba(255,255,255,0.4)', cor: '#fff', ponto: C.ouro, f: fonte(20, 700), h: 48 }));
        entra(ctx, a.em(2, 0.82), () => txt(ctx, 'Até a próxima aula!', 1172, 498, fonte(24, 700), '#fff', 'right'));
    },
};

/*
 * Desenha um quadro. cena = { id, titulo, F: [início de cada fala, em s], D: [duração de cada fala], dur }.
 * t = segundos desde o começo da cena; fracao = quanto do vídeo já passou (barra de baixo).
 */
function desenhar(ctx, cena, i, n, t, fracao) {
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(fundo(), 0, 0);
    const a = {
        t,
        on: (k, atraso = 0, d = 0.6) => suave((t - cena.F[k] - atraso) / d),              // entra "atraso" segundos depois de a fala k começar
        em: (k, frac, d = 0.6) => suave((t - cena.F[k] - frac * cena.D[k]) / d),          // entra quando a fala k chega a essa fração
        linear: (k, de, ate) => lim((t - cena.F[k] - de * cena.D[k]) / ((ate - de) * cena.D[k])), // avanço dentro de um trecho da fala k
    };
    const visivel = suave(t / 0.45) * (1 - suave((t - (cena.dur - 0.28)) / 0.28));
    ctx.save(); ctx.globalAlpha = visivel;
    if (cena.id !== 'abertura') cabecalho(ctx, cena.titulo, suave(t / 0.5));
    CENAS[cena.id](ctx, a);
    ctx.restore();
    rodape(ctx, i, n, fracao);
}

module.exports = { W, H, desenhar };
