/*
 * Pedidos dos corretores ("solicitações"): abertos em Meus Pedidos e respondidos na tela Pedidos.
 * Cadastro vai para o Master; curso vai para o Regional. "Pedido" (pedidos.js) é o do Master à Regional.
 */
'use strict';

const SOLIC_TIPO = {
    regional: { label: 'Mudar de Regional',              icon: 'map-pin',         ajuda: 'Para quem passou a atuar em outro estado.' },
    email:    { label: 'Corrigir o e-mail do cadastro',  icon: 'at-sign',         ajuda: 'Para corrigir o e-mail @creci.org.br usado no acesso.' },
    nota:     { label: 'Revisão da nota da prova',       icon: 'clipboard-check', ajuda: 'Para pedir que a Regional confira a nota da prova presencial.' },
    remarcar: { label: 'Remarcar a prova presencial',    icon: 'calendar-clock',  ajuda: 'Para quem não pode comparecer na data marcada.' },
    outro:    { label: 'Outro assunto',                  icon: 'message-circle',  ajuda: 'Dúvidas e pedidos que não estão na lista.' },
};
const SOLIC_STATUS = {
    pendente: { label: 'Aguardando resposta', badge: 'badge-warning' },
    aceito:   { label: 'Atendido',            badge: 'badge-success' },
    recusado: { label: 'Recusado',            badge: 'badge-danger' },
    cancelado: { label: 'Cancelado por você', badge: '' },
};

const solicById = id => SOLICITACOES.find(s => s.id === id) || null;
function solicDestinoLabel(destino, regional) {
    return destino === 'master' ? 'Administrador Master' : `Administrador Regional da CRECI-${regional}`;
}
// O Master responde os pedidos de cadastro; o Regional, os pedidos de curso da sua Regional
function canAnswerSolic(s) {
    return s.destino === 'master' ? can('solicitacao.cadastro') : canOn('solicitacao.curso', s.regional);
}
function visibleSolics() { return SOLICITACOES.filter(canAnswerSolic); }
function mySolics() { return SOLICITACOES.filter(s => s.corretor === aluno()); }
function pendingSolicCount() { return visibleSolics().filter(s => s.status === 'pendente').length; }

// Cursos com prova presencial em que o corretor tem ou teve matrícula (pedidos de nota e de remarcação)
function solicCourses() {
    const ids = [...new Set(matriculasDe(aluno()).map(m => m.courseId))];
    return ids.map(courseById).filter(c => c && c.type === 'exclusivo');
}

/* ---------- Cartão do pedido ---------- */

function solicDetails(s) {
    const course = courseById(s.courseId);
    const linhas = [];
    if (s.tipo === 'regional')
        linhas.push(['Regional', `CRECI-${esc(s.regional)} → <b>CRECI-${esc(s.novaRegional)}</b>`]);
    if (s.tipo === 'email')
        linhas.push(['E-mail', `${esc(s.corretor)}@creci.org.br → <b>${esc(s.novoEmail)}@creci.org.br</b>`]);
    if (s.courseId) linhas.push(['Curso', esc(course ? course.title : 'curso excluído')]);
    linhas.push(['Motivo', `“${esc(s.texto)}”`]);
    return `<dl class="text-sm space-y-1">${linhas.map(([k, v]) => `<div class="flex gap-2"><dt class="text-muted" style="min-width:5.5rem">${k}</dt><dd class="flex-1 min-w-0">${v}</dd></div>`).join('')}</dl>`;
}

function solicAnswerHtml(s) {
    if (s.status === 'pendente') return '';
    if (s.status === 'cancelado') return `<p class="text-sm mt-3"><b>Cancelado</b> pelo corretor em ${esc(s.answeredAt)}, antes da resposta.</p>`;
    return `<p class="text-sm mt-3"><b>${s.status === 'aceito' ? 'Atendido' : 'Recusado'}</b> por ${esc(s.answeredBy)} em ${esc(s.answeredAt)}.${s.resposta ? ` Resposta: “${esc(s.resposta)}”` : ''}</p>`;
}

/** Cartão de um pedido; com admin = true, mostra os dados do corretor e os botões de resposta. */
function solicCard(s, admin) {
    const tipo = SOLIC_TIPO[s.tipo];
    const st = SOLIC_STATUS[s.status];
    const answer = admin && s.status === 'pendente' && canAnswerSolic(s);
    const sub = admin
        ? `${esc(s.name)} · CRECI ${esc(s.creci || '—')} · CRECI-${esc(s.regional)} · pedido em ${esc(s.createdAt)}`
        : `Enviado em ${esc(s.createdAt)} · quem responde: ${solicDestinoLabel(s.destino, s.regional)}`;
    return `
    <article class="panel mb-3" data-solic="${esc(s.id)}">
        <div class="panel-head">
            <span class="panel-head-icon"><i data-lucide="${tipo.icon}"></i></span>
            <div class="flex-1 min-w-0">
                <div class="panel-title">${tipo.label}</div>
                <div class="panel-sub">${sub}</div>
            </div>
            <span class="badge ${st.badge}">${st.label}</span>
        </div>
        <div class="panel-body">
            ${solicDetails(s)}
            ${solicAnswerHtml(s)}
            ${answer && s.tipo === 'regional' ? `<p class="text-xs text-muted mt-3">Ao atender, o cadastro do corretor passa para a CRECI-${esc(s.novaRegional)}. Os cursos em andamento continuam, e no próximo acesso ele escolhe a nova Regional.</p>` : ''}
            ${answer && s.tipo === 'email' ? `<p class="text-xs text-muted mt-3">No protótipo, o pedido fica só registrado. No sistema real, a troca é feita no cadastro oficial de corretores.</p>` : ''}
            ${answer && (s.tipo === 'nota' || s.tipo === 'remarcar') ? `<p class="text-xs text-muted mt-3">${s.tipo === 'nota' ? 'A nota é corrigida na tela Prova presencial (botão Corrigir, na linha do aluno).' : 'A prova é remarcada na tela Prova presencial (botão Remarcar, na linha do aluno). Vale uma vez por aluno e exige justificativa.'} Faça a alteração lá e depois responda aqui.</p>` : ''}
        </div>
        ${answer ? `
        <div class="flex flex-wrap justify-end gap-2 p-4 border-t border-line">
            ${(s.tipo === 'nota' || s.tipo === 'remarcar') && can('prova.notas') ? `<button class="btn btn-secondary mr-auto" onclick="switchView('notas')"><i data-lucide="clipboard-check"></i> Abrir Prova presencial</button>` : ''}
            <button class="btn btn-ghost" onclick="openAnswerSolic('${s.id}', false)"><i data-lucide="x"></i> Recusar</button>
            <button class="btn btn-primary" onclick="openAnswerSolic('${s.id}', true)"><i data-lucide="check"></i> Atender</button>
        </div>` : ''}
        ${!admin && s.status === 'pendente' ? `
        <div class="flex justify-end gap-2 p-4 border-t border-line">
            <button class="btn btn-ghost" onclick="askCancelSolic('${s.id}')"><i data-lucide="undo-2"></i> Cancelar pedido</button>
        </div>` : ''}
    </article>`;
}

/** O corretor desiste de um pedido que ainda não foi respondido. */
function askCancelSolic(id) {
    const s = mySolics().find(x => x.id === id);
    if (!s || s.status !== 'pendente') return;
    askConfirm({
        title: 'Cancelar pedido',
        icon: 'undo-2',
        html: `<p>Cancelar o pedido <b>${SOLIC_TIPO[s.tipo].label}</b>, enviado em ${esc(s.createdAt)}?</p><p>Você pode abrir outro pedido depois.</p>`,
        confirmLabel: 'Cancelar pedido', confirmIcon: 'undo-2', danger: true,
        onConfirm: () => cancelSolic(id),
    });
}

function cancelSolic(id) {
    const s = mySolics().find(x => x.id === id);
    if (!s || s.status !== 'pendente') return;
    Object.assign(s, { status: 'cancelado', answeredAt: todayStr() });
    showToast('Pedido cancelado.', 'info');
    refresh();
}

/* ---------- Corretor: Meus Pedidos ---------- */

function viewMeusPedidos() {
    const list = mySolics();
    const pending = list.filter(s => s.status === 'pendente');
    const done = list.filter(s => s.status !== 'pendente');
    return `
    ${pageHeader({
        icon: 'message-square-plus',
        crumb: 'Conta / Meus Pedidos',
        title: 'Meus Pedidos',
        subtitle: 'Peça mudança de Regional, correção do e-mail, revisão de nota ou remarcação de prova. A resposta chega aqui e nas notificações.',
        actions: `<button class="btn btn-primary" id="btn-novo-pedido" onclick="openNewSolic()"><i data-lucide="plus"></i> Novo pedido</button>`,
    })}
    <div class="section-title">Aguardando resposta (${pending.length})</div>
    ${pending.length ? pending.map(s => solicCard(s, false)).join('') : `<div class="panel">${emptyState('inbox', 'Nenhum pedido aguardando resposta', 'Para abrir um pedido, clique em "Novo pedido".')}</div>`}
    ${done.length ? `<div class="section-title">Respondidos</div>${done.map(s => solicCard(s, false)).join('')}` : ''}`;
}

function openNewSolic() {
    if (!can('solicitacao.criar')) return;
    const cursos = solicCourses();
    openModal({
        title: 'Novo pedido',
        icon: 'message-square-plus',
        body: `
        <label class="field-label" for="sol-tipo">O que você precisa? <em>*</em></label>
        <select id="sol-tipo" class="select" onchange="toggleSolicFields()">
            ${Object.entries(SOLIC_TIPO).map(([k, t]) => `<option value="${k}">${t.label}</option>`).join('')}
        </select>
        <p class="text-xs text-muted mt-1 mb-3" id="sol-quem"></p>
        <div id="sol-f-regional">
            <label class="field-label" for="sol-regional">Nova Regional <em>*</em></label>
            <select id="sol-regional" class="select mb-3">
                <option value="">Escolha…</option>
                ${REGIONAIS.filter(r => r.sigla !== STATE.regional).map(r => `<option value="${r.sigla}">CRECI-${r.sigla} · ${esc(r.estado)}</option>`).join('')}
            </select>
        </div>
        <div id="sol-f-email" hidden>
            <label class="field-label" for="sol-email">E-mail correto <em>*</em></label>
            <div class="flex items-center gap-2 mb-3"><input id="sol-email" class="input flex-1" placeholder="nome.sobrenome" autocomplete="off"><span class="text-sm text-muted">@creci.org.br</span></div>
        </div>
        <div id="sol-f-curso" hidden>
            <label class="field-label" for="sol-curso">Curso <em>*</em></label>
            <select id="sol-curso" class="select mb-3">
                <option value="">${cursos.length ? 'Escolha…' : 'Você não tem curso com prova presencial'}</option>
                ${cursos.map(c => `<option value="${c.id}">${esc(c.title)} · CRECI-${esc(c.regional)}</option>`).join('')}
            </select>
        </div>
        <label class="field-label" for="sol-texto">Explique o motivo <em>*</em></label>
        <textarea id="sol-texto" class="textarea" rows="3" placeholder="Ex.: mudei de cidade e passei a atuar em outro estado."></textarea>
        <p class="field-error mt-2" id="sol-error" hidden></p>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Cancelar</button>
                 <button class="btn btn-primary" onclick="submitSolic()"><i data-lucide="send"></i> Enviar pedido</button>`,
    });
    toggleSolicFields();
}

// Mostra só os campos do tipo escolhido e diz quem vai responder
function toggleSolicFields() {
    const tipo = $('#sol-tipo').value;
    $('#sol-f-regional').hidden = tipo !== 'regional';
    $('#sol-f-email').hidden = tipo !== 'email';
    $('#sol-f-curso').hidden = !(tipo === 'nota' || tipo === 'remarcar');
    const destino = Regras.destinoSolicitacao(tipo);
    $('#sol-quem').textContent =
        `${SOLIC_TIPO[tipo].ajuda} Quem responde: ${destino === 'master' ? 'o Administrador Master' : 'o Administrador Regional'}.`;
}

function submitSolic() {
    if (!can('solicitacao.criar')) return;
    const tipo = $('#sol-tipo').value;
    const form = {
        tipo, regionalAtual: STATE.regional, emailAtual: aluno(),
        novaRegional: $('#sol-regional').value, regionais: SIGLAS_REGIONAIS,
        novoEmail: $('#sol-email').value.trim().toLowerCase().replace(/@creci\.org\.br$/, ''),
        courseId: $('#sol-curso').value,
        texto: $('#sol-texto').value,
        emailsEmUso: [...CORRETORES_ATIVOS, ...ADMINISTRADORES].map(c => c.email),
    };
    const erros = Regras.validarSolicitacao(form, mySolics());
    const box = $('#sol-error');
    if (erros.length) {
        box.textContent = erros.join(' ');
        box.hidden = false;
        return;
    }
    const destino = Regras.destinoSolicitacao(tipo);
    const course = (tipo === 'nota' || tipo === 'remarcar') ? courseById(form.courseId) : null;
    const s = {
        id: newId('sol'), tipo, destino, corretor: aluno(), name: currentUser().name, creci: currentUser().creci,
        regional: course ? course.regional : STATE.regional, // pedido de curso vai à Regional do curso
        novaRegional: tipo === 'regional' ? form.novaRegional : null,
        novoEmail: tipo === 'email' ? form.novoEmail : null,
        courseId: course ? course.id : null,
        texto: form.texto.trim(), status: 'pendente', createdAt: todayStr(),
        answeredBy: null, answeredAt: null, resposta: '',
    };
    SOLICITACOES.unshift(s);
    const aviso = {
        icon: 'message-square-plus', view: 'pedidos', tab: 'corretores', title: 'Pedido de corretor',
        msg: `${s.name} (CRECI-${STATE.regional}): ${SOLIC_TIPO[tipo].label}. Responda em Pedidos, na aba "De corretores".` };
    if (destino === 'master') pushNotif('admin_master', aviso);
    else pushNotif('admin_regional', { ...aviso, regional: s.regional });
    closeModal();
    showToast(`Pedido enviado ao ${solicDestinoLabel(destino, s.regional)}. Você recebe um aviso com a resposta.`, 'success');
    refresh();
}

/* ---------- Administradores: aba "De corretores" da tela Pedidos ---------- */

function solicsAdminHtml() {
    const list = visibleSolics();
    const pending = list.filter(s => s.status === 'pendente');
    const done = list.filter(s => s.status !== 'pendente');
    const vazio = can('solicitacao.cadastro')
        ? 'Pedidos de mudança de Regional e de correção de e-mail aparecem aqui.'
        : 'Pedidos de revisão de nota, de remarcação de prova e outros assuntos dos corretores aparecem aqui.';
    return `
    <div class="section-title">Pendentes (${pending.length})</div>
    ${pending.length ? pending.map(s => solicCard(s, true)).join('') : `<div class="panel">${emptyState('inbox', 'Nenhum pedido de corretor pendente', vazio)}</div>`}
    ${done.length ? `<div class="section-title">Respondidos</div>${done.map(s => solicCard(s, true)).join('')}` : ''}`;
}

function openAnswerSolic(id, accept) {
    const s = solicById(id);
    if (!s || !canAnswerSolic(s)) return showToast('Você não tem permissão para responder este pedido.', 'error');
    openModal({
        title: accept ? 'Atender pedido' : 'Recusar pedido',
        icon: accept ? 'check' : 'x',
        body: `<p class="text-sm mb-3">${SOLIC_TIPO[s.tipo].label}, de <b>${esc(s.name)}</b>. O corretor vai receber a sua resposta.</p>
               ${solicDetails(s)}
               <label class="field-label mt-3" for="sol-resposta">${accept ? 'Resposta ao corretor (opcional)' : 'Motivo da recusa <em>*</em>'}</label>
               <textarea id="sol-resposta" class="textarea" rows="3" placeholder="${accept ? 'Ex.: cadastro atualizado.' : 'Ex.: a nota foi conferida e está correta.'}"></textarea>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" onclick="answerSolic('${s.id}', ${accept}, $('#sol-resposta').value)"><i data-lucide="${accept ? 'check' : 'x'}"></i> ${accept ? 'Atender pedido' : 'Recusar pedido'}</button>`,
    });
}

function answerSolic(id, accept, resposta = '') {
    const s = solicById(id);
    if (!s || !canAnswerSolic(s)) return showToast('Você não tem permissão para responder este pedido.', 'error');
    const error = Regras.validarRespostaSolicitacao(s, accept, resposta);
    if (error) return showToast(error, 'warning');
    let efeito = '';
    // Só a mudança de Regional altera o cadastro; os outros pedidos ficam só com a resposta
    if (accept && s.tipo === 'regional') {
        const cadastro = corretorByEmail(s.corretor);
        if (!cadastro) return showToast('Este corretor não está mais no cadastro. Recuse o pedido.', 'warning');
        if (!SIGLAS_REGIONAIS.includes(s.novaRegional)) return showToast('A Regional pedida não existe. Recuse o pedido.', 'warning');
        cadastro.regional = s.novaRegional;
        efeito = ` O seu cadastro agora é da CRECI-${s.novaRegional}: no próximo acesso, escolha essa Regional.`;
    }
    Object.assign(s, {
        status: accept ? 'aceito' : 'recusado', resposta: String(resposta || '').trim(),
        answeredBy: currentUser().name, answeredAt: todayStr() });
    pushNotif('corretor', {
        to: s.corretor, icon: accept ? 'circle-check' : 'circle-x', view: 'meus-pedidos',
        title: `Pedido ${accept ? 'atendido' : 'recusado'}: ${SOLIC_TIPO[s.tipo].label}`,
        msg: `${s.resposta ? `Resposta: ${s.resposta}` : 'Seu pedido foi atendido.'}${efeito} Veja em Meus Pedidos.`,
    });
    closeModal();
    showToast(accept ? `Pedido atendido. Aviso enviado a ${s.name}.` : `Pedido recusado. Aviso enviado a ${s.name}.`,
        accept ? 'success' : 'info');
    refresh();
}
