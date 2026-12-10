/*
 * Matrículas: inscrição, progresso, liberação de aulas, aprovação e reprovação.
 * As decisões ficam em regras.js; aqui fica a ligação com os dados (MATRICULAS) e a tela.
 *
 * Cada corretor tem as suas matrículas. As funções "do aluno" (isEnrolled, lessonState...) valem para
 * o corretor que está usando a plataforma; as que mudam resultado (checkCompletion, completeCourse,
 * failCourse) recebem a matrícula, porque também são chamadas pelos administradores (nota, PTAM).
 */
'use strict';

/* Quem é o aluno: o corretor que entrou. Para administradores não há aluno (null). */
function aluno() { return STATE.profile === 'corretor' ? STATE.emailLocal : null; }
function corretorByEmail(email) { return CORRETORES_ATIVOS.find(c => c.email === email) || null; }
function corretorNome(email) { const c = corretorByEmail(email); return c ? c.name : String(email || ''); }
function corretorRegional(email) { const c = corretorByEmail(email); return c ? c.regional : null; }

function matriculaById(id) { return MATRICULAS.find(m => m.id === id) || null; }
function matriculasDe(email = aluno()) { return MATRICULAS.filter(m => m.corretor === email); }
function matriculaAtiva(courseId, email = aluno()) { return MATRICULAS.find(m => m.corretor === email && m.courseId === courseId && m.status === 'andamento') || null; }
function matriculaAprovada(courseId, email = aluno()) { return MATRICULAS.find(m => m.corretor === email && m.courseId === courseId && m.status === 'aprovado') || null; }
function matriculasAtivas(email = aluno()) { return matriculasDe(email).filter(m => m.status === 'andamento'); }
// Matrículas já encerradas com reprovação, da mais recente para a mais antiga (RN-14: o histórico fica guardado)
function reprovacoes(email = aluno()) { return matriculasDe(email).filter(m => m.status === 'reprovado').reverse(); }
function matriculaFrom(m) { return fmtDay(m.enrolledDay); }
function matriculaTo(m) { return m.endDay != null ? fmtDay(m.endDay) : ''; }

function isCompleted(courseId) { return !!matriculaAprovada(courseId); }
function isEnrolled(courseId) { return !!matriculaAtiva(courseId); }
function wasFailed(courseId) { return reprovacoes().some(m => m.courseId === courseId); }

/* Turmas (só curso Exclusivo). O aluno se inscreve em uma turma; reprovado, pode tentar outra (L-09). */
function turmaById(course, turmaId) { return (course.turmas || []).find(t => t.id === turmaId) || null; }
function failedTurmaIds(courseId, email = aluno()) { return reprovacoes(email).filter(m => m.courseId === courseId && m.turmaId).map(m => m.turmaId); }
function turmasForEnrollment(course, email = aluno()) {
    const turmas = (course.turmas || []).map(t => ({ id: t.id, vagas: t.seats, inscritos: t.seatsTaken, encerrada: t.closed, inscricaoDe: t.enrollFrom, inscricaoAte: t.enrollTo }));
    // só entra turma com inscrições abertas na data de hoje (simulada)
    const r = Regras.turmasParaInscricao(turmas, failedTurmaIds(course.id, email), isoOfDay(SIM.day));
    return { turmas: r.turmas.map(t => turmaById(course, t.id)), motivo: r.motivo, proximaAbertura: r.proximaAbertura || null };
}

/*
 * Avise-me quando abrir turma (ideia de outras plataformas, 03/12/2026).
 * O corretor que não consegue se inscrever por falta de turma pede o aviso. Quando uma turma passa a aceitar
 * a inscrição dele (turma nova, vagas a mais, período de inscrição que começou), ele é avisado e sai da lista.
 */
function waitlistEntry(courseId, email = aluno()) { return LISTA_ESPERA.find(e => e.courseId === courseId && e.corretor === email) || null; }
function waitlistCount(courseId) { return LISTA_ESPERA.filter(e => e.courseId === courseId).length; }

function joinWaitlist(courseId) {
    const course = courseById(courseId);
    if (!course || !aluno() || course.type !== 'exclusivo') return;
    if (waitlistEntry(courseId)) return showToast('Você já está na lista. Avisaremos quando abrir uma turma.', 'info');
    const offer = turmasForEnrollment(course);
    if (offer.turmas.length) return enrollCourse(courseId);
    if (!Regras.podeEntrarNaListaEspera(offer.motivo)) return showToast('Não é possível pedir aviso para este curso.', 'warning');
    LISTA_ESPERA.push({ id: newId('w'), courseId, corretor: aluno(), since: todayStr() });
    showToast(`Combinado! Você recebe uma notificação quando "${course.title}" abrir inscrições em uma turma.`, 'success');
    refresh();
}

function leaveWaitlist(courseId) {
    const i = LISTA_ESPERA.findIndex(e => e.courseId === courseId && e.corretor === aluno());
    if (i < 0) return;
    LISTA_ESPERA.splice(i, 1);
    showToast('Você saiu da lista de aviso deste curso.', 'info');
    refresh();
}

// Confere a lista: quem já pode se inscrever é avisado e sai. Chamado depois de cada ação (refresh) e ao virar o dia.
function notifyWaitlist() {
    let avisados = 0;
    for (let i = LISTA_ESPERA.length - 1; i >= 0; i--) {
        const e = LISTA_ESPERA[i];
        const course = courseById(e.courseId);
        // curso excluído, ou o corretor já entrou (ou já foi aprovado): sai da lista sem aviso
        if (!course || matriculaAtiva(e.courseId, e.corretor) || matriculaAprovada(e.courseId, e.corretor)) { LISTA_ESPERA.splice(i, 1); continue; }
        if (course.closed) continue;
        const offer = turmasForEnrollment(course, e.corretor);
        if (!offer.turmas.length) continue;
        const t = offer.turmas[0];
        pushNotif('corretor', { to: e.corretor, icon: 'bell-ring', title: 'Inscrições abertas', msg: `${course.title}: a ${t.name} está aceitando inscrições até ${isoToBr(t.enrollTo)} (${t.seats - t.seatsTaken} vaga(s)). Você pediu este aviso.` });
        LISTA_ESPERA.splice(i, 1);
        avisados += 1;
    }
    if (avisados && STATE.profile !== 'corretor') showToast(`${avisados} corretor(es) que pediram aviso foram notificados de que a turma abriu.`, 'info');
    return avisados;
}

/*
 * Avaliação do curso pelo aluno (ideia de outras plataformas, 03/12/2026): nota de 1 a 5 e comentário,
 * depois da aprovação. Fica na matrícula. Os administradores veem nos relatórios, sem o nome de quem avaliou.
 */
function openRating(courseId) {
    const m = matriculaAprovada(courseId);
    const course = courseById(courseId);
    if (!m || !course) return showToast('Só é possível avaliar um curso concluído.', 'warning');
    const current = m.rating || { stars: 0, comment: '' };
    STATE.ratingDraft = { courseId, stars: current.stars };
    openModal({
        title: m.rating ? 'Alterar avaliação' : 'Avalie o curso',
        icon: 'star',
        body: `
        <p class="text-sm mb-1"><b>${esc(course.title)}</b></p>
        <p class="text-sm text-muted mb-4">Sua opinião ajuda a Regional e o Administrador Master a melhorar os cursos. Os administradores veem a nota e o comentário, mas não o seu nome.</p>
        <fieldset class="mb-4"><legend class="field-label">Sua nota</legend>
            <div class="stars-input" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">${[1, 2, 3, 4, 5].map(n => `
                <button type="button" role="radio" class="star-btn ${n <= current.stars ? 'on' : ''}" aria-checked="${n === current.stars}" aria-label="${n} estrela${n > 1 ? 's' : ''}" data-star="${n}" onclick="setRatingStars(${n})"><i data-lucide="star"></i></button>`).join('')}
                <span id="rating-label" class="text-sm text-muted ml-2">${ratingLabel(current.stars)}</span>
            </div>
        </fieldset>
        <label class="field-label" for="rating-comment">Comentário (opcional)</label>
        <textarea id="rating-comment" class="textarea" rows="3" maxlength="${Regras.AVALIACAO_COMENTARIO_MAX}" placeholder="O que foi bom? O que pode melhorar?">${esc(current.comment)}</textarea>
        <p class="field-hint">Até ${Regras.AVALIACAO_COMENTARIO_MAX} caracteres.</p>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Agora não</button>
                 <button class="btn btn-primary" onclick="saveRating()"><i data-lucide="send"></i> Enviar avaliação</button>`,
    });
}
function ratingLabel(n) { return ['Escolha de 1 a 5', 'Ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente'][n] || ''; }
function setRatingStars(n) {
    if (!STATE.ratingDraft) return;
    STATE.ratingDraft.stars = n;
    $$('.star-btn').forEach(b => { const v = Number(b.dataset.star); b.classList.toggle('on', v <= n); b.setAttribute('aria-checked', String(v === n)); });
    const label = $('#rating-label');
    if (label) label.textContent = ratingLabel(n);
}
function saveRating() {
    const d = STATE.ratingDraft;
    const m = d && matriculaAprovada(d.courseId);
    if (!m) return closeModal();
    const comment = String(($('#rating-comment') || {}).value || '').trim();
    const erro = Regras.validarAvaliacao({ estrelas: d.stars, comentario: comment });
    if (erro) return showToast(erro, 'warning');
    const changed = !!m.rating;
    m.rating = { stars: d.stars, comment, at: todayStr() };
    STATE.ratingDraft = null;
    closeModal();
    showToast(changed ? 'Avaliação alterada. Obrigado!' : 'Obrigado pela avaliação!', 'success');
    refresh();
}
// Estrelas para exibir (★★★★☆) e o resumo "4,3 (12)"
function starsText(n) { const k = Math.round(Number(n) || 0); return '★'.repeat(k) + '☆'.repeat(5 - k); }
function fmtMedia(media) { return media == null ? '—' : Number(media).toFixed(1).replace('.', ','); }
// Turma em que o aluno está (ou em que foi aprovado)
function studentTurma(course) {
    const ref = matriculaAtiva(course.id) || matriculaAprovada(course.id);
    return ref && ref.turmaId ? turmaById(course, ref.turmaId) : null;
}
// Prova presencial da turma do aluno (agendada pela Regional, D-03) e como mostrar a data
// Quem faltou com justificativa tem data própria, remarcada pela Regional (L-25)
function provaRemarcada(m) { return (m && m.ausencia && m.ausencia.prova) || null; }
function turmaExam(course) {
    const own = provaRemarcada(matriculaAtiva(course.id));
    if (own) return own;
    const t = studentTurma(course);
    return t ? t.exam : null;
}
function fmtExam(exam) { return `${isoToBr(exam.date)}, ${exam.time}`; }
// A prova já aconteceu? (a nota e a falta só são registradas a partir do dia da prova)
function examHappened(exam) { return !!exam && Regras.provaJaAconteceu(exam.date, isoOfDay(SIM.day)); }
// O aluno estava pronto no dia desta prova? (concluiu todas as aulas on-line até a data dela)
function readyByExam(m, exam) {
    const course = m && courseById(m.courseId);
    if (!course || !exam) return false;
    const aulas = onlineLessons(course);
    if (onlineDoneCount(course, m) < aulas.length) return false;
    const ultima = Math.max(...aulas.map(l => (m.lessons[l.id] || {}).doneDay ?? m.enrolledDay));
    return Regras.podiaFazerProva(ultima, dayOfIso(exam.date));
}
// A turma já terminou? (L-28: depois do último dia, quem não concluiu as aulas on-line é reprovado na turma)
function turmaEnded(turma) { return !!turma && !!turma.classTo && isoOfDay(SIM.day) > turma.classTo; }

// Texto curto que identifica a edição: no Padrão, a edição; no Exclusivo, a turma
function courseEdition(course, turmaId) {
    if (!course) return '';
    if (course.type !== 'exclusivo') return course.edition || '';
    const turmas = course.turmas || [];
    const turma = (turmaId && turmaById(course, turmaId)) || studentTurma(course) || (turmas.length === 1 ? turmas[0] : null);
    return turma ? turma.name : `${turmas.length} turmas`;
}
// Quantas matrículas o curso já teve (em andamento, aprovadas ou reprovadas), de qualquer corretor
function courseEnrollmentCount(course) { return MATRICULAS.filter(m => m.courseId === course.id).length; }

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
// O prazo de cada aluno é o que valia no dia da inscrição e fica guardado na matrícula (m.deadlineDays):
// se o administrador mudar o prazo do curso, a mudança vale só para as novas inscrições.
function courseDeadlineDays(course, m = null) { return (m && m.deadlineDays) ?? course.deadlineDays ?? 30; }
function courseDeadlineDay(course, m) { return Regras.diaLimiteCurso(m.enrolledDay, courseDeadlineDays(course, m)); }

// Perguntas do exercício de uma aula: as que foram escritas para ela por quem criou o curso
function lessonQuestions(lesson) { return (lesson && lesson.quiz && lesson.type !== 'presencial' && lesson.questions) || []; }

// Acertos (melhor tentativa de cada exercício) e total de questões de TODOS os exercícios do curso (RN-09).
// Só o Padrão usa isso no resultado.
function courseTotals(course, m) {
    let acertos = 0, totalQuestoes = 0;
    course.lessons.forEach(l => {
        const n = lessonQuestions(l).length;
        if (!n) return;
        totalQuestoes += n;
        acertos += Math.min(n, ((m.lessons[l.id] || {}).correct) || 0);
    });
    return { acertos, totalQuestoes };
}

function quizAttempts(lp) { return (lp && lp.attempts) || []; }

// L-21: ainda dá para melhorar a nota em algum exercício já feito?
function canImproveScore(course, m) {
    return course.lessons.some(l => {
        const lp = m.lessons[l.id];
        const n = lessonQuestions(l).length;
        return n > 0 && lp && lp.done && lp.correct < n && Regras.tentativasRestantes(quizAttempts(lp)) > 0;
    });
}

// Aulas on-line concluídas de uma matrícula
function onlineLessons(course) { return course.lessons.filter(l => l.type !== 'presencial'); }
function onlineDoneCount(course, m) { return onlineLessons(course).filter(l => (m.lessons[l.id] || {}).done).length; }

// Situação da matrícula, igual em todas as telas: andamento, habilitado, aguardando-ptam, aprovado ou reprovado
function situacaoMatricula(m) {
    const course = courseById(m.courseId);
    return Regras.situacaoMatricula({
        status: m.status, exclusivo: !!course && course.type === 'exclusivo',
        aulasOnlineConcluidas: course ? onlineDoneCount(course, m) : 0, totalAulasOnline: course ? onlineLessons(course).length : 0,
        notaProva: m.exam ? m.exam.score : null,
    });
}

/* RN-06 / L-03: ao virar o dia, verifica os exercícios liberados e ainda não feitos.
   48 h sem fazer: lembrete. 24 h depois do lembrete: o aluno precisa reassistir a aula. */
function checkActivityDeadlines(m) {
    const course = courseById(m.courseId);
    if (!course || m.status !== 'andamento') return;
    course.lessons.forEach((l, idx) => {
        if (!l.quiz || l.type === 'presencial') return;
        const lp = m.lessons[l.id] || {};
        if (lp.done || lp.mustRewatch) return;
        const release = lessonRelease(m, idx);
        if (release === Infinity || SIM.day < release) return;
        const situacao = Regras.situacaoPrazoAtividade(lp.deadlineFrom ?? release, SIM.day);
        if (situacao === 'lembrete' && !lp.reminded) {
            m.lessons[l.id] = { ...lp, reminded: true };
            pushNotif('corretor', { to: m.corretor, icon: 'alarm-clock', title: 'Lembrete: exercício pendente', msg: `${course.title}, ${l.title}: faça o exercício em até 24 horas para não precisar reassistir a aula.` });
        } else if (situacao === 'reassistir') {
            m.lessons[l.id] = { ...lp, watched: false, mustRewatch: true, rewatchWhy: 'prazo', reminded: false };
            pushNotif('corretor', { to: m.corretor, icon: 'rotate-ccw', title: 'Reassista a aula', msg: `${course.title}, ${l.title}: o exercício não foi feito no prazo. Assista à aula de novo para liberar o exercício.` });
        }
    });
}

// RN-04: dia da liberação de cada aula de uma matrícula, calculado em regras.js
// No Exclusivo, as aulas não abrem antes do início da turma (L-28), mesmo para quem se inscreveu antes.
function lessonRelease(m, idx) {
    const course = m && courseById(m.courseId);
    if (!course) return Infinity;
    const aulas = course.lessons.map(l => {
        const lp = m.lessons[l.id] || {};
        return { concluidaDia: lp.done ? (lp.doneDay ?? m.enrolledDay) : null };
    });
    const turma = m.turmaId ? turmaById(course, m.turmaId) : null;
    return Regras.diaLiberacaoAula(idx, m.enrolledDay, aulas, turma && turma.classFrom ? dayOfIso(turma.classFrom) : null);
}

function lessonState(course, idx) {
    const lesson = course.lessons[idx];
    if (isCompleted(course.id)) return { key: 'done' };
    const m = matriculaAtiva(course.id);
    if (!m) return { key: 'locked', reason: 'Inscrição necessária' };
    const lp = m.lessons[lesson.id] || {};
    if (lp.done) return { key: 'done', score: lp.score, attemptsLeft: lesson.quiz ? Regras.tentativasRestantes(quizAttempts(lp)) : 0 };

    const release = lessonRelease(m, idx);
    if (release === Infinity) return { key: 'locked', reason: 'Conclua a aula anterior' };
    if (SIM.day < release) {
        const diff = release - SIM.day;
        return { key: 'locked', reason: diff === 1 ? `Libera amanhã (${fmtDay(release)})` : `Libera em ${fmtDay(release)}` };
    }
    if (lesson.type === 'presencial') {
        const exam = m.exam;
        if (exam && exam.score != null) return Regras.aprovadoExclusivo(exam.score) ? { key: 'done', score: exam.score } : { key: 'failed', reason: `Nota ${exam.score}%: abaixo de 60%` };
        const schedule = turmaExam(course);
        // prova já realizada e ainda sem nota: o aluno espera o lançamento pela Regional
        if (schedule && examHappened(schedule) && !readyByExam(m, schedule)) return { key: 'scheduled', missed: true, reason: `A prova da turma foi em ${fmtExam(schedule)}, antes de você concluir as aulas: peça uma nova data em Meus Pedidos` };
        if (schedule && examHappened(schedule)) return { key: 'scheduled', held: true, reason: `Prova de ${fmtExam(schedule)}: aguardando a Regional lançar a nota` };
        if (schedule) return { key: 'scheduled', reason: `Prova ${provaRemarcada(m) ? 'remarcada' : 'agendada'}: ${fmtExam(schedule)}` };
        return { key: 'available', reason: 'Aguardando a Regional agendar a prova' };
    }
    // reassistir: por prazo (L-03) ou por 3 tentativas abaixo de 60% (L-26)
    if (lp.mustRewatch) return { key: 'available', reason: lp.rewatchWhy === 'nota' ? 'Reassista a aula para refazer o exercício' : 'Reassista a aula para liberar o exercício', mustRewatch: true, porNota: lp.rewatchWhy === 'nota', score: lp.score };
    if (lp.reminded) return { key: 'available', reason: 'Exercício pendente: faça hoje para não reassistir a aula', reminded: true };
    return { key: 'available', score: lp.score };
}

function courseProgress(course) {
    const total = course.lessons.length;
    if (isCompleted(course.id)) return { done: total, total, pct: 100 };
    const m = matriculaAtiva(course.id);
    const done = m ? course.lessons.filter(l => (m.lessons[l.id] || {}).done).length : 0;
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
    if (!course || !aluno()) return;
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
    if (motivo === 'fora-do-periodo') {
        return showToast(offer.proximaAbertura
            ? `As inscrições deste curso estão fechadas. A próxima turma abre inscrições em ${isoToBr(offer.proximaAbertura)}.`
            : 'As inscrições das turmas deste curso já foram encerradas. Aguarde a abertura de uma nova turma.', 'warning');
    }
    if (motivo) {
        if (excl && Regras.podeEntrarNaListaEspera(motivo) && !waitlistEntry(courseId)) {
            return showToast('Não há turma com inscrição aberta agora. Use "Avise-me" no cartão do curso para receber um aviso quando abrir.', 'warning');
        }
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
        ? `O curso é composto por ${n} aulas on-line e uma prova final presencial. As aulas abrem a partir do início da turma. Cada aula contém um exercício, e a aula seguinte é liberada quando o aluno acerta pelo menos <b>60%</b> dele. Cada exercício pode ser feito até <b>${Regras.TENTATIVAS_POR_EXERCICIO} vezes</b>; sem atingir 60%, o aluno assiste à aula de novo e ganha novas tentativas.${course.requiresPtam ? ' O curso exige a entrega de um trabalho em PDF, que precisa ser aprovado para o certificado sair.' : ''}`
        : `O curso é composto por ${n} aulas. Cada aula contém um exercício, e a aula seguinte é liberada assim que o aluno acerta pelo menos <b>60%</b> dele. Cada exercício pode ser feito até <b>${Regras.TENTATIVAS_POR_EXERCICIO} vezes</b>, e vale a maior nota. O curso tem prazo de participação de <b>${courseDeadlineDays(course)} dias</b> contados a partir da data de inscrição (até <b>${fmtDay(Regras.diaLimiteCurso(SIM.day, courseDeadlineDays(course)))}</b>, para quem se inscreve hoje).`;
    const terms = excl
        ? ['Quem não atinge 60% em um exercício nas 3 tentativas precisa assistir à aula de novo, e ganha 3 novas tentativas.',
           `A PROVA FINAL será realizada na sede da CRECI-${esc(course.regional)}, em data e local a serem definidos pela Regional.`,
           'Quem não comparece à prova final é reprovado na turma. Com falta justificada, a Regional pode remarcar a prova uma vez.',
           'Quem não conclui as aulas on-line até o último dia da turma é reprovado nela e pode se inscrever em outra turma.',
           'Se reprovado, o aluno perde o acesso ao conteúdo do curso nesta turma e pode se inscrever em outra turma.',
           'Se aprovado, o certificado é disponibilizado após o lançamento da nota e o aluno continua com acesso ao conteúdo.']
        : ['Quem não atinge 60% em um exercício nas 3 tentativas precisa assistir à aula de novo, e ganha 3 novas tentativas.',
           'O exercício de cada aula deve ser feito em até 48 horas. Depois disso o aluno recebe um lembrete e, se não fizer o exercício em mais 24 horas, precisa assistir à aula de novo.',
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

// Cria a matrícula do corretor que está usando a plataforma
function confirmEnroll(courseId) {
    const course = courseById(courseId);
    if (!course || !aluno() || !$('#terms-check')?.checked) return;
    if (isEnrolled(courseId) || isCompleted(courseId)) return closeModal();
    const m = { id: newId('m'), corretor: aluno(), courseId, turmaId: undefined, enrolledDay: SIM.day, lessons: {}, status: 'andamento', pct: null, motivo: null, endDay: null, exam: null,
        regional: corretorRegional(aluno()) }; // a Regional do corretor hoje: é a que vale para os relatórios desta matrícula
    if (course.type === 'padrao') m.deadlineDays = courseDeadlineDays(course); // o prazo aceito nos termos não muda depois
    if (course.type === 'exclusivo') {
        const { turmas } = turmasForEnrollment(course);
        const turma = turmas.find(t => t.id === $('input[name="enroll-turma"]:checked')?.value) || turmas[0];
        if (!turma) return showToast('Não há turma disponível para inscrição.', 'warning');
        turma.seatsTaken += 1;
        m.turmaId = turma.id;
    }
    MATRICULAS.push(m);
    closeModal();
    const tail = course.type === 'padrao' ? ` Prazo de participação: até ${fmtDay(courseDeadlineDay(course, m))}.` : '';
    // no Exclusivo, a Aula 1 espera o início da turma
    const first = lessonRelease(m, 0);
    const when = first === SIM.day + 1 ? `amanhã (${fmtDay(first)})` : `em ${fmtDay(first)}, no início da turma`;
    showToast(`Inscrição confirmada em "${course.title}". A Aula 1 será liberada ${when}.${tail}`, 'success');
    pushNotif('corretor', { to: m.corretor, icon: 'book-open-check', title: 'Inscrição confirmada', msg: `${course.title}: a Aula 1 abre em ${fmtDay(first)}.${tail}` });
    refresh();
}

// O dia vira para todo mundo: prazos e lembretes valem para todas as matrículas em andamento, não só para quem clicou
function advanceDay() {
    SIM.day += 1;
    const released = [];
    matriculasAtivas().forEach(m => {
        const course = courseById(m.courseId);
        if (course) course.lessons.forEach((l, idx) => { if (lessonRelease(m, idx) === SIM.day) released.push(`${course.title}: ${l.title}`); });
    });
    // RN-06 / L-03: lembrete e reassistir; RN-07: ao vencer o prazo, o sistema avalia o aproveitamento
    const ativas = MATRICULAS.filter(m => m.status === 'andamento');
    ativas.forEach(checkActivityDeadlines);
    ativas.forEach(warnCourseDeadline);
    ativas.forEach(checkCompletion);

    if (released.length) {
        showToast(`Novo dia (${todayStr()}). Aula liberada: ${released[0]}${released.length > 1 ? ` e mais ${released.length - 1}` : ''}.`, 'success');
        released.forEach(r => pushNotif('corretor', { to: aluno(), icon: 'calendar-clock', title: 'Nova aula liberada', msg: r }));
    } else {
        showToast(`Novo dia simulado: ${todayStr()}.`, 'info');
    }
    refresh();
    if (STATE.classroom && !isEnrolled(STATE.classroom.courseId) && !STATE.classroom.review) closeModal();
    else if (STATE.classroom) renderClassroom();
}

// RN-07: faltando poucos dias para o prazo do curso Padrão acabar, o aluno é avisado (uma vez)
function warnCourseDeadline(m) {
    const course = courseById(m.courseId);
    if (!course || course.type !== 'padrao' || m.status !== 'andamento') return;
    if (!Regras.diaDeAvisarPrazo(SIM.day, m.enrolledDay, courseDeadlineDays(course, m))) return;
    pushNotif('corretor', { to: m.corretor, icon: 'hourglass', title: `Faltam ${Regras.AVISO_PRAZO_DIAS} dias para o prazo do curso`, msg: `${course.title}: o prazo de participação termina em ${fmtDay(courseDeadlineDay(course, m))}. Depois disso, o sistema decide pelo aproveitamento (mínimo de 60%).` });
}

// Código de validação no formato 0000-XXXX, sem repetir um código já emitido
function newCertCode(seed) {
    for (let n = 0; ; n++) {
        const h = hashStr(`${seed}-${CERTS.length}-${n}`);
        const code = `${String(1000 + (h % 9000))}-${(h.toString(36).toUpperCase() + 'XXXX').slice(0, 4)}`;
        if (!CERTS.some(c => c.code === code)) return code;
    }
}

// É o próprio corretor que está vendo o resultado acontecer?
function isMe(m) { return aluno() === m.corretor; }

/* Aprovação: encerra a matrícula como aprovada e emite o certificado (um por matrícula). */
function completeCourse(m, pct = null) {
    const course = courseById(m.courseId);
    if (!course || m.status === 'aprovado') return;
    Object.assign(m, { status: 'aprovado', pct, motivo: null, endDay: SIM.day, celebrar: true });
    const cert = buildCert(newId('cert'), newCertCode(m.id), m.corretor, m);
    CERTS.unshift(cert);
    pushNotif('corretor', { to: m.corretor, icon: 'award', title: 'Certificado disponível', msg: `${course.title}, ${course.hours}h. Código ${cert.code}. Conte como foi: avalie o curso em Meus Cursos.` });

    if (isMe(m)) showToast(`Parabéns! Você foi aprovado em "${course.title}"${pct != null ? ` com ${pct}%` : ''}. O certificado já está em Meus Certificados.`, 'success');
    else showToast(`${corretorNome(m.corretor)} foi aprovado em "${course.title}" e já pode emitir o certificado.`, 'success');
}

/*
 * Comemoração da aprovação (08/12/2026): janela com troféu, confete e atalho para o certificado.
 * A matrícula aprovada fica marcada (m.celebrar) até o corretor ver a janela. Assim, quem é aprovado
 * enquanto está fora (nota da prova ou trabalho aprovado por um administrador) vê a comemoração ao entrar.
 */
function showPendingCelebration() {
    if (!aluno()) return false;
    const m = matriculasDe().find(x => x.status === 'aprovado' && x.celebrar);
    if (!m) return false;
    // enquanto outra janela está aberta (sala de aula, termos), a comemoração espera
    if ($('#modal')?.classList.contains('active')) return false;
    delete m.celebrar;
    const course = courseById(m.courseId);
    const cert = CERTS.find(c => c.matriculaId === m.id);
    if (!course || !cert) return false;
    const cores = ['#b8953b', '#1d4ed8', '#16a34a', '#f59e0b', '#3b82f6', '#e3c26a'];
    const confete = Array.from({ length: 44 }, (_, i) =>
        `<i style="left:${(i * 37 + 11) % 100}%;background:${cores[i % cores.length]};--a:${((i * 7) % 20) / 10}s;--d:${2.2 + ((i * 13) % 14) / 10}s;${i % 3 === 0 ? 'width:6px;height:6px;border-radius:50%' : ''}"></i>`).join('');
    openModal({
        title: 'Curso concluído',
        icon: 'party-popper',
        body: `
        <div class="celebra" id="celebra">
            <div class="celebra-confete" aria-hidden="true">${confete}</div>
            <div class="celebra-trofeu"><i data-lucide="trophy"></i></div>
            <div class="celebra-titulo">Parabéns, ${esc(cert.name.split(' ')[0])}!</div>
            <p class="text-sm mt-2">Você foi aprovado em <b>${esc(course.title)}</b>${m.pct != null ? `, com <b>${m.pct}%</b>` : ''}.</p>
            <div class="celebra-codigo"><span class="label-mono">Certificado · ${course.hours}h</span><span class="font-mono font-bold">${esc(cert.code)}</span></div>
            <p class="text-xs text-muted mt-3">O seu certificado já está pronto em Meus Certificados.</p>
        </div>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Agora não</button>
                 ${m.rating ? '' : `<button class="btn btn-secondary" onclick="openRating('${course.id}')"><i data-lucide="star"></i> Avaliar o curso</button>`}
                 <button class="btn btn-primary" id="celebra-cert" onclick="goToCertificate('${cert.id}')"><i data-lucide="award"></i> Ver meu certificado</button>`,
    });
    salvarDados();
    return true;
}

// Leva o corretor a Meus Certificados e já abre o certificado, pronto para imprimir ou salvar em PDF
function goToCertificate(certId) {
    closeModal();
    switchView('certificados');
    openCertificate(certId);
}

/* RN-13: reprovado perde o acesso e (Padrão) pode se inscrever de novo.
   A matrícula não é apagada: fica como reprovada, com a nota e o PTAM, para o histórico (RN-14)
   e para o resultado poder ser refeito se a Regional corrigir a nota da prova. */
function failCourse(m, motivo, pct) {
    const course = courseById(m.courseId);
    if (!course || m.status !== 'andamento') return;
    Object.assign(m, { status: 'reprovado', pct, motivo, endDay: SIM.day });
    delete m.examNoticeShown;
    const why = {
        'prazo-encerrado': 'o prazo do curso terminou',
        'prova-presencial': 'a nota da prova ficou abaixo de 60%',
        'ptam-rejeitado': 'o trabalho do curso foi rejeitado pelo Administrador Master',
        'ausente-prova': 'a Regional registrou a sua ausência na prova presencial',
        'turma-encerrada': 'a turma terminou e as aulas on-line não foram concluídas',
    }[motivo] || 'o aproveitamento ficou abaixo de 60%';
    const next = course.type === 'padrao' ? 'Você pode se inscrever de novo.' : 'O acesso a esta turma foi encerrado. Você pode se inscrever em outra turma do curso.';
    pushNotif('corretor', { to: m.corretor, icon: 'circle-x', title: 'Resultado do curso: reprovado', msg: `${course.title}: ${why}${pct != null ? ` (${pct}%)` : ''}. ${next}` });
    if (isMe(m)) showToast(`Reprovado em "${course.title}": ${why}. ${next}`, 'error');
}

// A Regional corrigiu a nota de quem tinha reprovado pela prova: a matrícula volta a valer e o resultado é refeito
function reopenMatricula(m) {
    Object.assign(m, { status: 'andamento', pct: null, motivo: null, endDay: null });
}

// PTAM de uma matrícula (fila em dados.js)
function ptamOf(m) { return m ? PTAM_QUEUE.find(p => p.matriculaId === m.id) || null : null; }

// Decide a situação de uma matrícula pelas regras de regras.js (RN-09 a RN-13)
function checkCompletion(m) {
    const course = m && courseById(m.courseId);
    if (!course || m.status !== 'andamento') return;

    if (course.type === 'padrao') {
        const { acertos, totalQuestoes } = courseTotals(course, m);
        const r = Regras.avaliarPadrao({
            acertos, totalQuestoes,
            aulasConcluidas: course.lessons.filter(l => (m.lessons[l.id] || {}).done).length,
            totalAulas: course.lessons.length,
            diaAtual: SIM.day, inscricaoDia: m.enrolledDay, prazoDias: courseDeadlineDays(course, m),
            podeMelhorar: canImproveScore(course, m),
        });
        if (r.motivo === 'pode-refazer' && !m.retryNoticeShown) {
            m.retryNoticeShown = true;
            const msg = `${course.title}: todas as aulas concluídas, mas o aproveitamento está em ${r.pct}% (mínimo 60%). Refaça exercícios para melhorar a nota até ${fmtDay(courseDeadlineDay(course, m))}.`;
            pushNotif('corretor', { to: m.corretor, icon: 'rotate-ccw', title: 'Aproveitamento abaixo de 60%', msg });
            if (isMe(m)) showToast(msg, 'warning');
        }
        if (r.status === 'aprovado') completeCourse(m, r.pct);
        else if (r.status === 'reprovado') failCourse(m, r.motivo, r.pct);
        return;
    }

    // Exclusivo: PTAM rejeitado encerra a matrícula (o "Reapresentar" é que permite corrigir e enviar de novo).
    // O aluno pode se inscrever em outra turma do curso, como quem reprova na prova.
    if (course.requiresPtam && (ptamOf(m) || {}).status === 'rejected') return failCourse(m, 'ptam-rejeitado', null);

    // Exclusivo (L-28): a turma terminou e o aluno não concluiu as aulas on-line: reprovado na turma, pode entrar em outra
    const turma = m.turmaId ? turmaById(course, m.turmaId) : null;
    if (Regras.reprovaNoFimDaTurma({ turmaAte: turma && turma.classTo, hoje: isoOfDay(SIM.day), aulasOnlineConcluidas: onlineDoneCount(course, m), totalAulasOnline: onlineLessons(course).length })) {
        return failCourse(m, 'turma-encerrada', null);
    }

    // Exclusivo: o resultado é a prova presencial
    if (onlineDoneCount(course, m) < onlineLessons(course).length) return;
    const exam = m.exam;
    if (!exam || exam.score == null) {
        if (!m.examNoticeShown && isMe(m)) {
            m.examNoticeShown = true;
            showToast('Aulas online concluídas! Agora falta a prova presencial.', 'info');
        }
        return;
    }
    const r = Regras.avaliarExclusivo(exam.score);
    if (r.status === 'reprovado') return failCourse(m, r.motivo, r.pct);
    if (course.requiresPtam) {
        const ptam = ptamOf(m);
        if (!ptam || ptam.status !== 'completed') return; // fica "aguardando PTAM"
    }
    completeCourse(m, r.pct);
}
