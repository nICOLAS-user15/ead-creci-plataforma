/*
 * Fluxo de login: Regional, perfil, e-mail e link de acesso simulado.
 */
'use strict';

/* ---------- Conta de quem entrou ---------- */

/** Põe em USERS os dados de quem entrou; telefone, nascimento e foto vêm da conta da pessoa. */
function carregarUsuario(profile, c) {
    Object.assign(USERS[profile], {
        name: c.name, emailLocal: c.email, creci: c.creci || `Matrícula ${c.matricula}`,
        phone: c.phone || '', birth: c.birth || '', photo: c.photo || null,
    });
}
/** Conta de quem está usando a plataforma (cadastro de corretores ou lista de administradores). */
function contaAtual() {
    const lista = STATE.profile === 'corretor' ? CORRETORES_ATIVOS : ADMINISTRADORES;
    return lista.find(c => c.email === STATE.emailLocal) || null;
}

/* ---------- Regional e perfil ---------- */

function renderLoginOptions() {
    renderRegionalCards(REGIONAIS);
    const count = $('#regional-count');
    if (count) count.textContent = REGIONAIS.length;

    $('#profile-options').innerHTML = Object.entries(PROFILES).map(([key, p]) => `
        <button class="profile-option" onclick="selectProfile('${key}')">
            <span class="ico"><i data-lucide="${p.icon}"></i></span>
            <span><b>${p.label}</b><small>${p.desc}</small></span>
        </button>`).join('');
    icons();
}

function renderRegionalCards(list) {
    const grid = $('#regional-grid');
    if (!grid) return;
    grid.innerHTML = list.length ? list.map((r, i) => `
        <button class="regional-card" style="--i:${i}" onclick="selectRegional('${r.sigla}')" aria-label="Acessar CRECI-${r.sigla}, ${r.regiao}, ${r.estado}">
            <span class="ead-badge" aria-hidden="true"><span><b>EAD</b><small>CRECI</small></span></span>
            <b>CRECI-${r.sigla}</b><small>${r.regiao}</small><em>${r.estado}</em>
            <span class="regional-cta">Acessar <i data-lucide="arrow-right"></i></span>
        </button>`).join('')
        : '<p class="regional-empty">Nenhuma Regional encontrada. Tente a sigla (ex.: SP) ou o nome do estado.</p>';
    icons();
}

/** Busca por sigla, estado ou número da região, sem diferenciar acentos. */
function filterRegionals(query) {
    const q = normalize(String(query || '').trim()).replace(/^creci-?/, '');
    if (!q) return renderRegionalCards(REGIONAIS);
    // sigla exata tem prioridade ('sp' não traz Espírito Santo)
    const exact = REGIONAIS.filter(r => normalize(r.sigla) === q);
    if (exact.length) return renderRegionalCards(exact);
    renderRegionalCards(REGIONAIS.filter(r =>
        normalize(r.sigla) === q
        || normalize(r.estado).includes(q)
        || normalize(r.sigla).startsWith(q)
        || String(r.n) === q.replace(/[^0-9]/g, '')));
}

function showLoginStep(step) {
    STATE.loginStep = step;
    for (let i = 1; i <= 4; i++) {
        const el = $(`#login-step-${i}`);
        if (!el) continue;
        el.hidden = i !== step;
        if (i === step) {
            // reinicia a animação de entrada
            el.classList.remove('animate-in');
            void el.offsetWidth;
            el.classList.add('animate-in');
        }
    }
    $$('#login-stepper > div').forEach(d => {
        const s = Number(d.dataset.step);
        d.classList.toggle('done', s < step);
        d.classList.toggle('current', s === step);
    });
    if (step !== 4) stopMagicTimers();
    if (step === 3) setTimeout(() => $('#login-email')?.focus(), 60);
}

function selectRegional(sigla) {
    STATE.regional = sigla;
    const r = regionalInfo(sigla);
    const label = `CRECI-${r.sigla} · ${r.regiao} · ${r.estado}`;
    $('#chip-regional-2').textContent = label;
    $('#chip-regional-3').textContent = label;
    showLoginStep(2);
}

/** Contas de exemplo do perfil escolhido, com as da Regional escolhida primeiro. */
function demoAccounts(profile) {
    const list = profile === 'corretor'
        ? CORRETORES_ATIVOS
        : ADMINISTRADORES.filter(a => a.perfil === profile);
    return [...list].sort((a, b) => (b.regional === STATE.regional) - (a.regional === STATE.regional));
}

function selectProfile(profile) {
    if (!PROFILES[profile]) return;
    STATE.profile = profile;
    $('#step3-profile').textContent = PROFILES[profile].short;
    const accounts = demoAccounts(profile);
    const own = accounts.find(a => a.regional === STATE.regional);
    $('#login-email').value = own ? own.email : '';
    // dica com as contas de exemplo da Regional; se não houver, diz em quais Regionais há
    $('#login-email-hint').textContent = own
        ? `Contas de exemplo na CRECI-${STATE.regional}: ${accounts.filter(a => a.regional === STATE.regional).map(a => a.email).join(', ')}.`
        : `Não há conta de exemplo deste perfil na CRECI-${STATE.regional}. Há em: ${[...new Set(accounts.map(a => a.regional))].map(r => `CRECI-${r}`).join(', ')}.`;
    setEmailError('');
    showLoginStep(3);
}

/* ---------- E-mail e link de acesso ---------- */

function setEmailError(msg) {
    const err = $('#login-email-error');
    const input = $('#login-email');
    err.textContent = msg;
    err.hidden = !msg;
    input.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function submitEmail(event) {
    if (event) event.preventDefault();
    let value = ($('#login-email').value || '').trim().toLowerCase();

    if (value.includes('@')) {
        const [local, domain] = value.split('@');
        if (domain !== 'creci.org.br') return setEmailError('Use o seu e-mail institucional @creci.org.br.');
        value = local;
    }
    if (!value) return setEmailError('Informe o seu e-mail institucional.');
    if (!/^[a-z0-9]+([._][a-z0-9]+)*$/.test(value))
        return setEmailError('Caracteres especiais não são aceitos (ex.: / ( % &).');

    // o e-mail precisa estar cadastrado para o perfil e a Regional escolhidos
    const access = Permissoes.conferirAcesso(
        { perfil: STATE.profile, regional: STATE.regional, email: value },
        CORRETORES_ATIVOS, ADMINISTRADORES
    );
    if (!access.ok) return setEmailError(access.motivo);
    carregarUsuario(STATE.profile, access.conta);

    setEmailError('');
    STATE.emailLocal = value;
    $('#sent-email').textContent = `${value}@creci.org.br`;
    startMagicTimers();
    showLoginStep(4);
    showToast('Link de acesso enviado (simulação).', 'success');
}

/** Contagem do link de acesso (vale 20 min) e do botão de reenviar (libera em 30 s). */
function startMagicTimers() {
    stopMagicTimers();
    STATE.magicExpiresAt = Date.now() + 20 * 60 * 1000;
    STATE.resendAvailableAt = Date.now() + 30 * 1000;
    const tick = () => {
        const left = Math.max(0, STATE.magicExpiresAt - Date.now());
        const mm = String(Math.floor(left / 60000)).padStart(2, '0');
        const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
        const cd = $('#magic-countdown');
        if (cd) {
            cd.textContent = left ? `${mm}:${ss}` : 'Expirado';
            cd.classList.toggle('expired', !left);
        }
        const openBtn = $('#btn-open-magic');
        if (openBtn) openBtn.disabled = !left;

        const resend = $('#btn-resend');
        const wait = Math.ceil((STATE.resendAvailableAt - Date.now()) / 1000);
        if (resend) {
            resend.disabled = wait > 0;
            resend.textContent = wait > 0 ? `Reenviar em ${wait}s` : 'Reenviar link';
        }
        if (!left) stopMagicTimers();
    };
    tick();
    STATE.magicTimer = setInterval(tick, 1000);
}

function stopMagicTimers() {
    if (STATE.magicTimer) clearInterval(STATE.magicTimer);
    STATE.magicTimer = null;
}

function resendLink() {
    if (Date.now() < STATE.resendAvailableAt) return;
    startMagicTimers();
    showToast('Novo link enviado. O anterior deixou de valer.', 'info');
}

function openMagicLink() {
    if (!STATE.regional || !STATE.profile) { showLoginStep(1); return; }
    if (Date.now() > STATE.magicExpiresAt) { showToast('O link expirou. Solicite um novo.', 'error'); return; }
    stopMagicTimers();
    enterApp();
}

/* ---------- Entrar e sair ---------- */

/** Página recarregada na mesma aba: entra de novo direto, se a conta ainda tiver acesso. */
function restoreSession() {
    const s = lerSessao();
    if (!s || !PROFILES[s.profile]) return false;
    const access = Permissoes.conferirAcesso(
        { perfil: s.profile, regional: s.regional, email: s.emailLocal },
        CORRETORES_ATIVOS, ADMINISTRADORES
    );
    if (!access.ok) return false;
    carregarUsuario(s.profile, access.conta);
    Object.assign(STATE, { regional: s.regional, profile: s.profile, emailLocal: s.emailLocal, loggedIn: true });
    STATE.courseDraft = COURSE_DRAFT_EMPTY();
    $("#app-login").hidden = true;
    $("#app-main").hidden = false;
    $("#bottom-nav").hidden = false;
    STATE.view = null;
    renderChrome();
    switchView(s.view || PROFILES[STATE.profile].home);
    return true;
}

function enterApp() {
    STATE.loggedIn = true;
    STATE.courseDraft = COURSE_DRAFT_EMPTY(); // rascunho já com a Regional de quem entrou
    const login = $('#app-login');
    login.classList.add('leaving');
    setTimeout(() => {
        login.hidden = true;
        login.classList.remove('leaving');
        Scene.stop();
        $('#app-main').hidden = false;
        $('#bottom-nav').hidden = false;
        STATE.view = null;
        renderChrome();
        switchView(PROFILES[STATE.profile].home);
        const first = currentUser().name.split(' ')[0];
        showToast(`Bem-vindo(a), ${first}!`, 'success');
    }, REDUCED_MOTION ? 0 : 380);
}

function logout() {
    closeDropdowns();
    closeModal();
    toggleSidebar(false);
    STATE.loggedIn = false;
    STATE.profile = null;
    STATE.regional = null;
    STATE.emailLocal = '';
    Object.assign(STATE, estadoDaSessao()); // filtros, buscas e rascunhos não passam para o próximo usuário
    salvarDados();
    $('#app-main').hidden = true;
    $('#bottom-nav').hidden = true;
    $('#app-login').hidden = false;
    const search = $('#regional-search');
    if (search) { search.value = ''; renderRegionalCards(REGIONAIS); }
    showLoginStep(1);
    Scene.start();
}
