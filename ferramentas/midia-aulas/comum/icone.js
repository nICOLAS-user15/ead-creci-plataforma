/*
 * Desenha no vídeo os mesmos ícones do protótipo (Lucide, de prototipo/vendor), pelo nome do ícone.
 */
'use strict';
const path = require('path');
const { Path2D } = require('@napi-rs/canvas');
const lucide = require(path.join(__dirname, '..', '..', '..', 'prototipo', 'vendor', 'lucide-0.469.0.min.js'));

// 'file-check-2' vira 'FileCheck2', o nome usado no Lucide.
const pascal = nome => nome.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
const n = v => Number(v) || 0;

/** Desenha o ícone "nome" (ex.: 'file-check-2') centrado em (cx, cy), com "tam" pixels de lado. */
function icone(ctx, nome, cx, cy, tam, cor, espessura = 2) {
    const def = lucide.icons[pascal(nome)];
    if (!def) throw new Error(`Ícone não existe no Lucide: ${nome}`);
    const e = tam / 24;
    ctx.save();
    ctx.translate(cx - tam / 2, cy - tam / 2); ctx.scale(e, e);
    ctx.strokeStyle = cor; ctx.lineWidth = espessura; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // O ícone é uma lista de formas SVG desenhadas numa grade de 24 x 24.
    def[2].forEach(([tag, a]) => {
        ctx.beginPath();
        if (tag === 'path') return ctx.stroke(new Path2D(a.d));
        if (tag === 'circle') ctx.arc(n(a.cx), n(a.cy), n(a.r), 0, Math.PI * 2);
        else if (tag === 'ellipse') ctx.ellipse(n(a.cx), n(a.cy), n(a.rx), n(a.ry), 0, 0, Math.PI * 2);
        else if (tag === 'rect') ctx.roundRect(n(a.x), n(a.y), n(a.width), n(a.height), n(a.rx || a.ry));
        else if (tag === 'line') { ctx.moveTo(n(a.x1), n(a.y1)); ctx.lineTo(n(a.x2), n(a.y2)); }
        else if (tag === 'polyline' || tag === 'polygon') {
            const p = a.points.trim().split(/[\s,]+/).map(Number);
            ctx.moveTo(p[0], p[1]);
            for (let k = 2; k < p.length; k += 2) ctx.lineTo(p[k], p[k + 1]);
            if (tag === 'polygon') ctx.closePath();
        }
        ctx.stroke();
    });
    ctx.restore();
}
const existe = nome => !!lucide.icons[pascal(nome)];

module.exports = { icone, existe };
