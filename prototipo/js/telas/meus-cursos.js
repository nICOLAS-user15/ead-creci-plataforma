/*
 * Tela "Meus Cursos" do corretor: resumo, avisos, cursos em andamento e concluídos.
 */
'use strict';

function viewMeusCursos() {
    const user = currentUser();
    const enrolled = matriculasAtivas().map(m => courseById(m.courseId)).filter(Boolean);
    const myCerts = myCertificates();
    const hours = myCerts.reduce((s, c) => s + c.hours, 0);
    const availableToday = enrolled
        // a prova sem data aparece como disponível, mas não há nada a fazer nela
        .reduce((n, c) => n + c.lessons.filter((l, i) => l.type !== 'presencial' && lessonState(c, i).key === 'available').length, 0);

    // Avisos do bloco "Precisa de atenção"
    const alerts = [];
    enrolled.forEach(c => {
        const p = studentPtam(c.id);
        if (p && p.status === 'resubmit') alerts.push({
            tone: 'warning', icon: 'rotate-ccw',
            html: `<b>${esc(c.title)}:</b> seu trabalho do curso precisa ser reapresentado. ${p.note ? `Motivo: “${esc(p.note)}”` : ''}`,
            action: `openClassroom('${c.id}')`, label: 'Corrigir trabalho' });
        const schedule = turmaExam(c);
        const m = matriculaAtiva(c.id);
        const exam = m.exam;
        // Prova aprovada: o certificado só depende do trabalho do curso
        if (c.requiresPtam && exam && exam.score != null && Regras.aprovadoExclusivo(exam.score)) {
            if (!p) alerts.push({
                tone: 'warning', icon: 'file-up',
                html: `<b>${esc(c.title)}:</b> você tirou ${exam.score}% na prova presencial. Falta enviar o trabalho do curso (PDF) para receber o certificado.`,
                action: `openClassroom('${c.id}')`, label: 'Enviar trabalho' });
            else if (p.status === 'analyzing') alerts.push({
                tone: 'info', icon: 'hourglass',
                html: `<b>${esc(c.title)}:</b> você tirou ${exam.score}% na prova presencial. O trabalho do curso está em análise; o certificado sai quando ele for aprovado.` });
        }
        const graded = exam && exam.score != null;
        const habilitado = situacaoMatricula(m) === 'habilitado';
        const turma = studentTurma(c);
        if (schedule && !graded && !examHappened(schedule)) {
            alerts.push({
                tone: 'info', icon: 'calendar-check',
                html: `<b>${esc(c.title)}:</b> prova presencial ${provaRemarcada(m) ? 'remarcada para' : 'em'} ${esc(fmtExam(schedule))}, ${esc(schedule.place)}.`,
                action: `openExamCalendar('${c.id}')`, label: 'Adicionar à agenda' });
        } else if (schedule && !graded && habilitado && readyByExam(m, schedule)) {
            // Prova já feita: em vez da agenda, avisa que a nota ainda não saiu
            alerts.push({
                tone: 'info', icon: 'hourglass',
                html: `<b>${esc(c.title)}:</b> a prova presencial foi em ${esc(fmtExam(schedule))}. A Regional ainda não lançou a sua nota.` });
        } else if (schedule && !graded) {
            // A prova da turma passou antes de o aluno concluir as aulas on-line
            alerts.push({ tone: 'warning', icon: 'triangle-alert', html: habilitado
                ? `<b>${esc(c.title)}:</b> a prova da sua turma foi em ${esc(fmtExam(schedule))}, antes de você concluir as aulas on-line. Peça à Regional uma nova data de prova.`
                : `<b>${esc(c.title)}:</b> a prova da sua turma foi em ${esc(fmtExam(schedule))} e você ainda não concluiu as aulas on-line. Conclua as aulas${turma && turma.classTo ? ` até ${isoToBr(turma.classTo)}, fim da turma,` : ''} e peça à Regional uma nova data de prova.`,
                action: "switchView('meus-pedidos')", label: 'Abrir Meus Pedidos' });
        }
        // Curso Padrão: avisa quando o prazo de participação está perto do fim
        if (c.type === 'padrao') {
            const faltam = courseDeadlineDay(c, m) - SIM.day;
            if (faltam <= Regras.AVISO_PRAZO_DIAS) alerts.push({
                tone: 'warning', icon: 'hourglass',
                html: `<b>${esc(c.title)}:</b> o prazo do curso termina em ${fmtDay(courseDeadlineDay(c, m))} (${faltam > 0 ? `faltam ${faltam} dia${faltam === 1 ? '' : 's'}` : 'hoje é o último dia'}). Depois disso, o sistema decide pelo aproveitamento (mínimo de 60%).`,
                action: `continueCourse('${c.id}')`, label: 'Continuar' });
        }
    });

    const firstName = user.name.split(' ')[0];

    return `
    ${pageHeader({
        icon: 'book-open-check',
        crumb: 'Aprendizagem / Meus Cursos',
        title: 'Meus Cursos',
        subtitle: `Olá, ${esc(firstName)}. Acompanhe os cursos em andamento e os finalizados com aprovação.`,
        actions: simDayControl(),
    })}

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        ${kpi({ label: 'Em andamento', value: enrolled.length, icon: 'book-open', tone: 'primary' })}
        ${kpi({ label: 'Aulas disponíveis', value: availableToday, icon: 'play-circle', tone: 'warning', hint: 'Liberadas e ainda não feitas' })}
        ${kpi({ label: 'Concluídos', value: myCerts.length, icon: 'circle-check', tone: 'success' })}
        ${kpi({ label: 'Horas certificadas', value: `${hours}h`, icon: 'clock', tone: 'gold' })}
    </div>

    ${alerts.length ? `
    <div class="section-title">Precisa de atenção</div>
    <div class="space-y-2">
        ${alerts.map(a => `
        <div class="alert alert-${a.tone} flex-wrap">
            <i data-lucide="${a.icon}"></i>
            <div class="flex-1 min-w-[200px]">${a.html}</div>
            ${a.action ? `<button class="btn btn-secondary btn-sm" onclick="${a.action}">${a.label}</button>` : ''}
        </div>`).join('')}
    </div>` : ''}

    <div class="section-title">Cursos em andamento</div>
    <div class="panel">
        ${enrolled.length ? `
            ${enrolled.map(enrolledRow).join('')}
        ` : emptyState('book-open', 'Nenhum curso em andamento', 'Escolha um curso no catálogo para começar.', `<button class="btn btn-primary" onclick="switchView('catalogo')"><i data-lucide="library"></i> Ver todos os cursos</button>`)}
    </div>

    <div class="section-title">Cursos finalizados com aprovação</div>
    <div class="panel">
        ${myCerts.length ? `
        <div class="table-wrap">
            <table class="table">
                <thead><tr><th>Curso</th><th>Concluído em</th><th>Carga</th><th>Sua avaliação</th><th class="text-right">Ações</th></tr></thead>
                <tbody>
                ${myCerts.map(cert => {
                    const c = courseById(cert.courseId);
                    return `
                    <tr>
                        <td><div class="font-semibold">${esc(cert.courseTitle)}</div><div class="text-xs text-muted">${c ? esc(courseEdition(c)) : 'Curso de edições anteriores'}</div></td>
                        <td class="font-mono text-xs">${esc(cert.date)}</td>
                        <td>${cert.hours}h</td>
                        <td>${ratingCell(cert)}</td>
                        <td class="text-right whitespace-nowrap">
                            ${c ? `<button class="btn btn-ghost btn-sm" onclick="openClassroom('${c.id}', true)"><i data-lucide="eye"></i> Consultar</button>` : ''}
                            <button class="btn btn-secondary btn-sm" onclick="openCertificate('${cert.id}')"><i data-lucide="award"></i> Certificado</button>
                        </td>
                    </tr>`;
                }).join('')}
                </tbody>
            </table>
        </div>` : emptyState('trophy', 'Nenhum curso concluído ainda', 'Os cursos concluídos aparecem aqui.')}
    </div>
    ${failedSection()}`;
}

/** Cursos encerrados sem aprovação: quando, por quê e o atalho para tentar de novo. */
function failedSection() {
    const lista = reprovacoesPendentes();
    if (!lista.length) return '';
    return `
    <div class="section-title">Cursos sem aprovação</div>
    <div class="panel" id="failed-courses">
        <div class="table-wrap">
            <table class="table">
                <thead><tr><th>Curso</th><th>Encerrado em</th><th>Motivo</th><th>Aproveitamento</th><th class="text-right">Ações</th></tr></thead>
                <tbody>
                ${lista.map(m => {
                    const c = courseById(m.courseId);
                    const motivo = motivoReprovacao(m.motivo);
                    return `
                    <tr>
                        <td><div class="font-semibold">${esc(c ? c.title : 'Curso de edições anteriores')}</div>${c ? `<div class="text-xs text-muted">${esc(courseEdition(c))}</div>` : ''}</td>
                        <td class="font-mono text-xs">${esc(matriculaTo(m) || '—')}</td>
                        <td class="text-xs">${esc(motivo.charAt(0).toUpperCase() + motivo.slice(1))}</td>
                        <td>${m.pct != null ? `${m.pct}%` : '—'}</td>
                        <td class="text-right whitespace-nowrap">
                            ${c && !c.closed ? `<button class="btn btn-secondary btn-sm" onclick="enrollCourse('${c.id}')"><i data-lucide="rotate-ccw"></i> ${c.type === 'exclusivo' ? 'Tentar outra turma' : 'Inscrever-se de novo'}</button>` : '<span class="text-xs text-muted">Curso encerrado</span>'}
                        </td>
                    </tr>`;
                }).join('')}
                </tbody>
            </table>
        </div>
    </div>`;
}

/** Avaliação do curso concluído: as estrelas já dadas ou o botão para avaliar. */
function ratingCell(cert) {
    const m = cert.matriculaId ? matriculaById(cert.matriculaId) : null;
    if (!m || !courseById(m.courseId)) return '<span class="text-xs text-muted">—</span>';
    if (m.rating) return `<button class="link-btn stars-text" title="Alterar avaliação" aria-label="Sua nota: ${m.rating.stars} de 5. Alterar avaliação" onclick="openRating('${m.courseId}')">${starsText(m.rating.stars)}</button>`;
    return `<button class="btn btn-gold btn-sm" onclick="openRating('${m.courseId}')"><i data-lucide="star"></i> Avaliar</button>`;
}

function enrolledRow(c) {
    const prog = courseProgress(c);
    const next = nextLessonInfo(c);
    const excl = c.type === 'exclusivo';
    let nextText = 'Todas as aulas concluídas';
    if (next) {
        const st = next.state;
        if (st.key === 'available') nextText = `Próxima: <b>${esc(next.lesson.title)}</b>${next.lesson.type === 'presencial' ? ' · aguardando a Regional agendar a prova' : ' · disponível agora'}`;
        else if (st.key === 'scheduled') nextText = `${esc(st.reason)}`;
        else if (st.key === 'failed') nextText = `Prova presencial: ${esc(st.reason)}`;
        else nextText = `Próxima: <b>${esc(next.lesson.title)}</b> · ${esc(st.reason)}`;
    }
    const ptam = c.requiresPtam ? studentPtam(c.id) : null;
    // Aulas e prova feitas: o que falta é o trabalho do curso
    if (!next && c.requiresPtam) {
        nextText = !ptam ? 'Falta enviar o <b>trabalho do curso (PDF)</b> para receber o certificado'
            : ptam.status === 'resubmit' ? 'Corrija e reenvie o <b>trabalho do curso</b> para receber o certificado'
            : 'Trabalho do curso em análise: o certificado sai quando ele for aprovado';
    }
    // Prazo para terminar: fim da participação (Padrão) ou fim da turma (Exclusivo)
    const m = matriculaAtiva(c.id);
    const turma = excl ? studentTurma(c) : null;
    const until = !m ? ''
        : excl ? (turma && turma.classTo ? `Turma até ${isoToBr(turma.classTo)}` : '')
        : `Prazo: até ${fmtDay(courseDeadlineDay(c, m))}`;
    return `
    <div class="course-row">
        <div class="course-row-icon ${excl ? 'thumb-exclusivo' : 'thumb-padrao'}"><i data-lucide="${c.icon}"></i></div>
        <div class="flex-1 min-w-[220px]">
            <div class="flex flex-wrap items-center gap-2 mb-1">
                <span class="badge ${excl ? 'badge-gold' : 'badge-primary'}">${excl ? 'Exclusivo' : 'Padrão'}</span>
                <span class="text-xs text-muted">${esc(courseEdition(c))}</span>
                ${until ? `<span class="text-xs text-muted" data-until><i data-lucide="hourglass" style="width:12px;height:12px;display:inline"></i> ${until}</span>` : ''}
                ${ptam ? `<span class="badge ${PTAM_STATUS[ptam.status].badge}">Trabalho: ${PTAM_STATUS[ptam.status].label}</span>` : ''}
                ${c.requiresPtam && !ptam ? '<span class="badge">Trabalho: não enviado</span>' : ''}
            </div>
            <div class="font-bold">${esc(c.title)}</div>
            <div class="text-xs text-muted mt-1">${nextText}</div>
            <div class="flex items-center gap-3 mt-3">
                <div class="progress flex-1 ${excl ? 'gold' : ''}"><span style="width:${prog.pct}%"></span></div>
                <span class="font-mono text-xs font-bold">${prog.done}/${prog.total}</span>
            </div>
        </div>
        <button class="btn btn-primary" onclick="continueCourse('${c.id}')"><i data-lucide="play-circle"></i> Continuar</button>
    </div>`;
}
