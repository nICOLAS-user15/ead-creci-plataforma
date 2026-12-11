/*
 * Junta as imagens de conferência de uma aula (quadros/<aula>/) numa folha só.
 */
// Uso: node folha-de-quadros.js c2-1 [arquivo de saída .jpg]
'use strict';
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
(async () => {
    const chave = process.argv[2];
    if (!chave || !fs.existsSync(path.join(__dirname, 'quadros', chave))) {
        console.error('Diga qual aula juntar, por exemplo: node folha-de-quadros.js c2-1');
        process.exit(1);
    }
    const pasta = path.join(__dirname, 'quadros', chave);
    // Último quadro de cada cena, na ordem das cenas.
    const arqs = fs.readdirSync(pasta)
        .filter(f => f.endsWith('-fim.png'))
        .sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)));
    const cols = 2, w = 800, h = 450, lin = Math.ceil(arqs.length / cols);
    const cv = createCanvas(cols * w, lin * h), ctx = cv.getContext('2d');
    for (let i = 0; i < arqs.length; i++)
        ctx.drawImage(await loadImage(path.join(pasta, arqs[i])), (i % cols) * w, Math.floor(i / cols) * h, w, h);
    const saida = process.argv[3] || path.join(pasta, 'folha.jpg');
    fs.writeFileSync(saida, cv.toBuffer('image/jpeg', 82));
    console.log(saida);
})();
