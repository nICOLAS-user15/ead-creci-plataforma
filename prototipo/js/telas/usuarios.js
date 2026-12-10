/*
 * Usuários (D-06): lista de administradores mantida pelo Administrador Master.
 * Quem está nesta lista entra como Administrador Regional ou Master; os corretores vêm do cadastro do CRECI.
 * O Master também pode tirar o cargo de um administrador: a conta sai desta lista e passa a entrar como Corretor (04/12/2026).
 */
'use strict';

const ADMIN_DRAFT_EMPTY = () => ({ nome: '', email: '', perfil: 'admin_regional', regional: 'SP' });

function viewUsuarios() {
    const d = STATE.adminDraft || (STATE.adminDraft = ADMIN_DRAFT_EMPTY());
    const regionalOptions = value => REGIONAIS.map(r => `<option value="${r.sigla}" ${value === r.sigla ? 'selected' : ''}>CRECI-${r.sigla} · ${esc(r.estado)}</option>`).join('');
    const profileOptions = (value, comCorretor = false) => ['admin_regional', 'admin_master', ...(comCorretor ? ['corretor'] : [])].map(p => `<option value="${p}" ${value === p ? 'selected' : ''}>${PROFILES[p].label}</option>`).join('');
    const rows = [...ADMINISTRADORES].sort((a, b) => a.regional.localeCompare(b.regional) || a.name.localeCompare(b.name));
    return `
    ${pageHeader({
        icon: 'users',
        crumb: 'Gestão / Usuários',
        title: 'Usuários',
        subtitle: 'Administradores da plataforma. Quem está nesta lista entra como Administrador Regional ou Master; os corretores vêm do cadastro do CRECI.',
    })}

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div class="panel lg:col-span-2">
            <div class="panel-head"><span class="panel-head-icon"><i data-lucide="shield"></i></span><div><div class="panel-title">Administradores</div><div class="panel-sub">${rows.length} cadastrados</div></div></div>
            <div class="table-wrap">
                <table class="table">
                    <thead><tr><th>Nome</th><th>Perfil</th><th>Regional</th><th class="text-right">Ações</th></tr></thead>
                    <tbody id="users-tbody">
                        ${rows.map(a => {
                            const me = a.email === STATE.emailLocal;
                            return `
                        <tr>
                            <td><div class="font-semibold">${esc(a.name)}${me ? ' <span class="badge badge-primary">você</span>' : ''}</div><div class="text-[11px] text-muted font-mono">${esc(a.email)}@creci.org.br</div></td>
                            <td><select class="select" aria-label="Perfil de ${esc(a.name)}" onchange="updateAdmin('${esc(a.email)}', 'perfil', this.value)" ${me ? 'disabled' : ''}>${profileOptions(a.perfil, !me)}</select></td>
                            <td><select class="select" aria-label="Regional de ${esc(a.name)}" onchange="updateAdmin('${esc(a.email)}', 'regional', this.value)" ${me ? 'disabled' : ''}>${regionalOptions(a.regional)}</select></td>
                            <td class="text-right"><button class="icon-btn" aria-label="Remover ${esc(a.name)}" title="${me ? 'Você não pode remover a si mesmo' : 'Remover'}" onclick="removeAdmin('${esc(a.email)}')" ${me ? 'disabled' : ''}><i data-lucide="trash-2"></i></button></td>
                        </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>

        <form class="panel" onsubmit="addAdmin(event)">
            <div class="panel-head"><span class="panel-head-icon"><i data-lucide="user-plus"></i></span><div><div class="panel-title">Adicionar administrador</div><div class="panel-sub">Entra no próximo login</div></div></div>
            <div class="panel-body space-y-3">
                <div><label class="field-label" for="adm-nome">Nome <em>*</em></label><input id="adm-nome" class="input" value="${esc(d.nome)}" oninput="STATE.adminDraft.nome = this.value"></div>
                <div><label class="field-label" for="adm-email">E-mail <em>*</em></label>
                    <div class="input-group"><input id="adm-email" class="input" placeholder="nome.sobrenome" value="${esc(d.email)}" oninput="STATE.adminDraft.email = this.value.trim().toLowerCase()"><span class="input-addon">@creci.org.br</span></div></div>
                <div><label class="field-label" for="adm-perfil">Perfil</label><select id="adm-perfil" class="select" onchange="STATE.adminDraft.perfil = this.value">${profileOptions(d.perfil)}</select></div>
                <div><label class="field-label" for="adm-regional">Regional</label><select id="adm-regional" class="select" onchange="STATE.adminDraft.regional = this.value">${regionalOptions(d.regional)}</select></div>
                <p class="field-error" id="adm-error" hidden></p>
                <button type="submit" class="btn btn-primary btn-block"><i data-lucide="user-plus"></i> Adicionar</button>
            </div>
        </form>
    </div>`;
}

function addAdmin(event) {
    if (event) event.preventDefault();
    if (!can('usuarios.gerenciar')) return;
    const d = STATE.adminDraft;
    // Ex-administrador que virou Corretor e não fez nenhum curso pode voltar a ser administrador (a conta de corretor é desfeita)
    const volta = CORRETORES_ATIVOS.find(c => c.email === String(d.email || '').toLowerCase() && c.exAdmin && !matriculasDe(c.email).length);
    const errors = Permissoes.validarAdministrador(d, ADMINISTRADORES, CORRETORES_ATIVOS.filter(c => c !== volta));
    if (errors.length) {
        const el = $('#adm-error');
        if (el) { el.textContent = errors.join(' '); el.hidden = false; }
        return showToast(errors[0], 'error');
    }
    // matrícula nova = a maior já usada + 1 (contar a lista repetiria o número depois de uma remoção)
    // SIM.ultimaMatriculaAdmin guarda o maior número já dado, mesmo que a pessoa tenha sido removida depois.
    const usadas = [...ADMINISTRADORES.map(a => a.matricula), ...CORRETORES_ATIVOS.map(c => c.matriculaAdmin)].map(n => Number(n) || 0);
    const matricula = String(Math.max(999, SIM.ultimaMatriculaAdmin || 0, ...usadas) + 1).padStart(4, '0');
    if (!(volta && volta.matriculaAdmin)) SIM.ultimaMatriculaAdmin = Number(matricula);
    if (volta) CORRETORES_ATIVOS.splice(CORRETORES_ATIVOS.indexOf(volta), 1);
    ADMINISTRADORES.push({ email: d.email, name: d.nome.trim(), perfil: d.perfil, regional: d.regional, matricula: (volta && volta.matriculaAdmin) || matricula,
        phone: (volta && volta.phone) || '', birth: (volta && volta.birth) || '', photo: (volta && volta.photo) || null });
    showToast(`${d.nome.trim()} adicionado(a) como ${PROFILES[d.perfil].label} da CRECI-${d.regional}.`, 'success');
    STATE.adminDraft = ADMIN_DRAFT_EMPTY();
    refresh();
}

function updateAdmin(email, key, value) {
    if (!can('usuarios.gerenciar') || email === STATE.emailLocal) return;
    const a = ADMINISTRADORES.find(x => x.email === email);
    if (!a) return;
    if (key === 'perfil' && value === 'corretor') return askDemoteAdmin(email);
    a[key] = value;
    showToast(`${a.name}: ${key === 'perfil' ? PROFILES[value].label : `CRECI-${value}`}. Vale a partir do próximo login.`, 'success');
    refresh();
}

function removeAdmin(email) {
    if (!can('usuarios.gerenciar') || email === STATE.emailLocal) return;
    const i = ADMINISTRADORES.findIndex(x => x.email === email);
    if (i < 0) return;
    const [a] = ADMINISTRADORES.splice(i, 1);
    showToast(`${a.name} removido(a). Não entra mais como administrador.`, 'info');
    refresh();
}

/*
 * Administrador destituído do cargo: a conta deixa de ser de administrador e passa a entrar como Corretor,
 * na mesma Regional. No protótipo o número do CRECI é fictício; no sistema real ele vem do cadastro do CRECI.
 */
function askDemoteAdmin(email) {
    const a = ADMINISTRADORES.find(x => x.email === email);
    if (!a || !can('usuarios.gerenciar') || email === STATE.emailLocal) return;
    refresh(); // a lista volta a mostrar o perfil atual; a troca só vale depois da confirmação
    openModal({
        title: 'Transformar em Corretor',
        icon: 'user-minus',
        body: `<p class="text-sm mb-2"><b>${esc(a.name)}</b> deixa de ser ${PROFILES[a.perfil].label} da CRECI-${a.regional}.</p>
               <ul class="text-sm list-disc pl-5 space-y-1">
                   <li>A conta sai da lista de administradores e perde o acesso às telas de gestão.</li>
                   <li>No próximo login, entra como <b>Corretor de Imóveis</b> da CRECI-${a.regional}, com o mesmo e-mail.</li>
                   <li>Os cursos, notas e relatórios da Regional continuam como estão.</li>
               </ul>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal(); refresh()">Voltar</button>
                 <button class="btn btn-danger" onclick="demoteAdmin('${esc(a.email)}')"><i data-lucide="user-minus"></i> Transformar em Corretor</button>`,
    });
}
function demoteAdmin(email) {
    if (!can('usuarios.gerenciar') || email === STATE.emailLocal) return;
    const i = ADMINISTRADORES.findIndex(x => x.email === email);
    if (i < 0) return;
    const [a] = ADMINISTRADORES.splice(i, 1);
    if (!CORRETORES_ATIVOS.some(c => c.email === a.email)) {
        CORRETORES_ATIVOS.push({ email: a.email, name: a.name, creci: `${700000 + Number(a.matricula || 0)}-F`, regional: a.regional,
            phone: a.phone || '', birth: a.birth || '', photo: a.photo || null, exAdmin: true, matriculaAdmin: a.matricula });
    }
    closeModal();
    showToast(`${a.name} agora é Corretor de Imóveis da CRECI-${a.regional}. Vale a partir do próximo login.`, 'success');
    refresh();
}
