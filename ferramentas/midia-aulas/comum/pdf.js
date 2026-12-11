/*
 * Peças do PDF de apoio das aulas (pdfkit, com a fonte padrão Helvetica).
 * O conteúdo é escrito com estas peças em aula1/pdf.js, aula2/pdf.js e montar-pdf.js.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

const NAVY = '#0b1f3a', GOLD = '#b08a2e', INK = '#1e293b', MUTED = '#64748b', LINE = '#d8dee8', SOFT = '#f3f6fa';
const brl = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Abre o PDF em prototipo/midia/<nome>.pdf e desenha a faixa do topo.
 * o = { nome, titulo, subtitulo, assunto, rodape, curso }; "curso" aparece na faixa do topo.
 */
function novoPdf(o) {
    const doc = new PDFDocument({
        bufferPages: true, size: 'A4', margins: { top: 56, bottom: 60, left: 60, right: 60 },
        info: {
            Title: `${o.titulo} (material de apoio)`, Author: 'EAD CRECI (protótipo)',
            Subject: o.assunto || o.curso || 'Matemática Financeira e HP12C'
        }
    });
    doc.pipe(fs.createWriteStream(path.join(__dirname, '..', '..', '..', 'prototipo', 'midia', `${o.nome}.pdf`)));
    // Largura útil da página e margem esquerda.
    const W = doc.page.width - 120;
    const L = 60;

    /** Título de seção com traço dourado; abre página nova se restar menos que "espaco". */
    function titulo(t, espaco = 190) {
        if (doc.y > doc.page.height - espaco) doc.addPage();
        doc.moveDown(0.6).font('Helvetica-Bold').fontSize(14).fillColor(NAVY).text(t, L);
        doc.moveTo(L, doc.y + 3).lineTo(L + 40, doc.y + 3).lineWidth(2).strokeColor(GOLD).stroke();
        doc.moveDown(0.6);
    }
    function par(t, op = {}) {
        doc.font(op.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(10.5).fillColor(INK)
            .text(t, L, doc.y, { width: W, lineGap: 2.5, ...op });
        doc.moveDown(0.45);
    }
    function itens(lista) {
        lista.forEach(t => {
            doc.font('Helvetica').fontSize(10.5).fillColor(INK)
                .text(`•  ${t}`, L + 8, doc.y, { width: W - 8, lineGap: 2.5 });
            doc.moveDown(0.2);
        });
        doc.moveDown(0.3);
    }
    /** Caixa de fórmula; "sup" é o expoente, menor e mais alto, depois do texto principal. */
    function formula(texto, sup = '', resto = '') {
        const y = doc.y, h = 40;
        doc.rect(L, y, W, h).fill(SOFT);
        doc.rect(L, y, 4, h).fill(GOLD);
        doc.font('Helvetica-Bold').fontSize(17).fillColor(NAVY);
        const x0 = L + 22, ty = y + 12;
        doc.text(texto, x0, ty, { lineBreak: false });
        let x = x0 + doc.widthOfString(texto);
        if (sup) {
            doc.fontSize(11).text(sup, x + 1, ty - 5, { lineBreak: false });
            x += doc.widthOfString(sup) + 3;
            doc.fontSize(17);
        }
        if (resto) doc.text(resto, x, ty, { lineBreak: false });
        doc.x = L; doc.y = y + h + 12;
    }
    /** Caixa de destaque com texto corrido (uma regra ou um lembrete importante). */
    function destaque(texto) {
        doc.font('Helvetica-Bold').fontSize(11.5);
        const h = doc.heightOfString(texto, { width: W - 40, lineGap: 2.5 }) + 22;
        if (doc.y + h > doc.page.height - 75) doc.addPage();
        const y = doc.y;
        doc.rect(L, y, W, h).fill(SOFT);
        doc.rect(L, y, 4, h).fill(GOLD);
        doc.fillColor(NAVY).text(texto, L + 22, y + 11, { width: W - 40, lineGap: 2.5 });
        doc.x = L; doc.y = y + h + 12;
    }
    /** Tabela com cabeçalho; "destacarUltima" põe a última coluna em negrito. */
    function tabela(cab, linhas, larguras, destacarUltima = false) {
        let y = doc.y;
        // A linha cresce quando o texto de uma célula não cabe em uma linha só.
        const linha = (cels, bold, fundo) => {
            const fonte = i => bold || (destacarUltima && i === cels.length - 1) ? 'Helvetica-Bold' : 'Helvetica';
            const alturas = cels.map((c, i) => doc.font(fonte(i)).fontSize(10)
                .heightOfString(String(c || ' '), { width: larguras[i] - 12, lineGap: 1.5 }));
            const h = Math.max(22, Math.max(...alturas) + 11);
            if (y + h > doc.page.height - 75) { doc.addPage(); y = doc.page.margins.top; }
            if (fundo) doc.rect(L, y, W, h).fill(fundo);
            let x = L + 8;
            cels.forEach((c, i) => {
                doc.font(fonte(i)).fontSize(10).fillColor(bold ? NAVY : INK)
                    .text(String(c), x, y + 6.5, { width: larguras[i] - 12, lineGap: 1.5 });
                x += larguras[i];
            });
            y += h;
            doc.moveTo(L, y).lineTo(L + W, y).lineWidth(0.6).strokeColor(LINE).stroke();
        };
        linha(cab, true, '#e6ecf4');
        linhas.forEach(l => linha(l, false));
        doc.x = L; doc.y = y + 10;
    }
    /** Garante espaço livre na página (para desenhos); se não houver, passa para a próxima. */
    function espaco(h) { if (doc.y + h > doc.page.height - 75) doc.addPage(); }
    /** Escreve o rodapé com o número em todas as páginas e fecha o arquivo. */
    function fechar() {
        const total = doc.bufferedPageRange().count;
        for (let i = 0; i < total; i++) {
            doc.switchToPage(i);
            doc.page.margins.bottom = 0;
            const y = doc.page.height - 38;
            doc.moveTo(L, y - 8).lineTo(L + W, y - 8).lineWidth(0.5).strokeColor(LINE).stroke();
            doc.font('Helvetica').fontSize(8).fillColor(MUTED).text(o.rodape, L, y, { width: W, lineBreak: false });
            doc.text(`Página ${i + 1} de ${total}`, L, y, { width: W, align: 'right', lineBreak: false });
        }
        doc.end();
        console.log('ok, páginas:', total);
    }

    // Faixa do topo da primeira página.
    doc.rect(0, 0, doc.page.width, 118).fill(NAVY);
    doc.rect(0, 118, doc.page.width, 4).fill(GOLD);
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#d9b85c')
        .text(`EAD CRECI · ${(o.curso || 'Matemática Financeira e HP12C').toUpperCase()} · MATERIAL DE APOIO`, L, 34);
    // Título numa linha só: diminui a letra se não couber.
    let tam = 24;
    doc.font('Helvetica-Bold').fontSize(tam);
    while (tam > 16 && doc.widthOfString(o.titulo) > W) doc.fontSize(--tam);
    doc.fillColor('#ffffff').text(o.titulo, L, 52 + (24 - tam) * 0.6, { lineBreak: false });
    doc.font('Helvetica').fontSize(11).fillColor('#c9d6ea').text(o.subtitulo, L, 86);
    doc.x = L; doc.y = 146;

    return { doc, W, L, titulo, par, itens, formula, destaque, tabela, espaco, fechar,
        cores: { NAVY, GOLD, INK, MUTED, LINE, SOFT } };
}

module.exports = { novoPdf, brl };
