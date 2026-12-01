/*
 * Inscrição, progresso, liberação de aulas, aprovação e reprovação.
 * As decisões ficam em regras.js; aqui fica a ligação com o estado e a tela.
 */
'use strict';

function isCompleted(courseId) { return !!PROGRESS.completed[courseId]; }
function isEnrolled(courseId) { return !!PROGRESS.enrollments[courseId]; }
function wasFailed(courseId) { return PROGRESS.history.some(h => h.courseId === courseId && h.result === 'reprovado'); }

/* Turmas (só curso Exclusivo). O aluno se inscreve em uma turma; reprovado, pode tentar outra (L-09). */
function turmaById(course, turmaId) { return (course.turmas || []).find(t => t.id === turmaId) || null; }
function failedTurmaIds(courseId) { return PROGRESS.history.filter(h => h.courseId === courseId && h.result === 'reprovado' && h.turmaId).map(h => h.turmaId); }
function turmasForEnrollment(course) {
    const turmas = (course.turmas || []).map(t => ({ id: t.id, vagas: t.seats, inscritos: t.seatsTaken, encerrada: t.closed }));
    const r = Regras.turmasParaInscricao(turmas, failedTurmaIds(course.id));
    return { turmas: r.turmas.map(t => turmaById(course, t.id)), motivo: r.motivo };
}
// Turma em que o aluno está (ou em que foi aprovado)
function studentTurma(course) {
    const ref = PROGRESS.enrollments[course.id] || PROGRESS.completed[course.id];
    return ref && ref.turmaId ? turmaById(course, ref.turmaId) : null;
}
// Prova presencial da turma do aluno (agendada pela Regional, D-03) e como mostrar a data
function turmaExam(course) { const t = studentTurma(course); return t ? t.exam : null; }
function fmtExam(exam) { return `${isoToBr(exam.date)}, ${exam.time}`; }

// Texto curto que identifica a edição: no Padrão, a edição; no Exclusivo, a turma
function courseEdition(course, turmaId) {
    if (!course) return '';
    if (course.type !== 'exclusivo') return course.edition || '';
    const turmas = course.turmas || [];
    const turma = (turmaId && turmaById(course, turmaId)) || studentTurma(course) || (turmas.length === 1 ? turmas[0] : null);
    return turma ? turma.name : `${turmas.length} turmas`;
}
// Quantas matrículas o curso já teve (em andamento, aprovadas ou reprovadas), de qualquer aluno
function courseEnrollmentCount(course) {
    const demo = [PROGRESS.enrollments[course.id], PROGRESS.completed[course.id]].filter(Boolean).length + PROGRESS.history.filter(h => h.courseId === course.id).length;
    const seats = (course.turmas || []).reduce((n, t) => n + t.seatsTaken, 0);
    const others = REPORT_SEED.filter(r => r.courseId === course.id).length + PTAM_QUEUE.filter(p => p.courseId === course.id).length;
    return demo + Math.max(seats, others);
}

function courseStatus(courseId) {
    if (isCompleted(courseId)) return 'completed';
    if (isEnrolled(courseId)) return 'enrolled';
    return 'available';
}

// Cursos que o perfil enxerga no catálogo: o corretor, os que pode cursar; os administradores, os que pode listar.
// Curso encerrado some para o corretor, a não ser que ele esteja inscrito ou já tenha sido aprovado.
function visibleCourses() {
    const student = can('curso.inscrever');
    const acao = student ? 'curso.inscrever' : 'curso.listar';
    return COURSES.filter(c => canOn(acao, Permissoes.donoDoCurso(c)) && (!student || !c.closed || courseStatus(c.id) !== 'available'));
}

// RN-07: prazo de participação do curso Padrão (dias a partir da inscrição). Padrão do protótipo: 30.
function courseDeadlineDays(course) { return course.deadlineDays ?? 30; }
function courseDeadlineDay(course, enr) { return Regras.diaLimiteCurso(enr.enrolledDay, courseDeadlineDays(course)); }

// Acertos (melhor tentativa de cada exercício) e total de questões de TODOS os exercícios do curso (RN-09).
// Só o Padrão usa isso no resultado.
function courseTotals(course, enr) {
    let acertos = 0, totalQuestoes = 0;
    course.lessons.forEach(l => {
        if (l.type === 'presencial' || !l.quiz) return;
        totalQuestoes += Regras.QUESTOES_POR_EXERCICIO;
        acertos += ((enr.lessons[l.id] || {}).correct) || 0;
    });
    return { acertos, totalQuestoes };
}

function quizAttempts(lp) { return (lp && lp.attempts) || []; }

// L-21: ainda dá para melhorar a nota em algum exercício já feito?
function canImproveScore(course, enr) {
    return course.lessons.some(l => {
        const lp = enr.lessons[l.id];
        return l.quiz && l.type !== 'presencial' && lp && lp.done
            && lp.correct < Regras.QUESTOES_POR_EXERCICIO && Regras.tentativasRestantes(quizAttempts(lp)) > 0;
    });
}

/* RN-06 / L-03: ao virar o dia, verifica os exercícios liberados e ainda não feitos.
   48 h sem fazer: lembrete. 24 h depois do lembrete: o aluno precisa reassistir a aula. */
function checkActivityDeadlines(courseId) {
    const course = courseById(courseId);
    const enr = PROGRESS.enrollments[courseId];
    if (!course || !enr) return;
    course.lessons.forEach((l, idx) => {
        if (!l.quiz || l.type === 'presencial') return;
        const lp = enr.lessons[l.id] || {};
        if (lp.done || lp.mustRewatch) return;
        const release = lessonRelease(courseId, idx);
        if (release === Infinity || PROGRESS.simDay < release) return;
        const situacao = Regras.situacaoPrazoAtividade(lp.deadlineFrom ?? release, PROGRESS.simDay);
        if (situacao === 'lembrete' && !lp.reminded) {
            enr.lessons[l.id] = { ...lp, reminded: true };
            pushNotif('corretor', { icon: 'alarm-clock', title: 'Lembrete: exercício pendente', msg: `${course.title}, ${l.title}: faça o exercício em até 24 horas para não precisar reassistir a aula.` });
        } else if (situacao === 'reassistir') {
            enr.lessons[l.id] = { ...lp, watched: false, mustRewatch: true, reminded: false };
            pushNotif('corretor', { icon: 'rotate-ccw', title: 'Reassista a aula', msg: `${course.title}, ${l.title}: o exercício não foi feito no prazo. Assista à aula de novo para liberar o exercício.` });
        }
    });
}

// RN-04: dia da liberação de cada aula, calculado em regras.js
function lessonRelease(courseId, idx) {
    const enr = PROGRESS.enrollments[courseId];
    if (!enr) return Infinity;
    const course = courseById(courseId);
    const aulas = course.lessons.map(l => {
        const lp = enr.lessons[l.id] || {};
        return { concluidaDia: lp.done ? (lp.doneDay ?? enr.enrolledDay) : null };
    });
    return Regras.diaLiberacaoAula(idx, enr.enrolledDay, aulas);
}

function lessonState(course, idx) {
    const lesson = course.lessons[idx];
    if (isCompleted(course.id)) return { key: 'done' };
    const enr = PROGRESS.enrollments[course.id];
    if (!enr) return { key: 'locked', reason: 'Inscrição necessária' };
    const lp = enr.lessons[lesson.id] || {};
    if (lp.done) return { key: 'done', score: lp.score, attemptsLeft: lesson.quiz ? Regras.tentativasRestantes(quizAttempts(lp)) : 0 };

    const release = lessonRelease(course.id, idx);
    if (release === Infinity) return { key: 'locked', reason: 'Conclua a aula anterior' };
    if (PROGRESS.simDay < release) {
        const diff = release - PROGRESS.simDay;
        return { key: 'locked', reason: diff === 1 ? `Libera amanhã (${fmtDay(release)})` : `Libera em ${fmtDay(release)}` };
    }
    if (lesson.type === 'presencial') {
        const exam = PROGRESS.exams[course.id];
        if (exam && exam.score != null) return Regras.aprovadoExclusivo(exam.score) ? { key: 'done', score: exam.score } : { key: 'failed', reason: `Nota ${exam.score}%: abaixo de 60%` };
        const schedule = turmaExam(course);
        if (schedule) return { key: 'scheduled', reason: `Prova agendada: ${fmtExam(schedule)}` };
        return { key: 'available', reason: 'Aguardando a Regional agendar a prova' };
    }
    if (lp.mustRewatch) return { key: 'available', reason: 'Reassista a aula para liberar o exercício', mustRewatch: true };
    if (lp.reminded) return { key: 'available', reason: 'Exercício pendente: faça hoje para não reassistir a aula', reminded: true };
    return { key: 'available', score: lp.score };
}

function courseProgress(course) {
    const total = course.lessons.length;
    if (isCompleted(course.id)) return { done: total, total, pct: 100 };
    const enr = PROGRESS.enrollments[course.id];
    const done = enr ? course.lessons.filter(l => (enr.lessons[l.id] || {}).done).length : 0;
    return { done, total, pct: Math.round(done / total * 100) };
}

function nextLessonInfo(course) {
    for (let i = 0; i < course.lessons.length; i++) {
        const st = lessonState(course, i);
        if (st.key !== 'done') return { idx: i, lesson: course.lessons[i], state: st };
    }
    return null;
}

/* Inscrição (RF-11, RF-12): o aluno lê os Termos de Participação e aceita. */
function enrollCourse(courseId) {
    const course = courseById(courseId);
    if (!course) return;
    if (isEnrolled(courseId)) return openClassroom(courseId);
    if (course.closed) return showToast('Este curso foi encerrado e não aceita novas inscrições.', 'warning');
    if (!canOn('curso.inscrever', Permissoes.donoDoCurso(course))) return showToast('Este curso não está disponível para a sua Regional.', 'error');
    const excl = course.type === 'exclusivo';
    const offer = excl ? turmasForEnrollment(course) : null;
    const check = Regras.podeInscrever({
        tipo: course.type, aprovado: isCompleted(courseId),
        inscritoAgora: isEnrolled(courseId), reprovadoNestaTurma: excl && offer.motivo === 'reprovado-nesta-turma',
    });
    const motivo = check.ok ? (excl ? offer.motivo : null) : check.motivo;
    if (motivo) {
        const msg = {
            'ja-aprovado': 'Você já foi aprovado neste curso. Não é possível se inscrever de novo, mas o conteúdo continua disponível para consulta.',
            'reprovado-nesta-turma': 'Você foi reprovado nesta turma e perdeu o acesso. Aguarde a abertura de uma nova turma.',
            'turma-lotada': 'A turma está lotada. Aguarde a abertura de uma nova turma.',
            'sem-turma-aberta': 'Não há turma aberta para este curso no momento.',
        }[motivo] || 'Inscrição indisponível.';
        return showToast(msg, 'warning');
    }
    openTermsModal(courseId);
}

function openTermsModal(courseId) {
    const course = courseById(courseId);
    const excl = course.type === 'exclusivo';
    const n = course.lessons.filter(l => l.type !== 'presencial').length;
    const desc = excl
        ? `O curso é composto por ${n} aulas on-line e uma prova final presencial. Cada aula contém um exercício que deve ser realizado para ter acesso à aula seguinte.`
        : `O curso é composto por ${n} aulas. Cada aula contém um exercício que deve ser realizado para ter acesso à aula seguinte, que é liberada assim que o exercício é concluído. Cada exercício pode ser feito até <b>${Regras.TENTATIVAS_POR_EXERCICIO} vezes</b>, e vale a maior nota. O curso tem prazo de participação de <b>${courseDeadlineDays(course)} dias</b> contados a partir da data de inscrição.`;
    const terms = excl
        ? [`A PROVA FINAL será realizada na sede da CRECI-${esc(course.regional)}, em data e local a serem definidos pela Regional.`,
           'Se reprovado, o aluno perde o acesso ao conteúdo do curso nesta turma e pode se inscrever em outra turma.',
           'Se aprovado, o certificado é disponibilizado após o lançamento da nota e o aluno continua com acesso ao conteúdo.']
        : ['O exercício de cada aula deve ser feito em até 48 horas. Depois disso o aluno recebe um lembrete e, se não fizer o exercício em mais 24 horas, precisa assistir à aula de novo.',
           'Ao concluir a última aula com 60% ou mais de aproveitamento, o aluno é aprovado. Se o prazo do curso encerrar antes, o sistema analisa o aproveitamento e determina a aprovação ou reprovação (mínimo de 60%).',
           'Se reprovado, o aluno perde o acesso ao conteúdo do curso e poderá realizar nova inscrição.',
           'Se aprovado, o certificado é disponibilizado e o aluno continua tendo acesso ao conteúdo do curso.'];
    openModal({
        title: course.title,
        icon: course.icon,
        size: 'lg',
        body: `
        <div class="label-mono mb-1">Descrição do curso</div>
        <p class="text-sm mb-4">${desc}</p>
        <div class="label-mono mb-1">Termos de participação</div>
        <p class="text-sm text-muted mb-2">Sua inscrição neste curso declara seu aceite aos seguintes termos.</p>
        <ul class="text-sm space-y-1 mb-4" style="padding-left:1.1rem;list-style:disc">${terms.map(t => `<li>${t}</li>`).join('')}</ul>
        ${excl ? turmaChoice(course) : ''}
        <label class="flex items-start gap-2 text-sm font-semibold cursor-pointer">
            <input type="checkbox" id="terms-check" style="margin-top:.2rem" onchange="$('#terms-confirm').disabled = !this.checked">
            <span>Aceito os termos e quero me inscrever neste curso</span>
        </label>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" id="terms-confirm" disabled onclick="confirmEnroll('${course.id}')"><i data-lucide="check"></i> Inscrever-se</button>`,
    });
}

// Turmas em que o aluno pode entrar; com mais de uma, ele escolhe
function turmaChoice(course) {
    const { turmas } = turmasForEnrollment(course);
    const period = t => (t.classFrom ? `Aulas de ${isoToBr(t.classFrom)} a ${isoToBr(t.classTo)} · ` : '');
    return `
        <div class="label-mono mb-2">${turmas.length > 1 ? 'Escolha a turma' : 'Turma'}</div>
        <div class="space-y-2 mb-4">${turmas.map((t, i) => `
            <label class="slot"><input type="radio" name="enroll-turma" value="${esc(t.id)}" ${i === 0 ? 'checked' : ''}>
                <span class="flex-1"><b>${esc(t.name)}</b><span class="block text-xs text-muted">${period(t)}${t.seats - t.seatsTaken} vaga(s) de ${t.seats}</span></span>
            </label>`).join('')}
        </div>`;
}

function confirmEnroll(courseId) {
    const course = courseById(courseId);
    if (!course || !$('#terms-check')?.checked) return;
    const enrollment = { enrolledDay: PROGRESS.simDay, lessons: {} };
    if (course.type === 'exclusivo') {
        const { turmas } = turmasForEnrollment(course);
        const turma = turmas.find(t => t.id === $('input[name="enroll-turma"]:checked')?.value) || turmas[0];
        if (!turma) return showToast('Não há turma disponível para inscrição.', 'warning');
        turma.seatsTaken += 1;
        enrollment.turmaId = turma.id;
    }
    PROGRESS.enrollments[courseId] = enrollment;
    closeModal();
    const tail = course.type === 'padrao' ? ` Prazo de participação: até ${fmtDay(courseDeadlineDay(course, PROGRESS.enrollments[courseId]))}.` : '';
    showToast(`Inscrição confirmada em "${course.title}". A Aula 1 será liberada amanhã (${fmtDay(PROGRESS.simDay + 1)}).${tail}`, 'success');
    pushNotif('corretor', { icon: 'book-open-check', title: 'Inscrição confirmada', msg: `${course.title}: a Aula 1 abre em ${fmtDay(PROGRESS.simDay + 1)}.` });
    refresh();
}

function advanceDay() {
    PROGRESS.simDay += 1;
    const released = [];
    Object.keys(PROGRESS.enrollments).forEach(id => {
        const course = courseById(id);
        course.lessons.forEach((l, idx) => { if (lessonRelease(id, idx) === PROGRESS.simDay) released.push(`${course.title}: ${l.title}`); });
    });
    // RN-06 / L-03: lembrete e reassistir; RN-07: ao vencer o prazo, o sistema avalia o aproveitamento
    Object.keys(PROGRESS.enrollments).forEach(checkActivityDeadlines);
    Object.keys(PROGRESS.enrollments).forEach(checkCompletion);

    if (released.length) {
        showToast(`Novo dia (${todayStr()}). Aula liberada: ${released[0]}${released.length > 1 ? ` e mais ${released.length - 1}` : ''}.`, 'success');
        released.forEach(r => pushNotif('corretor', { icon: 'calendar-clock', title: 'Nova aula liberada', msg: r }));
    } else {
        showToast(`Novo dia simulado: ${todayStr()}.`, 'info');
    }
    refresh();
    if (STATE.classroom && !isEnrolled(STATE.classroom.courseId) && !STATE.classroom.review) closeModal();
    else if (STATE.classroom) renderClassroom();
}

function newCertCode(courseId) {
    return `${String(1000 + (hashStr(courseId + Date.now()) % 9000))}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function completeCourse(courseId, pct = null) {
    const course = courseById(courseId);
    if (!course || isCompleted(courseId)) return;
    const enrDone = PROGRESS.enrollments[courseId];
    delete PROGRESS.enrollments[courseId];
    PROGRESS.completed[courseId] = { date: todayStr(), pct, from: enrDone ? fmtDay(enrDone.enrolledDay) : null, turmaId: enrDone ? enrDone.turmaId : undefined, exam: PROGRESS.exams[courseId] };
    const code = newCertCode(courseId);
    CERTS.unshift({ id: newId(`cert-${courseId}`), courseId, courseTitle: course.title, date: todayStr(), code, hours: course.hours, regional: course.regional || STATE.regional || 'SP', owner: 'corretor' });
    pushNotif('corretor', { icon: 'award', title: 'Certificado disponível', msg: `${course.title}, ${course.hours}h. Código ${code}.` });

    if (STATE.profile === 'corretor') showToast(`Parabéns! Você foi aprovado em "${course.title}"${pct != null ? ` com ${pct}%` : ''}. O certificado já está em Meus Certificados.`, 'success');
    else showToast(`${STUDENT_NAME()} foi aprovado em "${course.title}" e já pode emitir o certificado.`, 'success');
}

/* RN-13: reprovado perde o acesso, o resultado vai para o histórico e (Padrão) pode se inscrever de novo. */
function failCourse(courseId, motivo, pct) {
    const course = courseById(courseId);
    const enr = PROGRESS.enrollments[courseId];
    if (!course || !enr) return;
    // a matrícula e a nota ficam guardadas: se a Regional corrigir a nota da prova, o resultado pode ser refeito
    PROGRESS.history.unshift({ courseId, turmaId: enr.turmaId, from: fmtDay(enr.enrolledDay), to: todayStr(), result: 'reprovado', pct, motivo, enrollment: enr, exam: PROGRESS.exams[courseId] });
    delete PROGRESS.enrollments[courseId];
    delete PROGRESS.exams[courseId];
    delete PROGRESS.noticeShown[`exam-${courseId}`];
    // o PTAM enviado valia para a turma em que reprovou; em outra turma, o aluno envia de novo
    const oldPtam = PTAM_QUEUE.findIndex(p => p.courseId === courseId && p.corretor === STUDENT_NAME());
    if (oldPtam >= 0) PTAM_QUEUE.splice(oldPtam, 1);
    const why = motivo === 'prazo-encerrado' ? 'o prazo do curso terminou' : motivo === 'prova-presencial' ? 'a nota da prova ficou abaixo de 60%' : 'o aproveitamento ficou abaixo de 60%';
    const next = course.type === 'padrao' ? 'Você pode se inscrever de novo.' : 'O acesso a esta turma foi encerrado. Você pode se inscrever em outra turma do curso.';
    pushNotif('corretor', { icon: 'circle-x', title: 'Resultado do curso: reprovado', msg: `${course.title}: ${why}${pct != null ? ` (${pct}%)` : ''}. ${next}` });
    if (STATE.profile === 'corretor') showToast(`Reprovado em "${course.title}": ${why}. ${next}`, 'error');
}

// Decide a situação do curso pelas regras de regras.js (RN-09 a RN-13)
function checkCompletion(courseId) {
    const course = courseById(courseId);
    const enr = PROGRESS.enrollments[courseId];
    if (!course || !enr || isCompleted(courseId)) return;

    if (course.type === 'padrao') {
        const { acertos, totalQuestoes } = courseTotals(course, enr);
        const r = Regras.avaliarPadrao({
            acertos, totalQuestoes,
            aulasConcluidas: course.lessons.filter(l => (enr.lessons[l.id] || {}).done).length,
            totalAulas: course.lessons.length,
            diaAtual: PROGRESS.simDay, inscricaoDia: enr.enrolledDay, prazoDias: courseDeadlineDays(course),
            podeMelhorar: canImproveScore(course, enr),
        });
        if (r.motivo === 'pode-refazer' && !enr.retryNoticeShown) {
            enr.retryNoticeShown = true;
            const msg = `${course.title}: todas as aulas concluídas, mas o aproveitamento está em ${r.pct}% (mínimo 60%). Refaça exercícios para melhorar a nota até ${fmtDay(courseDeadlineDay(course, enr))}.`;
            pushNotif('corretor', { icon: 'rotate-ccw', title: 'Aproveitamento abaixo de 60%', msg });
            if (STATE.profile === 'corretor') showToast(msg, 'warning');
        }
        if (r.status === 'aprovado') completeCourse(courseId, r.pct);
        else if (r.status === 'reprovado') failCourse(courseId, r.motivo, r.pct);
        return;
    }

    // Exclusivo: o resultado é a prova presencial
    const onlineDone = course.lessons.every(l => l.type === 'presencial' || (enr.lessons[l.id] || {}).done);
    if (!onlineDone) return;
    const exam = PROGRESS.exams[courseId];
    if (!exam || exam.score == null) {
        if (!PROGRESS.noticeShown[`exam-${courseId}`] && STATE.profile === 'corretor') {
            PROGRESS.noticeShown[`exam-${courseId}`] = true;
            showToast('Aulas online concluídas! Agora falta a prova presencial.', 'info');
        }
        return;
    }
    const r = Regras.avaliarExclusivo(exam.score);
    if (r.status === 'reprovado') return failCourse(courseId, r.motivo, r.pct);
    if (course.requiresPtam) {
        const ptam = studentPtam(courseId);
        if (!ptam || ptam.status !== 'completed') return;
    }
    completeCourse(courseId, r.pct);
}
