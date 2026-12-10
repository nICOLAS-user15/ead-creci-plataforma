/*
 * Prova presencial (D-03, L-06): o Administrador Regional agenda a prova de cada turma da sua Regional,
 * lança as notas e corrige quando preciso. A nota aprova ou reprova o aluno na hora (60%).
 * Cada lançamento e correção fica registrado: quem, quando, nota antiga e motivo (RNF-06).
 * Falta na prova (L-25): a presença é conferida no local; aqui o Regional marca o aluno como ausente.
 * Sem justificativa, reprova na turma; com justificativa, a prova é remarcada só para ele, uma vez.
 * A nota e a falta só são registradas a partir do dia da prova. A remarcação com justificativa pode ser
 * feita antes (é como a Regional atende o pedido "Remarcar a prova" do corretor).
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

// Prova que vale para a matrícula: a data própria (remarcada) ou a da turma
function examOf(m, turma) { return provaRemarcada(m) || turma.exam || null; }

/* Este aluno pode receber nota agora? Habilitado até o dia da prova, sem nota, com a prova dele já realizada.
   É a mesma conferência no lançamento, na planilha e na confirmação da importação. */
function canReceiveGrade(row, sel) {
    return row.situacao === 'habilitado' && row.grade == null && gradeEditable(row.m) && examHappened(examOf(row.m, sel.turma)) && readyByExam(row.m, examOf(row.m, sel.turma));
}

const EXAM_SITUACAO = {
    andamento:  { label: 'Em andamento', badge: 'badge-primary' },
    habilitado: { label: 'Habilitado para prova', badge: 'badge-gold' },
    'aguardando-ptam': { label: 'Aguardando trabalho', badge: 'badge-warning' },
    aprovado:   { label: 'Aprovado', badge: 'badge-success' },
    reprovado:  { label: 'Reprovado', badge: 'badge-danger' },
};

function viewNotas() {
    const sel = selectedExamTurma();
    const header = pageHeader({
        icon: 'clipboard-check',
        crumb: 'Gestão / Prova presencial',
        title: 'Prova presencial',
        subtitle: `Agende as provas das turmas da CRECI-${esc(STATE.regional)} e lance as notas. Abaixo de 60% reprova na hora; 60% ou mais aprova (com o trabalho em PDF aprovado, quando o curso exige). Quem falta é marcado como ausente.`,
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
                <div class="flex-1"><div class="panel-title">Alunos e notas</div><div class="panel-sub">${rows.length} aluno(s) · ${count('habilitado')} habilitado(s) sem nota · ${count('aprovado')} aprovado(s) · ${count('reprovado')} reprovado(s)${count('aguardando-ptam') ? ` · ${count('aguardando-ptam')} aguardando trabalho` : ''}</div></div>
                <button class="btn btn-ghost btn-sm" onclick="simulateXlsx()" ${examHappened(turma.exam) ? '' : 'disabled'} title="Lança as notas dos habilitados a partir de uma planilha"><i data-lucide="file-spreadsheet"></i> Importar planilha</button>
            </div>
            ${turma.exam ? '' : `<div class="alert alert-warning m-4"><i data-lucide="calendar-x"></i><div>Agende a prova antes de lançar notas.</div></div>`}
            ${turma.exam && !examHappened(turma.exam) ? `<div class="alert alert-info m-4" id="exam-future"><i data-lucide="calendar-clock"></i><div>A prova desta turma será em <b>${esc(fmtExam(turma.exam))}</b>. As notas e as faltas são registradas a partir desse dia. Antes disso, é possível remarcar a prova de um aluno que justificou que não poderá comparecer.</div></div>` : ''}
            ${turmaEnded(turma) ? `<div class="alert alert-info m-4"><i data-lucide="flag"></i><div>Esta turma terminou em <b>${esc(isoToBr(turma.classTo))}</b>. Quem não concluiu as aulas on-line até essa data foi reprovado na turma e pode se inscrever em outra.</div></div>` : ''}
            <div class="table-wrap">
                <table class="table">
                    <thead><tr><th>Aluno</th><th>Situação</th><th>Nota (%)</th><th class="text-right">Ação</th></tr></thead>
                    <tbody id="exam-tbody">${rows.length ? rows.map(r => examRowHtml(r, sel)).join('') : `<tr><td colspan="4">${emptyState('users', 'Turma sem alunos', 'Os inscritos aparecem aqui.')}</td></tr>`}</tbody>
                </table>
            </div>
            <p class="text-xs text-muted px-4 py-3">"Habilitado para prova" = concluiu todas as aulas on-line (L-19). Só habilitados recebem nota, a partir do dia da prova. "Ausente" = não compareceu: sem justificativa, reprova na turma; com justificativa, a prova é remarcada uma vez.${course.requiresPtam ? ' "Aguardando trabalho" = a nota já aprova, mas o certificado só sai quando o Master aprovar o trabalho em PDF do curso.' : ''}</p>
        </div>
    </div>
    ${prev ? importPreviewHtml(prev) : ''}`;
}

function examRowHtml(r, sel) {
    const st = EXAM_SITUACAO[r.situacao];
    const editable = gradeEditable(r.m);
    const corrections = r.log && r.log.length > 1 ? `<div class="text-[11px] text-muted">corrigida ${r.log.length - 1}x · <button class="link-btn" onclick="openGradeLog('${r.id}')">ver registro</button></div>` : '';
    const aus = r.m.ausencia;
    const ausLog = aus && aus.log.length ? ` · <button class="link-btn" onclick="openAbsenceLog('${r.id}')">ver registro</button>` : '';
    const own = provaRemarcada(r.m);
    let cell = '—', action = '';
    if (isAbsent(r.m)) {
        cell = `<span class="font-semibold">Ausente</span><div class="text-[11px] text-muted">não compareceu${ausLog}</div>`;
        if (absenceReopenable(r.m)) action = `<button class="btn btn-secondary btn-sm" onclick="openAbsence('${r.id}')" title="A falta foi justificada depois"><i data-lucide="calendar-clock"></i> Remarcar prova</button>`;
    } else if (r.grade != null) {
        cell = `<span class="font-mono font-bold">${r.grade}%</span>${corrections}${ausLog ? `<div class="text-[11px] text-muted">fez a prova remarcada${ausLog}</div>` : ''}`;
        if (editable) action = `<button class="btn btn-secondary btn-sm" onclick="openGradeCorrection('${r.id}')"><i data-lucide="pencil"></i> Corrigir</button>`;
    } else if (canReceiveGrade(r, sel)) {
        cell = `<input id="grade-${r.id}" class="input font-mono" type="number" min="0" max="100" step="1" style="width:6rem" aria-label="Nota de ${esc(r.name)}">${own ? `<div class="text-[11px] text-muted">prova remarcada: ${esc(fmtExam(own))}${ausLog}</div>` : ''}`;
        action = `<button class="btn btn-primary btn-sm" onclick="launchGrade('${r.id}')"><i data-lucide="check"></i> Lançar</button>
                  <button class="btn btn-ghost btn-sm" onclick="openAbsence('${r.id}')" title="O aluno não compareceu à prova"><i data-lucide="user-x"></i> Ausente</button>`;
    } else if (r.m.status === 'andamento' && sel.turma.exam) {
        // prova ainda por acontecer (ou aluno que ainda não concluiu as aulas): só é possível remarcar, com justificativa, uma vez
        if (own) cell = `<div class="text-[11px] text-muted">prova remarcada: ${esc(fmtExam(own))}${ausLog}</div>`;
        else if (r.situacao === 'habilitado') cell = `<div class="text-[11px] text-muted">${examHappened(sel.turma.exam) ? 'concluiu as aulas depois da prova da turma: precisa de nova data' : `prova em ${esc(fmtExam(sel.turma.exam))}`}</div>`;
        if (Regras.podeRemarcarProvaPorFalta((aus || {}).remarcacoes)) action = `<button class="btn btn-ghost btn-sm" onclick="openAbsence('${r.id}')" title="O aluno justificou que não poderá comparecer na data marcada"><i data-lucide="calendar-clock"></i> Remarcar</button>`;
    }
    return `
    <tr data-row="${esc(r.id)}">
        <td><div class="font-semibold">${esc(r.name)}</div><div class="text-[11px] text-muted font-mono">${esc(r.creci)}</div></td>
        <td><span class="badge ${st.badge}">${st.label}</span></td>
        <td>${cell}</td>
        <td class="text-right whitespace-nowrap">${action}</td>
    </tr>`;
}

/*
 * Falta na prova presencial (L-25). A presença é conferida no local, pela Regional (documento e lista de presença).
 * Aqui o Regional registra quem não compareceu:
 *   - sem justificativa: reprovado na turma, como quem tira menos de 60% (pode se inscrever em outra turma);
 *   - com justificativa: a prova é remarcada só para esse aluno, uma única vez (m.ausencia.prova).
 * Se a justificativa chegar depois, o Regional ainda pode remarcar, enquanto o aluno não entrou em outra turma.
 */
function isAbsent(m) { return m.status === 'reprovado' && m.motivo === 'ausente-prova'; }

function absenceReopenable(m) {
    return isAbsent(m) && Regras.podeRemarcarProvaPorFalta((m.ausencia || {}).remarcacoes)
        && !MATRICULAS.some(o => o !== m && o.corretor === m.corretor && o.courseId === m.courseId && o.status !== 'reprovado');
}

function openAbsence(rowId) {
    const sel = selectedExamTurma();
    const row = sel && examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row || !sel.turma.exam) return;
    const already = isAbsent(row.m); // ausência já registrada: só resta remarcar
    const canRebook = Regras.podeRemarcarProvaPorFalta((row.m.ausencia || {}).remarcacoes);
    const base = examOf(row.m, sel.turma);
    // Antes da prova (ou para quem ainda não concluiu as aulas) não há falta a registrar: só a remarcação com justificativa
    const onlyRebook = already || !canReceiveGrade(row, sel);
    openModal({
        title: already ? 'Remarcar prova (falta justificada)' : onlyRebook ? 'Remarcar prova (pedido justificado)' : 'Registrar ausência na prova',
        icon: onlyRebook ? 'calendar-clock' : 'user-x',
        body: `
        <p class="text-sm mb-3"><b>${esc(row.name)}</b> ${already ? 'foi marcado como ausente. A presença é conferida no local, com documento e lista de presença.'
            : onlyRebook && examHappened(base) ? `não fez a prova de ${esc(fmtExam(base))}: ainda não tinha concluído as aulas on-line nessa data. A nova data vale só para este aluno, e a prova só pode ser remarcada <b>uma vez</b>.`
            : onlyRebook ? `tem prova marcada para ${esc(fmtExam(base))} e justificou que não poderá comparecer. A nova data vale só para este aluno, e a prova só pode ser remarcada <b>uma vez</b>.`
            : `não compareceu à prova de ${esc(fmtExam(base))}. A presença é conferida no local, com documento e lista de presença.`}</p>
        ${onlyRebook ? '' : `
        <div class="space-y-2 mb-3">
            <label class="slot"><input type="radio" name="abs-opcao" value="reprovar" checked onchange="toggleAbsenceFields()">
                <span class="flex-1"><b>Falta sem justificativa</b><span class="block text-xs text-muted">O aluno é reprovado nesta turma e pode se inscrever em outra turma do curso.</span></span></label>
            <label class="slot"><input type="radio" name="abs-opcao" value="remarcar" ${canRebook ? '' : 'disabled'} onchange="toggleAbsenceFields()">
                <span class="flex-1"><b>Falta justificada: remarcar a prova</b><span class="block text-xs text-muted">${canRebook ? 'A Regional marca uma nova data só para este aluno. Vale uma vez.' : 'Este aluno já teve a prova remarcada por falta. Uma nova falta reprova na turma.'}</span></span></label>
        </div>`}
        <div id="abs-fields" class="space-y-3" ${onlyRebook ? '' : 'hidden'}>
            <div><label class="field-label" for="abs-reason">Justificativa <em>*</em></label><input id="abs-reason" class="input" placeholder="Ex.: atestado médico apresentado à Regional"></div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><label class="field-label" for="abs-date">Nova data <em>*</em></label><input id="abs-date" class="input" type="date"></div>
                <div><label class="field-label" for="abs-time">Horário <em>*</em></label><input id="abs-time" class="input" type="time" value="${esc(base.time)}"></div>
                <div><label class="field-label" for="abs-place">Local <em>*</em></label><input id="abs-place" class="input" value="${esc(base.place)}"></div>
            </div>
        </div>
        <p class="field-error mt-2" id="abs-error" hidden></p>
        <p class="field-hint mt-2">Fica registrado quem marcou, quando e a justificativa. O aluno é avisado.</p>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" onclick="submitAbsence('${row.id}')"><i data-lucide="check"></i> Confirmar</button>`,
    });
}

function toggleAbsenceFields() {
    const fields = $('#abs-fields'), chosen = $('input[name="abs-opcao"]:checked');
    if (fields) fields.hidden = !chosen || chosen.value !== 'remarcar';
}

function submitAbsence(rowId) {
    const chosen = $('input[name="abs-opcao"]:checked');
    const val = id => ($(id) || {}).value || '';
    registerAbsence(rowId, chosen ? chosen.value : 'remarcar', { reason: val('#abs-reason'), date: val('#abs-date'), time: val('#abs-time'), place: val('#abs-place') });
}

/* Registra a ausência. opcao = 'reprovar' (sem justificativa) ou 'remarcar' (com justificativa e nova data). */
function registerAbsence(rowId, opcao, d = {}) {
    const deny = (msg, tone = 'warning') => {
        const el = $('#abs-error');
        if (el) { el.textContent = msg; el.hidden = false; }
        showToast(msg, tone);
        return false;
    };
    const sel = selectedExamTurma();
    if (!sel || !canOn('prova.notas', sel.course.regional)) return deny('Você não tem permissão para registrar ausência nesta Regional.', 'error');
    const row = examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row) return false;
    if (!sel.turma.exam) return deny('Agende a prova antes de registrar ausência.');
    const m = row.m;
    const already = isAbsent(m);
    if (already && opcao !== 'remarcar') return deny('A ausência deste aluno já foi registrada.');
    if (already && !absenceReopenable(m)) return deny('A prova deste aluno não pode mais ser remarcada: ele já teve uma remarcação ou já está em outra turma do curso.');
    if (!already && (m.status !== 'andamento' || row.grade != null)) return deny('Este aluno já tem resultado nesta turma.');
    if (!already && opcao === 'reprovar' && row.situacao !== 'habilitado') return deny('Só aluno habilitado e ainda sem nota pode ser marcado como ausente.');

    const base = examOf(m, sel.turma);
    if (!already && opcao === 'reprovar' && examHappened(base) && !readyByExam(m, base)) return deny('Este aluno concluiu as aulas on-line depois da prova e não a fez: não há falta a registrar. Marque uma nova data de prova para ele.');
    const antes = !already && !examHappened(base); // remarcação pedida antes da prova: não houve falta
    const semProva = !already && !antes && !canReceiveGrade(row, sel); // a prova passou, mas o aluno não podia fazê-la: também não é falta
    const reason = String(d.reason || '').trim();
    const erros = Regras.validarAusencia({
        opcao, justificativa: reason, data: d.date, hora: d.time, local: d.place,
        remarcacoes: (m.ausencia || {}).remarcacoes, dataProva: already ? null : base.date, hoje: isoOfDay(SIM.day),
        limite: row.situacao === 'habilitado' || already ? null : sel.turma.classTo,
    }, sel.turma.classFrom);
    if (erros.length) return deny(erros.join(' '), 'error');

    m.ausencia = m.ausencia || { remarcacoes: 0, prova: null, log: [] };
    const entry = text => m.ausencia.log.push({ at: todayStr(), by: currentUser().name, text });
    if (opcao === 'reprovar') {
        entry(`Ausente na prova de ${fmtExam(base)}, sem justificativa: reprovado na turma`);
        m.ausencia.prova = null;
        failCourse(m, 'ausente-prova', null);
        closeModal();
        showToast(`${row.name}: ausência registrada. Reprovado nesta turma; pode se inscrever em outra.`, 'info');
    } else {
        if (already) reopenMatricula(m);
        const prova = { date: d.date, time: d.time, place: String(d.place).trim() };
        m.ausencia.prova = prova;
        m.ausencia.remarcacoes += 1;
        entry(semProva ? `Nova data de prova para quem não fez a prova de ${fmtExam(base)} (${reason}): ${fmtExam(prova)}, ${prova.place}`
            : antes ? `Pedido justificado antes da prova (${reason}): prova de ${fmtExam(base)} remarcada para ${fmtExam(prova)}, ${prova.place}`
            : `Falta justificada (${reason}): prova remarcada para ${fmtExam(prova)}, ${prova.place}`);
        pushNotif('corretor', { to: m.corretor, icon: 'calendar-clock', title: 'Prova presencial remarcada', msg: `${sel.course.title}: ${antes || semProva ? 'a sua prova foi remarcada' : 'a sua falta foi justificada'}. Nova data: ${fmtExam(prova)}, ${prova.place}. ${antes || semProva ? 'A prova só é remarcada uma vez: faltar na nova data reprova na turma.' : 'Uma nova falta reprova na turma.'}` });
        closeModal();
        showToast(`${row.name}: ${antes || semProva ? 'pedido justificado' : 'falta justificada'}. Prova remarcada para ${fmtExam(prova)}; o aluno foi avisado.`, 'success');
    }
    refresh();
    return true;
}

function openAbsenceLog(rowId) {
    const sel = selectedExamTurma();
    const row = sel && examRows(sel.course, sel.turma).find(r => r.id === rowId);
    if (!row || !row.m.ausencia) return;
    openModal({
        title: `Registro de ausência: ${row.name}`,
        icon: 'history',
        body: `<div class="table-wrap"><table class="table">
            <thead><tr><th>Data</th><th>Por</th><th>O que foi registrado</th></tr></thead>
            <tbody>${row.m.ausencia.log.map(e => `<tr><td class="font-mono text-xs">${esc(e.at)}</td><td class="text-sm">${esc(e.by)}</td><td class="text-sm">${esc(e.text)}</td></tr>`).join('')}</tbody>
        </table></div>`,
        footer: `<button class="btn btn-secondary" onclick="closeModal()">Fechar</button>`,
    });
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
    const exam = examOf(row.m, sel.turma);
    if (!examHappened(exam)) return showToast(`A prova de ${row.name} é em ${fmtExam(exam)}. A nota só pode ser lançada a partir desse dia.`, 'warning');
    if (!gradeEditable(row.m)) return showToast('A nota deste aluno não pode mais ser alterada nesta turma.', 'warning');
    if (!readyByExam(row.m, exam)) return showToast(`${row.name} concluiu as aulas on-line depois da prova de ${fmtExam(exam)} e não a fez. Marque uma nova data de prova para ele (botão Remarcar).`, 'warning');
    const raw = value ?? ($(`#grade-${rowId}`) || {}).value;
    if (!Regras.notaValida(raw)) return showToast('Informe a nota em número inteiro, de 0 a 100.', 'error');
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
            : showToast('Informe a nota em número inteiro, de 0 a 100.', 'error');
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
    if (!examHappened(sel.turma.exam)) return showToast(`A prova desta turma é em ${fmtExam(sel.turma.exam)}. As notas só podem ser importadas a partir desse dia.`, 'warning');
    const sample = [85, 55, 72, 91, 64];
    const rows = examRows(sel.course, sel.turma).filter(r => canReceiveGrade(r, sel))
        .map((r, i) => ({ id: r.id, name: r.name, creci: r.creci, regional: sel.course.regional, turma: sel.turma.name, score: sample[i % sample.length] }));
    STATE.importPreview = { file: 'notas_presenciais_exemplo.xlsx', key: sel.key, rows };
    showToast(rows.length ? `Planilha lida: ${rows.length} nota(s) para conferir.` : 'A planilha não tem notas novas para esta turma.', 'info');
    refresh();
}

// Linhas da planilha que ainda podem virar nota. A conferência (planilha lida, ainda não gravada) pode ficar na tela
// enquanto o Regional lança uma nota à mão ou marca alguém como ausente: essas linhas saem da importação.
function importRowsValidas(prev, sel) {
    const atuais = examRows(sel.course, sel.turma);
    return prev.rows.filter(r => { const row = atuais.find(x => x.id === r.id); return row && canReceiveGrade(row, sel); });
}

function importPreviewHtml(prev) {
    // o resultado previsto considera o PTAM: com 60% ou mais e PTAM ainda não aprovado, o aluno fica aguardando
    const sel = selectedExamTurma();
    const fora = prev.rows.length - importRowsValidas(prev, sel).length;
    prev = { ...prev, rows: importRowsValidas(prev, sel) };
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
        ${fora ? `<p class="text-xs text-muted px-4 py-3" id="import-fora">${fora} linha(s) da planilha ficaram de fora: o aluno já recebeu nota ou foi marcado como ausente depois que a planilha foi lida.</p>` : ''}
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
    // Confere de novo cada linha na hora de gravar: quem recebeu nota ou foi marcado como ausente
    // depois da leitura da planilha não é alterado (antes, a importação "ressuscitava" o ausente e o aprovava).
    const validas = importRowsValidas(prev, sel).filter(r => Regras.notaValida(r.score));
    validas.forEach(r => setGrade(sel, examRows(sel.course, sel.turma).find(x => x.id === r.id), r.score, 'Importação de planilha'));
    STATE.importPreview = null;
    const fora = prev.rows.length - validas.length;
    showToast(`${validas.length} nota(s) importada(s).${fora ? ` ${fora} linha(s) ficaram de fora (aluno já com nota ou ausente).` : ''}`, validas.length ? 'success' : 'info');
    refresh();
}
