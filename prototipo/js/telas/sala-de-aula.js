/*
 * Sala de aula: lista de aulas, vídeo, exercícios, prova presencial e envio do PTAM.
 */
'use strict';

function openClassroom(courseId, review = false) {
    const course = courseById(courseId);
    if (!course) return showToast('Curso não encontrado.', 'error');
    if (!review && !isEnrolled(courseId)) {
        if (isCompleted(courseId)) review = true;
        else return showToast('Inscreva-se no curso para acessar as aulas.', 'warning');
    }
    STATE.classroom = { courseId, review, lessonIdx: null, watched: false, answers: {}, result: null };
    renderClassroom();
}

function renderClassroom() {
    const cr = STATE.classroom;
    if (!cr) return;
    const course = courseById(cr.courseId);
    if (!course) return closeModal();
    if (cr.lessonIdx === null) renderClassroomList(course);
    else renderLesson(course, cr.lessonIdx);
}

function renderClassroomList(course) {
    const cr = STATE.classroom;
    const excl = course.type === 'exclusivo';
    const prog = courseProgress(course);

    const lessonsHTML = course.lessons.map((lesson, idx) => {
        const st = cr.review ? { key: 'review' } : lessonState(course, idx);
        const clickable = cr.review || ['available', 'done', 'scheduled', 'failed'].includes(st.key);
        const cls = { done: 'is-done', locked: 'is-locked', scheduled: 'is-scheduled' }[st.key] || '';
        const numIcon = st.key === 'done' ? '<i data-lucide="check"></i>' : st.key === 'locked' ? '<i data-lucide="lock"></i>' : lesson.type === 'presencial' ? '<i data-lucide="map-pin"></i>' : String(idx + 1);
        const meta = [
            lesson.type === 'presencial' ? 'Presencial' : 'Vídeo',
            lesson.duration,
            lesson.quiz ? 'Exercício (conta para a nota final)' : '',
            lesson.pdf || lesson.text ? 'Material de apoio' : '',
            st.score != null && lesson.type !== 'presencial' ? `Nota ${st.score}%` : '',
            st.score != null && lesson.type === 'presencial' ? `Nota ${st.score}%` : '',
        ].filter(Boolean).join(' · ');
        const right = st.key === 'locked' ? `<span class="text-[11px] text-muted text-right">${esc(st.reason)}</span>`
            : st.key === 'scheduled' ? `<span class="badge badge-gold">${esc(st.reason.replace('Prova agendada: ', ''))}</span>`
            : st.key === 'failed' ? `<span class="badge badge-danger">Reprovado</span>`
            : st.key === 'done' ? `<span class="badge badge-success">Concluída</span>`
            : st.key === 'available' && st.mustRewatch ? `<span class="badge badge-danger">Reassistir</span>`
            : st.key === 'available' && st.reminded ? `<span class="badge badge-warning">Pendente</span>`
            : st.key === 'available' ? `<i data-lucide="chevron-right" class="text-muted" style="width:16px;height:16px"></i>` : '';
        const tag = clickable ? 'button' : 'div';
        return `
        <${tag} class="lesson ${cls}" ${clickable ? `onclick="openLesson(${idx})"` : 'aria-disabled="true"'}>
            <span class="lesson-num">${numIcon}</span>
            <span class="flex-1 min-w-0">
                <span class="block text-sm font-semibold">${esc(lesson.title)}</span>
                <span class="block text-[11px] text-muted mt-0.5">${meta}</span>
            </span>
            ${right}
        </${tag}>`;
    }).join('');

    const body = `
        <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="badge ${excl ? 'badge-gold' : 'badge-primary'}">${excl ? 'Exclusivo' : 'Padrão'}</span>
            <span class="text-xs text-muted">${esc(courseEdition(course))} · ${course.hours}h · ${esc(course.modality)}</span>
        </div>
        <p class="text-sm text-muted mb-4">${esc(course.description)}</p>

        ${cr.review ? `
        <div class="alert alert-success mb-4"><i data-lucide="eye"></i><div><b>Modo consulta.</b> ${isCompleted(course.id) ? `Curso concluído em ${esc(PROGRESS.completed[course.id].date)}. O conteúdo continua aberto, mas não é possível se inscrever de novo.` : 'Visualização do conteúdo, sem registrar progresso.'}</div></div>` : `
        <div class="flex flex-wrap items-center gap-3 mb-4">
            <div class="progress flex-1 ${excl ? 'gold' : ''}" style="min-width:160px"><span style="width:${prog.pct}%"></span></div>
            <span class="font-mono text-xs font-bold">${prog.done}/${prog.total} aulas</span>
        </div>
        <div class="alert alert-info mb-4"><i data-lucide="calendar-days"></i><div class="flex-1">A Aula 1 abre no dia seguinte à inscrição. As demais abrem assim que você conclui o exercício da anterior. Faça cada exercício em até 48 horas. Hoje (simulado): <b class="font-mono">${todayStr()}</b>.</div><button class="btn btn-secondary btn-sm" onclick="advanceDay()"><i data-lucide="calendar-plus"></i> +1 dia</button></div>`}

        <div class="label-mono mb-2">Aulas</div>
        <div class="space-y-2">${lessonsHTML}</div>
        ${course.requiresPtam && !cr.review ? ptamSection(course) : ''}`;

    openModal({
        title: course.title,
        icon: course.icon,
        size: 'lg',
        body,
        footer: `<button class="btn btn-secondary" onclick="closeModal()">Fechar</button>`,
    });
}

function openLesson(idx) {
    const cr = STATE.classroom;
    if (!cr) return;
    const course = courseById(cr.courseId);
    if (!cr.review) {
        const st = lessonState(course, idx);
        if (st.key === 'locked') return showToast(st.reason, 'warning');
    }
    const lp = (PROGRESS.enrollments[cr.courseId]?.lessons || {})[course.lessons[idx].id] || {};
    Object.assign(cr, { lessonIdx: idx, watched: !!lp.done || !!lp.watched, answers: {}, result: null, retrying: false });
    renderClassroom();
    $('#modal-body').scrollTop = 0;
}

function backToLessons() {
    if (!STATE.classroom) return;
    STATE.classroom.lessonIdx = null;
    renderClassroom();
    $('#modal-body').scrollTop = 0;
}

function quizFor(courseId, idx) {
    const start = hashStr(`${courseId}-${idx}`) % QUESTION_BANK.length;
    return [0, 2, 4].map(k => QUESTION_BANK[(start + k) % QUESTION_BANK.length]);
}

function renderLesson(course, idx) {
    const cr = STATE.classroom;
    const lesson = course.lessons[idx];
    const st = cr.review ? { key: 'review' } : lessonState(course, idx);
    let content = '';

    if (lesson.type === 'presencial') {
        content = examSection(course, st);
    } else {
        // Vídeo enviado por quem criou o curso; sem vídeo, o protótipo mostra um vídeo simulado
        content = lesson.video ? `
        <video class="lesson-video mb-4" controls preload="metadata" playsinline src="${esc(lesson.video.url)}" onended="videoEnded()" aria-label="Vídeo da aula ${esc(lesson.title)}"></video>` : `
        <div class="video-mock mb-4">
            <div class="video-play"><i data-lucide="play"></i></div>
            <div class="video-bar"><span>${cr.watched || st.key === 'done' ? lesson.duration : '00:00'}</span><div class="progress"><span style="width:${cr.watched || st.key === 'done' ? 100 : 0}%;background:#fff"></span></div><span>${lesson.duration}</span></div>
        </div>`;
        content += supportSection(lesson);

        if (cr.review) {
            content += `<div class="alert alert-success"><i data-lucide="eye"></i><div>Conteúdo aberto para consulta.</div></div>`;
        } else if (cr.result && lesson.quiz) {
            content += quizSection(course, idx); // mostra o gabarito logo após o envio
        } else if (st.key === 'done' && !cr.retrying) {
            content += `<div class="alert alert-success"><i data-lucide="circle-check"></i><div>Aula concluída${st.score != null ? ` com nota <b>${st.score}%</b>${lesson.quiz ? ' (vale a maior nota entre as tentativas)' : ''}` : ''}.</div></div>`;
            if (lesson.quiz && st.attemptsLeft > 0 && st.score < 100 && isEnrolled(course.id)) {
                content += `<button class="btn btn-secondary mt-3" onclick="retryQuiz()"><i data-lucide="rotate-ccw"></i> Refazer exercício (${st.attemptsLeft} ${st.attemptsLeft === 1 ? 'tentativa restante' : 'tentativas restantes'})</button>`;
            }
        } else if (!cr.watched) {
            if (st.mustRewatch) content += `<div class="alert alert-danger mb-3"><i data-lucide="rotate-ccw"></i><div>O exercício não foi feito no prazo. Assista à aula de novo para liberar o exercício.</div></div>`;
            content += `<button class="btn btn-primary" onclick="markWatched()"><i data-lucide="circle-play"></i> Marcar vídeo como assistido</button>
                        <p class="text-xs text-muted mt-2">${lesson.video ? 'Ao terminar o vídeo, a aula é marcada como assistida. No protótipo, o botão permite pular essa espera.' : 'No protótipo, o vídeo é simulado.'}</p>`;
        } else if (!lesson.quiz) {
            content += `<button class="btn btn-success" onclick="completeLesson()"><i data-lucide="check"></i> Concluir aula</button>`;
        } else {
            if (st.reminded) content += `<div class="alert alert-warning mb-3"><i data-lucide="alarm-clock"></i><div>Prazo de 48 horas vencido. Faça o exercício hoje; senão, será preciso assistir à aula de novo.</div></div>`;
            content += quizSection(course, idx);
        }
    }

    openModal({
        title: course.title,
        icon: course.icon,
        size: 'lg',
        body: `
            <button class="btn btn-ghost btn-sm mb-3" onclick="backToLessons()"><i data-lucide="arrow-left"></i> Voltar às aulas</button>
            <div class="label-mono">Aula ${idx + 1} de ${course.lessons.length} · ${lesson.type === 'presencial' ? 'Presencial' : 'Vídeo'} · ${lesson.duration}</div>
            <h3 class="text-lg font-bold mt-1 mb-4">${esc(lesson.title)}</h3>
            ${content}`,
        footer: `<button class="btn btn-secondary" onclick="closeModal()">Fechar</button>`,
    });
}

function quizSection(course, idx) {
    const cr = STATE.classroom;
    const questions = quizFor(course.id, idx);
    const res = cr.result;
    // O gabarito só aparece quando não há mais o que melhorar; antes disso, refazer seria só copiar a resposta.
    const showKey = res && (res.attemptsLeft === 0 || res.correct === res.total);
    return `
    <div class="section-title" style="margin-top:.5rem">Exercício do dia</div>
    <form id="quiz-form" class="space-y-3" onsubmit="submitQuiz(event)">
        ${questions.map((q, qi) => `
        <fieldset class="quiz-q">
            <legend class="text-sm font-semibold mb-2">${qi + 1}. ${esc(q.q)}</legend>
            ${q.options.map((opt, oi) => {
                let cls = '';
                if (showKey) { if (oi === q.answer) cls = 'correct'; else if (cr.answers[qi] === oi) cls = 'wrong'; }
                return `<label class="quiz-opt ${cls}"><input type="radio" name="q${qi}" value="${oi}" ${cr.answers[qi] === oi ? 'checked' : ''} ${res ? 'disabled' : ''} onchange="setAnswer(${qi}, ${oi})"> ${esc(opt)}</label>`;
            }).join('')}
        </fieldset>`).join('')}
        ${res ? `
            <div class="alert alert-info">
                <i data-lucide="clipboard-check"></i>
                <div class="flex-1">Tentativa ${res.attempt} de ${Regras.TENTATIVAS_POR_EXERCICIO}: você acertou <b>${res.correct} de ${res.total}</b> (${res.score}%). Sua melhor nota neste exercício é <b>${res.best}%</b> e é ela que entra na nota final do curso (mínimo de 60% no total). A próxima aula já está liberada.</div>
            </div>
            <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-primary" onclick="backToLessons()"><i data-lucide="list"></i> Voltar às aulas</button>
                ${res.attemptsLeft > 0 && res.best < 100 && isEnrolled(course.id) ? `<button type="button" class="btn btn-secondary" onclick="retryQuiz()"><i data-lucide="rotate-ccw"></i> Refazer (${res.attemptsLeft} ${res.attemptsLeft === 1 ? 'restante' : 'restantes'})</button>` : ''}
            </div>` : `
            <button type="submit" class="btn btn-primary"><i data-lucide="send"></i> Enviar respostas</button>`}
    </form>`;
}

function markWatched() {
    const cr = STATE.classroom;
    if (!cr) return;
    cr.watched = true;
    const course = courseById(cr.courseId);
    const enr = PROGRESS.enrollments[cr.courseId];
    if (enr) {
        const id = course.lessons[cr.lessonIdx].id;
        const lp = enr.lessons[id] || {};
        enr.lessons[id] = lp.mustRewatch
            ? { ...lp, watched: true, mustRewatch: false, deadlineFrom: PROGRESS.simDay }
            : { ...lp, watched: true };
    }
    renderClassroom();
}

// Fim do vídeo de verdade: conta como assistido (uma vez só, e não no modo consulta)
function videoEnded() {
    const cr = STATE.classroom;
    if (cr && !cr.review && !cr.watched) markWatched();
}

/* PDF e texto de apoio da aula (L-11), opcionais. Ficam abertos também no modo consulta. */
function supportSection(lesson) {
    if (!lesson.pdf && !lesson.text) return '';
    return `
        <div class="mb-4">
            <div class="label-mono mb-2">Material de apoio</div>
            ${lesson.text ? `<div class="panel panel-body text-sm support-text mb-2" style="box-shadow:none">${esc(lesson.text)}</div>` : ''}
            ${lesson.pdf ? `<a class="file-pill" href="${esc(lesson.pdf.url)}" target="_blank" rel="noopener" title="Abrir ${esc(lesson.pdf.name)} em outra aba"><i data-lucide="file-text"></i><span class="file-pill-name">${esc(lesson.pdf.name)}</span><span class="text-muted">${esc(Regras.formatarTamanho(lesson.pdf.size))} · abrir</span></a>` : ''}
        </div>`;
}

function setAnswer(qi, oi) {
    if (STATE.classroom) STATE.classroom.answers[qi] = oi;
}

function submitQuiz(event) {
    if (event) event.preventDefault();
    const cr = STATE.classroom;
    if (!cr) return;
    const course = courseById(cr.courseId);
    const lesson = course.lessons[cr.lessonIdx];
    const questions = quizFor(course.id, cr.lessonIdx);
    if (questions.some((_, qi) => cr.answers[qi] === undefined)) return showToast('Responda todas as perguntas antes de enviar.', 'warning');

    const enr = PROGRESS.enrollments[course.id];
    const lp0 = (enr?.lessons || {})[lesson.id] || {};
    const prev = quizAttempts(lp0);
    if (Regras.tentativasRestantes(prev) === 0) return showToast(`Você já usou as ${Regras.TENTATIVAS_POR_EXERCICIO} tentativas deste exercício.`, 'info');
    const correct = questions.filter((q, qi) => cr.answers[qi] === q.answer).length;
    const score = Regras.percentual(correct, questions.length);
    const attempts = [...prev, { acertos: correct, dia: PROGRESS.simDay }];
    const best = Regras.melhorTentativa(attempts).acertos;
    const bestScore = Regras.percentual(best, questions.length);
    cr.result = { score, correct, total: questions.length, attempt: attempts.length, attemptsLeft: Regras.tentativasRestantes(attempts), best: bestScore };
    cr.retrying = false;

    if (enr) {
        // correct/score guardam a MELHOR tentativa; doneDay é o dia da primeira (libera a aula seguinte)
        enr.lessons[lesson.id] = { ...lp0, attempts, correct: best, score: bestScore, total: questions.length, done: true, doneDay: lp0.doneDay ?? PROGRESS.simDay };
    }
    showToast(`Tentativa ${attempts.length} de ${Regras.TENTATIVAS_POR_EXERCICIO}: ${correct} de ${questions.length} (${score}%). Melhor nota: ${bestScore}%.`, 'info');
    checkCompletion(course.id);

    // Aprovado ou reprovado encerra a inscrição: fecha a sala de aula
    if (!isEnrolled(course.id)) { closeModal(); refresh(); return; }
    renderClassroom();
    refresh();
}

function retryQuiz() {
    const cr = STATE.classroom;
    if (!cr) return;
    Object.assign(cr, { answers: {}, result: null, retrying: true });
    renderClassroom();
}

function completeLesson() {
    const cr = STATE.classroom;
    if (!cr) return;
    const course = courseById(cr.courseId);
    const lesson = course.lessons[cr.lessonIdx];
    const enr = PROGRESS.enrollments[course.id];
    if (!enr) return;
    enr.lessons[lesson.id] = { ...(enr.lessons[lesson.id] || {}), done: true, score: null, doneDay: PROGRESS.simDay };
    showToast(`Aula "${lesson.title}" concluída.`, 'success');
    checkCompletion(course.id);
    if (!isEnrolled(course.id)) { closeModal(); refresh(); return; }
    cr.lessonIdx = null;
    renderClassroom();
    refresh();
}

/* Prova presencial (D-03): data e local definidos pela Regional para a turma; a nota é lançada pela Regional */
function examSection(course) {
    const cr = STATE.classroom;
    const exam = PROGRESS.exams[course.id];
    const schedule = turmaExam(course);
    const header = `
        <div class="alert alert-info mb-4"><i data-lucide="map-pin"></i><div>A prova presencial é agendada pela Regional para toda a turma, e a nota é lançada por ela. É preciso <b>60% ou mais</b>. Abaixo disso, você perde o acesso a esta turma e pode se inscrever em outra.</div></div>`;

    if (cr.review) return header;
    if (exam && exam.score != null) {
        return header + (Regras.aprovadoExclusivo(exam.score)
            ? `<div class="alert alert-success"><i data-lucide="circle-check"></i><div>Nota da prova: <b>${exam.score}%</b>, aprovado.${course.requiresPtam && studentPtam(course.id)?.status !== 'completed' ? ' O certificado sai quando o PTAM for aprovado.' : ''}</div></div>`
            : `<div class="alert alert-danger"><i data-lucide="circle-x"></i><div>Nota da prova: <b>${exam.score}%</b>, abaixo do mínimo.</div></div>`);
    }
    if (!schedule) {
        return header + `<div class="alert alert-warning"><i data-lucide="hourglass"></i><div>A Regional ainda não agendou a prova desta turma. Você recebe uma notificação quando a data for definida.</div></div>`;
    }
    return header + `
        <div class="panel panel-body" style="box-shadow:none">
            <div class="label-mono mb-1">Prova agendada</div>
            <p class="text-lg font-bold">${esc(fmtExam(schedule))}</p>
            <p class="text-sm text-muted">${esc(schedule.place)}</p>
            <p class="text-xs text-muted mt-2">Leve documento com foto. Em caso de impedimento, procure a sua Regional.</p>
        </div>`;
}

/* PTAM (corretor) */
function studentPtam(courseId) {
    return PTAM_QUEUE.find(p => p.courseId === courseId && p.corretor === STUDENT_NAME());
}

function ptamSection(course) {
    const p = studentPtam(course.id);
    const canUpload = !p || p.status === 'resubmit';
    const st = p ? PTAM_STATUS[p.status] : null;
    return `
    <div class="section-title">Envio do PTAM (PDF)</div>
    ${p ? `
    <div class="panel mb-3" style="box-shadow:none">
        <div class="panel-body flex flex-wrap items-center gap-3">
            <i data-lucide="file-text" class="text-danger" style="width:22px;height:22px"></i>
            <div class="flex-1 min-w-0">
                <div class="font-semibold text-sm truncate">${esc(p.document)}</div>
                <div class="text-xs text-muted">Enviado em ${esc(p.submittedAt)}</div>
            </div>
            <span class="badge ${st.badge}"><i data-lucide="${st.icon}"></i> ${st.label}</span>
        </div>
        ${p.note ? `<div class="px-4 pb-4 text-xs"><span class="label-mono">Comentário do avaliador</span><p class="mt-1">${esc(p.note)}</p></div>` : ''}
    </div>` : ''}
    ${canUpload ? `
    <label class="dropzone">
        <input type="file" accept="application/pdf,.pdf" class="sr-only" onchange="handlePtamFile(this, '${course.id}')">
        <i data-lucide="upload-cloud"></i>
        <span class="block text-sm font-semibold">${p ? 'Enviar PTAM corrigido' : 'Selecionar arquivo PDF'}</span>
        <span class="block text-xs text-muted mt-1">Apenas .pdf, até 10 MB</span>
    </label>` : p.status === 'rejected'
        ? `<p class="text-xs text-muted">Parecer rejeitado. Não é possível reenviar nesta turma; procure a sua Regional.</p>`
        : `<p class="text-xs text-muted">${p.status === 'completed' ? 'Parecer aprovado.' : 'Aguarde a análise. Você será avisado quando o status mudar.'}</p>`}`;
}

function handlePtamFile(input, courseId) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) return showToast('Envie o PTAM em formato PDF.', 'error');
    if (file.size > 10 * 1024 * 1024) return showToast('O arquivo passa de 10 MB.', 'error');

    const course = courseById(courseId);
    let p = studentPtam(courseId);
    if (p && p.status !== 'resubmit') return showToast('Já existe um PTAM em análise para este curso.', 'warning');

    if (p) {
        Object.assign(p, { document: file.name, submittedAt: todayStr(), status: 'analyzing', note: '' });
    } else {
        p = { id: newId('p'), courseId, corretor: STUDENT_NAME(), creci: `CRECI-${course.regional} ${USERS.corretor.creci}`, regional: course.regional, document: file.name, submittedAt: todayStr(), status: 'analyzing', note: '' };
        PTAM_QUEUE.unshift(p);
    }
    pushNotif('admin_master', { icon: 'inbox', title: 'Novo PTAM na fila', msg: `${STUDENT_NAME()} enviou ${file.name}.` });
    showToast(`"${file.name}" enviado. Status: Em análise.`, 'success');
    renderClassroom();
    refresh();
}
