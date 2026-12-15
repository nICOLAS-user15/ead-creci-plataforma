/*
 * Tela "Todos os Cursos": catálogo com filtros e cartões dos cursos.
 * Para os administradores, a mesma tela vira o catálogo de gestão.
 */
'use strict';

function viewCatalogo() {
    const f = STATE.catalog;
    const isAdmin = !can('curso.inscrever');
    const hasExclusive = visibleCourses().some(c => c.type === 'exclusivo');
    return `
    ${pageHeader({
        icon: 'library',
        crumb: isAdmin ? 'Gestão / Catálogo' : 'Aprendizagem / Todos os Cursos',
        title: isAdmin ? 'Catálogo de cursos' : 'Todos os Cursos',
        subtitle: isAdmin
            ? (scopeOf('curso.listar') === 'todas'
                ? 'Todos os cursos publicados: os nacionais e os de todas as Regionais.'
                : `Cursos da CRECI-${esc(STATE.regional)}. Os cursos nacionais ficam com o Administrador Master.`)
            : 'Cursos padrão abrem para inscrição na hora. Os exclusivos são turmas fechadas da sua Regional.',
    })}

    <div class="panel mb-5">
        <div class="filter-bar">
            <div style="flex:2 1 240px">
                <label class="field-label" for="cat-q">Buscar</label>
                <div class="input-icon"><i data-lucide="search"></i><input id="cat-q" class="input" type="search" placeholder="Nome do curso ou assunto" value="${esc(f.q)}" oninput="setCatalogFilter('q', this.value)"></div>
            </div>
            <div>
                <label class="field-label" for="cat-tipo">Modalidade</label>
                <select id="cat-tipo" class="select" onchange="setCatalogFilter('tipo', this.value)">
                    ${[['todos', 'Todas'], ['padrao', 'Padrão'], ['exclusivo', 'Exclusivo (turma regional)']].map(([v, l]) => `<option value="${v}" ${f.tipo === v ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
            </div>
            <div>
                <label class="field-label" for="cat-cat">Categoria</label>
                <select id="cat-cat" class="select" onchange="setCatalogFilter('categoria', this.value)">
                    <option value="todas">Todas</option>
                    ${CATEGORIAS.map(c => `<option ${f.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
            </div>
            ${!isAdmin ? `
            <div>
                <label class="field-label" for="cat-sit">Situação</label>
                <select id="cat-sit" class="select" onchange="setCatalogFilter('situacao', this.value)">
                    ${[['todas', 'Todas'], ['available', 'Disponível'], ['enrolled', 'Em andamento'], ['completed', 'Concluído']].map(([v, l]) => `<option value="${v}" ${f.situacao === v ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
            </div>` : ''}
        </div>
    </div>

    <div class="flex items-center justify-between mb-3">
        <span class="label-mono" id="catalog-count"></span>
        <button class="btn btn-ghost btn-sm" onclick="clearCatalogFilters()"><i data-lucide="filter-x"></i> Limpar filtros</button>
    </div>
    ${!hasExclusive && !isAdmin ? `<div class="alert alert-info mb-4"><i data-lucide="info"></i><div>Não há turmas exclusivas abertas na CRECI-${esc(STATE.regional)} no momento.</div></div>` : ''}
    <div id="catalog-grid" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"></div>`;
}

function setCatalogFilter(key, value) {
    STATE.catalog[key] = value;
    updateCatalogGrid();
}

function clearCatalogFilters() {
    STATE.catalog = { q: '', tipo: 'todos', categoria: 'todas', situacao: 'todas', closedFolders: [] };
    refresh();
}

function updateCatalogGrid() {
    const grid = $('#catalog-grid');
    if (!grid) return;
    const f = STATE.catalog;
    const q = normalize(f.q.trim());
    const list = visibleCourses().filter(c =>
        (f.tipo === 'todos' || c.type === f.tipo) &&
        (f.categoria === 'todas' || c.category === f.categoria) &&
        (f.situacao === 'todas' || !can('curso.inscrever') || courseStatus(c.id) === f.situacao) &&
        (!q || normalize(`${c.title} ${c.description} ${c.category}`).includes(q)));

    const count = $('#catalog-count');
    if (count) count.textContent =
        `${list.length} curso${list.length === 1 ? '' : 's'} encontrado${list.length === 1 ? '' : 's'}`;

    const empty = `<div class="panel sm:col-span-2 xl:col-span-3">${emptyState('search-x', 'Nenhum curso encontrado', 'Tente outro termo ou limpe os filtros.')}</div>`;
    // Quem vê todas as Regionais (Master) vê os cursos em pastas: Nacional e uma por Regional
    const folders = scopeOf('curso.listar') === 'todas';
    grid.className = folders ? 'space-y-3' : 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4';
    if (!list.length) grid.innerHTML = folders ? `<div class="grid">${empty}</div>` : empty;
    else grid.innerHTML = folders ? courseFolders(list) : list.map(courseCard).join('');
    icons();
}

/** Agrupa os cursos em pastas por dono; a pasta Nacional vem primeiro. */
function courseFolders(list) {
    const owners = [...new Set(list.map(Permissoes.donoDoCurso))]
        .sort((a, b) => (b === Permissoes.NACIONAL) - (a === Permissoes.NACIONAL) || a.localeCompare(b));
    return owners.map(owner => {
        const courses = list.filter(c => Permissoes.donoDoCurso(c) === owner);
        const national = owner === Permissoes.NACIONAL;
        const name = national ? 'Nacional' : `CRECI-${owner} · ${regionalInfo(owner).estado}`;
        const hint = national ? 'você gerencia' : 'gerenciados pelo Administrador Regional; suas mudanças viram pedidos';
        return `
        <details class="panel course-folder" data-owner="${esc(owner)}" ${STATE.catalog.closedFolders.includes(owner) ? '' : 'open'} ontoggle="toggleCourseFolder('${esc(owner)}', this.open)">
            <summary class="panel-head" style="cursor:pointer">
                <span class="panel-head-icon"><i data-lucide="${national ? 'globe' : 'folder'}"></i></span>
                <div class="flex-1"><div class="panel-title">${esc(name)}</div><div class="panel-sub">${courses.length} curso${courses.length === 1 ? '' : 's'} · ${hint}</div></div>
                <i data-lucide="chevron-down" class="text-muted"></i>
            </summary>
            <div class="panel-body grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">${courses.map(courseCard).join('')}</div>
        </details>`;
    }).join('');
}

// Lembra quais pastas o usuário fechou, para continuarem fechadas ao redesenhar
function toggleCourseFolder(owner, open) {
    const closed = STATE.catalog.closedFolders;
    const i = closed.indexOf(owner);
    if (open && i >= 0) closed.splice(i, 1);
    if (!open && i < 0) closed.push(owner);
}

/**
 * Botões de gestão do curso: editar, encerrar/reabrir e excluir.
 * Nos cursos de uma Regional, o Master também os vê, mas cada ação vira um pedido.
 */
function courseAdminActions(c) {
    const owner = Permissoes.donoDoCurso(c);
    if (!canOn('curso.gerenciar', owner) && !canOn('curso.pedir', owner)) return '';
    // Com pedido pendente, o Master espera a resposta; o Regional continua podendo alterar o curso
    const pending = pendingRequest(c.id)
        ? `<button class="btn btn-ghost btn-sm" onclick="switchView('pedidos')" title="Pedido do Master aguardando resposta"><i data-lucide="hourglass"></i> Pedido pendente</button>`
        : '';
    if (pending && !canOn('curso.gerenciar', owner)) return pending;
    return `${pending}
        <button class="icon-btn" title="Editar" aria-label="Editar ${esc(c.title)}" onclick="editCourse('${c.id}')"><i data-lucide="pencil"></i></button>
        <button class="icon-btn" title="${c.closed ? 'Reabrir' : 'Encerrar'}" aria-label="${c.closed ? 'Reabrir' : 'Encerrar'} ${esc(c.title)}" onclick="askToggleCourseClosed('${c.id}')"><i data-lucide="${c.closed ? 'lock-open' : 'lock'}"></i></button>
        <button class="icon-btn" title="Excluir" aria-label="Excluir ${esc(c.title)}" onclick="deleteCourse('${c.id}')"><i data-lucide="trash-2"></i></button>`;
}

/** Botão "Avise-me" para o corretor ser notificado quando abrir uma turma. */
function waitlistButton(c, offer) {
    if (!Regras.podeEntrarNaListaEspera(offer.motivo)) return '';
    return waitlistEntry(c.id)
        ? `<button class="btn btn-ghost btn-sm" onclick="leaveWaitlist('${c.id}')" title="Você recebe um aviso quando abrir uma turma. Clique para cancelar o aviso."><i data-lucide="bell-ring"></i> Aviso pedido</button>`
        : `<button class="btn btn-gold btn-sm" onclick="joinWaitlist('${c.id}')" title="Receba uma notificação quando abrir uma turma com inscrição"><i data-lucide="bell"></i> Avise-me</button>`;
}

/** Para quem administra: corretores esperando turma e a nota média dada pelos alunos. */
function adminCourseExtras(c) {
    const waiting = waitlistCount(c.id);
    const notas = MATRICULAS.filter(m => m.courseId === c.id && m.rating).map(m => m.rating.stars);
    const r = Regras.resumoAvaliacoes(notas);
    return [
        waiting ? `<span title="Corretores que pediram aviso quando abrir turma"><i data-lucide="bell-ring"></i> ${waiting} esperando turma</span>` : '',
        r.total ? `<span title="Nota média dada pelos alunos"><i data-lucide="star"></i> ${fmtMedia(r.media)} (${r.total})</span>` : '',
    ].join('');
}

function courseCard(c) {
    const excl = c.type === 'exclusivo';
    const status = courseStatus(c.id);
    const student = can('curso.inscrever');
    // Vagas: para o aluno, as da turma dele (ou da que pode pegar); para o administrador, a soma das turmas
    const turmas = c.turmas || [];
    const offer = excl && student ? turmasForEnrollment(c) : null;
    const shown = !excl ? []
        : student ? [studentTurma(c) || (offer.turmas[0] || turmas[turmas.length - 1])].filter(Boolean)
        : turmas;
    const seats = shown.reduce((n, t) => n + t.seats, 0);
    const seatsTaken = shown.reduce((n, t) => n + t.seatsTaken, 0);
    // Motivo de não poder se inscrever no Exclusivo, mostrado no lugar do botão
    const blocked = offer && !offer.turmas.length ? {
        'turma-lotada': 'Turma lotada',
        'reprovado-nesta-turma': 'Aguarde nova turma',
        'sem-turma-aberta': 'Sem turma aberta',
        'fora-do-periodo': offer.proximaAbertura ? `Inscrições a partir de ${isoToBr(offer.proximaAbertura)}` : 'Inscrições encerradas',
    }[offer.motivo] : null;
    let action;
    if (!student) {
        action = `${courseAdminActions(c)}<button class="btn btn-secondary btn-sm" onclick="openClassroom('${c.id}', true)"><i data-lucide="eye"></i> Ver conteúdo</button>`;
    } else if (status === 'completed') {
        action = `<button class="btn btn-ghost btn-sm" onclick="openClassroom('${c.id}', true)"><i data-lucide="eye"></i> Consultar</button>`;
    } else if (status === 'enrolled') {
        action = `<button class="btn btn-primary btn-sm" onclick="continueCourse('${c.id}')"><i data-lucide="play-circle"></i> Continuar</button>`;
    } else if (excl) {
        action = blocked
            ? `<span class="text-[11px] text-muted text-right">${blocked}</span>${waitlistButton(c, offer)}`
            : `<button class="btn btn-gold btn-sm" onclick="enrollCourse('${c.id}')"><i data-lucide="plus"></i> Inscrever-se</button>`;
    } else {
        action = `<button class="btn btn-primary btn-sm" onclick="enrollCourse('${c.id}')"><i data-lucide="plus"></i> Inscrever-se</button>`;
    }

    const reprovada = student && !['completed', 'enrolled'].includes(status)
        ? reprovacoesPendentes().find(m => m.courseId === c.id) : null;
    const statusBadge = {
        completed: '<span class="badge badge-success"><i data-lucide="check"></i> Concluído</span>',
        enrolled: '<span class="badge badge-primary">Em andamento</span>' }[status]
        || (reprovada ? `<span class="badge badge-danger" title="Veja o motivo em Meus Cursos">Sem aprovação${matriculaTo(reprovada) ? ` em ${matriculaTo(reprovada)}` : ''}</span>` : '');
    const livres = Math.max(0, seats - seatsTaken);
    const scopeLabel = excl ? `CRECI-${c.regional}`
        : (c.scope === 'Nacional' ? 'Nacional' : `Regional · CRECI-${c.scope}`);

    return `
    <article class="panel course-card">
        <div class="course-thumb ${excl ? 'thumb-exclusivo' : 'thumb-padrao'}">
            <span class="badge ${excl ? 'badge-gold' : 'badge-primary'}">${excl ? 'Exclusivo' : 'Padrão'}</span>
            <i data-lucide="${c.icon}"></i>
        </div>
        <div class="p-4 flex flex-col flex-1">
            <div class="flex items-center justify-between gap-2 mb-1">
                <span class="label-mono" style="color:rgb(var(${excl ? '--c-gold' : '--c-primary'}))">${esc(c.category)} · ${esc(scopeLabel)}</span>
                ${student ? statusBadge : (c.closed ? '<span class="badge badge-danger"><i data-lucide="lock"></i> Encerrado</span>' : '')}
            </div>
            <h3 class="font-bold leading-snug mb-1.5">${esc(c.title)}</h3>
            <p class="text-xs text-muted line-clamp-2 mb-3">${esc(c.description)}</p>
            <div class="course-meta mb-3">
                <span><i data-lucide="clock"></i> ${c.hours}h</span>
                <span><i data-lucide="list-video"></i> ${plural(onlineLessons(c).length, 'aula', 'aulas')}</span>
                <span><i data-lucide="${excl ? 'map-pin' : 'monitor'}"></i> ${esc(c.modality)}</span>
                ${excl ? `<span><i data-lucide="users"></i> ${student ? `${plural(livres, 'vaga livre', 'vagas livres')} de ${seats}` : `${seatsTaken} de ${seats} vagas ocupadas`}</span>` : ''}
                ${!student ? adminCourseExtras(c) : ''}
            </div>
            ${excl ? `<div class="text-[11px] text-muted mb-3 flex items-center gap-1.5"><i data-lucide="info" style="width:13px;height:13px"></i> Prova presencial${c.requiresPtam ? ' + trabalho em PDF' : ''}</div>` : ''}
            <div class="mt-auto pt-3 border-t border-line flex items-center justify-between gap-2">
                <span class="text-[11px] text-muted font-mono">${esc(student && excl && shown[0] ? shown[0].name : courseEdition(c))}</span>
                <span class="flex items-center gap-1">${action}</span>
            </div>
        </div>
    </article>`;
}
