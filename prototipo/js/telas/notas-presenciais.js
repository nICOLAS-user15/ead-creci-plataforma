/*
 * Prova presencial (D-03, L-06): o Administrador Regional agenda a prova de cada turma da sua Regional,
 * lança as notas e corrige quando preciso. A nota aprova ou reprova o aluno na hora (60%).
 * Cada lançamento e correção fica registrado: quem, quando, nota antiga e motivo (RNF-06).
 */
'use strict';

// Turmas dos cursos Exclusivos que o usuário pode administrar
function examTurmas() {
    return COURSES.filter(c => c.type === 'exclusivo' && canOn('prova.notas', c.regional))
        .flatMap(course => (course.turmas || []).map(turma => ({ course, turma, key: `${course.id}:${turma.id}` })));
}

function selectedExamTurma() {
    const list = examTurmas();
    return list.find(x => x.key === STATE.examTurma) || list[0] || null;
}

function selectExamTurma(key) { STATE.examTurma = key; STATE.importPreview = null; renderView(); }

/* Linhas da turma: as matrículas dos corretores inscritos nela (m = a matrícula; id = o código dela) */
function examRows(course, turma) {
    return MATRICULAS.filter(m => m.courseId === course.id && m.turmaId === turma.id).map(m => {
        const c = corretorByEmail(m.corretor) || {};
        return {
            id: m.id, m, name: c.name || m.corretor, creci: `CRECI-${c.regional || course.regional} ${c.creci || ''}`,
            grade: m.exam && m.exam.score != null ? m.exam.score : null, log: (m.exam && m.exam.log) || [],
            situacao: situacaoMatricula(m),
        };
    }).sort((a, b) => a.name.localeCompare(b.name));
}

/* A nota desta matrícula ainda pode mudar?
   Não, se o aluno reprovou por outro motivo (prazo), ou se depois de reprovar aqui já entrou em outra turma do curso. */
function gradeEditable(m) {
    if (m.status !== 'reprovado') return true;
    if (m.motivo !== 'prova-presencial') return false;
    return !MATRICULAS.some(o => o !== m && o.corretor === m.corretor && o.courseId === m.courseId && o.status !== 'reprovado');
}

const EXAM_SITUACAO = {
    andamento:  { label: 'Em andamento', badge: 'badge-primary' },
    habilitado: { label: 'Habilitado para prova', badge: 'badge-gold' },
    'aguardando-ptam': { label: 'Aguardando PTAM', badge: 'badge-warning' },
    aprovado:   { label: 'Aprovado', badge: 'badge-success' },
    reprovado:  { label: 'Reprovado', badge: 'badge-danger' },
};

function viewNotas() {
    const sel = selectedExamTurma();
    const header = pageHeader({
        icon: 'clipboard-check',
        crumb: 'Gestão / Prova presencial',
        title: 'Prova presencial',
        subtitle: `Agende as provas das turmas da CRECI-${esc(STATE.regional)} e lance as notas. Abaixo de 60% reprova na hora; 60% ou mais aprova (com o PTAM aprovado, quando o curso exige).`,
    });
    if (!sel) return header + `<div class="panel">${emptyState('calendar-x', 'Nenhuma turma', 'A sua Regional ainda não tem curso Exclusivo. Crie um em Criar curso.')}</div>`;
    const { course, turma } = sel;
    const rows = examRows(course, turma);
    const exam = turma.exam || { date: '', time: '09:00', place: `Sede CRECI-${course.regional}` };
    const prev = STATE.importPreview && STATE.importPreview.key === sel.key ? STATE.importPreview : null;
    const count = k => rows.filter(r => r.situacao === k).length;

    return `
    ${header}
    <div class="panel mb-4">
        <div class="panel-body">
            <label class="field-label" for="ex-turma">Turma</label>
            <select id="ex-turma" class="select" onchange="selectExamTurma(this.value)">
                ${examTurmas().map(x => `<option value="${esc(x.key)}" ${x.key === sel.key ? 'selected' : ''}>${esc(x.course.title)} · ${esc(x.turma.name)}${x.turma.exam ? '' : ' (prova não agendada)'}</option>`).join('')}
            </select>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form class="panel" onsubmit="saveExamSchedule(event)">
            <div class="panel-head"><span class="panel-head-icon"><i data-lucide="calendar-check"></i></span><div><div class="panel-title">${turma.exam ? 'Prova agendada' : 'Agendar prova'}</div><div class="panel-sub">Vale para todos os alunos da turma</div></div></div>
            <div class="panel-body space-y-3">
                <div><label class="field-label" for="ex-date">Data <em>*</em></label><input id="ex-date" class="input" type="date" value="${esc(exam.date)}"></div>
                <div><label class="field-label" for="ex-time">Horário <em>*</em></label><input id="ex-time" class="input" type="time" value="${esc(exam.time)}"></div>
                <div><label class="field-label" for="ex-place">Local <em>*</em></label><input id="ex-place" class="input" value="${esc(exam.place)}"></div>
                <p class="field-error" id="ex-error" hidden></p>
                <button type="submit" class="btn btn-primary btn-block"><i data-lucide="calendar-check"></i> ${turma.exam ? 'Remarcar prova' : 'Agendar prova'}</button>
            </div>
        </form>

        <div class="panel lg:col-span-2">
            <div class="panel-head">
                <span class="panel-head-icon"><i data-lucide="users"></i></span>
                <div class="flex-1"><div class="panel-title">Alunos e notas</div><div class="panel-sub">${rows.length} aluno(s) · ${count('habilitado')} habilitado(s) sem nota · ${count('aprovado')} aprovado(s) · ${count('reprovado')} reprovado(s)${count('aguardando-ptam') ? ` · ${count('aguardando-ptam')} aguardando PTAM` : ''}</div></div>
                <button class="btn btn-ghost btn-sm" onclick="simulateXlsx()" ${turma.exam ? '' : 'disabled'} title="Lança as notas dos habilitados a partir de uma planilha"><i data-lucide="file-spreadsheet"></i> Importar planilha</button>
            </div>
            ${turma.exam ? '' : `<div class="alert alert-warning m-4"><i data-lucide="calendar-x"></i><div>Agende a prova antes de lançar notas.</div></div>`}
            <div class="table-wrap">
                <table class="table">
                    <thead><tr><th>Aluno</th><th>Situação</th><th>Nota (%)</th><th class="text-right">Ação</th></tr></thead>
                    <tbody id="exam-tbody">${rows.length ? rows.map(r => examRowHtml(r, sel)).join('') : `<tr><td colspan="4">${emptyState('users', 'Turma sem alunos', 'Os inscritos aparecem aqui.')}</td></tr>`}</tbody>
                </table>
            </div>
            <p class="text-xs text-muted px-4 py-3">"Habilitado para prova" = concluiu todas as aulas on-line (L-19). Só habilitados recebem nota.${course.requiresPtam ? ' "Aguardando PTAM" = a nota já aprova, mas o certificado só sai quando o Master aprovar o PTAM.' : ''}</p>
        </div>
    </div>
    ${prev ? importPreviewHtml(prev) : ''}`;
}

function examRowHtml(r, sel) {
    const st = EXAM_SITUACAO[r.situacao];
    const editable = gradeEditable(r.m);
    const corrections = r.log && r.log.length > 1 ? `<div class="text-[11px] text-muted">corrigida ${r.log.length - 1}x · <button class="link-btn" onclick="openGradeLog('${r.id}')">ver registro</button></div>` : '';
    let cell = '—', action = '';
    if (r.grade != null) {
        cell = `<span class="font-mono font-bold">${r.grade}%</span>${corrections}`;
        if (editable) action = `<button class="btn btn-secondary btn-sm" onclick="openGradeCorrection('${r.id}')"><i data-lucide="pencil"></i> Corrigir</button>`;
    } else if (r.situacao === 'habilitado' && sel.turma.exam && editable) {
        cell = `<input id="grade-${r.id}" class="input font-mono" type="number" min="0" max="100" style="width:6rem" aria-label="Nota de ${esc(r.name)}">`;
        action = `<button class="btn btn-primary btn-sm" onclick="launchGrade('${r.id}')"><i data-lucide="check"></i> Lançar</button>`;
    }
    return `
    <tr data-row="${esc(r.id)}">
        <td><div class="font-semibold">${esc(r.name)}</div><div class="text-[11px] text-muted font-mono">${esc(r.creci)}</div></td>
        <td><span class="badge ${st.badge}">${st.label}</span></td>
        <td>${cell}</td>
        <td class="text-right">${action}</td>
    </tr>`;
}

/* Agendar ou remarcar a prova da turma */
function saveExamSchedule(event) {
    if (event) event.preventDefault();
    const sel = selectedExamTurma();
    if (!sel || !canOn('prova.agendar', sel.course.regional)) return showToast('Você não tem permissão para agendar provas desta Regional.', 'error');
    const exam = { date: $('#ex-date').value, time: $('#ex-time').value, place: ($('#ex-place').value || '').trim() };
    const errors = Regras.validarAgendamentoProva({ data: exam.date, hora: exam.time, local: exam.place }, sel.turma.classFrom);
    if (errors.length) {
        const el = $('#ex-error');
        if (el) { el.textContent = errors.join(' '); el.hidden = false; }
        return showToast(errors[0], 'error');
    }
    const rescheduled = !!sel.turma.exam;
    sel.turma.exam = exam;
    // cada aluno em andamento na turma recebe o aviso
    examRows(sel.course, sel.turma).filter(r => r.m.status === 'andamento').forEach(r => {
        pushNotif('corretor', { to: r.m.corretor, icon: 'calendar-check', title: rescheduled ? 'Prova presencial remarcada' : 'Prova presencial agendada', msg: `${sel.course.title}: ${fmtExam(exam)}, ${exam.place}.` });
    });
    showToast(`Prova ${rescheduled ? 'remarcada' : 'agendada'}: ${fmtExam(exam)}. Os alunos da turma foram avisados.`, 'success');
    refresh();
}

/* Lançar a primeira nota de um aluno habilitado */
function launchGrade(rowId, value) {
    const sel = selectedExamTurma();
    if (!sel || !canOn('prova.notas', sel.course.regional)) return showToast('Você não tem permissão para lançar notas desta Regional.', 'error');
    const row = examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row) return;
    if (!sel.turma.exam) return showToast('Agende a prova antes de lançar notas.', 'warning');
    if (row.situacao !== 'habilitado' || row.grade != null) return showToast('Só aluno habilitado e ainda sem nota recebe lançamento.', 'warning');
    const raw = value ?? ($(`#grade-${rowId}`) || {}).value;
    if (!Regras.notaValida(raw)) return showToast('Informe uma nota de 0 a 100.', 'error');
    setGrade(sel, row, Number(raw), '');
    showToast(`${row.name}: nota ${Number(raw)}%, ${EXAM_SITUACAO[situacaoMatricula(row.m)].label.toLowerCase()}.`, row.m.status === 'reprovado' ? 'info' : 'success');
    refresh();
}

/* Grava a nota na matrícula e decide o resultado pelas mesmas regras para qualquer aluno (checkCompletion). */
function setGrade(sel, row, grade, reason) {
    const m = row.m;
    const first = !m.exam || m.exam.score == null;
    m.exam = m.exam || { score: null, log: [] };
    m.exam.score = grade;
    m.exam.log.push({ grade, by: currentUser().name, at: todayStr(), reason });
    pushNotif('corretor', { to: m.corretor, icon: 'clipboard-check', title: first ? 'Nota da prova lançada' : 'Nota da prova corrigida', msg: `${sel.course.title}: ${grade}%.` });
    // Já aprovado (certificado emitido): só o registro da nota muda
    if (m.status === 'aprovado') { m.pct = grade; return; }
    // Reprovado pela prova e a nota foi corrigida: a matrícula volta a valer (com o PTAM dela) e o resultado é refeito
    if (m.status === 'reprovado') reopenMatricula(m);
    checkCompletion(m);
}

/* Corrigir nota: exige motivo e fica registrada */
function openGradeCorrection(rowId) {
    const sel = selectedExamTurma();
    const row = sel && examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row) return;
    openModal({
        title: 'Corrigir nota',
        icon: 'pencil',
        body: `<p class="text-sm mb-3"><b>${esc(row.name)}</b> · nota atual <b>${row.grade}%</b> (${EXAM_SITUACAO[row.situacao].label.toLowerCase()}).</p>
               <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                   <div><label class="field-label" for="fix-grade">Nova nota (%) <em>*</em></label><input id="fix-grade" class="input font-mono" type="number" min="0" max="100"></div>
                   <div class="sm:col-span-2"><label class="field-label" for="fix-reason">Motivo <em>*</em></label><input id="fix-reason" class="input" placeholder="Ex.: erro de digitação na planilha"></div>
               </div>
               <p class="field-hint mt-2">A nota antiga, a nova, quem corrigiu e o motivo ficam registrados.</p>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" onclick="correctGrade('${row.id}', $('#fix-grade').value, $('#fix-reason').value)"><i data-lucide="check"></i> Salvar correção</button>`,
    });
}

function correctGrade(rowId, value, reason) {
    const sel = selectedExamTurma();
    if (!sel || !canOn('prova.notas', sel.course.regional)) return showToast('Você não tem permissão para corrigir notas desta Regional.', 'error');
    const row = examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row || row.grade == null) return;
    if (!gradeEditable(row.m)) return showToast('O aluno já está em outra turma deste curso. A nota desta turma não pode mais ser alterada.', 'warning');
    // só quem já foi aprovado (certificado emitido) tem a nota protegida contra cair abaixo de 60%
    const check = Regras.podeCorrigirNota(row.m.status === 'aprovado' ? row.grade : null, value);
    if (!check.ok) {
        return check.motivo === 'certificado-emitido'
            ? showToast('O aluno já foi aprovado e recebeu o certificado. A nota não pode ficar abaixo de 60%.', 'warning')
            : showToast('Informe uma nota de 0 a 100.', 'error');
    }
    if (!String(reason || '').trim()) return showToast('Informe o motivo da correção.', 'error');
    setGrade(sel, row, Number(value), String(reason).trim());
    closeModal();
    showToast(`Nota de ${row.name} corrigida: ${row.grade}% → ${Number(value)}%.`, 'success');
    refresh();
}

function openGradeLog(rowId) {
    const sel = selectedExamTurma();
    const row = sel && examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row) return;
    openModal({
        title: `Registro de notas: ${row.name}`,
        icon: 'history',
        body: `<div class="table-wrap"><table class="table">
            <thead><tr><th>Data</th><th>Nota</th><th>Por</th><th>Motivo</th></tr></thead>
            <tbody>${row.log.map((e, i) => `<tr><td class="font-mono text-xs">${esc(e.at)}</td><td class="font-mono">${i ? `${row.log[i - 1].grade}% → ` : ''}<b>${e.grade}%</b></td><td class="text-sm">${esc(e.by)}</td><td class="text-sm">${esc(e.reason || (i ? '—' : 'Lançamento'))}</td></tr>`).join('')}</tbody>
        </table></div>`,
        footer: `<button class="btn btn-secondary" onclick="closeModal()">Fechar</button>`,
    });
}

/* Importar planilha (RF-24): no protótipo, a leitura é simulada e preenche os habilitados ainda sem nota da turma escolhida */
function simulateXlsx() {
    const sel = selectedExamTurma();
    if (!sel || !sel.turma.exam) return showToast('Agende a prova antes de importar notas.', 'warning');
    const sample = [85, 55, 72, 91, 64];
    const rows = examRows(sel.course, sel.turma).filter(r => r.situacao === 'habilitado' && r.grade == null)
        .map((r, i) => ({ id: r.id, name: r.name, creci: r.creci, regional: sel.course.regional, turma: sel.turma.name, score: sample[i % sample.length] }));
    STATE.importPreview = { file: 'notas_presenciais_exemplo.xlsx', key: sel.key, rows };
    showToast(rows.length ? `Planilha lida: ${rows.length} nota(s) para conferir.` : 'A planilha não tem notas novas para esta turma.', 'info');
    refresh();
}

function importPreviewHtml(prev) {
    // o resultado previsto considera o PTAM: com 60% ou mais e PTAM ainda não aprovado, o aluno fica aguardando
    const sel = selectedExamTurma();
    const outcome = r => {
        if (!Regras.aprovadoExclusivo(r.score)) return { label: 'Reprovado', badge: 'badge-danger' };
        const ptam = ptamOf(matriculaById(r.id));
        return sel.course.requiresPtam && !(ptam && ptam.status === 'completed') ? EXAM_SITUACAO['aguardando-ptam'] : EXAM_SITUACAO.aprovado;
    };
    return `
    <div class="panel mt-4">
        <div class="panel-head"><span class="panel-head-icon"><i data-lucide="table"></i></span><div><div class="panel-title">Conferir importação</div><div class="panel-sub">${esc(prev.file)} · ${prev.rows.length} linha(s)</div></div></div>
        ${prev.rows.length ? `
        <div class="table-wrap"><table class="table">
            <thead><tr><th>Aluno</th><th>Nota (%)</th><th>Resultado</th></tr></thead>
            <tbody>${prev.rows.map(r => `<tr><td><div class="font-semibold">${esc(r.name)}</div><div class="text-[11px] text-muted font-mono">${esc(r.creci)}</div></td><td class="font-mono font-bold">${r.score}%</td><td><span class="badge ${outcome(r).badge}">${outcome(r).label}</span></td></tr>`).join('')}</tbody>
        </table></div>` : emptyState('table', 'Nada para importar', 'Todos os habilitados desta turma já têm nota.')}
        <div class="flex justify-end gap-2 p-4 border-t border-line">
            <button class="btn btn-ghost" onclick="STATE.importPreview = null; refresh()">Descartar</button>
            <button class="btn btn-primary" onclick="confirmImport()" ${prev.rows.length ? '' : 'disabled'}><i data-lucide="check"></i> Confirmar importação</button>
        </div>
    </div>`;
}

function confirmImport() {
    const prev = STATE.importPreview;
    const sel = selectedExamTurma();
    if (!prev || !sel || prev.key !== sel.key) return;
    if (!prev.rows.every(r => canOn('prova.notas', r.regional))) return showToast('Há notas de outra Regional na planilha.', 'error');
    prev.rows.forEach(r => {
        const row = examRows(sel.course, sel.turma).find(x => x.id === r.id);
        if (row && row.grade == null) setGrade(sel, row, r.score, 'Importação de planilha');
    });
    STATE.importPreview = null;
    showToast(`${prev.rows.length} nota(s) importada(s).`, 'success');
    refresh();
}
