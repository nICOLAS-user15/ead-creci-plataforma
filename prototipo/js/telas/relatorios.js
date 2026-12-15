/*
 * Tela Relatórios: o Regional gera o relatório da sua Regional e o envia ao Master.
 * O envio guarda uma cópia fixa dos dados; ao vivo, o Master vê só os cursos nacionais.
 */
'use strict';

/* ---------- Dados do relatório ---------- */

const REPORT_RESULT = {
    aprovado:  { label: 'Aprovado',     badge: 'badge-success' },
    reprovado: { label: 'Reprovado',    badge: 'badge-danger' },
    andamento: { label: 'Em andamento', badge: 'badge-primary' },
    habilitado:{ label: 'Habilitado para prova', badge: 'badge-gold' },
    'aguardando-ptam': { label: 'Aguardando trabalho', badge: 'badge-warning' },
};


/**
 * Uma linha por matrícula, da mais recente para a mais antiga.
 * Vale a Regional da inscrição: se o corretor mudar de Regional, o curso fica na de origem.
 */
function reportRows() {
    return MATRICULAS.filter(m => courseById(m.courseId)).map(reportRow).reverse().filter(reportRowAllowed);
}

// Linha do relatório: uma matrícula
function reportRow(m) {
    return {
        matriculaId: m.id, courseId: m.courseId, turmaId: m.turmaId,
        name: corretorNome(m.corretor), regional: m.regional || corretorRegional(m.corretor),
        from: isoOfDay(m.enrolledDay), to: m.endDay != null ? isoOfDay(m.endDay) : '',
        result: situacaoMatricula(m),
        grade: m.exam && m.exam.score != null ? m.exam.score : null,
    };
}

// Com escopo nacional (Master), só os cursos nacionais; senão, as matrículas da própria Regional
function reportRowAllowed(r) {
    if (scopeOf('relatorio.gerar') === 'nacional') {
        const c = courseById(r.courseId);
        return !!c && Permissoes.donoDoCurso(c) === Permissoes.NACIONAL;
    }
    return canOn('relatorio.gerar', r.regional);
}

// De quem é o curso: 'nacional' (do Master, vale para todas as Regionais) ou 'regional' (de uma Regional)
function courseOrigin(courseId) {
    const c = courseById(courseId);
    return c && Permissoes.donoDoCurso(c) === Permissoes.NACIONAL ? 'nacional' : 'regional';
}

// semNome ignora a busca por aluno: usado nas avaliações, para a busca não revelar quem avaliou
function reportFiltered(semNome = false) {
    const f = STATE.report;
    const q = semNome ? '' : normalize(f.q.trim());
    return reportRows().filter(r =>
        (!f.courses.length || f.courses.includes(r.courseId)) &&
        (!(f.origins || []).length || f.origins.includes(courseOrigin(r.courseId))) &&
        (!f.results.length || f.results.includes(r.result)) &&
        (!f.regionals.length || f.regionals.includes(r.regional)) &&
        (!f.from || r.from >= f.from) && (!f.to || r.from <= f.to) &&
        (!q || normalize(r.name).includes(q)));
}

/* ---------- Tela e filtros ---------- */

function checkGroup(name, items, selected) {
    return `<div class="check-group" role="group" aria-label="${esc(name)}">${items.map(([value, label]) => `
        <label class="check-chip"><input type="checkbox" value="${esc(value)}" ${selected.includes(value) ? 'checked' : ''} onchange="toggleReportFilter('${name}', '${esc(value)}', this.checked)"> <span>${esc(label)}</span></label>`).join('')}</div>`;
}

function reportKpis(rows) {
    const s = Regras.resumoRelatorio(rows);
    return [
        kpi({ label: 'Inscrições', value: s.total, icon: 'users', tone: 'primary', hint: 'Com os filtros atuais' }),
        kpi({ label: 'Aprovados', value: s.aprovados, icon: 'circle-check', tone: 'success' }),
        kpi({ label: 'Reprovados', value: s.reprovados, icon: 'circle-x', tone: 'danger' }),
        kpi({ label: 'Em curso', value: s.emCurso, icon: 'hourglass', tone: 'warning', hint: 'Em andamento, habilitados para a prova ou aguardando o trabalho' }),
    ].join('');
}

// Serve para a linha ao vivo (busca o curso) e para a de relatório enviado (já traz título e edição)
function reportRowHtml(r) {
    const c = courseById(r.courseId);
    const title = r.courseTitle ?? (c ? c.title : '—');
    const edition = r.edition ?? courseEdition(c, r.turmaId);
    const st = REPORT_RESULT[r.result];
    return `
        <tr>
            <td><div class="font-semibold">${esc(title)}</div><div class="text-[11px] text-muted">${esc(edition)}</div></td>
            <td class="font-semibold">${esc(r.name)}</td>
            <td class="hidden sm:table-cell font-mono text-xs">CRECI-${esc(r.regional)}</td>
            <td class="hidden md:table-cell font-mono text-xs">${isoToBr(r.from)}</td>
            <td class="hidden md:table-cell font-mono text-xs">${isoToBr(r.to)}</td>
            <td class="font-mono text-xs">${r.grade != null ? `${r.grade}%` : '—'}</td>
            <td><span class="badge ${st.badge}">${st.label}</span></td>
        </tr>`;
}

const REPORT_HEAD = `<thead><tr><th>Curso</th><th>Inscrito</th><th class="hidden sm:table-cell">Regional</th><th class="hidden md:table-cell">Data inscrição</th><th class="hidden md:table-cell">Data término</th><th title="Nota da prova presencial (cursos Exclusivos)">Prova</th><th>Resultado</th></tr></thead>`;

function viewRelatorios() {
    const receives = can('relatorio.receber');
    const tab = receives ? (STATE.reportTab || 'recebidos') : 'gerar';
    const header = pageHeader({
        icon: 'bar-chart-3',
        crumb: 'Gestão / Relatórios',
        title: 'Relatórios',
        subtitle: receives
            ? 'Relatórios enviados pelas Regionais e, ao vivo, a participação nos cursos nacionais.'
            : `Participação dos alunos da CRECI-${esc(STATE.regional)}. Gere o relatório e envie ao Administrador Master.`,
        actions: tab === 'recebidos' ? '' : `
            <button class="btn btn-secondary" onclick="exportReportCsv()"><i data-lucide="download"></i> Exportar CSV</button>
            ${can('relatorio.enviar') ? `<button class="btn btn-primary" onclick="openSendReport()"><i data-lucide="send"></i> Enviar ao Master</button>` : ''}`,
    });
    const unread = SENT_REPORTS.filter(r => !r.readAt).length;
    const tabs = receives ? `
        <div class="tabs mb-4" role="tablist" aria-label="Relatórios">
            <button role="tab" class="tab ${tab === 'recebidos' ? 'active' : ''}" aria-selected="${tab === 'recebidos'}" onclick="setReportTab('recebidos')">Recebidos das Regionais${unread ? ` (${unread} novo${unread > 1 ? 's' : ''})` : ''}</button>
            <button role="tab" class="tab ${tab === 'nacionais' ? 'active' : ''}" aria-selected="${tab === 'nacionais'}" onclick="setReportTab('nacionais')">Cursos nacionais</button>
        </div>` : '';
    if (tab === 'recebidos') return header + tabs + receivedReportsHtml();
    return header + tabs + liveReportHtml() + (can('relatorio.enviar') ? sentByMeHtml() : '');
}

function setReportTab(tab) {
    STATE.reportTab = tab;
    renderView();
}

/** Relatório gerado na hora, com filtros, tabela e avaliações. */
function liveReportHtml() {
    const f = STATE.report;
    const nacional = scopeOf('relatorio.gerar') === 'nacional';
    const rows = reportRows();
    const courseOptions = COURSES
        .filter(c => rows.some(r => r.courseId === c.id))
        .map(c => [c.id, `${c.title}${c.type === 'exclusivo' ? ` · CRECI-${c.regional}` : ''}`]);
    // Para o Regional, os cursos aparecem em dois grupos: os da Regional e os nacionais
    const optionsOf = origin => courseOptions.filter(([id]) => courseOrigin(id) === origin);
    const courseFilters = nacional
        ? `<div><div class="label-mono mb-1">Curso</div>${checkGroup('courses', courseOptions, f.courses)}</div>`
        : `<div><div class="label-mono mb-1">Tipo de curso</div>${checkGroup('origins', [['regional', `Cursos da CRECI-${STATE.regional}`], ['nacional', 'Cursos nacionais']], f.origins || [])}
               <p class="field-hint">Nos cursos nacionais, aparecem só os corretores da CRECI-${esc(STATE.regional)}.</p></div>
           ${optionsOf('regional').length ? `<div><div class="label-mono mb-1">Cursos da CRECI-${esc(STATE.regional)}</div>${checkGroup('courses', optionsOf('regional'), f.courses)}</div>` : ''}
           ${optionsOf('nacional').length ? `<div><div class="label-mono mb-1">Cursos nacionais</div>${checkGroup('courses', optionsOf('nacional'), f.courses)}</div>` : ''}`;
    const regionalOptions = [...new Set(rows.map(r => r.regional))].sort().map(r => [r, `CRECI-${r}`]);
    return `
    <div id="report-kpis" class="grid grid-cols-2 lg:grid-cols-4 gap-3"></div>

    <div class="panel mt-5">
        <div class="filter-bar border-b border-line" style="align-items:flex-start">
            <div style="flex:2 1 260px">
                <label class="field-label" for="rep-q">Busca por aluno</label>
                <div class="input-icon"><i data-lucide="search"></i><input id="rep-q" class="input" type="search" placeholder="Nome do aluno" value="${esc(f.q)}" oninput="setReportText('q', this.value)"></div>
                <p class="field-hint">A busca por nome não muda o quadro de avaliações: as avaliações são anônimas.</p>
            </div>
            <div>
                <label class="field-label" for="rep-from">Inscrição de</label>
                <input id="rep-from" class="input" type="date" value="${esc(f.from)}" onchange="setReportText('from', this.value)">
            </div>
            <div>
                <label class="field-label" for="rep-to">até</label>
                <input id="rep-to" class="input" type="date" value="${esc(f.to)}" onchange="setReportText('to', this.value)">
            </div>
        </div>
        <details class="report-filters" open>
            <summary>Filtros por curso, resultado${nacional ? ' e Regional' : ''} <span class="text-muted text-xs">(vazio = todos)</span></summary>
            <div class="px-4 pb-4 space-y-3">
                <div><div class="label-mono mb-1">Resultado</div>${checkGroup('results', Object.entries(REPORT_RESULT).map(([k, v]) => [k, v.label]), f.results)}</div>
                ${nacional ? `<div><div class="label-mono mb-1">Regional</div>${checkGroup('regionals', regionalOptions, f.regionals)}</div>` : ''}
                ${courseFilters}
                <button class="btn btn-ghost btn-sm" onclick="clearReportFilters()"><i data-lucide="x"></i> Limpar filtros</button>
            </div>
        </details>
        <div class="table-wrap">
            <table class="table">${REPORT_HEAD}<tbody id="report-tbody"></tbody></table>
        </div>
    </div>
    <div id="report-ratings"></div>`;
}

function setReportText(key, value) {
    STATE.report[key] = value;
    updateReportTable();
}

function toggleReportFilter(group, value, on) {
    const list = STATE.report[group] || (STATE.report[group] = []);
    const i = list.indexOf(value);
    if (on && i < 0) list.push(value);
    if (!on && i >= 0) list.splice(i, 1);
    updateReportTable();
}

function clearReportFilters() {
    STATE.report = { q: '', from: '', to: '', courses: [], results: [], regionals: [], origins: [] };
    renderView();
}

function updateReportTable() {
    const tbody = $('#report-tbody');
    if (!tbody) return;
    const rows = reportFiltered();
    $('#report-kpis').innerHTML = reportKpis(rows);
    tbody.innerHTML = rows.length
        ? rows.map(reportRowHtml).join('')
        : `<tr><td colspan="7">${emptyState('search-x', 'Nenhum resultado', 'Ajuste os filtros para ver mais inscrições.')}</td></tr>`;
    const ratings = $('#report-ratings');
    if (ratings) ratings.innerHTML = ratingsPanelHtml(ratingEntries(reportFiltered(true)));
    icons();
}

/* ---------- Envio ao Master ---------- */

/** Resumo dos filtros usados, para quem recebe o relatório saber o que está vendo. */
function reportFilterSummary() {
    const f = STATE.report;
    const parts = [];
    if (f.from || f.to)
        parts.push(`inscrições de ${f.from ? isoToBr(f.from) : 'início'} até ${f.to ? isoToBr(f.to) : 'hoje'}`);
    if (f.results.length) parts.push(`resultado: ${f.results.map(r => REPORT_RESULT[r].label).join(', ')}`);
    if ((f.origins || []).length === 1)
        parts.push(f.origins[0] === 'nacional' ? 'só cursos nacionais' : 'só cursos da Regional');
    if (f.courses.length) parts.push(f.courses.length === 1 ? '1 curso selecionado' : `${f.courses.length} cursos selecionados`);
    if (f.q.trim()) parts.push(`aluno: "${f.q.trim()}"`);
    return parts.length ? parts.join(' · ') : 'Todos os alunos da Regional';
}

function openSendReport() {
    if (!can('relatorio.enviar')) return;
    const rows = reportFiltered();
    const error = Regras.validarEnvioRelatorio(rows, STATE.regional);
    if (error) return showToast(error, 'warning');
    const s = Regras.resumoRelatorio(rows);
    openModal({
        title: 'Enviar relatório ao Master',
        icon: 'send',
        body: `<p class="text-sm mb-3">Será enviada uma fotografia do relatório da <b>CRECI-${esc(STATE.regional)}</b> como está agora. Mudanças posteriores não alteram o que o Master recebe.</p>
               <ul class="text-sm mb-3" style="padding-left:1.1rem;list-style:disc">
                   <li>${plural(s.total, 'inscrição', 'inscrições')}: ${plural(s.aprovados, 'aprovado', 'aprovados')}, ${plural(s.reprovados, 'reprovado', 'reprovados')}, ${s.emCurso} em curso</li>
                   <li>Filtros: ${esc(reportFilterSummary())}</li>
               </ul>
               <label class="field-label" for="send-note">Observação para o Master (opcional)</label>
               <textarea id="send-note" class="textarea" rows="3" placeholder="Ex.: fechamento do mês de novembro."></textarea>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-primary" onclick="confirmSendReport($('#send-note').value)"><i data-lucide="send"></i> Enviar</button>`,
    });
}

function confirmSendReport(note = '') {
    if (!can('relatorio.enviar')) return;
    const rows = reportFiltered();
    const error = Regras.validarEnvioRelatorio(rows, STATE.regional);
    if (error) return showToast(error, 'warning');
    // Título e edição do curso vão junto, para não mudarem se o curso for editado depois
    const snapshot = rows.map(r => {
        const c = courseById(r.courseId);
        return { ...r, courseTitle: c ? c.title : '—', edition: courseEdition(c, r.turmaId) };
    });
    const report = {
        id: newId('rel'), regional: STATE.regional, author: currentUser().name, sentAt: todayStr(),
        filters: reportFilterSummary(), note: String(note || '').trim(),
        rows: snapshot, summary: Regras.resumoRelatorio(snapshot), readAt: null,
        // Avaliações separadas das linhas dos alunos e sem a busca por nome, para continuarem anônimas
        ratings: ratingEntries(reportFiltered(true)),
    };
    SENT_REPORTS.unshift(report);
    pushNotif('admin_master', {
        icon: 'bar-chart-3', view: 'relatorios', title: `Relatório recebido da CRECI-${report.regional}`,
        msg: `${plural(report.summary.total, 'inscrição', 'inscrições')}, enviado por ${report.author}.` });
    closeModal();
    showToast('Relatório enviado ao Administrador Master.', 'success');
    refresh();
}

/* ---------- Relatórios enviados e recebidos ---------- */

// O Regional vê os relatórios que a sua Regional já enviou
function sentByMeHtml() {
    const mine = SENT_REPORTS.filter(r => canOn('relatorio.enviar', r.regional));
    return `
    <div class="section-title">Enviados ao Master</div>
    <div class="panel">${mine.length ? sentReportsTable(mine, false) : emptyState('send', 'Nenhum relatório enviado', 'Use "Enviar ao Master" para mandar o relatório com os filtros atuais.')}</div>`;
}

function receivedReportsHtml() {
    const list = SENT_REPORTS;
    return `<div class="panel">${list.length ? sentReportsTable(list, true) : emptyState('inbox', 'Nenhum relatório recebido', 'Quando um Administrador Regional enviar um relatório, ele aparece aqui.')}</div>`;
}

function sentReportsTable(list, master) {
    return `
    <div class="table-wrap"><table class="table">
        <thead><tr>${master ? '<th>Regional</th>' : ''}<th>Enviado em</th><th>Por</th><th class="hidden md:table-cell">Filtros</th><th>Inscrições</th><th class="text-right">Ação</th></tr></thead>
        <tbody id="sent-reports">${list.map(r => `
            <tr data-report="${esc(r.id)}">
                ${master ? `<td class="font-semibold">CRECI-${esc(r.regional)}${r.readAt ? '' : ' <span class="badge badge-primary">novo</span>'}</td>` : ''}
                <td class="font-mono text-xs">${esc(r.sentAt)}</td>
                <td class="text-sm">${esc(r.author)}</td>
                <td class="hidden md:table-cell text-xs text-muted">${esc(r.filters)}</td>
                <td>${r.summary.total}</td>
                <td class="text-right"><button class="btn btn-secondary btn-sm" onclick="openSentReport('${r.id}')"><i data-lucide="eye"></i> Abrir</button></td>
            </tr>`).join('')}
        </tbody>
    </table></div>`;
}

function openSentReport(id) {
    const r = SENT_REPORTS.find(x => x.id === id);
    if (!r || !(can('relatorio.receber') || canOn('relatorio.enviar', r.regional))) return;
    // Quando o Master abre, o relatório deixa de aparecer como "novo"
    if (can('relatorio.receber') && !r.readAt) {
        r.readAt = todayStr();
        refresh();
    }
    openModal({
        title: `Relatório da CRECI-${r.regional}`,
        icon: 'bar-chart-3',
        size: 'lg',
        body: `
        <p class="text-sm text-muted mb-3">Enviado por <b>${esc(r.author)}</b> em ${esc(r.sentAt)} · ${esc(r.filters)}</p>
        ${r.note ? `<div class="alert alert-info mb-3"><i data-lucide="message-square"></i><div>${esc(r.note)}</div></div>` : ''}
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">${reportKpis(r.rows)}</div>
        <div class="table-wrap"><table class="table">${REPORT_HEAD}<tbody id="sent-report-rows">${r.rows.map(reportRowHtml).join('')}</tbody></table></div>
        ${ratingsPanelHtml(r.ratings || [], 'sent-ratings-panel')}`,
        footer: `<button class="btn btn-secondary mr-auto" onclick="exportReportCsv('${r.id}')"><i data-lucide="download"></i> Exportar CSV</button>
                 <button class="btn btn-primary" onclick="closeModal()">Fechar</button>`,
    });
}

/* ---------- Avaliação dos cursos pelos alunos ---------- */

// Abaixo disso, as avaliações do curso ficam ocultas: com poucos alunos, daria para saber quem avaliou
const AVALIACOES_MIN_ALUNOS = 3;

/**
 * Avaliações anônimas das matrículas do relatório: só curso, nota, comentário e data.
 * A ordem é diferente da das linhas, para não dar para ligar uma avaliação a um aluno.
 */
function ratingEntries(rows) {
    const aprovados = {};
    (rows || []).forEach(r => {
        if (r.result === 'aprovado') aprovados[r.courseId] = (aprovados[r.courseId] || 0) + 1;
    });
    const ocultos = new Set();
    return (rows || []).map(r => {
        const m = matriculaById(r.matriculaId);
        if (!m || !m.rating) return null;
        const courseTitle = (courseById(r.courseId) || {}).title || '—';
        // Curso com poucos aprovados entra uma vez só, marcado como oculto
        if ((aprovados[r.courseId] || 0) < AVALIACOES_MIN_ALUNOS) {
            if (ocultos.has(r.courseId)) return null;
            ocultos.add(r.courseId);
            return { courseId: r.courseId, courseTitle, oculto: true, rating: 0, ratingComment: '', ratingAt: '' };
        }
        return {
            courseId: r.courseId, courseTitle,
            rating: m.rating.stars, ratingComment: m.rating.comment || '', ratingAt: m.rating.at || '' };
    })
        .filter(Boolean)
        .sort((a, b) => a.courseTitle.localeCompare(b.courseTitle)
            || b.rating - a.rating
            || a.ratingComment.localeCompare(b.ratingComment));
}

/** Quadro com a nota média de cada curso e os comentários, sem o nome de quem avaliou. */
function ratingsPanelHtml(entries, id = 'ratings-panel') {
    const ocultos = (entries || []).filter(r => r.oculto);
    const rated = (entries || []).filter(r => !r.oculto);
    const byCourse = new Map();
    rated.forEach(r => {
        if (!byCourse.has(r.courseId)) byCourse.set(r.courseId, { title: r.courseTitle, rows: [] });
        byCourse.get(r.courseId).rows.push(r);
    });
    const courses = [...byCourse.values()]
        .map(c => ({ ...c, resumo: Regras.resumoAvaliacoes(c.rows.map(r => r.rating)) }))
        .sort((a, b) => b.resumo.media - a.resumo.media || a.title.localeCompare(b.title));
    const geral = Regras.resumoAvaliacoes(rated.map(r => r.rating));
    return `
    <div class="section-title">Avaliação dos cursos pelos alunos</div>
    <div class="panel" id="${id}">
        <div class="panel-head">
            <span class="panel-head-icon"><i data-lucide="star"></i></span>
            <div><div class="panel-title">${geral.total ? `Nota média ${fmtMedia(geral.media)} de 5` : 'Nenhuma avaliação'}</div><div class="panel-sub">${plural(geral.total, 'avaliação', 'avaliações')} nas inscrições deste relatório · os comentários aparecem sem o nome do aluno</div></div>
        </div>
        ${courses.length ? `
        <div class="table-wrap"><table class="table">
            <thead><tr><th>Curso</th><th>Nota média</th><th>Avaliações</th><th>Comentários</th></tr></thead>
            <tbody>${courses.map(c => {
                const comments = c.rows.filter(r => r.ratingComment);
                return `
                <tr>
                    <td class="font-semibold">${esc(c.title)}</td>
                    <td><span class="stars-text" aria-hidden="true">${starsText(c.resumo.media)}</span> <b>${fmtMedia(c.resumo.media)}</b></td>
                    <td>${c.resumo.total}</td>
                    <td>${comments.length ? `<details><summary class="cursor-pointer text-sm">${plural(comments.length, 'comentário', 'comentários')}</summary><ul class="text-sm mt-2 space-y-2">${comments.map(r => `<li><span class="stars-text">${starsText(r.rating)}</span> <span class="text-xs text-muted font-mono">${esc(r.ratingAt)}</span><br>${esc(r.ratingComment)}</li>`).join('')}</ul></details>` : '<span class="text-xs text-muted">—</span>'}</td>
                </tr>`;
            }).join('')}</tbody>
        </table></div>` : ocultos.length ? '' : emptyState('star', 'Sem avaliações', 'Os alunos avaliam o curso depois de aprovados.')}
        ${ocultos.length ? `<p class="text-xs text-muted px-4 py-3" data-ratings-hidden>Avaliações não mostradas, para preservar o anonimato (menos de ${AVALIACOES_MIN_ALUNOS} alunos aprovados neste relatório): ${ocultos.map(o => esc(o.courseTitle)).join('; ')}.</p>` : ''}
    </div>`;
}

/* ---------- Exportação em CSV ---------- */

/**
 * Célula de CSV entre aspas. Texto que começa com = + - ou @ ganha um apóstrofo na frente,
 * para o Excel não tratar como fórmula (proteção contra injeção de fórmulas).
 */
function csvCell(v) {
    let t = String(v ?? '');
    if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
    return `"${t.replace(/"/g, '""')}"`;
}

/** Exporta o relatório ao vivo (com os filtros) ou um relatório enviado (pelo id). */
function exportReportCsv(sentId) {
    const sent = sentId ? SENT_REPORTS.find(r => r.id === sentId) : null;
    // Mesma permissão de quem vê o relatório na tela
    if (sentId
        ? !(sent && (can('relatorio.receber') || canOn('relatorio.enviar', sent.regional)))
        : !can('relatorio.gerar')) {
        return showToast('Você não tem permissão para exportar este relatório.', 'error');
    }
    const rows = sent ? sent.rows : reportFiltered();
    const lines = [['Curso', 'Edição', 'Inscrito', 'Regional', 'Data inscrição', 'Data término', 'Nota da prova (%)', 'Resultado']
        .map(csvCell).join(';')]
        .concat(rows.map(r => {
            const c = courseById(r.courseId);
            return [
                r.courseTitle ?? c?.title, r.edition ?? courseEdition(c, r.turmaId), r.name, `CRECI-${r.regional}`,
                isoToBr(r.from), isoToBr(r.to), r.grade ?? '', REPORT_RESULT[r.result].label]
                .map(csvCell).join(';');
        }));
    try {
        // O caractere invisível no início (BOM) faz o Excel abrir o arquivo com acentos corretos
        const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = sent ? `relatorio-creci-${sent.regional.toLowerCase()}-${sent.id}.csv` : 'relatorio-ead-creci.csv';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            URL.revokeObjectURL(a.href);
            a.remove();
        }, 500);
        showToast(`${plural(rows.length, 'linha exportada', 'linhas exportadas')}.`, 'success');
    } catch (e) { showToast('Não foi possível exportar neste navegador.', 'error'); }
}

/* ---------- Relatórios de exemplo ---------- */

// Relatório já enviado por uma Regional, montado com as matrículas de exemplo dela
function exampleSentReport(id, regional, diasAtras, lido, note) {
    const rows = MATRICULAS.filter(m => courseById(m.courseId)).map(reportRow).reverse()
        .filter(r => r.regional === regional);
    if (!rows.length) return null;
    const autor = ADMINISTRADORES.find(a => a.perfil === 'admin_regional' && a.regional === regional);
    const snapshot = rows.map(r => {
        const c = courseById(r.courseId);
        return { ...r, courseTitle: c.title, edition: courseEdition(c, r.turmaId) };
    });
    return {
        id, regional, author: autor ? autor.name : `Administrador da CRECI-${regional}`,
        sentAt: fmtDay(SIM_DAY_START - diasAtras), filters: 'Todos os alunos da Regional', note,
        rows: snapshot, summary: Regras.resumoRelatorio(snapshot),
        readAt: lido ? fmtDay(SIM_DAY_START - diasAtras + 1) : null,
        ratings: ratingEntries(rows),
    };
}

// Só nos dados de exemplo: o Master já começa com relatórios recebidos, um deles ainda não lido
if (!Persistencia.restaurou) {
    SENT_REPORTS.push(...[
        exampleSentReport('rel-ex1', 'RJ', 1, false, 'Fechamento do mês. A turma de Avaliação Imobiliária segue em andamento.'),
        exampleSentReport('rel-ex2', 'PR', 9, true, ''),
    ].filter(Boolean));
}
