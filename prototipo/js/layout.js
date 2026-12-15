/*
 * Menu lateral, barra superior, notificações e troca de telas (com controle de permissão por perfil).
 */
'use strict';

/* ---------- Menu lateral e barra superior ---------- */

function avatarHTML(user, size = 'sm') {
    if (!user) return '';
    if (user.photo)
        return `<span class="avatar avatar-${size}"><img src="${esc(user.photo)}" alt="Foto de ${esc(user.name)}"></span>`;
    return `<span class="avatar avatar-${size}" aria-hidden="true">${esc(initials(user.name))}</span>`;
}

function renderChrome() {
    const user = currentUser();
    if (!user) return;
    const r = regionalInfo(STATE.regional);

    // Mostra só o que o perfil pode ver: data-perm="a|b" aparece se o perfil tiver qualquer uma
    $$('[data-perm]').forEach(el => { el.hidden = !el.dataset.perm.split('|').some(can); });

    $('#sidebar-regional').textContent = `CRECI-${r.sigla} · ${r.estado}`;
    $('#topbar-title').textContent = scopeOf('curso.listar') === 'todas'
        ? 'COFECI · Todas as Regionais'
        : `CRECI-${r.sigla} · ${r.regiao}`;
    $('#topbar-sub').textContent = PROFILES[STATE.profile].label;
    $('#topbar-avatar').innerHTML = avatarHTML(user, 'sm');
    $('#dd-user-avatar').innerHTML = avatarHTML(user, 'md');
    $('#dd-user-name').textContent = user.name;
    $('#dd-user-email').textContent = userEmail();

    updatePtamCount();
    updateRequestCount();
    renderNotifs();
    icons();
}

function updatePtamCount() {
    const el = $('#nav-count-ptam');
    if (!el) return;
    const n = visiblePtam().filter(p => p.status === 'analyzing').length;
    el.textContent = n;
    el.hidden = !n;
}

function toggleNavSection(btn) {
    const section = btn.closest('.nav-section');
    const collapsed = section.classList.toggle('collapsed');
    btn.setAttribute('aria-expanded', String(!collapsed));
}

function toggleSidebar(force) {
    const mobile = window.innerWidth < 1024; // celular e tablet usam gaveta
    if (force === false) { document.body.classList.remove('sidebar-open'); return; }
    if (mobile) document.body.classList.toggle('sidebar-open');
    else document.body.classList.toggle('sidebar-collapsed');
}

/* ---------- Menus suspensos ---------- */

function toggleDropdown(id, event) {
    if (event) event.stopPropagation();
    const dd = $(`#${id}`);
    if (!dd) return;
    const willOpen = !dd.classList.contains('open');
    closeDropdowns();
    if (willOpen) dd.classList.add('open');
}

function closeDropdowns() { $$('.dropdown.open').forEach(d => d.classList.remove('open')); }

/* ---------- Notificações ---------- */

// Aviso para corretor sempre tem destinatário (to = e-mail): cada corretor vê só os seus
function pushNotif(profile, notif) {
    if (profile === 'corretor' && !notif.to) return;
    NOTIFS[profile] = NOTIFS[profile] || [];
    NOTIFS[profile].unshift({ id: newId('notif'), day: SIM.day, read: false, ...notif });
    if (profile === STATE.profile) renderNotifs();
}

/** Quando o aviso foi criado, em relação ao dia simulado: "Hoje", "Ontem" ou a data. */
function notifWhen(n) {
    if (n.day == null) return n.time || '';
    if (n.day === SIM.day) return 'Hoje';
    if (n.day === SIM.day - 1) return 'Ontem';
    return fmtDay(n.day);
}

/** Avisos do perfil, filtrados pela Regional e pelo destinatário, quando houver. */
function visibleNotifs() {
    return (NOTIFS[STATE.profile] || []).filter(n => (!n.regional || n.regional === STATE.regional)
        && (!n.to || n.to === STATE.emailLocal));
}

function renderNotifs() {
    const list = visibleNotifs();
    const unread = list.filter(n => !n.read).length;
    const badge = $('#notif-badge');
    badge.textContent = unread > 9 ? '9+' : unread;
    badge.hidden = !unread;
    $('#notif-btn').classList.toggle('has-unread', !!unread);
    $('#notif-list').innerHTML = list.length ? list.map(n => `
        <button type="button" class="notif-item ${n.read ? '' : 'unread'}" onclick="openNotif('${esc(n.id)}')">
            <span class="dot"></span>
            <div class="min-w-0">
                <div class="font-semibold">${esc(n.title)}</div>
                <div class="text-muted" style="font-size:.76rem">${esc(n.msg)}</div>
                <div class="label-mono" style="margin-top:.3rem">${n.read ? '' : 'Nova · '}${esc(notifWhen(n))}</div>
            </div>
            <i data-lucide="chevron-right" class="notif-go"></i>
        </button>`).join('')
        : `<div class="empty"><i data-lucide="bell-off"></i><p>Nenhuma notificação.</p></div>`;
    icons();
}

// Tela para onde o aviso leva; sem destino próprio, vai para a tela principal do assunto
function notifView(n) {
    if (n.view) return n.view;
    return STATE.profile === 'corretor' ? 'meus-cursos' : PROFILES[STATE.profile].home;
}

/** Clique no aviso: marca como lido e abre a tela do assunto. */
function openNotif(id) {
    const n = visibleNotifs().find(x => x.id === id);
    if (!n) return;
    n.read = true;
    if (n.tab) STATE.pedidosTab = n.tab;
    closeDropdowns();
    renderNotifs();
    switchView(notifView(n));
    salvarDados();
}

function markAllNotifsRead() {
    visibleNotifs().forEach(n => { n.read = true; });
    renderNotifs();
}

/* ---------- Troca de telas ---------- */

function switchView(view) {
    if (!STATE.loggedIn) return;
    // tela sem permissão (inclusive digitada à mão) volta para a inicial do perfil
    if (!Permissoes.podeVerTela(STATE.profile, view)) view = PROFILES[STATE.profile].home;
    STATE.view = view;
    salvarSessao();

    $$('.nav-link[data-view], .bottom-nav-item[data-view]').forEach(el => {
        const active = el.dataset.view === view;
        el.classList.toggle('active', active);
        if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    toggleSidebar(false);
    renderView();
    const main = $('#main');
    if (main) main.scrollTop = 0;
    // corretor aprovado enquanto estava fora vê a comemoração ao entrar
    showPendingCelebration();
}

function renderView() {
    const root = $('#view-root');
    if (!root || !STATE.loggedIn) return;
    const renderers = {
        'meus-cursos': viewMeusCursos,
        catalogo: viewCatalogo,
        certificados: viewCertificados,
        admin: viewAdmin,
        notas: viewNotas,
        relatorios: viewRelatorios,
        'criar-curso': viewCriarCurso,
        usuarios: viewUsuarios,
        pedidos: viewPedidos,
        'meus-pedidos': viewMeusPedidos,
    };
    try {
        root.innerHTML = `<div class="animate-in">${(renderers[STATE.view] || viewMeusCursos)()}</div>`;
    } catch (err) {
        console.error(err);
        root.innerHTML = `<div class="alert alert-danger"><i data-lucide="triangle-alert"></i><div><b>Não foi possível abrir esta tela.</b> Tente de novo; se continuar, use "Restaurar dados de exemplo" no menu do seu nome.<div class="text-xs mt-1" style="opacity:.75">Detalhe para o suporte: ${esc(err.message)}</div><button class="btn btn-secondary btn-sm mt-2" onclick="renderView()">Tentar de novo</button></div></div>`;
    }
    if (STATE.view === 'catalogo') updateCatalogGrid();
    if (STATE.view === 'admin') updateAdminTable();
    if (STATE.view === 'relatorios') updateReportTable();
    icons();
}

/** Redesenha a tela atual sem a animação de entrada (usado depois de cada ação). */
function refresh() {
    if (!STATE.loggedIn) return;
    const main = $('#main');
    const top = main ? main.scrollTop : 0;
    notifyWaitlist(); // antes de desenhar, para os números da tela já virem atualizados
    renderView();
    const wrapper = $('#view-root > .animate-in');
    if (wrapper) wrapper.classList.remove('animate-in');
    if (main) main.scrollTop = top;
    updatePtamCount();
    updateRequestCount();
    salvarDados();
}
