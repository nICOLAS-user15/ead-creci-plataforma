/*
 * Criar, editar, encerrar e excluir cursos.
 * Quando o Master mexe em curso de Regional, a mudança vira um pedido (telas/pedidos.js).
 */
'use strict';

/* ---------- Rascunho do formulário ---------- */

// O mesmo formulário, em três abas, cria e edita cursos (editingId preenchido = edição)
const TURMA_DRAFT_EMPTY = () => ({ name: '', seats: 30, seatsTaken: 0, enrollFrom: '', enrollTo: '',
    classFrom: '', classTo: '', closed: false, exam: null });

// Pergunta de múltipla escolha: enunciado, alternativas e a certa (null = ainda não marcada)
const QUESTION_DRAFT_EMPTY = () => ({ q: '', options: ['', '', ''], answer: null });

// Aula: video/pdf = { name, size, url, duration? }, text = null ou o texto, captions = { name, cues } ou null.
// questions = perguntas do exercício; qOpen = lista de perguntas aberta na tela.
const LESSON_DRAFT_EMPTY = () => ({ title: '', quiz: true, video: null, pdf: null, text: null, captions: null,
    questions: [QUESTION_DRAFT_EMPTY()], qOpen: true });

const COURSE_DRAFT_EMPTY = () => ({
    editingId: null, hasStudents: false,
    tab: 'estrutura', title: '', description: '', type: 'padrao', category: 'Mercado', hours: 10, requiresPtam: false,
    lessons: [LESSON_DRAFT_EMPTY()],
    scope: draftScope(), regional: STATE.regional, deadlineDays: 30,
    turmas: [TURMA_DRAFT_EMPTY()],
    certText: Regras.TEXTO_CERTIFICADO_PADRAO,
});

// O Master só cria cursos nacionais; o Regional, só da sua Regional. A abrangência não é escolhida.
function draftScope() { return canOn('curso.gerenciar', Permissoes.NACIONAL) ? 'Nacional' : STATE.regional; }
function draftOwner(d) { return Permissoes.donoDoCurso({ type: d.type, scope: d.scope, regional: d.regional }); }

/** Gravar direto (dono do curso) ou por pedido (Master em curso de Regional)? */
function draftIsRequest(d) {
    const owner = draftOwner(d);
    return !canOn('curso.gerenciar', owner) && canOn('curso.pedir', owner);
}

/** O Master escolhe onde o curso fica: Nacional (direto, sempre Padrão) ou uma Regional (por pedido). */
function draftSetOwner(value) {
    const d = STATE.courseDraft;
    if (value === Permissoes.NACIONAL) { d.scope = 'Nacional'; d.type = 'padrao'; }
    else if (SIGLAS_REGIONAIS.includes(value)) { d.scope = value; d.regional = value; }
    renderView();
}

/* ---------- Campos e aulas ---------- */

function draftField(key, value) { STATE.courseDraft[key] = value; if (key === 'certText') updateCertPreview(); }
function draftLesson(i, key, value) {
    const l = STATE.courseDraft && STATE.courseDraft.lessons[i];
    if (l) l[key] = value;
}

function draftAddLesson() {
    if (draftNoNewLesson()) return showToast('Há alunos em andamento neste curso. Uma aula nova mudaria o que eles precisam concluir para fazer a prova: acrescente a aula quando as turmas atuais terminarem.', 'warning');
    STATE.courseDraft.lessons.push(LESSON_DRAFT_EMPTY());
    renderView();
}

function courseHasActiveStudents(courseId) {
    return MATRICULAS.some(m => m.courseId === courseId && m.status === 'andamento');
}

/** Exclusivo com alunos em andamento não ganha aula nova: quem estava habilitado para a prova deixaria de estar. */
function draftNoNewLesson() {
    const d = STATE.courseDraft;
    return !!d.editingId && d.type === 'exclusivo' && courseHasActiveStudents(d.editingId);
}

/**
 * O que a edição não pode fazer, conferido com os alunos que o curso tem agora.
 * Usado ao salvar e quando o Regional aceita um pedido do Master, que pode ter sido feito dias antes.
 */
function courseEditConflicts(course, fields) {
    const resumo = (lessons, turmas) => ({
        aulas: (lessons || []).filter(l => l.type !== 'presencial')
            .map(l => ({ id: l.id, titulo: l.title, perguntas: lessonQuestions(l).length })),
        turmas: (turmas || []).map(t => ({ id: t.id, nome: t.name, vagas: t.seats,
            inscritos: MATRICULAS.filter(m => m.courseId === course.id && m.turmaId === t.id).length })),
    });
    return Regras.conflitosEdicaoCurso(resumo(course.lessons, course.turmas), resumo(fields.lessons, fields.turmas),
        courseEnrollmentCount(course) > 0, course.type === 'exclusivo' && courseHasActiveStudents(course.id));
}

/* ---------- Perguntas do exercício ---------- */

// Em curso com alunos, a quantidade de perguntas das aulas existentes não muda (a nota é acertos ÷ total).
// O texto e a alternativa certa podem ser corrigidos e valem para as próximas tentativas.
function draftLessonQuiz(i, on) {
    const l = STATE.courseDraft.lessons[i];
    l.quiz = on;
    if (on && !(l.questions || []).length) l.questions = [QUESTION_DRAFT_EMPTY()];
    if (on) l.qOpen = true;
    renderView();
}

function draftQ(i, qi) {
    const l = STATE.courseDraft && STATE.courseDraft.lessons[i];
    return l && l.questions ? l.questions[qi] : null;
}
function draftQuestion(i, qi, value) { const q = draftQ(i, qi); if (q) q.q = value; }
function draftOption(i, qi, oi, value) { const q = draftQ(i, qi); if (q) q.options[oi] = value; }
function draftAnswer(i, qi, oi) { const q = draftQ(i, qi); if (q) q.answer = oi; }

function draftAddQuestion(i) {
    const l = STATE.courseDraft.lessons[i];
    if (draftLessonLocked(l)) return showToast('Este curso já tem alunos: a quantidade de perguntas desta aula não muda.', 'warning');
    l.questions.push(QUESTION_DRAFT_EMPTY());
    l.qOpen = true;
    renderView();
}

function draftRemoveQuestion(i, qi) {
    const l = STATE.courseDraft.lessons[i];
    if (draftLessonLocked(l)) return showToast('Este curso já tem alunos: a quantidade de perguntas desta aula não muda.', 'warning');
    if (l.questions.length <= 1) return showToast('O exercício precisa de ao menos uma pergunta. Para tirar o exercício, desmarque "Exercício".', 'warning');
    l.questions.splice(qi, 1);
    renderView();
}

function draftAddOption(i, qi) {
    const q = draftQ(i, qi);
    if (!q || q.options.length >= Regras.MAX_ALTERNATIVAS) return;
    q.options.push('');
    renderView();
}

function draftRemoveOption(i, qi, oi) {
    const q = draftQ(i, qi);
    if (!q || q.options.length <= Regras.MIN_ALTERNATIVAS) return;
    q.options.splice(oi, 1);
    // A alternativa certa acompanha a mudança de posição; se era a removida, precisa ser marcada de novo
    if (q.answer === oi) q.answer = null; else if (q.answer > oi) q.answer -= 1;
    renderView();
}

function lessonQuestionsFields(l, i) {
    if (!l.quiz) return '';
    const locked = draftLessonLocked(l);
    const qs = l.questions || [];
    return `
                <details class="lesson-questions" ${l.qOpen ? 'open' : ''} ontoggle="draftLesson(${i}, 'qOpen', this.open)">
                    <summary>Perguntas do exercício (${qs.length})</summary>
                    <p class="field-hint">Escreva o enunciado e as alternativas e marque a alternativa certa.${locked ? ' Este curso já tem alunos: você pode corrigir os textos e a alternativa certa, mas não mudar a quantidade de perguntas.' : ''}</p>
                    ${qs.map((q, qi) => `
                    <fieldset class="question-edit">
                        <legend class="label-mono">Pergunta ${qi + 1}</legend>
                        <div class="flex items-center gap-2">
                            <input class="input flex-1" id="cd-l${i}-q${qi}" aria-label="Enunciado da pergunta ${qi + 1} da aula ${i + 1}" value="${esc(q.q)}" placeholder="Enunciado da pergunta" oninput="draftQuestion(${i}, ${qi}, this.value)">
                            <button type="button" class="icon-btn icon-btn-sm" aria-label="Remover a pergunta ${qi + 1} da aula ${i + 1}" title="Remover pergunta" onclick="draftRemoveQuestion(${i}, ${qi})" ${locked || qs.length === 1 ? 'disabled' : ''}><i data-lucide="trash-2"></i></button>
                        </div>
                        ${q.options.map((opt, oi) => `
                        <div class="flex items-center gap-2 mt-2">
                            <input type="radio" name="cd-l${i}-q${qi}-certa" ${q.answer === oi ? 'checked' : ''} title="Marcar como a alternativa certa" aria-label="A alternativa ${oi + 1} é a certa" onchange="draftAnswer(${i}, ${qi}, ${oi})">
                            <input class="input flex-1" aria-label="Alternativa ${oi + 1} da pergunta ${qi + 1} da aula ${i + 1}" value="${esc(opt)}" placeholder="Alternativa ${oi + 1}" oninput="draftOption(${i}, ${qi}, ${oi}, this.value)">
                            <button type="button" class="icon-btn icon-btn-sm" aria-label="Remover a alternativa ${oi + 1}" title="Remover alternativa" onclick="draftRemoveOption(${i}, ${qi}, ${oi})" ${q.options.length <= Regras.MIN_ALTERNATIVAS ? 'disabled' : ''}><i data-lucide="x"></i></button>
                        </div>`).join('')}
                        <button type="button" class="btn btn-ghost btn-sm mt-2" onclick="draftAddOption(${i}, ${qi})" ${q.options.length >= Regras.MAX_ALTERNATIVAS ? 'disabled' : ''}><i data-lucide="plus"></i> Alternativa</button>
                    </fieldset>`).join('')}
                    <button type="button" class="btn btn-secondary btn-sm mt-2" onclick="draftAddQuestion(${i})" ${locked ? 'disabled' : ''}><i data-lucide="plus"></i> Adicionar pergunta</button>
                </details>`;
}

/* ---------- Conteúdo da aula: vídeo, PDF, legenda e texto ---------- */

// Sem servidor no protótipo: os arquivos ficam guardados só neste navegador (IndexedDB, ver persistencia.js)
function draftLessonFile(i, kind, input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const erro = Regras.validarArquivoAula(kind, { nome: file.name, tipo: file.type, tamanho: file.size });
    if (erro) return showToast(erro, 'error');
    const lesson = STATE.courseDraft.lessons[i];
    // Guardado também no navegador, para continuar na aula depois de recarregar a página
    const media = { name: file.name, size: file.size, url: URL.createObjectURL(file), fileKey: newId('arq') };
    guardarArquivo(media.fileKey, file);
    lesson[kind] = media;
    if (kind === 'video') {
        readVideoDuration(media.url).then(sec => {
            if (lesson.video !== media) return;
            if (sec == null) return showToast(`O navegador não conseguiu abrir "${file.name}". Prefira vídeo MP4 (H.264).`, 'warning');
            media.duration = Regras.formatarDuracao(sec);
            if (STATE.view === 'criar-curso') renderView();
        });
    }
    showToast(`"${file.name}" adicionado à aula ${i + 1}.`, 'success');
    renderView();
}

function draftLessonClear(i, kind) { STATE.courseDraft.lessons[i][kind] = null; renderView(); }

/**
 * Legenda da aula (.vtt ou .srt), lida na hora e guardada como falas com tempo.
 * A transcrição da aula é montada a partir dessas falas.
 */
function draftLessonCaptions(i, input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const erro = Regras.validarArquivoAula('legenda', { nome: file.name, tipo: file.type, tamanho: file.size });
    if (erro) return showToast(erro, 'error');
    const reader = new FileReader();
    reader.onload = () => {
        const r = Regras.lerLegenda(reader.result);
        if (r.erro) return showToast(r.erro, 'error');
        const lesson = STATE.courseDraft && STATE.courseDraft.lessons[i];
        if (!lesson) return;
        lesson.captions = { name: file.name, cues: r.legendas };
        showToast(`Legenda "${file.name}" adicionada à aula ${i + 1}: ${r.legendas.length} falas.`, 'success');
        if (STATE.view === 'criar-curso') renderView();
    };
    reader.onerror = () => showToast('Não foi possível ler o arquivo de legenda.', 'error');
    reader.readAsText(file, 'utf-8');
}

function draftLessonText(i, on) {
    STATE.courseDraft.lessons[i].text = on ? '' : null;
    renderView();
    if (on) { const ta = $(`#cd-l${i}-text`); if (ta) ta.focus(); }
}

/** Lê só o cabeçalho do vídeo para saber a duração (null se o navegador não conseguir abrir). */
function readVideoDuration(url) {
    return new Promise(resolve => {
        const v = document.createElement('video');
        const done = value => { clearTimeout(timer); v.removeAttribute('src'); resolve(value); };
        const timer = setTimeout(() => done(null), 15000);
        v.preload = 'metadata';
        v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null);
        v.onerror = () => done(null);
        v.src = url;
    });
}

function mediaPill(media, icon, label, clearCall) {
    const info = [Regras.formatarTamanho(media.size), media.duration].filter(Boolean).join(' · ');
    return `<span class="file-pill" title="${esc(media.name)}"><i data-lucide="${icon}"></i><span class="file-pill-name">${esc(media.name)}</span><span class="text-muted">${esc(info)}</span><button type="button" class="icon-btn icon-btn-sm" aria-label="Remover ${label}" onclick="${clearCall}"><i data-lucide="x"></i></button></span>`;
}

function fileButton(i, kind, icon, label, handler = 'draftLessonFile') {
    const regra = Regras.ARQUIVOS_AULA[kind];
    const accept = [...regra.mimes, ...regra.extensoes.map(e => `.${e}`)].join(',');
    const call = handler === 'draftLessonFile' ? `draftLessonFile(${i}, '${kind}', this)` : `${handler}(${i}, this)`;
    return `<label class="btn btn-secondary btn-sm file-btn"><input type="file" class="sr-only" accept="${accept}" aria-label="${label} da aula ${i + 1}" onchange="${call}"><i data-lucide="${icon}"></i> ${label}</label>`;
}

function captionsPill(captions, i) {
    return `<span class="file-pill" title="${esc(captions.name)}"><i data-lucide="captions"></i><span class="file-pill-name">${esc(captions.name)}</span><span class="text-muted">${captions.cues.length} falas</span><button type="button" class="icon-btn icon-btn-sm" aria-label="Remover legenda" onclick="draftLessonClear(${i}, 'captions')"><i data-lucide="x"></i></button></span>`;
}

function lessonContentFields(l, i) {
    return `
                <div class="lesson-content">
                    <div class="flex flex-wrap items-center gap-2">
                        ${l.video ? mediaPill(l.video, 'film', 'vídeo', `draftLessonClear(${i}, 'video')`) : fileButton(i, 'video', 'upload', 'Enviar vídeo')}
                        ${l.pdf ? mediaPill(l.pdf, 'file-text', 'PDF', `draftLessonClear(${i}, 'pdf')`) : fileButton(i, 'pdf', 'paperclip', 'PDF de apoio')}
                        ${l.captions ? captionsPill(l.captions, i) : fileButton(i, 'legenda', 'captions', 'Legenda', 'draftLessonCaptions')}
                        ${l.text == null ? `<button type="button" class="btn btn-secondary btn-sm" onclick="draftLessonText(${i}, true)"><i data-lucide="align-left"></i> Texto de apoio</button>` : ''}
                    </div>
                    ${l.text != null ? `
                    <div class="mt-2">
                        <div class="flex items-center justify-between gap-2"><label class="field-label" for="cd-l${i}-text">Texto de apoio da aula ${i + 1}</label><button type="button" class="btn btn-ghost btn-sm" onclick="draftLessonText(${i}, false)"><i data-lucide="x"></i> Remover texto</button></div>
                        <textarea id="cd-l${i}-text" class="textarea" rows="4" placeholder="Resumo, links ou orientações que o corretor lê junto com o vídeo" oninput="draftLesson(${i}, 'text', this.value)">${esc(l.text)}</textarea>
                    </div>` : ''}
                </div>`;
}

/* ---------- Aulas, turmas e abas ---------- */

/** Aula que já existia em curso com alunos não pode ser apagada. */
function draftLessonLocked(lesson) { return STATE.courseDraft.hasStudents && !!lesson.id; }

function draftRemoveLesson(i) {
    const d = STATE.courseDraft;
    if (d.lessons.length <= 1) return;
    if (draftLessonLocked(d.lessons[i])) return showToast('Esta aula já foi feita por alunos e não pode ser apagada.', 'warning');
    d.lessons.splice(i, 1);
    renderView();
}

function draftTurma(i, key, value) { STATE.courseDraft.turmas[i][key] = value; }
function draftAddTurma() { STATE.courseDraft.turmas.push(TURMA_DRAFT_EMPTY()); renderView(); }

function draftRemoveTurma(i) {
    const d = STATE.courseDraft;
    if (d.turmas.length <= 1) return;
    if (d.turmas[i].seatsTaken > 0) return showToast('Esta turma tem alunos inscritos. Ela pode ser encerrada, mas não apagada.', 'warning');
    d.turmas.splice(i, 1);
    renderView();
}

function draftTab(tab) { STATE.courseDraft.tab = tab; renderView(); }
function draftType(type) { if (!STATE.courseDraft.editingId) { STATE.courseDraft.type = type; renderView(); } }

/* ---------- Certificado ---------- */

function draftInsertToken(token) {
    const ta = $('#cd-cert');
    if (!ta) return;
    const start = ta.selectionStart ?? ta.value.length;
    ta.value = ta.value.slice(0, start) + token + ta.value.slice(ta.selectionEnd ?? start);
    draftField('certText', ta.value);
    ta.focus(); ta.selectionStart = ta.selectionEnd = start + token.length;
}

/**
 * Prévia do texto do certificado com os dados do curso: no Exclusivo, as datas da primeira turma;
 * no Padrão, um aluno que se inscreve hoje e usa o prazo inteiro.
 */
function certPreviewText() {
    const d = STATE.courseDraft;
    const turma = d.type === 'exclusivo' ? (d.turmas || []).find(t => t.classFrom || t.classTo) : null;
    const inicio = turma ? isoToBr(turma.classFrom) : todayStr();
    const fim = turma ? isoToBr(turma.classTo) : fmtDay(SIM.day + (Number(d.deadlineDays) || 30));
    return Regras.preencherCoringas(d.certText, {
        nome_curso: String(d.title || '').trim() || '(nome do curso)', dt_inicio_curso: inicio, dt_fim_curso: fim });
}

function updateCertPreview() {
    const el = $('#cd-cert-preview');
    if (el) el.textContent = certPreviewText();
}

/* ---------- Tela ---------- */

function turmaFields(t, i, total) {
    const date = (key, label) => `<div><label class="field-label" for="cd-t${i}-${key}">${label} <em>*</em></label><input id="cd-t${i}-${key}" class="input" type="date" value="${esc(t[key])}" onchange="draftTurma(${i}, '${key}', this.value)"></div>`;
    return `
    <fieldset class="panel panel-body mb-3" style="box-shadow:none">
        <legend class="label-mono px-1">Turma ${i + 1}${t.seatsTaken ? ` · ${plural(t.seatsTaken, 'inscrito', 'inscritos')}` : ''}</legend>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label class="field-label" for="cd-t${i}-name">Nome da turma</label><input id="cd-t${i}-name" class="input" value="${esc(t.name)}" placeholder="Ex.: Turma ${esc(STATE.courseDraft.regional)} 2027.1" oninput="draftTurma(${i}, 'name', this.value)"><p class="field-hint">Em branco, o nome é montado com a Regional e o ano.</p></div>
            <div><label class="field-label" for="cd-t${i}-seats">Vagas <em>*</em></label><input id="cd-t${i}-seats" class="input" type="number" min="1" value="${esc(t.seats)}" oninput="draftTurma(${i}, 'seats', Number(this.value))"></div>
            ${date('enrollFrom', 'Inscrições de')}${date('enrollTo', 'Inscrições até')}
            ${date('classFrom', 'Início da turma')}${date('classTo', 'Fim da turma')}
        </div>
        <div class="flex items-center justify-between gap-2 mt-3">
            <label class="check-chip" title="Turma encerrada não aceita novas inscrições"><input type="checkbox" ${t.closed ? 'checked' : ''} onchange="draftTurma(${i}, 'closed', this.checked)"> <span>Turma encerrada</span></label>
            <button type="button" class="btn btn-ghost btn-sm" onclick="draftRemoveTurma(${i})" ${total === 1 ? 'disabled' : ''}><i data-lucide="trash-2"></i> Remover turma</button>
        </div>
    </fieldset>`;
}

function viewCriarCurso() {
    const d = STATE.courseDraft;
    const excl = d.type === 'exclusivo';
    const editing = !!d.editingId;
    const tabs = [
        ['estrutura', 'Estrutura'], ['inscricao', 'Inscrição e Participação'], ['certificado', 'Certificado']];
    // Exclusivo é sempre de uma Regional
    const canExclusive = d.scope !== 'Nacional';
    const request = draftIsRequest(d);
    const ownerSelect = can('curso.pedir') && !editing ? `
            <div class="md:col-span-2"><label class="field-label" for="cd-owner">Onde o curso fica</label>
                <select id="cd-owner" class="select" onchange="draftSetOwner(this.value)">
                    <option value="${Permissoes.NACIONAL}" ${d.scope === 'Nacional' ? 'selected' : ''}>Nacional: para corretores de todas as Regionais</option>
                    ${REGIONAIS.map(r => `<option value="${r.sigla}" ${d.scope === r.sigla ? 'selected' : ''}>CRECI-${r.sigla} · ${esc(r.estado)} (pedido ao Administrador Regional)</option>`).join('')}
                </select></div>` : '';
    const regionalName = `CRECI-${esc(d.regional)} · ${esc(regionalInfo(d.regional).estado)}`;
    const typeLabel = excl ? 'Exclusivo: turmas com datas e prova presencial' : 'Padrão: disponível indefinidamente';
    let panel = '';
    if (d.tab === 'estrutura') {
        panel = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${ownerSelect}
            <div class="md:col-span-2"><label class="field-label" for="cd-title">Nome do curso <em>*</em></label>
                <input id="cd-title" class="input" value="${esc(d.title)}" placeholder="Ex.: Inteligência Artificial para Corretores" oninput="draftField('title', this.value)"><p class="field-error" id="cd-title-error" hidden></p></div>
            <div><label class="field-label" for="cd-type">Tipo de curso</label>
                ${editing ? `<p class="text-sm pt-2">${typeLabel}</p><p class="field-hint">O tipo não muda depois que o curso é criado.</p>`
                : canExclusive ? `<select id="cd-type" class="select" onchange="draftType(this.value)"><option value="padrao" ${!excl ? 'selected' : ''}>Padrão: disponível indefinidamente</option><option value="exclusivo" ${excl ? 'selected' : ''}>Exclusivo: turmas com datas e prova presencial</option></select>`
                : `<p class="text-sm pt-2">Padrão, para todo o Brasil</p><p class="field-hint">Curso Exclusivo só existe em uma Regional.</p>`}</div>
            <div><label class="field-label" for="cd-hours">Carga horária (h)</label>
                <input id="cd-hours" class="input" type="number" min="1" step="1" value="${esc(d.hours)}" oninput="draftField('hours', Number(this.value))"><p class="field-hint">Vai impressa no certificado.</p></div>
            <div><label class="field-label" for="cd-category">Categoria</label>
                <select id="cd-category" class="select" onchange="draftField('category', this.value)">${CATEGORIAS.map(c => `<option ${d.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
            ${excl ? `<div><label class="field-label">Trabalho em PDF</label>
                <label class="check-chip" title="O corretor entrega um trabalho em PDF (por exemplo, um parecer de avaliação) e o Administrador Master analisa"><input type="checkbox" id="cd-ptam" ${d.requiresPtam ? 'checked' : ''} ${d.hasStudents ? 'disabled' : ''} onchange="draftField('requiresPtam', this.checked)"> <span>Exige trabalho em PDF</span></label>
                <p class="field-hint">${d.hasStudents ? 'Não muda depois que o curso tem alunos.' : 'Com o trabalho, o certificado só sai com a nota da prova e o trabalho aprovados.'}</p></div>` : '<div></div>'}
            <div class="md:col-span-2"><label class="field-label" for="cd-description">Descrição</label>
                <textarea id="cd-description" class="textarea" rows="2" placeholder="O que o corretor aprende neste curso. Aparece no cartão do curso, no catálogo." oninput="draftField('description', this.value)">${esc(d.description)}</textarea></div>
        </div>
        <div class="label-mono mt-4 mb-2">Aulas <em class="text-danger">*</em></div>
        ${d.hasStudents ? `<div class="alert alert-info mb-3"><i data-lucide="info"></i><div>Este curso já tem alunos. As aulas existentes podem ser renomeadas, mas não apagadas. ${draftNoNewLesson()
            ? 'Há alunos em andamento: aulas novas só podem ser acrescentadas quando as turmas atuais terminarem.'
            : `Você pode adicionar aulas novas${excl ? '' : '; elas passam a valer também para quem está com o curso em andamento'}.`}</div></div>` : ''}
        <p class="field-hint mb-3">Cada aula tem um vídeo (${Regras.ARQUIVOS_AULA.video.formatos}, até 2 GB). PDF (até ${Regras.ARQUIVOS_AULA.pdf.maxMB} MB) e texto de apoio são opcionais. Aula sem vídeo mostra um vídeo simulado. A legenda (.vtt ou .srt) é opcional: ela aparece sobre o vídeo e vira a transcrição da aula. Aula com exercício precisa de ao menos uma pergunta.</p>
        <div class="space-y-3">
            ${d.lessons.map((l, i) => `
            <div class="lesson-edit">
                <div class="flex items-center gap-2">
                    <span class="lesson-num">${i + 1}</span>
                    <input class="input flex-1" aria-label="Título da aula ${i + 1}" value="${esc(l.title)}" placeholder="Título da aula" oninput="draftLesson(${i}, 'title', this.value)">
                    <label class="check-chip" title="Exercício de múltipla escolha ao final da aula"><input type="checkbox" ${l.quiz ? 'checked' : ''} ${draftLessonLocked(l) ? 'disabled' : ''} onchange="draftLessonQuiz(${i}, this.checked)"> <span>Exercício</span></label>
                    <button class="icon-btn" aria-label="Remover aula ${i + 1}" onclick="draftRemoveLesson(${i})" ${d.lessons.length === 1 || draftLessonLocked(l) ? 'disabled' : ''}><i data-lucide="trash-2"></i></button>
                </div>
                ${lessonContentFields(l, i)}
                ${lessonQuestionsFields(l, i)}
            </div>`).join('')}
        </div>
        <p class="field-error" id="cd-lessons-error" hidden></p>
        <button class="btn btn-secondary btn-sm mt-3" onclick="draftAddLesson()" ${draftNoNewLesson() ? 'disabled' : ''}><i data-lucide="plus"></i> Adicionar aula</button>
        ${excl ? `<div class="alert alert-info mt-4"><i data-lucide="map-pin"></i><div>Curso Exclusivo inclui uma <b>prova final presencial</b>, agendada pela Regional. Ela é sempre a última etapa.</div></div>` : ''}`;
    } else if (d.tab === 'inscricao') {
        panel = `
        ${excl ? `
        <p class="text-sm mb-3">Curso da <b>${regionalName}</b>. Ele acontece em turmas; cada turma tem as suas datas e o seu limite de vagas.</p>
        ${editing && waitlistCount(d.editingId) ? `<div class="alert alert-info mb-3"><i data-lucide="bell-ring"></i><div><b>${plural(waitlistCount(d.editingId), 'corretor', 'corretores')}</b> ${waitlistCount(d.editingId) === 1 ? 'pediu' : 'pediram'} aviso quando abrir uma turma. Ao salvar uma turma com inscrições abertas e vagas, eles recebem a notificação.</div></div>` : ''}
        ${d.turmas.map((t, i) => turmaFields(t, i, d.turmas.length)).join('')}
        <button class="btn btn-secondary btn-sm" onclick="draftAddTurma()"><i data-lucide="plus"></i> Adicionar turma</button>` : `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label class="field-label">Abrangência</label><p class="text-sm pt-2">${d.scope === 'Nacional' ? 'Todo o Brasil (curso nacional)' : `Apenas a ${regionalName}`}</p></div>
            <div></div>
            <div><label class="field-label" for="cd-deadline">Prazo de participação (dias) <em>*</em></label><input id="cd-deadline" class="input" type="number" min="1" value="${esc(d.deadlineDays)}" oninput="draftField('deadlineDays', Number(this.value))"><p class="field-hint">Contado a partir da inscrição.${d.hasStudents ? ' Mudar o prazo vale para as novas inscrições; quem já está inscrito continua com o prazo de quando entrou.' : ''}</p><p class="field-error" id="cd-deadline-error" hidden></p></div>
            <div><label class="field-label">Período de inscrição</label><p class="text-sm pt-2">A qualquer tempo</p></div>
        </div>`}
        <div class="label-mono mt-5 mb-2">Regras fixas da plataforma</div>
        <ul class="text-sm text-muted space-y-1" style="padding-left:1.1rem;list-style:disc">
            <li>${excl ? 'Aula 1 no dia seguinte à inscrição, mas nunca antes do início da turma' : 'Aula 1 no dia seguinte à inscrição'}; as demais abrem assim que o aluno conclui o exercício da anterior.</li>
            <li>A aula só é concluída com pelo menos 60% no exercício. São 3 tentativas e vale a maior nota; sem atingir 60%, o aluno reassiste a aula e ganha 3 novas tentativas.</li>
            <li>Prazo de 48 horas para cada exercício; depois, lembrete; sem exercício 24 horas após o lembrete, o aluno reassiste a aula.</li>
            <li>Aprovação com pelo menos 60% no resultado final.</li>
            <li>${excl ? 'Resultado final = nota da prova presencial (os exercícios só liberam as aulas). Quem não conclui as aulas on-line até o fim da turma é reprovado nela. Reprovado em uma turma pode se inscrever em outra.' : 'Resultado final = acertos em todos os exercícios ÷ total de questões. Ao fim do prazo, o sistema decide pelo aproveitamento.'}</li>
        </ul>
        <p class="field-error" id="cd-dates-error" hidden></p>`;
    } else {
        panel = `
        <label class="field-label" for="cd-cert">Texto do certificado</label>
        <textarea id="cd-cert" class="textarea" rows="4" oninput="draftField('certText', this.value)">${esc(d.certText)}</textarea>
        <p class="field-hint">Use os coringas para deixar o texto dinâmico:</p>
        <div class="flex flex-wrap gap-2 my-2">${['[nome_curso]', '[dt_inicio_curso]', '[dt_fim_curso]'].map(t => `<button type="button" class="btn btn-secondary btn-sm font-mono" onclick="draftInsertToken('${t}')">${t}</button>`).join('')}</div>
        <ul class="text-xs text-muted" style="padding-left:1.1rem;list-style:disc"><li><b>[nome_curso]</b>: nome completo do curso</li><li><b>[dt_inicio_curso]</b>: data de início do curso</li><li><b>[dt_fim_curso]</b>: data de término do curso</li></ul>
        <div class="label-mono mt-4 mb-1">Pré-visualização</div>
        <p id="cd-cert-preview" class="panel panel-body text-sm" style="box-shadow:none">${esc(certPreviewText())}</p>
        <p class="field-hint">${excl ? 'As datas são as da primeira turma.' : 'Exemplo de um aluno que se inscreve hoje e termina no fim do prazo.'}</p>`;
    }

    const ownerText = canOn('curso.gerenciar', Permissoes.NACIONAL)
        ? 'Cursos nacionais, para corretores de todas as Regionais.'
        : `Cursos da CRECI-${esc(STATE.regional)}, só para os corretores da sua Regional.`;
    return `
    ${pageHeader({
        icon: editing ? 'pencil' : 'plus-circle',
        crumb: editing ? 'Gestão / Editar Curso' : 'Gestão / Criar Curso',
        title: editing ? 'Editar Curso' : 'Criar Curso',
        subtitle: editing ? `Alterando "${esc(courseById(d.editingId)?.title || '')}". As mudanças valem quando você salvar.` : ownerText,
    })}
    ${request ? `<div class="alert alert-warning mb-4"><i data-lucide="git-pull-request"></i><div>Este curso é da <b>CRECI-${esc(draftOwner(d))}</b>. Ao salvar, a mudança vira um <b>pedido</b> ao Administrador Regional e só vale depois que ele aceitar.</div></div>` : ''}
    <div class="panel">
        <div class="tabs" role="tablist" aria-label="Etapas do cadastro do curso">
            ${tabs.map(([k, label]) => `<button role="tab" class="tab ${d.tab === k ? 'active' : ''}" aria-selected="${d.tab === k}" onclick="draftTab('${k}')">${label}</button>`).join('')}
        </div>
        <div class="panel-body" role="tabpanel">${panel}</div>
        <div class="flex justify-end gap-2 p-4 border-t border-line">
            ${editing ? `<button class="btn btn-ghost" onclick="cancelCourseEdit()">Cancelar</button>`
                      : `<button class="btn btn-ghost" onclick="askClearCourseDraft()">Limpar</button>`}
            <button class="btn btn-primary" onclick="saveCourse()"><i data-lucide="${request ? 'send' : 'check'}"></i> ${request ? 'Enviar pedido' : editing ? 'Salvar alterações' : 'Criar curso'}</button>
        </div>
    </div>`;
}

/* ---------- Salvar ---------- */

/** Nome da turma: o digitado ou "Turma <Regional> <ano>.<semestre>", sem repetir nomes já usados. */
function turmaName(t, regional, used) {
    const typed = String(t.name || '').trim();
    if (typed) return typed;
    const base = `Turma ${regional} ${t.classFrom.slice(0, 4)}.${Number(t.classFrom.slice(5, 7)) <= 6 ? 1 : 2}`;
    let name = base;
    for (let n = 2; used.includes(name); n++) name = `${base} (${n})`;
    return name;
}

function saveCourse() {
    const d = STATE.courseDraft;
    const editing = d.editingId ? courseById(d.editingId) : null;
    // O formulário estava aberto na edição de um curso que foi excluído nesse meio-tempo: não recria o curso
    if (d.editingId && !editing) {
        STATE.courseDraft = COURSE_DRAFT_EMPTY();
        showToast('Este curso não existe mais. A edição foi descartada.', 'warning');
        return switchView('catalogo');
    }
    const owner = draftOwner(d);
    const request = draftIsRequest(d);
    if (!request && !canOn('curso.gerenciar', owner)) return showToast('Você não tem permissão para criar ou alterar curso nesta Regional.', 'error');
    const excl = d.type === 'exclusivo';
    const errors = Regras.validarCurso({
        titulo: d.title, tipo: d.type, aulas: d.lessons.map(l => l.title), prazoDias: d.deadlineDays,
        cargaHoraria: d.hours,
        turmas: d.turmas.map(t => ({ vagas: t.seats, inscritos: t.seatsTaken, inscricaoDe: t.enrollFrom,
            inscricaoAte: t.enrollTo, turmaDe: t.classFrom, turmaAte: t.classTo })),
        questoesPorAula: d.lessons.map(l => (l.quiz
            ? (l.questions || []).map(q => ({ enunciado: q.q, alternativas: q.options, correta: q.answer }))
            : null)),
    });
    if (errors.length) {
        // Abre a aba (e a lista de perguntas da aula) que contém o primeiro erro
        if (errors[0].campo === 'questoes') d.lessons[errors[0].aula].qOpen = true;
        draftTab(errors[0].aba);
        const campo = { titulo: 'title', aulas: 'lessons', questoes: 'lessons', prazoDias: 'deadline',
            turmas: 'dates', datas: 'dates', vagas: 'dates' }[errors[0].campo];
        const el = campo && $(`#cd-${campo}-error`);
        if (el) { el.textContent = errors[0].mensagem; el.hidden = false; }
        showToast(errors[0].mensagem, 'error');
        return;
    }

    // Aulas existentes mantêm o código (o progresso dos alunos depende dele); as novas ganham o próximo número
    let nextLesson = 1 + Math.max(0, ...(editing ? editing.lessons : [])
        .map(l => Number(String(l.id).replace(/\D/g, '')) || 0));
    const lessons = d.lessons.map(l => {
        const old = editing && l.id ? editing.lessons.find(x => x.id === l.id) : null;
        const base = old ? { ...old, title: l.title.trim(), quiz: l.quiz }
            : L(`l${nextLesson++}`, l.title.trim(), '30min', l.quiz);
        const questions = l.quiz ? (l.questions || []).map(q => ({
            q: q.q.trim(), options: q.options.map(o => String(o).trim()), answer: q.answer
        })) : [];
        const content = { video: l.video || null, pdf: l.pdf || null, text: String(l.text ?? '').trim() || null,
            captions: l.captions || null, questions };
        // Com vídeo de verdade, a duração da aula passa a ser a do vídeo
        return { ...base, ...content, duration: (l.video && l.video.duration) || base.duration };
    });
    if (excl) lessons.push((editing && editing.lessons.find(l => l.type === 'presencial'))
        || L(`l${nextLesson++}`, 'Prova presencial', '2h', false, 'presencial'));

    let nextTurma = 1 + Math.max(0, ...d.turmas.map(t => Number(String(t.id || '').replace(/\D/g, '')) || 0));
    const names = [];
    const turmas = !excl ? undefined : d.turmas.map(t => {
        const name = turmaName(t, d.regional, names);
        names.push(name);
        return { id: t.id || `t${nextTurma++}`, name, seats: t.seats, seatsTaken: t.seatsTaken || 0,
            enrollFrom: t.enrollFrom, enrollTo: t.enrollTo, classFrom: t.classFrom, classTo: t.classTo,
            closed: !!t.closed, exam: t.exam || null };
    });

    // Exigir PTAM só existe no Exclusivo e não muda depois que o curso tem alunos
    const requiresPtam = excl && (editing && d.hasStudents ? !!editing.requiresPtam : !!d.requiresPtam);
    const fields = {
        title: d.title.trim(), description: String(d.description || '').trim(), category: d.category,
        hours: Number(d.hours), lessons, certText: d.certText,
        ...(excl ? { turmas, requiresPtam } : { deadlineDays: d.deadlineDays }),
    };
    // Curso com alunos: aulas e turmas com alunos não somem e a quantidade de perguntas não muda
    const conflitos = editing ? courseEditConflicts(editing, fields) : [];
    if (conflitos.length) return showToast(conflitos[0], 'error');
    const created = editing ? null : {
        type: d.type, icon: excl ? 'graduation-cap' : 'book-open',
        modality: excl ? 'EAD + Presencial' : 'Online', closed: false,
        ...(excl ? { regional: d.regional, requiresExam: true } : { scope: d.scope }),
        ...fields,
    };
    if (request) {
        if (!requestCourseChange(editing ? 'editar' : 'criar', editing, editing ? fields : created, owner)) return;
    } else if (editing) {
        applyCourseEdit(editing, fields);
        showToast(`Curso "${editing.title}" atualizado.`, 'success');
    } else {
        addCourse(created);
        showToast(`Curso "${fields.title}" criado e já aparece no Catálogo de cursos.`, 'success');
    }
    STATE.courseDraft = COURSE_DRAFT_EMPTY();
    notifyWaitlist(); // turma nova ou com mais vagas: quem pediu aviso é notificado
    switchView('catalogo');
    salvarDados();
}

/** Grava um curso novo (direto, ou quando o Regional aceita o pedido de criação). */
function addCourse(data) {
    const course = { ...data, id: newId('n'), version: 1 };
    if (course.type !== 'exclusivo') course.edition = `Edição ${1 + COURSES.length}`;
    COURSES.push(course);
    return course;
}

/**
 * Grava a edição. Vagas ocupadas e prova agendada vêm do curso atual:
 * o formulário não mexe nelas, e elas podem ter mudado desde o pedido.
 */
function applyCourseEdit(course, fields) {
    const turmas = fields.turmas && fields.turmas.map(t => {
        const now = turmaById(course, t.id);
        return now ? { ...t, seatsTaken: now.seatsTaken, exam: now.exam } : t;
    });
    Object.assign(course, fields, turmas ? { turmas } : {});
    course.version = (course.version || 1) + 1;
}

/* ---------- Editar, encerrar e excluir ---------- */

/** Carrega o curso no mesmo formulário da criação. */
function editCourse(courseId) {
    const c = courseById(courseId);
    if (!c) return;
    if (!canChangeCourse(c)) return;
    const excl = c.type === 'exclusivo';
    STATE.courseDraft = {
        ...COURSE_DRAFT_EMPTY(),
        editingId: c.id, hasStudents: courseEnrollmentCount(c) > 0,
        title: c.title, description: c.description || '', type: c.type, category: c.category, hours: c.hours,
        requiresPtam: !!c.requiresPtam,
        lessons: c.lessons.filter(l => l.type !== 'presencial').map(l => ({
            id: l.id, title: l.title, quiz: l.quiz, video: l.video || null, pdf: l.pdf || null,
            text: l.text || null, captions: l.captions || null,
            questions: lessonQuestions(l).map(q => ({ q: q.q, options: [...q.options], answer: q.answer })),
            qOpen: false,
        })),
        scope: excl ? c.regional : c.scope, regional: excl ? c.regional : STATE.regional,
        deadlineDays: courseDeadlineDays(c),
        turmas: excl ? c.turmas.map(t => ({ ...t })) : [TURMA_DRAFT_EMPTY()],
        certText: c.certText || Regras.TEXTO_CERTIFICADO_PADRAO,
    };
    switchView('criar-curso');
}

/** Quem pode mexer no curso: o dono (direto) ou o Master (por pedido, se não houver outro pendente). */
function canChangeCourse(c) {
    const owner = Permissoes.donoDoCurso(c);
    if (canOn('curso.gerenciar', owner)) return true;
    if (!canOn('curso.pedir', owner)) {
        showToast('Você não tem permissão para alterar este curso.', 'error');
        return false;
    }
    if (!Regras.podeCriarPedido(PEDIDOS, c.id).ok) {
        showToast('Este curso já tem um pedido pendente. Aguarde a resposta do Administrador Regional.', 'warning');
        return false;
    }
    return true;
}

function cancelCourseEdit() {
    STATE.courseDraft = COURSE_DRAFT_EMPTY();
    switchView('catalogo');
}

/** Pede confirmação antes de encerrar ou reabrir o curso (ou de enviar o pedido à Regional). */
function askToggleCourseClosed(courseId) {
    const c = courseById(courseId);
    if (!c || !canChangeCourse(c)) return;
    const owner = Permissoes.donoDoCurso(c);
    const pedido = !canOn('curso.gerenciar', owner);
    const acao = c.closed ? 'Reabrir' : 'Encerrar';
    askConfirm({
        title: `${acao} curso`,
        icon: c.closed ? 'lock-open' : 'lock',
        html: `<p>${acao} <b>"${esc(c.title)}"</b>?</p>
               <p>${c.closed ? 'O curso volta a aparecer no catálogo e a aceitar inscrições.' : 'O curso sai do catálogo e não aceita novas inscrições. Quem já está inscrito continua, e o histórico fica guardado. O curso pode ser reaberto depois.'}</p>
               ${pedido ? `<p>Como o curso é da CRECI-${esc(owner)}, isto vira um <b>pedido</b> ao Administrador Regional e só vale quando ele aceitar.</p>` : ''}`,
        confirmLabel: pedido ? `Pedir para ${acao.toLowerCase()}` : `${acao} curso`,
        confirmIcon: pedido ? 'send' : (c.closed ? 'lock-open' : 'lock'),
        onConfirm: () => toggleCourseClosed(courseId),
    });
}

/** Pede confirmação antes de apagar o que foi preenchido no formulário do curso. */
function askClearCourseDraft() {
    askConfirm({
        title: 'Limpar formulário',
        icon: 'eraser',
        html: '<p>Apagar tudo o que foi preenchido neste formulário (dados, aulas e turmas)?</p>',
        confirmLabel: 'Limpar', confirmIcon: 'eraser', danger: true,
        onConfirm: () => { STATE.courseDraft = COURSE_DRAFT_EMPTY(); renderView(); },
    });
}

/** Encerrar: o curso sai do catálogo, mas histórico, notas e certificados continuam. Pode ser reaberto. */
function toggleCourseClosed(courseId) {
    const c = courseById(courseId);
    if (!c || !canChangeCourse(c)) return;
    if (!canOn('curso.gerenciar', Permissoes.donoDoCurso(c))) {
        closeModal();
        requestCourseChange(c.closed ? 'reabrir' : 'encerrar', c, null, Permissoes.donoDoCurso(c));
        return refresh();
    }
    c.closed = !c.closed;
    c.version = (c.version || 1) + 1;
    showToast(c.closed ? `Curso "${c.title}" encerrado. Não aceita novas inscrições; quem está inscrito continua.`
        : `Curso "${c.title}" reaberto para inscrições.`, c.closed ? 'info' : 'success');
    closeModal();
    refresh();
}

/** Excluir: só curso que nunca teve aluno. Com alunos, a saída é encerrar. */
function deleteCourse(courseId) {
    const c = courseById(courseId);
    if (!c || !canChangeCourse(c)) return;
    const request = !canOn('curso.gerenciar', Permissoes.donoDoCurso(c));
    const n = courseEnrollmentCount(c);
    if (!Regras.podeExcluirCurso(n).ok) {
        return openModal({
            title: 'Este curso não pode ser excluído',
            icon: 'shield-alert',
            body: `<p class="text-sm">"${esc(c.title)}" já teve <b>${plural(n, 'matrícula', 'matrículas')}</b>. Excluir apagaria o histórico, as notas e os certificados desses alunos.</p>
                   <p class="text-sm mt-2">${c.closed ? 'O curso já está encerrado: não aparece para novas inscrições.' : 'Você pode <b>encerrar</b> o curso: ele sai do catálogo dos corretores, e o histórico continua guardado.'}</p>`,
            footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                     ${c.closed ? '' : `<button class="btn btn-primary" onclick="toggleCourseClosed('${c.id}')"><i data-lucide="lock"></i> ${request ? 'Pedir encerramento' : 'Encerrar curso'}</button>`}`,
        });
    }
    openModal({
        title: 'Excluir curso',
        icon: 'trash-2',
        body: `<p class="text-sm">Excluir "${esc(c.title)}"? O curso nunca teve alunos. Esta ação não pode ser desfeita.${request ? ` Como o curso é da CRECI-${esc(Permissoes.donoDoCurso(c))}, a exclusão vira um pedido ao Administrador Regional.` : ''}</p>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" id="confirm-delete-course" onclick="confirmDeleteCourse('${c.id}')"><i data-lucide="${request ? 'send' : 'trash-2'}"></i> ${request ? 'Pedir exclusão' : 'Excluir'}</button>`,
    });
}

function confirmDeleteCourse(courseId) {
    const i = COURSES.findIndex(c => c.id === courseId);
    if (i < 0) return closeModal();
    const c = COURSES[i];
    const owner = Permissoes.donoDoCurso(c);
    if (!Regras.podeExcluirCurso(courseEnrollmentCount(c)).ok) return closeModal();
    if (!canOn('curso.gerenciar', owner)) {
        closeModal();
        if (canChangeCourse(c)) requestCourseChange('excluir', c, null, owner);
        return refresh();
    }
    COURSES.splice(i, 1);
    closeModal();
    showToast(`Curso "${c.title}" excluído.`, 'info');
    refresh();
}
