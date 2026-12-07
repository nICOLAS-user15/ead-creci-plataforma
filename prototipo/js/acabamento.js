/*
 * Acabamento visual (07/12/2026): guarda a posição do mouse dentro do painel
 * sob o ponteiro, para o brilho suave dos painéis (styles.css, "ACABAMENTO VISUAL").
 * Não muda dados nem telas.
 */
'use strict';

document.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const painel = e.target.closest && e.target.closest('.panel');
    if (!painel) return;
    const r = painel.getBoundingClientRect();
    painel.style.setProperty('--mx', `${e.clientX - r.left}px`);
    painel.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });
