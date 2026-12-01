/*
 * Usuários (D-06): lista de administradores mantida pelo Administrador Master.
 * Quem está nesta lista entra como Administrador Regional ou Master; os corretores vêm do cadastro do CRECI.
 */
'use strict';

const ADMIN_DRAFT_EMPTY = () => ({ nome: '', email: '', perfil: 'admin_regional', regional: 'SP' });

function viewUsuarios() {
    const d = STATE.adminDraft || (STATE.adminDraft = ADMIN_DRAFT_EMPTY());
    const regionalOptions = value => REGIONAIS.map(r => `<option value="${r.sigla}" ${value === r.sigla ? 'selected' : ''}>CRECI-${r.sigla} · ${esc(r.estado)}</option>`).join('');
    const profileOptions = value => ['admin_regional', 'admin_master'].map(p => `<option value="${p}" ${value === p ? 'selected' : ''}>${PROFILES[p].label}</option>`).join('');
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
                            <td><select class="select" aria-label="Perfil de ${esc(a.name)}" onchange="updateAdmin('${esc(a.email)}', 'perfil', this.value)" ${me ? 'disabled' : ''}>${profileOptions(a.perfil)}</select></td>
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
    const errors = Permissoes.validarAdministrador(d, ADMINISTRADORES, CORRETORES_ATIVOS);
    if (errors.length) {
        const el = $('#adm-error');
        if (el) { el.textContent = errors.join(' '); el.hidden = false; }
        return showToast(errors[0], 'error');
    }
    const matricula = String(1000 + ADMINISTRADORES.length).padStart(4, '0');
    ADMINISTRADORES.push({ email: d.email, name: d.nome.trim(), perfil: d.perfil, regional: d.regional, matricula });
    showToast(`${d.nome.trim()} adicionado(a) como ${PROFILES[d.perfil].label} da CRECI-${d.regional}.`, 'success');
    STATE.adminDraft = ADMIN_DRAFT_EMPTY();
    refresh();
}

function updateAdmin(email, key, value) {
    if (!can('usuarios.gerenciar') || email === STATE.emailLocal) return;
    const a = ADMINISTRADORES.find(x => x.email === email);
    if (!a) return;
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
