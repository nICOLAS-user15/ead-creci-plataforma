/*
 * Peças de interface reaproveitadas pelas telas: cabeçalho de página, indicadores, estado vazio,
 * janela modal e avisos (toasts).
 */
'use strict';

function pageHeader({ icon, crumb, title, subtitle, actions = '' }) {
    return `
    <div class="page-header">
        <div class="page-header-icon"><i data-lucide="${icon}"></i></div>
        <div class="page-header-body">
            <div class="label-mono">${crumb}</div>
            <h1>${title}</h1>
            <p>${subtitle}</p>
        </div>
        ${actions ? `<div class="page-header-actions">${actions}</div>` : ''}
    </div>`;
}

function kpi({ label, value, icon, tone = '', hint = '' }) {
    return `
    <div class="panel kpi">
        <div class="kpi-top"><span class="label-mono">${label}</span><span class="kpi-icon ${tone ? `tone-${tone}` : ''}"><i data-lucide="${icon}"></i></span></div>
        <div class="kpi-value">${value}</div>
        ${hint ? `<div class="kpi-hint">${hint}</div>` : ''}
    </div>`;
}

function emptyState(icon, title, text, action = '') {
    return `<div class="empty"><i data-lucide="${icon}"></i><h4>${title}</h4><p>${text}</p>${action}</div>`;
}

function simDayControl() {
    return `
    <div class="flex items-center gap-2 panel" style="padding:.35rem .4rem .35rem .75rem">
        <span class="label-mono" title="Data usada pela simulação dos prazos e das liberações de aula">Hoje (simulado)</span>
        <span class="font-mono text-sm font-bold">${todayStr()}</span>
        <button class="btn btn-secondary btn-sm" onclick="advanceDay()" title="Simula a passagem de um dia"><i data-lucide="calendar-plus"></i> +1 dia</button>
    </div>`;
}

// Elemento que tinha o foco antes do modal abrir, para devolver ao fechar
let lastFocus = null;

/** Abre o modal ou, se já estiver aberto, troca o conteúdo mantendo a rolagem. */
function openModal({ title, icon = 'info', body = '', footer = '', size = '' }) {
    const overlay = $('#modal');
    const box = $('#modal-box');
    const wasOpen = overlay.classList.contains('active');
    const bodyEl = $('#modal-body');
    const keepScroll = wasOpen ? bodyEl.scrollTop : 0;

    $('#modal-title').textContent = title;
    $('#modal-icon').innerHTML = `<i data-lucide="${icon}"></i>`;
    bodyEl.innerHTML = body;
    $('#modal-footer').innerHTML = footer;
    box.className = `modal ${size ? `size-${size}` : ''}`;

    if (!wasOpen) {
        lastFocus = document.activeElement;
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        bodyEl.scrollTop = 0;
        setTimeout(() => box.querySelector('.modal-header .icon-btn')?.focus(), 30);
    } else {
        bodyEl.scrollTop = keepScroll;
    }
    icons();
}

// Confirmação em aberto: o que fazer se a pessoa confirmar ou desistir
let confirmPending = null;

/** Janela de confirmação. A ação só acontece em "confirmar"; fechar a janela conta como desistir. */
function askConfirm({ title, icon = 'circle-help', html, confirmLabel = 'Confirmar', confirmIcon = 'check', danger = false, onConfirm, onCancel }) {
    closeModal();
    confirmPending = { onConfirm, onCancel };
    openModal({
        title, icon,
        body: `<div class="text-sm space-y-2" id="confirm-body">${html}</div>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirm-ok" onclick="answerConfirm()"><i data-lucide="${confirmIcon}"></i> ${confirmLabel}</button>`,
    });
}

function answerConfirm() {
    const c = confirmPending;
    confirmPending = null;
    closeModal();
    if (c && c.onConfirm) c.onConfirm();
}

function closeModal() {
    const overlay = $('#modal');
    if (!overlay || !overlay.classList.contains('active')) return;
    const desistiu = confirmPending;
    confirmPending = null;
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    // esvazia a janela para o vídeo da aula parar de tocar
    $$('video, audio', overlay).forEach(m => { try { m.pause(); } catch (err) { /* sem mídia */ } });
    $('#modal-body').innerHTML = '';
    $('#modal-footer').innerHTML = '';
    STATE.classroom = null;
    STATE.profileDraft = null;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
    if (desistiu && desistiu.onCancel) desistiu.onCancel();
}

// Tempo do aviso na tela: cresce com o tamanho do texto, entre 3,5 e 12 segundos
function toastDuration(message, type) {
    const base = type === 'error' ? 4500 : 3500;
    return Math.min(12000, Math.max(base, 1500 + String(message).length * 60));
}

/** Aviso temporário (toast). Mantém no máximo 4 na tela; o mouse em cima segura o aviso. */
function showToast(message, type = 'info') {
    const stack = $('#toast-stack');
    if (!stack) return;
    const iconName = { success: 'circle-check', error: 'circle-x', warning: 'triangle-alert', info: 'info' }[type] || 'info';
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML = `<i data-lucide="${iconName}"></i><span></span>
        <button type="button" class="toast-close" aria-label="Fechar aviso"><i data-lucide="x"></i></button>`;
    toast.querySelector('span').textContent = message;
    stack.appendChild(toast);
    icons();
    while (stack.children.length > 4) stack.firstElementChild.remove();
    requestAnimationFrame(() => toast.classList.add('show'));
    const fechar = () => {
        clearTimeout(timer);
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    };
    let timer = setTimeout(fechar, toastDuration(message, type));
    toast.querySelector('.toast-close').addEventListener('click', fechar);
    toast.addEventListener('mouseenter', () => clearTimeout(timer));
    toast.addEventListener('mouseleave', () => { timer = setTimeout(fechar, 1500); });
}
