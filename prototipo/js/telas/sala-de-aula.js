/*
 * Sala de aula: lista de aulas, vídeo, exercícios, prova presencial e envio do PTAM.
 */
'use strict';

/* ---------- Abertura e lista de aulas ---------- */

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

/**
 * Botão "Continuar": abre direto a próxima aula que o aluno pode fazer.
 * Se ela ainda está trancada, mostra a lista de aulas, que explica o motivo.
 */
function continueCourse(courseId) {
    openClassroom(courseId);
    const cr = STATE.classroom;
    if (!cr || cr.review) return;
    const next = nextLessonInfo(courseById(courseId));
    if (next && next.state.key !== 'locked') openLesson(next.idx);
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
    // Até quando: no Padrão, o prazo do aluno; no Exclusivo, as datas da turma dele
    const enr = matriculaAtiva(course.id);
    const turma = excl ? studentTurma(course) : null;
    let ate = '';
    if (enr && !excl) {
        const fim = courseDeadlineDay(course, enr), faltam = fim - SIM.day;
        ate = ` <span id="course-deadline">Prazo do curso: até <b class="font-mono">${fmtDay(fim)}</b> (${faltam > 0 ? `faltam ${faltam} dia${faltam === 1 ? '' : 's'}` : 'último dia'}).</span>`;
    } else if (enr && turma && turma.classFrom) {
        ate = ` <span id="course-deadline">${esc(turma.name)}: aulas de <b class="font-mono">${isoToBr(turma.classFrom)}</b> a <b class="font-mono">${isoToBr(turma.classTo)}</b>. Conclua as aulas on-line até o fim da turma.</span>`;
    }

    const lessonsHTML = course.lessons.map((lesson, idx) => {
        const st = cr.review ? { key: 'review' } : lessonState(course, idx);
        const clickable = cr.review || ['available', 'done', 'scheduled', 'failed'].includes(st.key);
        const cls = { done: 'is-done', locked: 'is-locked', scheduled: 'is-scheduled' }[st.key] || '';
        const numIcon = st.key === 'done' ? '<i data-lucide="check"></i>'
            : st.key === 'locked' ? '<i data-lucide="lock"></i>'
            : lesson.type === 'presencial' ? '<i data-lucide="map-pin"></i>' : String(idx + 1);
        const meta = [
            lesson.type === 'presencial' ? 'Presencial' : 'Vídeo',
            lesson.duration,
            // No Exclusivo, o exercício só libera a aula seguinte: o resultado final é a prova presencial
            lesson.quiz ? (cr.review && isCompleted(course.id) ? 'Exercício com as respostas certas'
                : excl ? 'Exercício (libera a próxima aula)' : 'Exercício (conta para a nota final)') : '',
            lesson.pdf || lesson.text ? 'Material de apoio' : '',
            lessonCues(lesson).length ? 'Legendas e transcrição' : '',
            st.score != null ? `Nota ${st.score}%` : '',
        ].filter(Boolean).join(' · ');
        const right = st.key === 'locked' ? `<span class="text-[11px] text-muted text-right">${esc(st.reason)}</span>`
            : st.key === 'scheduled' ? `<span class="badge badge-gold">${st.held ? 'Aguardando nota' : st.missed ? 'Pedir nova data' : esc(st.reason.replace(/^Prova (agendada|remarcada): /, ''))}</span>`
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
        <div class="alert alert-success mb-4"><i data-lucide="eye"></i><div><b>Modo consulta.</b> ${isCompleted(course.id) ? `Curso concluído em ${esc(matriculaTo(matriculaAprovada(course.id)))}. O conteúdo continua aberto, mas não é possível se inscrever de novo.` : 'Visualização do conteúdo, sem registrar progresso.'}</div></div>` : `
        <div class="flex flex-wrap items-center gap-3 mb-4">
            <div class="progress flex-1 ${excl ? 'gold' : ''}" style="min-width:160px"><span style="width:${prog.pct}%"></span></div>
            <span class="font-mono text-xs font-bold">${prog.done}/${prog.total} aulas</span>
        </div>
        <div class="alert alert-info mb-4"><i data-lucide="calendar-days"></i><div class="flex-1">${excl ? 'A Aula 1 abre no dia seguinte à inscrição, mas não antes do início da turma.' : 'A Aula 1 abre no dia seguinte à inscrição.'} As demais abrem assim que você conclui o exercício da anterior. Faça cada exercício em até 48 horas.${ate} Hoje (simulado): <b class="font-mono">${todayStr()}</b>.</div><button class="btn btn-secondary btn-sm" onclick="advanceDay()"><i data-lucide="calendar-plus"></i> +1 dia</button></div>`}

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

/* ---------- Aula aberta ---------- */

function openLesson(idx) {
    const cr = STATE.classroom;
    if (!cr) return;
    const course = courseById(cr.courseId);
    if (!cr.review) {
        const st = lessonState(course, idx);
        if (st.key === 'locked') return showToast(st.reason, 'warning');
    }
    const lp = (matriculaAtiva(cr.courseId)?.lessons || {})[course.lessons[idx].id] || {};
    stopMockVideo();
    Object.assign(cr, { lessonIdx: idx, watched: !!lp.done || !!lp.watched, answers: {}, result: null,
        retrying: false, mock: null });
    renderClassroom();
    $('#modal-body').scrollTop = 0;
}

function backToLessons() {
    if (!STATE.classroom) return;
    stopMockVideo();
    STATE.classroom.lessonIdx = null;
    renderClassroom();
    $('#modal-body').scrollTop = 0;
}

/** Botão para a aula seguinte, quando ela já está aberta para o aluno. */
function nextLessonBtn(course, idx) {
    const cr = STATE.classroom;
    const prox = course.lessons[idx + 1];
    if (!prox || prox.type === 'presencial' || (cr && cr.review) || !isEnrolled(course.id)) return '';
    if (lessonState(course, idx + 1).key !== 'available') return '';
    return `<button type="button" class="btn btn-primary" id="btn-next-lesson" onclick="openLesson(${idx + 1})"><i data-lucide="arrow-right"></i> Ir para a próxima aula</button>`;
}

/** Perguntas do exercício da aula, escritas por quem criou o curso. */
function quizFor(courseId, idx) {
    const course = courseById(courseId);
    return lessonQuestions(course && course.lessons[idx]);
}

function renderLesson(course, idx) {
    const cr = STATE.classroom;
    const lesson = course.lessons[idx];
    const st = cr.review ? { key: 'review' } : lessonState(course, idx);
    let content = '';

    if (lesson.type === 'presencial') {
        content = examSection(course);
    } else {
        // Vídeo guardado em outro navegador (ou apagado): o aluno vê o vídeo simulado e um aviso
        if (lesson.video && lesson.video.missing) content = `<div class="alert alert-warning mb-2"><i data-lucide="triangle-alert"></i><div>O vídeo "${esc(lesson.video.name)}" não está guardado neste navegador. No sistema real ele fica no servidor.</div></div>`;
        content += lessonVideoHtml(course, lesson);
        content += transcriptSection(lesson);
        content += supportSection(lesson);

        if (cr.review) {
            content += `<div class="alert alert-success"><i data-lucide="eye"></i><div>Conteúdo aberto para consulta.</div></div>`;
            content += answerKeySection(course, idx);
        } else if (cr.result && lesson.quiz) {
            content += quizSection(course, idx); // mostra o gabarito logo após o envio
        } else if (st.key === 'done' && !cr.retrying) {
            content += `<div class="alert alert-success"><i data-lucide="circle-check"></i><div>Aula concluída${st.score != null ? ` com nota <b>${st.score}%</b>${lesson.quiz ? ' (vale a maior nota entre as tentativas)' : ''}` : ''}.</div></div>`;
            if (lesson.quiz && st.attemptsLeft > 0 && st.score < 100 && isEnrolled(course.id)) {
                content += `<button class="btn btn-secondary mt-3" onclick="retryQuiz()"><i data-lucide="rotate-ccw"></i> Refazer exercício (${st.attemptsLeft} ${st.attemptsLeft === 1 ? 'tentativa restante' : 'tentativas restantes'})</button>`;
            }
            const proxima = nextLessonBtn(course, idx);
            if (proxima) content += `<div class="mt-3">${proxima}</div>`;
        } else if (!cr.watched) {
            if (st.mustRewatch) content += `<div class="alert alert-danger mb-3" id="rewatch-alert"><i data-lucide="rotate-ccw"></i><div>${st.porNota ? `Você não atingiu 60% nas ${Regras.TENTATIVAS_POR_EXERCICIO} tentativas do exercício. Assista à aula de novo para ganhar ${Regras.TENTATIVAS_POR_EXERCICIO} novas tentativas.` : 'O exercício não foi feito no prazo. Assista à aula de novo para liberar o exercício.'}</div></div>`;
            content += `<button class="btn btn-primary" onclick="markWatched()"><i data-lucide="circle-play"></i> Marcar vídeo como assistido</button>
                        <p class="text-xs text-muted mt-2">${lesson.video ? 'Ao terminar o vídeo, a aula é marcada como assistida. No protótipo, o botão permite pular essa espera.' : 'No protótipo, o vídeo é simulado: aperte o play para vê-lo andar (60 vezes mais rápido) ou use o botão para pular.'}</p>`;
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

/* ---------- Exercício e gabarito ---------- */

/**
 * Gabarito no modo consulta, só para quem já concluiu o curso.
 * Mostra a alternativa certa de cada pergunta e a nota do aluno; não aceita resposta.
 */
function answerKeySection(course, idx) {
    const m = matriculaAprovada(course.id);
    const questions = quizFor(course.id, idx);
    if (!m || !questions.length) return '';
    const lp = m.lessons[course.lessons[idx].id] || {};
    return `
    <div class="section-title">Exercício da aula · respostas certas</div>
    <p class="text-xs text-muted mb-3">${lp.score != null ? `Sua nota neste exercício: <b>${lp.score}%</b>${lp.total ? ` (${lp.correct} de ${lp.total})` : ''}. ` : ''}A alternativa certa de cada pergunta está destacada. Aqui é só consulta: não muda a sua nota.</p>
    <div class="space-y-3 answer-key" id="answer-key">
        ${questions.map((q, qi) => `
        <fieldset class="quiz-q">
            <legend class="text-sm font-semibold mb-2">${qi + 1}. ${esc(q.q)}</legend>
            ${q.options.map((opt, oi) => `<div class="quiz-opt ${oi === q.answer ? 'correct' : ''}"><i data-lucide="${oi === q.answer ? 'circle-check' : 'circle'}" style="width:16px;height:16px;flex:none"></i> ${esc(opt)}${oi === q.answer ? ' <span class="sr-only">(resposta certa)</span>' : ''}</div>`).join('')}
        </fieldset>`).join('')}
    </div>`;
}

function quizSection(course, idx) {
    const cr = STATE.classroom;
    const questions = quizFor(course.id, idx);
    const res = cr.result;
    // O gabarito só aparece quando não há mais o que melhorar; antes disso, refazer seria copiar a resposta.
    // Quem vai reassistir a aula também não vê o gabarito: ainda vai responder de novo.
    const showKey = res && (res.correct === res.total || (res.attemptsLeft === 0 && res.passed));
    const lpAtual = (matriculaAtiva(course.id)?.lessons || {})[course.lessons[idx].id] || {};
    const usadas = quizAttempts(lpAtual).length;
    return `
    <div class="section-title" style="margin-top:.5rem">Exercício da aula · ${questions.length} ${questions.length === 1 ? 'pergunta' : 'perguntas'}</div>
    ${!res && !lpAtual.done ? `<p class="text-xs text-muted mb-3" id="quiz-rule">Tentativa ${usadas + 1} de ${Regras.TENTATIVAS_POR_EXERCICIO}. Para concluir a aula e liberar a próxima, acerte pelo menos <b>60%</b>${lpAtual.score != null ? ` (sua melhor nota até agora: ${lpAtual.score}%)` : ''}.</p>` : ''}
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
                <div class="flex-1">Tentativa ${res.attempt} de ${Regras.TENTATIVAS_POR_EXERCICIO}: você acertou <b>${res.correct} de ${res.total}</b> (${res.score}%). Sua melhor nota neste exercício é <b>${res.best}%</b>${course.type === 'exclusivo' ? '. Neste curso, o exercício libera a aula seguinte; o resultado final é a nota da prova presencial.' : ' e é ela que entra na nota final do curso (mínimo de 60% no total).'} ${res.passed ? 'A próxima aula já está liberada.' : res.rewatch ? `<b>Você usou as ${Regras.TENTATIVAS_POR_EXERCICIO} tentativas sem atingir 60%.</b> Assista à aula de novo para ganhar ${Regras.TENTATIVAS_POR_EXERCICIO} novas tentativas.` : 'Para concluir a aula e liberar a próxima, é preciso acertar pelo menos <b>60%</b> deste exercício.'}</div>
            </div>
            <div class="flex flex-wrap gap-2">
                ${res.rewatch ? `<button type="button" class="btn btn-primary" id="btn-rewatch" onclick="rewatchLesson()"><i data-lucide="rotate-ccw"></i> Reassistir a aula</button>` : ''}
                ${res.passed ? nextLessonBtn(course, idx) : ''}
                <button type="button" class="btn ${res.rewatch || (res.passed && nextLessonBtn(course, idx)) ? 'btn-secondary' : 'btn-primary'}" onclick="backToLessons()"><i data-lucide="list"></i> Voltar às aulas</button>
                ${res.attemptsLeft > 0 && res.best < 100 && isEnrolled(course.id) ? `<button type="button" class="btn btn-secondary" onclick="retryQuiz()"><i data-lucide="rotate-ccw"></i> Refazer (${res.attemptsLeft} ${res.attemptsLeft === 1 ? 'restante' : 'restantes'})</button>` : ''}
            </div>` : `
            <button type="submit" class="btn btn-primary"><i data-lucide="send"></i> Enviar respostas</button>`}
    </form>`;
}

/* ---------- Vídeo da aula ---------- */

function markWatched() {
    const cr = STATE.classroom;
    if (!cr) return;
    cr.watched = true;
    const course = courseById(cr.courseId);
    const enr = matriculaAtiva(cr.courseId);
    if (enr) {
        const id = course.lessons[cr.lessonIdx].id;
        const lp = enr.lessons[id] || {};
        enr.lessons[id] = lp.mustRewatch
            ? { ...lp, watched: true, mustRewatch: false, rewatchWhy: null, deadlineFrom: SIM.day }
            : { ...lp, watched: true };
    }
    renderClassroom();
}

/** Fim do vídeo (real ou simulado): marca a aula como assistida, uma vez só e fora do modo consulta. */
function videoEnded() {
    // Visto até o fim: da próxima vez começa do início, sem o aviso "Você parou em..."
    const key = currentVideoKey();
    if (key) VIDEO_POS[key] = 0;
    const cr = STATE.classroom;
    if (cr && !cr.review && !cr.watched) markWatched();
}

/** Chave da posição guardada do vídeo atual (pessoa, curso e aula), para continuar de onde parou. */
function currentVideoKey() {
    const cr = STATE.classroom;
    const course = cr && courseById(cr.courseId);
    const lesson = course && course.lessons[cr.lessonIdx];
    return lesson ? videoPosKey(course.id, lesson.id) : null;
}

function lessonCues(lesson) { return (lesson && lesson.captions && lesson.captions.cues) || []; }
function mockDuration(lesson) { return Regras.duracaoEmSegundos(lesson.duration) || 1800; }

// Endereço da legenda (WebVTT) gerada a partir das falas, para o <track> do vídeo
const captionUrls = new WeakMap();
function captionsUrl(lesson) {
    const cues = lessonCues(lesson);
    const cached = captionUrls.get(lesson);
    if (cached && cached.cues === cues) return cached.url;
    const url = URL.createObjectURL(new Blob([Regras.gerarVtt(cues)], { type: 'text/vtt' }));
    captionUrls.set(lesson, { cues, url });
    return url;
}

function lessonVideoHtml(course, lesson) {
    const cr = STATE.classroom;
    const key = videoPosKey(course.id, lesson.id);
    const real = !!(lesson.video && lesson.video.url);
    const cues = lessonCues(lesson);
    const dur = real ? null : mockDuration(lesson);
    if (!real && (!cr.mock || cr.mock.lessonIdx !== cr.lessonIdx)) {
        const pos = Regras.posicaoParaRetomar(VIDEO_POS[key], dur);
        cr.mock = { lessonIdx: cr.lessonIdx, pos, resumedFrom: pos, playing: false, cc: true };
    }
    // Aviso "Você parou em..." só ao abrir a aula; some quando o vídeo toca ou volta ao início
    const resume = real ? Regras.posicaoParaRetomar(VIDEO_POS[key], Infinity) : cr.mock.resumedFrom;
    const note = resume ? `
        <div class="resume-note mb-2" id="resume-note"><i data-lucide="history"></i><span class="flex-1">Você parou em <b class="font-mono">${Regras.formatarTempo(resume)}</b>. O vídeo continua desse ponto.</span><button type="button" class="link-btn" onclick="restartVideo()">Começar do início</button></div>` : '';
    if (real) {
        return `${note}
        <video id="lesson-video" class="lesson-video mb-4" controls preload="metadata" playsinline src="${esc(lesson.video.url)}" onended="videoEnded()" onloadedmetadata="videoResume(this)" ontimeupdate="videoProgress(this)" aria-label="Vídeo da aula ${esc(lesson.title)}">
            ${cues.length ? `<track kind="subtitles" srclang="pt-BR" label="Português" src="${captionsUrl(lesson)}" default>` : ''}
        </video>`;
    }
    const m = cr.mock;
    const cue = m.cc ? Regras.legendaNoTempo(cues, m.pos) : null;
    return `${note}
        <div class="video-mock mb-4" id="mock-player">
            <button type="button" class="video-play" id="mock-play" onclick="mockTogglePlay()" aria-label="${m.playing ? 'Pausar' : 'Reproduzir'} o vídeo simulado"><i data-lucide="${m.playing ? 'pause' : 'play'}"></i></button>
            <div class="video-caption" id="mock-caption" ${cue ? '' : 'hidden'}>${cue ? esc(cue.texto) : ''}</div>
            <div class="video-bar">
                <span id="mock-time">${Regras.formatarTempo(m.pos)}</span>
                <div class="progress mock-progress" onclick="mockSeek(event)" title="Clique para ir a outro ponto do vídeo"><span id="mock-bar" style="width:${Math.min(100, m.pos / dur * 100)}%;background:#fff"></span></div>
                <span>${Regras.formatarTempo(dur)}</span>
                ${cues.length ? `<button type="button" class="mock-cc ${m.cc ? 'on' : ''}" aria-pressed="${m.cc}" onclick="mockToggleCc()" title="Legendas">CC</button>` : ''}
            </div>
        </div>`;
}

// Vídeo de verdade: volta ao ponto em que a pessoa parou e guarda a posição enquanto ela assiste
function videoResume(v) {
    const key = currentVideoKey();
    const pos = key ? Regras.posicaoParaRetomar(VIDEO_POS[key], v.duration) : 0;
    if (pos) v.currentTime = pos;
    else hideResumeNote(); // a posição guardada era o fim: recomeça, sem o aviso
}

function videoProgress(v) {
    const key = currentVideoKey();
    if (key) VIDEO_POS[key] = Math.floor(v.currentTime);
    highlightCue(v.currentTime);
}

function restartVideo() {
    const key = currentVideoKey();
    if (key) VIDEO_POS[key] = 0;
    const v = $('#lesson-video');
    if (v) v.currentTime = 0;
    if (STATE.classroom && STATE.classroom.mock) { STATE.classroom.mock.pos = 0; updateMockVideo(); }
    hideResumeNote();
}

function hideResumeNote() {
    const m = STATE.classroom && STATE.classroom.mock;
    if (m) m.resumedFrom = 0;
    const n = $('#resume-note');
    if (n) n.remove();
}

// Clique num trecho da transcrição: o vídeo vai até ele
function seekVideo(sec) {
    const v = $('#lesson-video');
    if (v) { v.currentTime = sec; v.play && v.play().catch(() => {}); return; }
    const m = STATE.classroom && STATE.classroom.mock;
    if (!m) return;
    m.pos = sec;
    const key = currentVideoKey();
    if (key) VIDEO_POS[key] = sec;
    updateMockVideo();
}

// Vídeo simulado: anda 15 segundos a cada quarto de segundo (60 vezes mais rápido)
let mockTimer = null;

function mockTogglePlay() {
    const m = STATE.classroom && STATE.classroom.mock;
    if (!m) return;
    if (m.playing) return stopMockVideo();
    const course = courseById(STATE.classroom.courseId);
    const dur = mockDuration(course.lessons[STATE.classroom.lessonIdx]);
    if (m.pos >= dur) m.pos = 0;
    m.playing = true;
    hideResumeNote();
    clearInterval(mockTimer);
    mockTimer = setInterval(mockTick, 250);
    updateMockVideo();
}

function mockTick() {
    const cr = STATE.classroom;
    const m = cr && cr.mock;
    if (!m || !m.playing || cr.lessonIdx !== m.lessonIdx || !$('#mock-player')) return stopMockVideo();
    const dur = mockDuration(courseById(cr.courseId).lessons[cr.lessonIdx]);
    m.pos = Math.min(dur, m.pos + 15);
    const key = currentVideoKey();
    if (key) VIDEO_POS[key] = m.pos;
    if (m.pos >= dur) { stopMockVideo(); videoEnded(); return; }
    updateMockVideo();
}

function stopMockVideo() {
    clearInterval(mockTimer);
    mockTimer = null;
    const m = STATE.classroom && STATE.classroom.mock;
    if (m && m.playing) { m.playing = false; updateMockVideo(); }
}

function mockSeek(event) {
    const bar = event.currentTarget;
    const m = STATE.classroom && STATE.classroom.mock;
    if (!m || !bar) return;
    const rect = bar.getBoundingClientRect();
    const dur = mockDuration(courseById(STATE.classroom.courseId).lessons[STATE.classroom.lessonIdx]);
    seekVideo(Math.round(Math.max(0, Math.min(1, (event.clientX - rect.left) / (rect.width || 1))) * dur));
}

function mockToggleCc() {
    const m = STATE.classroom && STATE.classroom.mock;
    if (!m) return;
    m.cc = !m.cc;
    updateMockVideo();
}

// Atualiza só o player (sem redesenhar a aula inteira)
function updateMockVideo() {
    const cr = STATE.classroom;
    const m = cr && cr.mock;
    if (!m || !$('#mock-player')) return;
    const lesson = courseById(cr.courseId).lessons[cr.lessonIdx];
    const dur = mockDuration(lesson);
    const cue = m.cc ? Regras.legendaNoTempo(lessonCues(lesson), m.pos) : null;
    $('#mock-time').textContent = Regras.formatarTempo(m.pos);
    $('#mock-bar').style.width = `${Math.min(100, m.pos / dur * 100)}%`;
    const cap = $('#mock-caption');
    cap.hidden = !cue;
    cap.textContent = cue ? cue.texto : '';
    const play = $('#mock-play');
    play.setAttribute('aria-label', `${m.playing ? 'Pausar' : 'Reproduzir'} o vídeo simulado`);
    play.innerHTML = `<i data-lucide="${m.playing ? 'pause' : 'play'}"></i>`;
    const cc = $('.mock-cc');
    if (cc) { cc.classList.toggle('on', m.cc); cc.setAttribute('aria-pressed', String(m.cc)); }
    highlightCue(m.pos);
    icons();
}

function highlightCue(sec) {
    $$('.transcript-cue').forEach(b => {
        const on = sec >= Number(b.dataset.ini) && sec < Number(b.dataset.fim);
        b.classList.toggle('current', on);
    });
}

/** Transcrição: o texto das legendas, com o tempo de cada trecho. Também aberta no modo consulta. */
function transcriptSection(lesson) {
    const cues = lessonCues(lesson);
    if (!cues.length) return '';
    return `
        <details class="transcript mb-4">
            <summary><i data-lucide="captions"></i> Transcrição da aula <span class="text-muted text-xs">(${cues.length} trechos · clique num trecho para ir até ele no vídeo)</span></summary>
            <ol class="transcript-list">${cues.map(c => `
                <li><button type="button" class="transcript-cue" data-ini="${c.ini}" data-fim="${c.fim}" onclick="seekVideo(${c.ini})"><span class="font-mono text-xs text-muted">${Regras.formatarTempo(c.ini)}</span> <span>${esc(c.texto)}</span></button></li>`).join('')}
            </ol>
        </details>`;
}

/* ---------- Prova presencial na agenda ---------- */

/** Evento da prova para Google Agenda, Outlook ou arquivo .ics. */
function examEvent(course) {
    const schedule = turmaExam(course);
    if (!schedule) return null;
    const turma = studentTurma(course);
    const presencial = course.lessons.find(l => l.type === 'presencial');
    return {
        titulo: `Prova presencial: ${course.title}`,
        data: schedule.date, hora: schedule.time,
        duracaoMin: Math.round((Regras.duracaoEmSegundos(presencial && presencial.duration) || 7200) / 60),
        local: schedule.place,
        descricao: `Prova presencial do curso ${course.title}${turma ? `, ${turma.name}` : ''}. Leve documento com foto. EAD CRECI.`,
        uid: `prova-${course.id}-${turma ? turma.id : 'turma'}-${schedule.date}@ead.creci`,
    };
}

function calendarButtons(course) {
    const ev = examEvent(course);
    if (!ev) return '';
    return `
        <div class="flex flex-wrap gap-2 mt-3">
            <a class="btn btn-secondary btn-sm" href="${esc(Regras.linkGoogleAgenda(ev))}" target="_blank" rel="noopener"><i data-lucide="calendar-plus"></i> Google Agenda</a>
            <a class="btn btn-secondary btn-sm" href="${esc(Regras.linkOutlook(ev))}" target="_blank" rel="noopener"><i data-lucide="calendar-plus"></i> Outlook</a>
            <button type="button" class="btn btn-secondary btn-sm" onclick="downloadExamIcs('${course.id}')"><i data-lucide="download"></i> Arquivo de agenda (.ics)</button>
        </div>
        <p class="field-hint">O arquivo .ics abre na agenda do celular e no Outlook do computador, com lembrete um dia antes.</p>`;
}

function downloadExamIcs(courseId) {
    const course = courseById(courseId);
    const ev = course && examEvent(course);
    if (!ev) return showToast('A prova desta turma ainda não foi agendada.', 'warning');
    try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([Regras.gerarIcs(ev)], { type: 'text/calendar;charset=utf-8' }));
        a.download = `prova-presencial-${course.id}.ics`;
        document.body.appendChild(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        showToast('Arquivo da agenda baixado. Abra-o para adicionar a prova à sua agenda.', 'success');
    } catch (e) { showToast('Não foi possível gerar o arquivo neste navegador.', 'error'); }
}

// Meus Cursos: a mesma escolha de agenda, numa janela
function openExamCalendar(courseId) {
    const course = courseById(courseId);
    const schedule = course && turmaExam(course);
    if (!schedule) return showToast('A prova desta turma ainda não foi agendada.', 'warning');
    openModal({
        title: 'Adicionar a prova à agenda',
        icon: 'calendar-plus',
        body: `<p class="text-sm"><b>${esc(course.title)}</b></p><p class="text-sm text-muted">${esc(fmtExam(schedule))} · ${esc(schedule.place)}</p>${calendarButtons(course)}`,
        footer: `<button class="btn btn-secondary" onclick="closeModal()">Fechar</button>`,
    });
}

/* ---------- Material de apoio ---------- */

/** PDF e texto de apoio da aula (opcionais). Também ficam abertos no modo consulta. */
function supportSection(lesson) {
    if (!lesson.pdf && !lesson.text) return '';
    return `
        <div class="mb-4">
            <div class="label-mono mb-2">Material de apoio</div>
            ${lesson.text ? `<div class="panel panel-body text-sm support-text mb-2" style="box-shadow:none">${esc(lesson.text)}</div>` : ''}
            ${lesson.pdf && !lesson.pdf.url ? `<span class="file-pill" title="${lesson.pdf.missing ? 'O arquivo não está guardado neste navegador' : 'Carregando o arquivo'}"><i data-lucide="file-text"></i><span class="file-pill-name">${esc(lesson.pdf.name)}</span><span class="text-muted">${lesson.pdf.missing ? 'indisponível neste navegador' : 'carregando…'}</span></span>` : ''}
            ${lesson.pdf && lesson.pdf.url ? `<a class="file-pill" href="${esc(lesson.pdf.url)}" target="_blank" rel="noopener" title="Abrir ${esc(lesson.pdf.name)} em outra aba"><i data-lucide="file-text"></i><span class="file-pill-name">${esc(lesson.pdf.name)}</span><span class="text-muted">${esc(Regras.formatarTamanho(lesson.pdf.size))} · abrir</span></a>` : ''}
        </div>`;
}

/* ---------- Envio do exercício e conclusão da aula ---------- */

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

    const enr = matriculaAtiva(course.id);
    const lp0 = (enr?.lessons || {})[lesson.id] || {};
    const prev = quizAttempts(lp0);
    if (Regras.tentativasRestantes(prev) === 0) return showToast(`Você já usou as ${Regras.TENTATIVAS_POR_EXERCICIO} tentativas deste exercício.`, 'info');
    const correct = questions.filter((q, qi) => cr.answers[qi] === q.answer).length;
    const score = Regras.percentual(correct, questions.length);
    const attempts = [...prev, { acertos: correct, dia: SIM.day }];
    // A maior nota também considera as tentativas de antes de reassistir a aula
    const best = Math.max(Regras.melhorTentativa(attempts).acertos, lp0.correct || 0);
    const bestScore = Regras.percentual(best, questions.length);
    // A aula só é concluída (e a próxima só abre) com 60% no exercício; aula já concluída continua concluída
    const situacao = lp0.done ? 'atingiu' : Regras.situacaoExercicio(attempts, questions.length);
    const passed = situacao === 'atingiu', rewatch = situacao === 'reassistir';
    cr.result = { score, correct, total: questions.length, attempt: attempts.length,
        attemptsLeft: Regras.tentativasRestantes(attempts), best: bestScore, passed, rewatch };
    cr.retrying = false;

    if (enr) {
        // correct/score guardam a melhor tentativa; doneDay é o dia em que o exercício atingiu 60%
        const base = { ...lp0, correct: best, score: bestScore, total: questions.length };
        if (rewatch) {
            // 3 tentativas abaixo de 60%: reassistir devolve as tentativas (as antigas ficam no histórico)
            enr.lessons[lesson.id] = { ...base, attempts: [],
                attemptsAnteriores: [...(lp0.attemptsAnteriores || []), ...attempts],
                watched: false, mustRewatch: true, rewatchWhy: 'nota', reminded: false };
            pushNotif('corretor', {
                to: enr.corretor, icon: 'rotate-ccw', title: 'Reassista a aula',
                msg: `${course.title}, ${lesson.title}: você não atingiu 60% nas ${Regras.TENTATIVAS_POR_EXERCICIO} tentativas do exercício. Assista à aula de novo para ganhar novas tentativas.`
            });
        } else {
            enr.lessons[lesson.id] = passed
                ? { ...base, attempts, done: true, doneDay: lp0.doneDay ?? SIM.day } : { ...base, attempts };
        }
    }
    showToast(`Tentativa ${attempts.length} de ${Regras.TENTATIVAS_POR_EXERCICIO}: ${correct} de ${questions.length} (${score}%). ${passed ? `Melhor nota: ${bestScore}%.` : rewatch ? 'Assista à aula de novo para ganhar novas tentativas.' : 'É preciso 60% para liberar a próxima aula: refaça o exercício.'}`,
        passed ? 'info' : 'warning');
    if (enr) checkCompletion(enr);

    // Aprovado ou reprovado encerra a inscrição e fecha a sala de aula; o aprovado vê a comemoração
    if (!isEnrolled(course.id)) { closeModal(); refresh(); showPendingCelebration(); return; }
    renderClassroom();
    refresh();
}

/** Após 3 tentativas abaixo de 60%, o aluno volta ao vídeo da aula. */
function rewatchLesson() {
    const cr = STATE.classroom;
    if (!cr) return;
    Object.assign(cr, { answers: {}, result: null, retrying: false, watched: false });
    renderClassroom();
    $('#modal-body').scrollTop = 0;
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
    const enr = matriculaAtiva(course.id);
    if (!enr) return;
    enr.lessons[lesson.id] = { ...(enr.lessons[lesson.id] || {}), done: true, score: null, doneDay: SIM.day };
    showToast(`Aula "${lesson.title}" concluída.`, 'success');
    checkCompletion(enr);
    if (!isEnrolled(course.id)) { closeModal(); refresh(); showPendingCelebration(); return; }
    cr.lessonIdx = null;
    renderClassroom();
    refresh();
}

/* ---------- Prova presencial ---------- */

/** Prova presencial: data e local definidos pela Regional para a turma, que também lança a nota. */
function examSection(course) {
    const cr = STATE.classroom;
    const exam = (matriculaAtiva(course.id) || matriculaAprovada(course.id) || {}).exam;
    const schedule = turmaExam(course);
    const header = `
        <div class="alert alert-info mb-4"><i data-lucide="map-pin"></i><div>A prova presencial é agendada pela Regional para toda a turma, e a nota é lançada por ela. É preciso <b>60% ou mais</b>. Abaixo disso, ou se você faltar sem justificativa, perde o acesso a esta turma e pode se inscrever em outra.</div></div>`;

    if (cr.review) return header;
    if (exam && exam.score != null) {
        return header + (Regras.aprovadoExclusivo(exam.score)
            ? `<div class="alert alert-success"><i data-lucide="circle-check"></i><div>Nota da prova: <b>${exam.score}%</b>, acima do mínimo.${course.requiresPtam && studentPtam(course.id)?.status !== 'completed' ? ' O certificado sai quando o trabalho do curso for aprovado.' : ''}</div></div>`
            : `<div class="alert alert-danger"><i data-lucide="circle-x"></i><div>Nota da prova: <b>${exam.score}%</b>, abaixo do mínimo.</div></div>`);
    }
    if (!schedule) {
        return header + `<div class="alert alert-warning"><i data-lucide="hourglass"></i><div>A Regional ainda não agendou a prova desta turma. Você recebe uma notificação quando a data for definida.</div></div>`;
    }
    if (examHappened(schedule) && !readyByExam(matriculaAtiva(course.id), schedule)) {
        return header + `<div class="alert alert-warning" id="exam-missed"><i data-lucide="calendar-x"></i><div>A prova da sua turma foi em <b>${esc(fmtExam(schedule))}</b>, antes de você concluir as aulas on-line. Abra um pedido em Meus Pedidos (Remarcar a prova presencial) para a Regional marcar uma nova data para você.</div></div>`;
    }
    if (examHappened(schedule)) {
        return header + `<div class="alert alert-info" id="exam-held"><i data-lucide="hourglass"></i><div>A prova foi em <b>${esc(fmtExam(schedule))}</b>, ${esc(schedule.place)}. A Regional ainda não lançou a sua nota; você recebe uma notificação quando ela sair. Se você não pôde comparecer por motivo justificado, abra um pedido em Meus Pedidos.</div></div>`;
    }
    return header + `
        <div class="panel panel-body" style="box-shadow:none">
            <div class="label-mono mb-1">${provaRemarcada(matriculaAtiva(course.id)) ? 'Prova remarcada para você' : 'Prova agendada'}</div>
            <p class="text-lg font-bold">${esc(fmtExam(schedule))}</p>
            <p class="text-sm text-muted">${esc(schedule.place)}</p>
            <p class="text-xs text-muted mt-2">Leve documento com foto: a presença é conferida no local. ${provaRemarcada(matriculaAtiva(course.id)) ? 'Esta é a sua nova data. A prova só é remarcada uma vez: faltar nesta data reprova na turma.' : 'Se não puder comparecer por motivo justificado, abra um pedido em Meus Pedidos (Remarcar a prova presencial): a Regional pode remarcar a sua prova uma vez.'}</p>
            ${calendarButtons(course)}
        </div>`;
}

/* ---------- Trabalho do curso (PTAM) ---------- */

/** O PTAM pertence à matrícula: em outra turma, a matrícula é outra e o aluno envia de novo. */
function studentPtam(courseId) {
    return ptamOf(matriculaAtiva(courseId) || matriculaAprovada(courseId));
}

function ptamSection(course) {
    const p = studentPtam(course.id);
    const canUpload = !p || p.status === 'resubmit';
    const st = p ? PTAM_STATUS[p.status] : null;
    return `
    <div class="section-title">Trabalho do curso (PDF)</div>
    <p class="text-xs text-muted mb-3">Este curso exige a entrega de um trabalho em PDF, avaliado pelo Administrador Master. O certificado sai com a nota da prova e o trabalho aprovados.</p>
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
        ${p.history.length > 1 ? `<details class="px-4 pb-4 text-xs"><summary class="cursor-pointer text-muted">Histórico de envios e análises (${p.history.length})</summary>${ptamHistoryHtml(p)}</details>` : ''}
    </div>` : ''}
    ${canUpload ? `
    <label class="dropzone">
        <input type="file" accept="application/pdf,.pdf" class="sr-only" onchange="handlePtamFile(this, '${course.id}')">
        <i data-lucide="upload-cloud"></i>
        <span class="block text-sm font-semibold">${p ? 'Enviar trabalho corrigido' : 'Selecionar arquivo PDF'}</span>
        <span class="block text-xs text-muted mt-1">Apenas .pdf, até 10 MB</span>
    </label>` : p.status === 'rejected'
        ? `<p class="text-xs text-muted">Trabalho rejeitado. A sua matrícula nesta turma foi encerrada; você pode se inscrever em outra turma do curso.</p>`
        : `<p class="text-xs text-muted">${p.status === 'completed' ? 'Trabalho aprovado.' : 'Aguarde a análise. Você recebe um aviso quando o status mudar.'}</p>`}`;
}

/** Histórico do PTAM: envios, reenvios e análises. */
function ptamHistoryHtml(p) {
    return `<ul class="mt-2 space-y-1">${p.history.map(h => `<li><span class="font-mono">${esc(h.at)}</span> · <b>${esc(h.by)}</b>: ${esc(h.text)}</li>`).join('')}</ul>`;
}

function handlePtamFile(input, courseId) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!isPdf) return showToast('Envie o trabalho em formato PDF.', 'error');
    if (file.size > 10 * 1024 * 1024) return showToast('O arquivo passa de 10 MB.', 'error');

    const m = matriculaAtiva(courseId);
    if (!m) return showToast('Só quem está inscrito no curso envia o trabalho.', 'warning');
    let p = ptamOf(m);
    if (p && p.status !== 'resubmit') return showToast('Já existe um trabalho em análise para este curso.', 'warning');

    if (p) {
        // Reenvio: a entrega anterior e o comentário do avaliador continuam no histórico
        Object.assign(p, { document: file.name, submittedAt: todayStr(), status: 'analyzing', note: '' });
        p.history.push({ at: todayStr(), by: p.corretor, text: `Reenviou ${file.name}` });
    } else {
        p = buildPtam(newId('p'), m, file.name, todayStr());
        PTAM_QUEUE.unshift(p);
    }
    pushNotif('admin_master', { icon: 'inbox', view: 'admin', title: 'Nova atividade para analisar', msg: `${p.corretor} enviou o trabalho ${file.name}.` });
    showToast(`"${file.name}" enviado. Status: Em análise.`, 'success');
    renderClassroom();
    refresh();
}
