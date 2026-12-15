/*
 * Pedidos de alteração de curso: o Master pede mudanças nos cursos de uma Regional.
 * A mudança só vale quando o Administrador Regional daquela Regional aceita.
 */
'use strict';

const PEDIDO_TIPO = {
    criar:    { label: 'Criar curso',    icon: 'plus-circle' },
    editar:   { label: 'Editar curso',   icon: 'pencil' },
    encerrar: { label: 'Encerrar curso', icon: 'lock' },
    reabrir:  { label: 'Reabrir curso',  icon: 'lock-open' },
    excluir:  { label: 'Excluir curso',  icon: 'trash-2' },
};
const PEDIDO_STATUS = {
    pendente: { label: 'Pendente', badge: 'badge-warning' },
    aceito:   { label: 'Aceito',   badge: 'badge-success' },
    recusado: { label: 'Recusado', badge: 'badge-danger' },
    cancelado: { label: 'Cancelado', badge: '' },
};

function pendingRequest(courseId) {
    return PEDIDOS.find(p => p.courseId === courseId && p.status === 'pendente') || null;
}

// O Regional vê os pedidos da sua Regional; o Master vê todos (foi ele quem fez)
function visibleRequests() {
    return PEDIDOS.filter(p => canOn('pedido.responder', p.regional) || canOn('curso.pedir', p.regional));
}

/** Registra o pedido do Master e avisa o Regional. Devolve false se não puder pedir. */
function requestCourseChange(tipo, course, dados, owner) {
    if (!canOn('curso.pedir', owner)) {
        showToast('Você não tem permissão para pedir alterações nesta Regional.', 'error');
        return false;
    }
    if (!Regras.podeCriarPedido(PEDIDOS, course ? course.id : null).ok) {
        showToast('Este curso já tem um pedido pendente. Aguarde a resposta do Administrador Regional.', 'warning');
        return false;
    }
    const p = {
        id: newId('ped'), tipo, courseId: course ? course.id : null, regional: owner,
        title: course ? course.title : dados.title, dados, version: course ? (course.version || 1) : null,
        status: 'pendente', author: currentUser().name, createdAt: todayStr(),
        answeredBy: null, answeredAt: null, reason: '',
    };
    PEDIDOS.unshift(p);
    pushNotif('admin_regional', {
        regional: owner, icon: 'git-pull-request', title: 'Pedido do Administrador Master', view: 'pedidos', tab: 'cursos',
        msg: `${PEDIDO_TIPO[tipo].label}: "${p.title}". Aceite ou recuse em Pedidos.` });
    showToast(`Pedido enviado ao Administrador Regional da CRECI-${owner}. A mudança vale quando ele aceitar.`, 'success');
    updateRequestCount();
    return true;
}

/* ---------- Comparação antes × depois ---------- */

// Vídeo, PDF, legenda e texto de apoio de uma aula, em uma linha (do texto, só o começo)
function lessonContentSummary(l) {
    const parts = [l.video ? `vídeo "${l.video.name}"` : 'vídeo simulado'];
    if (l.pdf) parts.push(`PDF "${l.pdf.name}"`);
    if (l.captions) parts.push(`legenda "${l.captions.name}"`);
    if (l.text) parts.push(l.text.length > 60
        ? `texto "${l.text.slice(0, 60)}…" (${l.text.length} caracteres)`
        : `texto "${l.text}"`);
    return `${l.title}: ${parts.join(', ')}`;
}

// Perguntas de uma aula em uma linha: enunciado e alternativa certa de cada uma
function lessonQuestionsSummary(l) {
    const qs = lessonQuestions(l);
    return `${l.title}: ${qs.length ? qs.map((q, i) => `${i + 1}) ${q.q} (certa: ${q.options[q.answer] ?? '—'})`).join(' ') : 'sem exercício'}`;
}

/** Resumo do curso campo a campo, para comparar o curso atual com o pedido. */
function courseSummary(c) {
    if (!c) return {};
    const turmas = c.type === 'exclusivo'
        ? (c.turmas || [])
            .map(t => `${t.name}: ${t.seats} vagas, aulas de ${isoToBr(t.classFrom)} a ${isoToBr(t.classTo)}${t.closed ? ' (encerrada)' : ''}`)
            .join('; ')
        : null;
    return {
        'Nome': c.title,
        'Descrição': c.description || '—',
        'Categoria': c.category || '—',
        'Tipo': c.type === 'exclusivo' ? 'Exclusivo' : 'Padrão',
        ...(c.type === 'exclusivo' ? { 'Trabalho em PDF': c.requiresPtam ? 'Exigido' : 'Não exigido' } : {}),
        'Carga horária': `${c.hours}h`,
        'Aulas': (c.lessons || []).map(l => l.title).join('; '),
        'Conteúdo das aulas': (c.lessons || [])
            .filter(l => l.type !== 'presencial').map(lessonContentSummary).join('; '),
        'Perguntas dos exercícios': (c.lessons || [])
            .filter(l => l.type !== 'presencial').map(lessonQuestionsSummary).join('; '),
        ...(turmas !== null ? { 'Turmas': turmas } : { 'Prazo de participação': `${c.deadlineDays ?? 30} dias` }),
        'Texto do certificado': c.certText || Regras.TEXTO_CERTIFICADO_PADRAO,
        'Situação': c.closed ? 'Encerrado' : 'Aberto',
    };
}

// Como o curso fica se o pedido for aceito (null quando o pedido é de exclusão)
function requestAfter(p, course) {
    if (p.tipo === 'criar') return p.dados;
    if (p.tipo === 'editar') return { ...course, ...p.dados };
    if (p.tipo === 'encerrar') return { ...course, closed: true };
    if (p.tipo === 'reabrir') return { ...course, closed: false };
    return null; // excluir
}

/** Tabela com os campos que mudam (no pedido de criação, todos os campos). */
function requestDiff(p) {
    const course = courseById(p.courseId);
    const before = courseSummary(course);
    const after = p.tipo === 'excluir' ? null : courseSummary(requestAfter(p, course));
    if (!after) return `<p class="text-sm">O curso <b>${esc(p.title)}</b> será <b>excluído</b>.${courseEnrollmentCount(course) ? '' : ' Ele nunca teve alunos.'}</p>`;
    const rows = Object.keys(after).filter(k => p.tipo === 'criar' || before[k] !== after[k]);
    if (!rows.length) return '<p class="text-sm text-muted">Nenhuma diferença em relação ao curso atual.</p>';
    return `
    <div class="table-wrap"><table class="table">
        <thead><tr><th>Campo</th>${p.tipo === 'criar' ? '' : '<th>Hoje</th>'}<th>${p.tipo === 'criar' ? 'Curso pedido' : 'Depois'}</th></tr></thead>
        <tbody>${rows.map(k => `<tr><td class="font-semibold text-sm">${esc(k)}</td>${p.tipo === 'criar' ? '' : `<td class="text-sm text-muted">${esc(before[k] ?? '—')}</td>`}<td class="text-sm">${esc(after[k])}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

/**
 * Motivo para o pedido não poder mais ser aceito, ou null: o curso mudou ou ganhou alunos depois do pedido.
 * Nesses casos o Regional recusa, e o Master refaz o pedido sobre o curso atual.
 */
function requestBlock(p) {
    const course = courseById(p.courseId);
    if (p.status !== 'pendente' || p.tipo === 'criar') return null;
    if (!course) return 'O curso deste pedido não existe mais.';
    if (p.tipo === 'excluir' && !Regras.podeExcluirCurso(courseEnrollmentCount(course)).ok)
        return 'O curso passou a ter alunos e não pode mais ser excluído. Se for o caso, encerre o curso.';
    if (p.tipo !== 'editar') return null;
    // Aceitar um pedido feito sobre uma versão antiga desfaria as alterações da Regional
    if ((course.version || 1) !== p.version)
        return 'O curso foi alterado pela Regional depois que este pedido foi feito. Aceitar agora desfaria essas alterações.';
    return courseEditConflicts(course, p.dados)[0] || null;
}

/* ---------- Tela Pedidos ---------- */

function requestCard(p) {
    const tipo = PEDIDO_TIPO[p.tipo];
    const st = PEDIDO_STATUS[p.status];
    const block = requestBlock(p);
    const canAnswer = p.status === 'pendente' && canOn('pedido.responder', p.regional);
    const canCancel = p.status === 'pendente' && !canAnswer && canOn('curso.pedir', p.regional);
    return `
    <article class="panel mb-3" data-request="${esc(p.id)}">
        <div class="panel-head">
            <span class="panel-head-icon"><i data-lucide="${tipo.icon}"></i></span>
            <div class="flex-1 min-w-0">
                <div class="panel-title">${tipo.label}: ${esc(p.title)}</div>
                <div class="panel-sub">CRECI-${esc(p.regional)} · pedido por ${esc(p.author)} em ${esc(p.createdAt)}</div>
            </div>
            <span class="badge ${st.badge}">${st.label}</span>
        </div>
        <div class="panel-body">
            ${block ? `<div class="alert alert-warning mb-3" data-request-block><i data-lucide="triangle-alert"></i><div><b>Este pedido não pode mais ser aceito.</b> ${esc(block)} ${canAnswer ? 'Recuse o pedido; o Master pode enviar outro, feito sobre o curso como está hoje.' : 'Aguarde a recusa do Administrador Regional e envie o pedido de novo.'}</div></div>` : ''}
            ${p.status === 'pendente' && courseById(p.courseId || '') || p.tipo === 'criar' && p.status === 'pendente' ? requestDiff(p) : ''}
            ${p.status === 'recusado' ? `<p class="text-sm"><b>Recusado</b> por ${esc(p.answeredBy)} em ${esc(p.answeredAt)}. Motivo: “${esc(p.reason)}”</p>` : ''}
            ${p.status === 'aceito' ? `<p class="text-sm"><b>Aceito</b> por ${esc(p.answeredBy)} em ${esc(p.answeredAt)}. A mudança já está valendo.</p>` : ''}
            ${p.status === 'cancelado' ? `<p class="text-sm"><b>Cancelado</b> por ${esc(p.answeredBy)} em ${esc(p.answeredAt)}, antes da resposta da Regional. Nada mudou no curso.</p>` : ''}
        </div>
        ${canAnswer ? `
        <div class="flex justify-end gap-2 p-4 border-t border-line">
            <button class="btn btn-ghost" onclick="openRejectRequest('${p.id}')"><i data-lucide="x"></i> Recusar</button>
            <button class="btn btn-primary" onclick="askAcceptRequest('${p.id}')" ${block ? 'disabled' : ''}><i data-lucide="check"></i> Aceitar</button>
        </div>` : ''}
        ${canCancel ? `
        <div class="flex justify-end gap-2 p-4 border-t border-line">
            <button class="btn btn-ghost" onclick="askCancelRequest('${p.id}')"><i data-lucide="undo-2"></i> Cancelar pedido</button>
        </div>` : ''}
    </article>`;
}

function viewPedidos() {
    const list = visibleRequests();
    const pending = list.filter(p => p.status === 'pendente');
    const done = list.filter(p => p.status !== 'pendente');
    const regional = can('pedido.responder');
    // Duas abas: pedidos de alteração de curso (Master → Regional) e pedidos dos corretores
    const tab = STATE.pedidosTab === 'corretores' ? 'corretores' : 'cursos';
    const nSolic = pendingSolicCount();
    const header = pageHeader({
        icon: 'git-pull-request',
        crumb: 'Gestão / Pedidos',
        title: tab === 'corretores' ? 'Pedidos dos corretores' : 'Pedidos de alteração',
        subtitle: tab === 'corretores'
            ? (regional
                ? `Pedidos dos corretores sobre cursos da CRECI-${esc(STATE.regional)}: revisão de nota, remarcação de prova e outros assuntos.`
                : 'Pedidos dos corretores sobre o cadastro: mudança de Regional e correção de e-mail.')
            : regional
                ? `Pedidos do Administrador Master para os cursos da CRECI-${esc(STATE.regional)}. Nada muda até você aceitar.`
                : 'Pedidos que você enviou para cursos das Regionais. A mudança vale quando o Administrador Regional aceita.',
    });
    const tabs = `
        <div class="tabs mb-4" role="tablist" aria-label="Pedidos">
            <button role="tab" class="tab ${tab === 'cursos' ? 'active' : ''}" aria-selected="${tab === 'cursos'}" onclick="setPedidosTab('cursos')">De cursos${pending.length ? ` (${pending.length})` : ''}</button>
            <button role="tab" class="tab ${tab === 'corretores' ? 'active' : ''}" aria-selected="${tab === 'corretores'}" id="tab-solic" onclick="setPedidosTab('corretores')">De corretores${nSolic ? ` (${nSolic})` : ''}</button>
        </div>`;
    if (tab === 'corretores') return header + tabs + solicsAdminHtml();
    return `
    ${header}
    ${tabs}
    <div class="section-title">Pendentes (${pending.length})</div>
    ${pending.length ? pending.map(requestCard).join('') : `<div class="panel">${emptyState('inbox', 'Nenhum pedido pendente', regional ? 'Quando o Master pedir uma mudança em curso da sua Regional, ela aparece aqui.' : 'Para pedir uma mudança, use os botões do curso na pasta da Regional, em Catálogo de cursos.')}</div>`}
    ${done.length ? `<div class="section-title">Respondidos</div>${done.map(requestCard).join('')}` : ''}`;
}

function setPedidosTab(tab) {
    STATE.pedidosTab = tab;
    renderView();
}

/* ---------- Resposta do Regional ---------- */

function openRejectRequest(id) {
    const p = PEDIDOS.find(x => x.id === id);
    if (!p) return;
    openModal({
        title: 'Recusar pedido',
        icon: 'x',
        body: `<p class="text-sm mb-3">${PEDIDO_TIPO[p.tipo].label}: <b>${esc(p.title)}</b>. O Master vai receber o motivo.</p>
               <label class="field-label" for="reject-reason">Motivo da recusa <em>*</em></label>
               <textarea id="reject-reason" class="textarea" rows="3" placeholder="Ex.: as datas da turma coincidem com a semana de provas."></textarea>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" onclick="answerRequest('${p.id}', false, $('#reject-reason').value)"><i data-lucide="x"></i> Recusar pedido</button>`,
    });
}

/** Pede confirmação antes de aceitar: a mudança vale na hora. */
function askAcceptRequest(id) {
    const p = PEDIDOS.find(x => x.id === id);
    if (!p || p.status !== 'pendente') return;
    const excluir = p.tipo === 'excluir';
    askConfirm({
        title: 'Aceitar pedido',
        icon: 'check',
        html: `<p>${PEDIDO_TIPO[p.tipo].label}: <b>"${esc(p.title)}"</b>.</p>
               <p>${excluir ? 'O curso será <b>excluído</b> e isso não pode ser desfeito.' : 'A mudança passa a valer agora.'} O Administrador Master é avisado.</p>`,
        confirmLabel: excluir ? 'Aceitar e excluir o curso' : 'Aceitar pedido', danger: excluir,
        onConfirm: () => answerRequest(id, true),
    });
}

/** O Master desiste de um pedido que ainda não foi respondido. */
function askCancelRequest(id) {
    const p = PEDIDOS.find(x => x.id === id);
    if (!p || p.status !== 'pendente' || !canOn('curso.pedir', p.regional)) return;
    askConfirm({
        title: 'Cancelar pedido',
        icon: 'undo-2',
        html: `<p>Cancelar o pedido <b>${PEDIDO_TIPO[p.tipo].label}: "${esc(p.title)}"</b>?</p>
               <p>Nada muda no curso, e você pode enviar outro pedido depois. O Administrador Regional da CRECI-${esc(p.regional)} é avisado.</p>`,
        confirmLabel: 'Cancelar pedido', confirmIcon: 'undo-2', danger: true,
        onConfirm: () => cancelRequest(id),
    });
}

function cancelRequest(id) {
    const p = PEDIDOS.find(x => x.id === id);
    if (!p || p.status !== 'pendente' || !canOn('curso.pedir', p.regional)) return;
    Object.assign(p, { status: 'cancelado', answeredBy: currentUser().name, answeredAt: todayStr() });
    pushNotif('admin_regional', {
        regional: p.regional, icon: 'undo-2', title: 'Pedido cancelado pelo Administrador Master', view: 'pedidos', tab: 'cursos',
        msg: `${PEDIDO_TIPO[p.tipo].label}: "${p.title}". Não é mais preciso responder.` });
    showToast('Pedido cancelado. Nada mudou no curso.', 'info');
    refresh();
}

function answerRequest(id, accept, reason = '') {
    const p = PEDIDOS.find(x => x.id === id);
    if (!p || !canOn('pedido.responder', p.regional))
        return showToast('Você não tem permissão para responder este pedido.', 'error');
    const error = Regras.validarRespostaPedido(p, accept, reason);
    if (error) return showToast(error, 'warning');
    const course = courseById(p.courseId);
    if (accept) {
        // Confere de novo com o curso atual: ele pode ter mudado ou ganhado alunos depois do pedido
        const block = requestBlock(p);
        if (block) return showToast(`Este pedido não pode mais ser aceito. ${block} Recuse o pedido.`, 'warning');
        if (p.tipo === 'criar') addCourse(p.dados);
        if (p.tipo === 'editar') applyCourseEdit(course, p.dados);
        if (p.tipo === 'encerrar' || p.tipo === 'reabrir') {
            course.closed = p.tipo === 'encerrar';
            course.version = (course.version || 1) + 1;
        }
        if (p.tipo === 'excluir') COURSES.splice(COURSES.indexOf(course), 1);
    }
    Object.assign(p, {
        status: accept ? 'aceito' : 'recusado', reason: accept ? '' : reason.trim(),
        answeredBy: currentUser().name, answeredAt: todayStr() });
    pushNotif('admin_master', {
        icon: accept ? 'circle-check' : 'circle-x', view: 'pedidos',
        title: `Pedido ${accept ? 'aceito' : 'recusado'} pela CRECI-${p.regional}`,
        msg: `${PEDIDO_TIPO[p.tipo].label}: "${p.title}".${accept ? ' A mudança já está valendo.' : ` Motivo: ${p.reason}`}`,
    });
    closeModal();
    showToast(accept ? `Pedido aceito. ${PEDIDO_TIPO[p.tipo].label}: "${p.title}".` : 'Pedido recusado. O Master foi avisado.',
        accept ? 'success' : 'info');
    refresh();
}

/** Atualiza o contador do menu: pedidos que esperam resposta de quem está logado. */
function updateRequestCount() {
    const el = $('#nav-count-pedidos');
    if (!el) return;
    const n = STATE.profile
        ? visibleRequests().filter(p => p.status === 'pendente' && canOn('pedido.responder', p.regional)).length
            + pendingSolicCount()
        : 0;
    el.textContent = n;
    el.hidden = !n;
}

/* ---------- Pedidos de exemplo ---------- */

// Só nos dados de exemplo: um pedido esperando a Regional e outro já recusado, com o motivo
if (!Persistencia.restaurou) {
    const master = ADMINISTRADORES.find(a => a.perfil === 'admin_master') || { name: 'Administrador Master' };
    const exemplo = (id, tipo, courseId, diasAtras, resposta) => {
        const c = courseById(courseId);
        if (!c) return null;
        const regional = Permissoes.donoDoCurso(c);
        const quem = ADMINISTRADORES.find(a => a.perfil === 'admin_regional' && a.regional === regional);
        return {
            id, tipo, courseId, regional, title: c.title, dados: null, version: c.version || 1,
            status: resposta ? 'recusado' : 'pendente', author: master.name, createdAt: fmtDay(SIM_DAY_START - diasAtras),
            answeredBy: resposta && quem ? quem.name : null,
            answeredAt: resposta ? fmtDay(SIM_DAY_START - diasAtras + 2) : null, reason: resposta || '',
        };
    };
    PEDIDOS.push(...[
        exemplo('ped-ex1', 'encerrar', 'x3', 2, ''),
        exemplo('ped-ex2', 'encerrar', 'c14', 20, 'O curso ainda tem procura na Regional: há corretores inscritos e novas inscrições toda semana.'),
    ].filter(Boolean));
}
