/*
 * Cenas do vídeo da Aula 1 (Introdução à Matemática Financeira), desenhadas à mão.
 * Cada cena desenha um quadro de 1280 x 720 no instante t; os elementos entram junto com a fala.
 */
'use strict';
const {
    W, H, C, MONO, fonte, lim, suave, brl, caixa, txt, entra, grad, seta, pilula, quebra, formula, cartaoFormula, criarDesenho
} = require('../comum/desenho.js');

/* ---------- Desenhos pequenos ---------- */

/** Selo redondo com um desenho dentro, usado nos cartões. */
function selo(ctx, x, y, tipo, cor = C.azul) {
    ctx.save();
    ctx.fillStyle = 'rgba(59,130,246,0.18)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = cor === C.ouro ? C.ouro : C.azulClaro; ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (tipo === '%' || tipo === '×') txt(ctx, tipo, x, y + 11, fonte(30, 800), ctx.strokeStyle, 'center');
    if (tipo === 'casa') {
        ctx.beginPath(); ctx.moveTo(x - 16, y - 1); ctx.lineTo(x, y - 15); ctx.lineTo(x + 16, y - 1); ctx.stroke();
        ctx.strokeRect(x - 11, y - 3, 22, 18); ctx.fillRect(x - 3, y + 5, 6, 10);
    }
    if (tipo === 'parcelas') [-13, -4, 5, 14].forEach(dx => ctx.fillRect(x + dx - 3, y - 6, 6, 20));
    if (tipo === 'sobe') {
        ctx.beginPath(); ctx.moveTo(x - 16, y + 12); ctx.lineTo(x - 5, y + 1); ctx.lineTo(x + 2, y + 7);
        ctx.lineTo(x + 15, y - 8); ctx.stroke(); seta(ctx, x + 6, y - 2, x + 17, y - 12, ctx.strokeStyle, 3);
    }
    if (tipo === 'moeda') { moedas(ctx, x, y + 12, 3, 0.4); }
    if (tipo === 'setas') {
        seta(ctx, x - 8, y + 14, x - 8, y - 16, C.azulClaro, 3); seta(ctx, x + 8, y - 14, x + 8, y + 16, C.ouro, 3);
    }
    ctx.restore();
}
/** Pilha de n moedas, de baixo para cima, com a base em (x, yb). */
function moedas(ctx, x, yb, n, esc = 1) {
    const rx = 46 * esc, ry = 12 * esc, passo = 11 * esc;
    for (let k = 0; k < n; k++) {
        const y = yb - k * passo;
        ctx.fillStyle = '#b8932f'; ctx.beginPath(); ctx.ellipse(x, y + 3 * esc, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = C.ouro; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(11,20,36,0.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(x, y, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2); ctx.stroke();
    }
}
const BRANCO = { fundo: 'rgba(255,255,255,0.16)', borda: 'rgba(255,255,255,0.4)', cor: '#fff' };
const AZUL = { cor: C.tinta, fundo: 'rgba(59,130,246,0.22)', borda: 'rgba(127,178,255,0.5)' };
const OURO = { cor: C.ouro, fundo: 'rgba(230,195,106,0.12)', borda: 'rgba(230,195,106,0.55)' };

/* ---------- Cenas ---------- */

const CENAS = {
    abertura(ctx, a) {
        const { t } = a;
        entra(ctx, suave(t / 0.6),
            () => txt(ctx, 'EAD CRECI  ·  MATEMÁTICA FINANCEIRA E HP12C', 80, 178, fonte(17, 600, MONO), C.azulClaro));
        entra(ctx, suave((t - 0.25) / 0.7), () => txt(ctx, 'Introdução à', 76, 262, fonte(72, 800), C.tinta), 26);
        entra(ctx, suave((t - 0.45) / 0.7), () => txt(ctx, 'Matemática', 76, 340, fonte(72, 800), C.ouro), 26);
        entra(ctx, suave((t - 0.65) / 0.7), () => txt(ctx, 'Financeira', 76, 418, fonte(72, 800), C.ouro), 26);
        ctx.fillStyle = C.azul; ctx.fillRect(80, 448, 130 * suave((t - 1.0) / 0.6), 5);
        entra(ctx, suave((t - 1.2) / 0.6),
            () => txt(ctx, 'Aula 1  ·  cerca de 3 minutos', 80, 500, fonte(24, 500), C.texto));

        // Desenho de abertura: o anel da porcentagem e um pequeno fluxo de caixa.
        const gx = 780, gy = 160, gw = 420, gh = 350;
        entra(ctx, suave((t - 0.6) / 0.7), () => {
            caixa(ctx, gx, gy, gw, gh, 18, C.cartao, C.linha);
            const cx = gx + gw / 2, cy = gy + 120, r = 74, p = suave(lim((t - 1.2) / 2.4));
            ctx.lineWidth = 20; ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            if (p > 0) {
                ctx.strokeStyle = grad(ctx, cx - r, cy - r, cx + r, cy + r, C.azul, C.ouro);
                ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p * 0.999); ctx.stroke();
            }
            txt(ctx, '%', cx, cy + 22, fonte(64, 800), C.tinta, 'center');
            // Linha do tempo com setas.
            const yl = gy + 282, x0 = gx + 56, x1 = gx + gw - 46;
            ctx.strokeStyle = C.suave; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(x0, yl); ctx.lineTo(x1, yl); ctx.stroke();
            const pu = suave(lim((t - 2.0) / 0.6));
            if (pu > 0) seta(ctx, x0, yl, x0, yl - 64 * pu, C.azulClaro, 4);
            for (let k = 1; k <= 6; k++) {
                const pd = suave(lim((t - 2.4 - k * 0.25) / 0.5)), x = x0 + k * (x1 - x0) / 6;
                if (pd > 0) seta(ctx, x, yl, x, yl + 38 * pd, C.ouro, 3.5);
            }
        });

        // O que a aula cobre.
        let x = 80;
        ['Porcentagem', 'Aumentos e descontos', 'Dinheiro no tempo', 'Fluxo de caixa'].forEach((s, k) => {
            const p = a.em(1, 0.42 + k * 0.13);
            ctx.save(); ctx.globalAlpha *= p; ctx.translate(0, (1 - p) * 18);
            x += pilula(ctx, s, x, 572, { ponto: k === 3 ? C.ouro : C.azul }) + 14;
            ctx.restore();
        });
    },

    diaadia(ctx, a) {
        entra(ctx, a.on(0, 0.2), () => {
            txt(ctx, 'Não é só coisa de banco:', 76, 196, fonte(26, 500), C.texto);
            txt(ctx, 'está no dia a dia do corretor.', 76, 232, fonte(26, 700), C.tinta);
        });
        const w = 266, h = 236, y = 272;
        [['%', 'Comissão', 'Um percentual sobre o valor da venda.', 0.0],
         ['casa', 'Aluguel', 'O reajuste anual pelo índice do contrato.', 0.24],
         ['parcelas', 'Financiamento', 'A parcela, o prazo e o total pago.', 0.47],
         ['sobe', 'Valorização', 'Quanto o imóvel subiu, em porcentagem.', 0.68]].forEach(([icone, tit, texto, quando], k) => {
            const x = 72 + k * (w + 24);
            entra(ctx, a.em(1, quando), () => {
                caixa(ctx, x, y, w, h, 16, C.cartao, C.linha);
                selo(ctx, x + 56, y + 58, icone);
                txt(ctx, tit, x + 26, y + 130, fonte(26, 800), C.tinta);
                ctx.font = fonte(18, 500);
                quebra(ctx, texto, w - 52)
                    .forEach((l, n) => txt(ctx, l, x + 26, y + 164 + n * 25, fonte(18, 500), C.texto));
            });
        });
        entra(ctx, a.on(2, 0.2), () => {
            caixa(ctx, 72, 534, 1136, 84, 16, grad(ctx, 72, 0, 1208, 0, C.azulEsc, C.azul));
            txt(ctx, 'Quem domina essas contas passa mais segurança para o cliente.', 108, 586, fonte(26, 700), '#fff');
        });
    },

    porcentagem(ctx, a) {
        // 100 quadradinhos; 6 deles em destaque.
        const x0 = 80, y0 = 172, lado = 33, vao = 5;
        const q = a.linear(0, 0.62, 0.95) * 6;
        entra(ctx, a.on(0, 0.2), () => {
            for (let k = 0; k < 100; k++) {
                const lin = Math.floor(k / 10), col = k % 10, x = x0 + col * (lado + vao), y = y0 + lin * (lado + vao);
                const p = suave(q - k);
                caixa(ctx, x, y, lado, lado, 6, p > 0 ? `rgba(230,195,106,${0.15 + 0.85 * p})` : 'rgba(255,255,255,0.07)',
                    p > 0 ? null : 'rgba(255,255,255,0.10)', 1);
            }
        }, 0);
        entra(ctx, a.em(0, 0.8), () => {
            txt(ctx, '6 de cada 100', x0, 584, fonte(28, 800), C.ouro);
            txt(ctx, '= 6%', x0 + 220, 584, fonte(28, 800), C.tinta);
        });

        const xr = 560, wr = 648;
        entra(ctx, a.em(0, 0.25), () => pilula(ctx, '"Por cento" quer dizer "por cem"', xr, 170,
            { ...AZUL, ponto: C.azulClaro, f: fonte(21, 700) }));
        entra(ctx, a.on(1, 0.3), () => {
            cartaoFormula(ctx, xr, 238, wr, 96); formula(ctx, xr + 32, 302, [['Valor × taxa ÷ 100']], 42);
        });
        entra(ctx, a.em(1, 0.62), () => {
            let x = xr;
            x += pilula(ctx, '6%', x, 356, { ...OURO, f: fonte(22, 800) }) + 12;
            seta(ctx, x, 378, x + 34, 378, C.azulClaro, 3); x += 46;
            x += pilula(ctx, '6 ÷ 100', x, 356, { f: fonte(22, 700) }) + 12;
            seta(ctx, x, 378, x + 34, 378, C.azulClaro, 3); x += 46;
            pilula(ctx, '0,06', x, 356, { ...OURO, f: fonte(22, 800) });
        });
        entra(ctx, a.on(2, 0.2), () => {
            caixa(ctx, xr, 428, wr, 186, 14, C.cartao, C.linha);
            txt(ctx, 'COMISSÃO NUMA VENDA DE R$ 500.000,00', xr + 28, 470, fonte(15, 700, MONO), C.suave);
            txt(ctx, '500.000 × 0,06 =', xr + 28, 520, fonte(28, 600), C.tinta);
            txt(ctx, brl(30000 * suave(a.linear(2, 0.3, 0.75))), xr + 28, 584, fonte(46, 800), C.ouro);
        });
    },

    fator(ctx, a) {
        // Os dois fatores.
        [['AUMENTAR 10%', '× 1,10', C.azulClaro, 'rgba(59,130,246,0.14)', 'rgba(127,178,255,0.4)', a.em(0, 0.3)],
         ['DAR 10% DE DESCONTO', '× 0,90', C.ouro, 'rgba(230,195,106,0.10)', 'rgba(230,195,106,0.5)', a.em(0, 0.62)]]
            .forEach(([rot, fat, cor, fundo, borda, p], k) => {
                const y = 172 + k * 128;
                entra(ctx, p, () => {
                    caixa(ctx, 72, y, 430, 108, 14, fundo, borda);
                    txt(ctx, rot, 100, y + 38, fonte(15, 700, MONO), C.suave);
                    txt(ctx, fat, 100, y + 90, fonte(46, 800), cor);
                });
            });
        entra(ctx, a.em(0, 0.85),
            () => txt(ctx, 'O fator é 1 mais a taxa, ou 1 menos a taxa.', 76, 450, fonte(19, 500), C.texto));
        entra(ctx, a.on(1, 0.1),
            () => pilula(ctx, 'Cuidado: um não desfaz o outro', 72, 486, { ...OURO, ponto: C.ouro, f: fonte(20, 700) }));
        entra(ctx, a.em(2, 0.72), () => {
            txt(ctx, 'O desconto incide sobre o valor novo,', 76, 584, fonte(19, 500), C.texto);
            txt(ctx, 'que é maior.', 76, 610, fonte(19, 500), C.texto);
        });

        // Três barras: 200 mil, 220 mil e 198 mil.
        const yb = 580, esc = 320 / 220000, bw = 132, xs = [628, 838, 1048];
        const barras = [[200000, 'Hoje', C.azul, a.on(1, 0.4, 0.8)], [220000, 'Valorizou 10%', C.azulClaro, a.em(1, 0.62, 0.8)],
            [198000, 'Caiu 10%', C.ouro, a.em(2, 0.22, 0.8)]];
        entra(ctx, a.on(1, 0.2), () => {
            txt(ctx, 'VALOR DO IMÓVEL', 600, 186, fonte(14, 600, MONO), C.suave);
            ctx.strokeStyle = C.linha; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(600, yb); ctx.lineTo(1208, yb); ctx.stroke();
        }, 0);
        barras.forEach(([v, rot, cor, p], k) => {
            if (p <= 0) return;
            const h = v * esc * p, x = xs[k];
            ctx.save(); ctx.globalAlpha *= Math.min(1, p * 1.5);
            caixa(ctx, x, yb - h, bw, h, 6,
                k === 2 ? grad(ctx, 0, yb - h, 0, yb, C.ouro, '#b8932f') : grad(ctx, 0, yb - h, 0, yb, cor, C.azulEsc));
            txt(ctx, rot, x + bw / 2, yb + 30, fonte(17, 600), C.texto, 'center');
            if (p > 0.6) txt(ctx, `R$ ${Math.round(v / 1000)} mil`, x + bw / 2, yb - h - 14, fonte(22, 800),
                k === 2 ? C.ouro : C.tinta, 'center');
            ctx.restore();
        });
        // Setas com o fator entre as barras.
        [[0, 1, '× 1,10', a.em(1, 0.55)], [1, 2, '× 0,90', a.em(2, 0.15)]].forEach(([de, ate, rot, p]) => entra(ctx, p, () => {
            const x1 = xs[de] + bw - 10, x2 = xs[ate] + 10, y = 198;
            seta(ctx, x1, y, x2, y, ate === 2 ? C.ouro : C.azulClaro, 3);
            txt(ctx, rot, (x1 + x2) / 2, y - 12, fonte(18, 800, MONO), ate === 2 ? C.ouro : C.azulClaro, 'center');
        }, 0));
        // Linha de referência dos 200 mil e a diferença.
        const pr = a.em(2, 0.4);
        if (pr > 0) {
            const y = yb - 200000 * esc;
            ctx.save(); ctx.globalAlpha *= pr; ctx.strokeStyle = C.tinta; ctx.lineWidth = 2; ctx.setLineDash([8, 7]);
            ctx.beginPath(); ctx.moveTo(xs[0], y); ctx.lineTo(xs[2] + bw + 8, y); ctx.stroke(); ctx.restore();
            entra(ctx, pr, () => pilula(ctx, '− R$ 2 mil', xs[2] + 4, yb - 150,
                { cor: C.ouro, fundo: 'rgba(11,20,36,0.88)', borda: C.ouro, f: fonte(21, 800) }), 0);
        }
    },

    tempo(ctx, a) {
        const yl = 318, xh = 250, xf = 1000;
        // Linha do tempo.
        const pl = a.linear(0, 0.1, 0.6);
        if (pl > 0) {
            ctx.strokeStyle = C.suave; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(140, yl); ctx.lineTo(140 + (1150 - 140) * suave(pl), yl); ctx.stroke();
        }
        entra(ctx, a.em(0, 0.3), () => {
            ctx.fillStyle = C.tinta; ctx.beginPath(); ctx.arc(xh, yl, 7, 0, Math.PI * 2); ctx.fill();
            txt(ctx, 'HOJE', xh, yl + 34, fonte(16, 700, MONO), C.tinta, 'center');
        }, 0);
        entra(ctx, a.em(0, 0.55), () => {
            ctx.fillStyle = C.tinta; ctx.beginPath(); ctx.arc(xf, yl, 7, 0, Math.PI * 2); ctx.fill();
            txt(ctx, 'DAQUI A 1 ANO', xf, yl + 34, fonte(16, 700, MONO), C.tinta, 'center');
        }, 0);
        // R$ 1.000 hoje e o mesmo dinheiro aplicado.
        entra(ctx, a.on(1, 0.1), () => {
            moedas(ctx, xh, yl - 24, 5); txt(ctx, 'R$ 1.000', xh + 66, yl - 50, fonte(24, 800), C.tinta);
        });
        const pa = a.em(1, 0.5, 0.9);
        if (pa > 0) {
            ctx.save(); ctx.globalAlpha *= pa; ctx.strokeStyle = C.azulClaro; ctx.lineWidth = 3; ctx.setLineDash([10, 9]);
            ctx.beginPath(); ctx.moveTo(xh + 70, 196); ctx.quadraticCurveTo((xh + xf) / 2, 140, xf - 120, 196);
            ctx.stroke(); ctx.restore();
            entra(ctx, pa, () => {
                seta(ctx, xf - 136, 188, xf - 112, 204, C.azulClaro, 3);
                txt(ctx, 'aplicado, rende juros', (xh + xf) / 2, 156, fonte(19, 700), C.azulClaro, 'center');
                moedas(ctx, xf, yl - 24, 7);
                txt(ctx, 'R$ 1.000 + juros', xf + 62, yl - 70, fonte(22, 800), C.azulClaro);
            }, 0);
        }
        // Poder de compra com 5% de inflação.
        entra(ctx, a.on(2, 0.2), () => {
            caixa(ctx, 140, 384, 1010, 172, 14, C.cartao, C.linha);
            txt(ctx, 'O QUE R$ 1.000 COMPRAM', 168, 422, fonte(15, 700, MONO), C.suave);
            txt(ctx, 'com 5% de inflação no ano', 1124, 422, fonte(17, 600), C.ouro, 'right');
            const larg = 620, x0 = 360;
            txt(ctx, 'Hoje', 168, 470, fonte(21, 700), C.tinta);
            caixa(ctx, x0, 448, larg, 30, 8, C.azul);
            txt(ctx, 'R$ 1.000', x0 + larg + 18, 471, fonte(21, 800, MONO), C.tinta);
            const enc = suave(a.linear(2, 0.45, 0.85)), v = 1000 - (1000 - 1000 / 1.05) * enc;
            txt(ctx, 'Daqui a 1 ano', 168, 526, fonte(21, 700), C.tinta);
            caixa(ctx, x0, 504, larg, 30, 8, 'rgba(255,255,255,0.05)');
            caixa(ctx, x0, 504, larg * v / 1000, 30, 8, C.ouro);
            txt(ctx, `R$ ${Math.round(v)}`, x0 + larg + 18, 527, fonte(21, 800, MONO), C.ouro);
        });
        entra(ctx, a.on(3, 0.2), () => pilula(ctx, 'Valores em datas diferentes não se comparam diretamente', 140, 582,
            { ...AZUL, ponto: C.ouro, f: fonte(21, 700), h: 48 }));
    },

    fluxo(ctx, a) {
        const yl = 392, X = k => 170 + k * 80;
        const pl = a.linear(0, 0.15, 0.65);
        if (pl > 0) {
            ctx.strokeStyle = C.tinta; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(X(0) - 30, yl); ctx.lineTo(X(0) - 30 + (X(12) + 60 - X(0)) * suave(pl), yl);
            ctx.stroke();
        }
        for (let k = 0; k <= 12; k++) {
            const p = suave(pl * 13 - k); if (p <= 0) continue;
            ctx.globalAlpha = p; ctx.fillStyle = C.tinta; ctx.fillRect(X(k) - 1.5, yl - 8, 3, 16);
            txt(ctx, String(k), X(k), yl + 92, fonte(15, 600, MONO), C.suave, 'center'); ctx.globalAlpha = 1;
        }
        entra(ctx, a.em(0, 0.7), () => txt(ctx, 'meses', X(12) + 66, yl + 92, fonte(15, 600, MONO), C.suave, 'right'), 0);

        // Legenda das setas.
        entra(ctx, a.em(1, 0.02), () => {
            caixa(ctx, 820, 168, 388, 66, 12, 'rgba(59,130,246,0.14)', 'rgba(127,178,255,0.4)');
            seta(ctx, 856, 222, 856, 180, C.azulClaro, 4);
            txt(ctx, 'Para cima: entra dinheiro', 884, 210, fonte(20, 700), C.tinta);
        });
        entra(ctx, a.em(1, 0.5), () => {
            caixa(ctx, 820, 246, 388, 66, 12, 'rgba(230,195,106,0.10)', 'rgba(230,195,106,0.5)');
            seta(ctx, 856, 258, 856, 300, C.ouro, 4);
            txt(ctx, 'Para baixo: sai dinheiro', 884, 288, fonte(20, 700), C.tinta);
        });

        // O financiamento visto pelo cliente.
        const pu = a.em(2, 0.18, 0.8);
        if (pu > 0) {
            seta(ctx, X(0), yl - 4, X(0), yl - 4 - 196 * pu, C.azulClaro, 6);
            entra(ctx, pu, () => {
                txt(ctx, 'Recebe', X(0) + 22, 214, fonte(17, 600), C.texto);
                txt(ctx, 'R$ 300 mil', X(0) + 22, 242, fonte(26, 800), C.azulClaro);
            }, 0);
        }
        const pd = a.linear(2, 0.3, 0.55) * 12;
        for (let k = 1; k <= 12; k++) {
            const p = suave(pd - k + 1); if (p <= 0) continue;
            seta(ctx, X(k), yl + 4, X(k), yl + 4 + 58 * p, C.ouro, 4);
        }
        entra(ctx, a.em(2, 0.5), () => txt(ctx, 'Paga uma parcela por mês', (X(1) + X(12)) / 2, yl + 136, fonte(19, 700),
            C.ouro, 'center'), 0);
        entra(ctx, a.em(2, 0.62), () => pilula(ctx, 'É assim que a HP12C pensa: entra (+) e sai (−)', 140, 576,
            { ...AZUL, ponto: C.azulClaro, f: fonte(20, 700), h: 48 }));
    },

    resumo(ctx, a) {
        const w = 266, h = 248, y = 172;
        [['%', 'Porcentagem', '6% = 0,06: seis partes de cada cem.', a.on(0, 0.3)],
         ['×', 'Fator','Aumento × 1,10; desconto × 0,90. Um não desfaz o outro.', a.em(0, 0.45)],
         ['moeda', 'Tempo', 'R$ 1.000 hoje valem mais que daqui a um ano.', a.on(1, 0.1)],
         ['setas', 'Fluxo de caixa', 'Seta para cima: entra. Para baixo: sai.', a.em(1, 0.45)]].forEach(([icone, tit, texto, p], k) => {
            const x = 72 + k * (w + 24);
            entra(ctx, p, () => {
                caixa(ctx, x, y, w, h, 16, C.cartao, k === 1 ? 'rgba(230,195,106,0.5)' : C.linha);
                selo(ctx, x + 56, y + 58, icone);
                txt(ctx, tit, x + 26, y + 130, fonte(26, 800), k === 1 ? C.ouro : C.tinta);
                ctx.font = fonte(18, 500);
                quebra(ctx, texto, w - 52)
                    .forEach((l, n) => txt(ctx, l, x + 26, y + 164 + n * 25, fonte(18, 500), C.texto));
            });
        });
        entra(ctx, a.on(2, 0.2), () => {
            caixa(ctx, 72, 440, 1136, 176, 18, grad(ctx, 72, 0, 1208, 0, C.azulEsc, C.azul));
            txt(ctx, 'Agora é com você', 108, 502, fonte(40, 800), '#fff');
        });
        entra(ctx, a.em(2, 0.12), () => pilula(ctx, 'Exercício da aula  ·  até 3 tentativas', 108, 536,
            { ...BRANCO, ponto: '#fff', f: fonte(20, 700), h: 48 }));
        entra(ctx, a.em(2, 0.42), () => pilula(ctx, 'Material de apoio em PDF, abaixo do vídeo', 560, 536,
            { ...BRANCO, ponto: C.ouro, f: fonte(20, 700), h: 48 }));
        entra(ctx, a.em(2, 0.7),
            () => txt(ctx, 'Próxima aula: juros simples e compostos', 1172, 502, fonte(22, 700), '#fff', 'right'));
    },
};

const desenhar = criarDesenho(CENAS, 'MATEMÁTICA FINANCEIRA E HP12C  ·  AULA 1');

module.exports = { W, H, desenhar };
