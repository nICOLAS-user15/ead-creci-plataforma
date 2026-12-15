/*
 * Tela Atividades dos cursos: fila dos trabalhos em PDF (PTAM) dos cursos exclusivos.
 * Só o Administrador Master analisa.
 */
'use strict';

function visiblePtam() {
    if (!STATE.profile) return [];
    return PTAM_QUEUE.filter(p => canOn('ptam.analisar', p.regional));
}

function viewAdmin() {
    const queue = visiblePtam();
    const count = s => queue.filter(p => p.status === s).length;
    const f = STATE.admin;
    const regions = [...new Set(PTAM_QUEUE.map(p => p.regional))].sort();
    return `
    ${pageHeader({
        icon: 'inbox',
        crumb: 'Gestão / Atividades',
        title: 'Atividades dos cursos',
        subtitle: 'Trabalhos em PDF entregues pelos alunos dos cursos exclusivos que exigem essa atividade, de todas as Regionais. Contam para a aprovação no curso. Só o Administrador Master analisa.',
    })}

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${kpi({ label: 'Em análise', value: count('analyzing'), icon: 'hourglass', tone: 'warning', hint: 'Aguardando avaliação' })}
        ${kpi({ label: 'Concluídos', value: count('completed'), icon: 'thumbs-up', tone: 'success' })}
        ${kpi({ label: 'Reapresentar', value: count('resubmit'), icon: 'rotate-ccw', tone: 'primary' })}
        ${kpi({ label: 'Rejeitados', value: count('rejected'), icon: 'thumbs-down', tone: 'danger' })}
    </div>

    <div class="panel mt-5">
        <div class="filter-bar border-b border-line">
            <div>
                <label class="field-label" for="adm-status">Status</label>
                <select id="adm-status" class="select" onchange="setAdminFilter('status', this.value)">
                    <option value="todos">Todos</option>
                    ${Object.entries(PTAM_STATUS).map(([k, v]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}
                </select>
            </div>
            ${scopeOf('ptam.analisar') === 'todas' ? `
            <div>
                <label class="field-label" for="adm-reg">Regional</label>
                <select id="adm-reg" class="select" onchange="setAdminFilter('regional', this.value)">
                    <option value="todas">Todas</option>
                    ${regions.map(r => `<option value="${r}" ${f.regional === r ? 'selected' : ''}>CRECI-${r}</option>`).join('')}
                </select>
            </div>` : ''}
            <div style="flex:2 1 240px">
                <label class="field-label" for="adm-q">Buscar</label>
                <div class="input-icon"><i data-lucide="search"></i><input id="adm-q" class="input" type="search" placeholder="Corretor, CRECI ou arquivo" value="${esc(f.q)}" oninput="setAdminFilter('q', this.value)"></div>
            </div>
        </div>
        <div class="table-wrap">
            <table class="table">
                <thead><tr><th>Status</th><th>Corretor</th><th class="hidden md:table-cell">Curso / Turma</th><th>Documento</th><th class="hidden sm:table-cell">Enviado em</th><th class="text-right">Ações</th></tr></thead>
                <tbody id="ptam-tbody"></tbody>
            </table>
        </div>
    </div>`;
}

function setAdminFilter(key, value) {
    STATE.admin[key] = value;
    updateAdminTable();
}

function updateAdminTable() {
    const tbody = $('#ptam-tbody');
    if (!tbody) return;
    const f = STATE.admin;
    const q = normalize(f.q.trim());
    const rows = visiblePtam().filter(p =>
        (f.status === 'todos' || p.status === f.status) &&
        (f.regional === 'todas' || p.regional === f.regional) &&
        (!q || normalize(`${p.corretor} ${p.creci} ${p.document}`).includes(q)));

    tbody.innerHTML = rows.length ? rows.map(p => {
        const st = PTAM_STATUS[p.status];
        const course = courseById(p.courseId);
        return `
        <tr>
            <td><span class="badge ${st.badge}">${st.label}</span></td>
            <td><div class="font-semibold">${esc(p.corretor)}</div><div class="text-[11px] text-muted font-mono">${esc(p.creci)}</div></td>
            <td class="hidden md:table-cell"><div class="text-sm">${esc(course ? course.title : '—')}</div><div class="text-[11px] text-muted">${esc(courseEdition(course, (matriculaById(p.matriculaId) || {}).turmaId))}</div></td>
            <td><span class="inline-flex items-center gap-1.5 text-sm"><i data-lucide="file-text" class="text-danger" style="width:15px;height:15px"></i><span class="truncate" style="max-width:190px">${esc(p.document)}</span></span></td>
            <td class="hidden sm:table-cell font-mono text-xs">${esc(p.submittedAt)}</td>
            <td class="text-right"><button class="btn ${p.status === 'analyzing' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="openPtamReview('${p.id}')"><i data-lucide="${p.status === 'analyzing' ? 'clipboard-check' : 'eye'}"></i> ${p.status === 'analyzing' ? 'Avaliar' : 'Ver'}</button></td>
        </tr>`;
    }).join('') : `<tr><td colspan="6">${emptyState('inbox', 'Nada na fila', 'Nenhuma atividade com esses filtros.')}</td></tr>`;
    icons();
}

function openPtamReview(id) {
    const p = PTAM_QUEUE.find(x => x.id === id);
    if (!p) return showToast('Atividade não encontrada.', 'error');
    if (!canOn('ptam.analisar', p.regional))
        return showToast('Você não tem permissão para analisar esta atividade.', 'error');
    const course = courseById(p.courseId);
    const st = PTAM_STATUS[p.status];
    const final = p.status === 'completed' || p.status === 'rejected';
    // Em "Reapresentar" a vez é do corretor: não há o que avaliar até ele reenviar
    const waiting = p.status === 'resubmit';
    const reabrir = podeReabrirPtam(p);
    openModal({
        title: 'Avaliar trabalho do curso',
        icon: 'clipboard-check',
        size: 'lg',
        body: `
        <dl class="info-grid mb-4">
            <div class="info-item"><dt class="label-mono">Corretor</dt><dd>${esc(p.corretor)}</dd></div>
            <div class="info-item"><dt class="label-mono">Inscrição</dt><dd class="font-mono text-sm">${esc(p.creci)}</dd></div>
            <div class="info-item"><dt class="label-mono">Curso</dt><dd>${esc(course ? `${course.title} · ${courseEdition(course, (matriculaById(p.matriculaId) || {}).turmaId)}` : '—')}</dd></div>
            <div class="info-item"><dt class="label-mono">Status atual</dt><dd><span class="badge ${st.badge}">${st.label}</span></dd></div>
        </dl>
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div class="md:col-span-2">
                <div class="label-mono mb-2">Pré-visualização</div>
                <div class="doc-mock">
                    <div style="font:700 .6rem 'JetBrains Mono',monospace;letter-spacing:.12em;color:#64748b">TRABALHO DO CURSO · PDF</div>
                    <div style="font-weight:700;font-size:.8rem;margin:.4rem 0 .6rem">${esc(p.document)}</div>
                    ${[90, 70, 85, 60, 95, 40, 80, 65].map(w => `<div class="ln" style="width:${w}%"></div>`).join('')}
                </div>
                <p class="text-[11px] text-muted mt-2">Arquivo simulado para o protótipo.</p>
            </div>
            <div class="md:col-span-3">
                <div class="label-mono mb-1">Histórico</div>
                <div class="text-xs mb-3">${ptamHistoryHtml(p)}</div>
                <label class="field-label" for="ptam-note">Comentário para o corretor</label>
                <textarea id="ptam-note" class="textarea" placeholder="Obrigatório para Reapresentar ou Rejeitar" ${final || waiting ? 'readonly' : ''}>${esc(p.note)}</textarea>
                ${waiting ? '<p class="field-hint" id="ptam-waiting">Aguardando o corretor enviar o trabalho corrigido. Quando ele enviar, a atividade volta para "Em análise".</p>' : ''}
                <p class="field-error" id="ptam-note-error" hidden>Escreva o motivo para o corretor.</p>
                <div class="alert alert-danger mt-3" id="ptam-reject-warn" hidden><i data-lucide="triangle-alert"></i><div>Rejeitar encerra a matrícula do corretor nesta turma como <b>reprovada</b>, e ele é avisado na hora. Se o trabalho só precisa de ajustes, use <b>Reapresentar</b>. Para rejeitar, clique em <b>Confirmar rejeição</b>.</div></div>
                <div class="text-xs text-muted mt-3 space-y-1">
                    <p><b>Concluído:</b> aprovado; o corretor pode receber o certificado.</p>
                    <p><b>Reapresentar:</b> há ajustes técnicos; o corretor corrige e envia de novo.</p>
                    <p><b>Rejeitado:</b> não atende aos critérios principais. A matrícula do corretor nesta turma é encerrada como reprovada; ele pode se inscrever em outra turma.</p>
                </div>
            </div>
        </div>`,
        footer: waiting ? `<button class="btn btn-secondary" onclick="closeModal()">Fechar</button>` : final ? `
            <button class="btn btn-secondary" onclick="closeModal()">Fechar</button>
            ${reabrir.ok ? `<button class="btn btn-ghost" onclick="setPtamStatus('${p.id}', 'analyzing')"><i data-lucide="undo-2"></i> Reabrir análise</button>` : `<span class="text-xs text-muted mr-auto">${esc(reabrir.motivo)}</span>`}` : `
            <button class="btn btn-ghost mr-auto" onclick="closeModal()">Cancelar</button>
            <button class="btn btn-danger" id="ptam-reject" onclick="askRejectPtam('${p.id}', this)"><i data-lucide="circle-x"></i> Rejeitar</button>
            <button class="btn btn-warning" onclick="setPtamStatus('${p.id}', 'resubmit')"><i data-lucide="rotate-ccw"></i> Reapresentar</button>
            <button class="btn btn-success" onclick="setPtamStatus('${p.id}', 'completed')"><i data-lucide="circle-check"></i> Aprovar</button>`,
    });
}

/**
 * Diz se a análise de um trabalho já decidido pode ser reaberta (não, se o certificado já saiu).
 * Rejeitado só reabre se o corretor não estiver em outra turma do curso.
 */
function podeReabrirPtam(p) {
    const m = matriculaById(p.matriculaId);
    if (!m) return { ok: true, motivo: null };
    if (m.status === 'aprovado')
        return { ok: false, motivo: 'O corretor já foi aprovado e recebeu o certificado; a análise não pode ser reaberta.' };
    if (m.status === 'reprovado' && m.motivo === 'ptam-rejeitado'
        && MATRICULAS.some(o => o !== m && o.corretor === m.corretor
            && o.courseId === m.courseId && o.status !== 'reprovado')) {
        return { ok: false, motivo: 'O corretor já está em outra turma deste curso; a análise não pode ser reaberta.' };
    }
    if (m.status === 'reprovado' && m.motivo !== 'ptam-rejeitado')
        return { ok: false, motivo: 'A matrícula deste trabalho já foi encerrada (reprovação na prova, falta ou fim da turma).' };
    return { ok: true, motivo: null };
}

/** Grava a decisão sobre o trabalho, registra no histórico e avisa o corretor. */
/** Rejeitar reprova o aluno: o primeiro clique mostra o aviso, o segundo confirma. */
function askRejectPtam(id, btn) {
    const note = ($('#ptam-note') || {}).value || '';
    const warn = $('#ptam-reject-warn');
    if (!note.trim() || !btn || !warn || btn.dataset.armed) return setPtamStatus(id, 'rejected');
    btn.dataset.armed = '1';
    btn.innerHTML = '<i data-lucide="circle-x"></i> Confirmar rejeição';
    warn.hidden = false;
    icons();
}

function setPtamStatus(id, status) {
    const p = PTAM_QUEUE.find(x => x.id === id);
    if (!p || !PTAM_STATUS[status]) return;
    const noteEl = $('#ptam-note');
    const note = noteEl ? noteEl.value.trim() : p.note;
    if ((status === 'resubmit' || status === 'rejected') && !note) {
        const err = $('#ptam-note-error');
        if (err) err.hidden = false;
        noteEl?.classList.add('is-invalid');
        noteEl?.focus();
        return;
    }
    if (!canOn('ptam.analisar', p.regional))
        return showToast('Você não tem permissão para analisar esta atividade.', 'error');
    // Só se decide o que está em análise; trabalho devolvido espera o reenvio e o decidido só pode ser reaberto
    if (p.status === 'resubmit')
        return showToast('Este trabalho foi devolvido ao corretor. Aguarde o envio do trabalho corrigido para avaliar de novo.', 'warning');
    if ((p.status === 'completed' || p.status === 'rejected') && status !== 'analyzing')
        return showToast('Esta atividade já foi decidida. Para mudar a decisão, reabra a análise.', 'warning');
    if (p.status === 'analyzing' && status === 'analyzing') return;
    const m = matriculaById(p.matriculaId);
    // Matrícula encerrada por outro motivo (prova, falta, fim da turma): não há mais o que decidir
    if (status !== 'analyzing' && m && m.status === 'reprovado' && m.motivo !== 'ptam-rejeitado') {
        return showToast('A matrícula deste trabalho já foi encerrada (reprovação na prova, falta ou fim da turma). O trabalho não precisa mais de análise.', 'warning');
    }
    if (status === 'analyzing') {
        const r = podeReabrirPtam(p);
        if (!r.ok) return showToast(r.motivo, 'warning');
        // Reabrir um trabalho rejeitado devolve a matrícula que a rejeição tinha encerrado
        if (m && m.status === 'reprovado' && m.motivo === 'ptam-rejeitado') reopenMatricula(m);
    }
    p.status = status;
    // Ao reabrir, o comentário anterior sai do campo (continua no histórico)
    p.note = status === 'analyzing' ? '' : note;
    // Histórico da análise: quem, quando e o que decidiu
    p.history.push({
        at: todayStr(), by: currentUser().name,
        text: status === 'analyzing' ? 'Reabriu a análise' : `${PTAM_STATUS[status].label}${note ? `: ${note}` : ''}` });
    closeModal();
    showToast(`Atividade de ${p.corretor}: ${PTAM_STATUS[status].label}.`, status === 'rejected' ? 'warning' : 'success');

    pushNotif('corretor', {
        to: p.corretorEmail, icon: PTAM_STATUS[status].icon,
        title: `Trabalho do curso: ${PTAM_STATUS[status].label}`,
        msg: status === 'analyzing' ? `A análise do trabalho ${p.document} foi reaberta.` : (note || p.document) });
    // Concluído pode aprovar (se a nota da prova já aprovava); Rejeitado encerra a matrícula como reprovada
    if (status === 'completed' || status === 'rejected') checkCompletion(m);
    refresh();
}
