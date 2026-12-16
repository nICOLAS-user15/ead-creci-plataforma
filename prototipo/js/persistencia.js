/*
 * Guarda os dados do protótipo neste navegador, para continuarem depois de recarregar a página.
 * Carregar depois de dados.js e estado.js e antes das telas.
 */
'use strict';

const DADOS_CHAVE = 'ead-dados';
// Muda quando os dados de exemplo ou o formato mudam: dados guardados de outra versão são descartados.
const DADOS_VERSAO = 'v2-2026-12-15';
const SESSAO_CHAVE = 'ead-sessao';

// Listas e objetos guardados (de dados.js e utilitarios.js). Ao carregar, o conteúdo é trocado no lugar,
// para as constantes continuarem apontando para a mesma lista.
const DADOS_LISTAS = {
    COURSES, MATRICULAS, CERTS, PTAM_QUEUE, SENT_REPORTS, PEDIDOS, SOLICITACOES,
    CORRETORES_ATIVOS, ADMINISTRADORES, CATEGORIAS, LISTA_ESPERA
};
const DADOS_OBJETOS = { NOTIFS, USERS, SIM, VIDEO_POS };

const Persistencia = { avisouCheio: false, desligada: false };

/* ---------- Dados (localStorage) ---------- */

function storageRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* navegação privada */ } }

function salvarDados() {
    if (Persistencia.desligada) return;
    const pacote = { versao: DADOS_VERSAO, base: BASE_DATE.getTime(), idCounter, listas: {}, objetos: {} };
    Object.keys(DADOS_LISTAS).forEach(k => { pacote.listas[k] = DADOS_LISTAS[k]; });
    Object.keys(DADOS_OBJETOS).forEach(k => { pacote.objetos[k] = DADOS_OBJETOS[k]; });
    pacote.objetos.USERS = usuariosSemFotoRepetida();
    try {
        localStorage.setItem(DADOS_CHAVE, JSON.stringify(pacote));
    } catch (e) {
        // sem espaço (ex.: foto de perfil muito grande) ou em navegação privada
        if (!Persistencia.avisouCheio && typeof showToast === 'function') {
            Persistencia.avisouCheio = true;
            showToast('Não foi possível guardar os dados neste navegador. O que for feito agora se perde ao recarregar.', 'warning');
        }
    }
    salvarSessao();
}

// A foto já fica na conta da pessoa (o login a traz de volta); guardar outra cópia gastaria o dobro de espaço
function usuariosSemFotoRepetida() {
    const nasContas = new Set([...CORRETORES_ATIVOS, ...ADMINISTRADORES].map(c => c.photo).filter(Boolean));
    const copia = {};
    Object.keys(USERS).forEach(k => {
        copia[k] = nasContas.has(USERS[k].photo) ? { ...USERS[k], photo: null } : USERS[k];
    });
    return copia;
}

/** Troca os dados de exemplo pelos guardados. Devolve true se havia dados desta versão. */
function carregarDados() {
    const bruto = storageGet(DADOS_CHAVE);
    if (!bruto) return false;
    let p = null;
    try { p = JSON.parse(bruto); } catch (e) { p = null; }
    if (!p || p.versao !== DADOS_VERSAO || !p.listas || !p.objetos) {
        storageRemove(DADOS_CHAVE);
        limparArquivos();
        return false;
    }
    BASE_DATE.setTime(p.base);
    idCounter = Number(p.idCounter) || 0;
    Object.keys(DADOS_LISTAS).forEach(k => {
        if (Array.isArray(p.listas[k])) DADOS_LISTAS[k].splice(0, DADOS_LISTAS[k].length, ...p.listas[k]);
    });
    Object.keys(DADOS_OBJETOS).forEach(k => {
        const alvo = DADOS_OBJETOS[k], salvo = p.objetos[k];
        if (!salvo || typeof salvo !== 'object') return;
        Object.keys(alvo).forEach(chave => { delete alvo[chave]; });
        Object.assign(alvo, salvo);
    });
    // os endereços de vídeo e PDF da página anterior não valem mais; restaurarArquivos os recria
    cadaArquivoGuardado(media => { media.url = ''; });
    return true;
}

/** Apaga os dados guardados e recarrega a página com os dados de exemplo. */
function restaurarDadosExemplo() {
    openModal({
        title: 'Restaurar dados de exemplo',
        icon: 'rotate-ccw',
        body: `<p class="text-sm">Tudo o que foi feito neste navegador (inscrições, notas, trabalhos enviados, cursos criados, pedidos, relatórios e usuários) será apagado, e o protótipo volta aos dados de exemplo, com a data de hoje.</p>`,
        footer: `<button class="btn btn-ghost mr-auto" onclick="closeModal()">Voltar</button>
                 <button class="btn btn-danger" onclick="confirmarRestaurarDados()"><i data-lucide="rotate-ccw"></i> Restaurar</button>`,
    });
}
function confirmarRestaurarDados() {
    Persistencia.desligada = true; // não deixa a saída da página gravar os dados antigos de novo
    storageRemove(DADOS_CHAVE);
    try { sessionStorage.removeItem(SESSAO_CHAVE); } catch (e) { /* navegação privada */ }
    limparArquivos().finally(() => location.reload());
}

/* ---------- Sessão (sessionStorage) ---------- */

// Quem entrou e em que tela estava. Vale só para esta aba: ao fechá-la, a pessoa sai.
function salvarSessao() {
    try {
        if (STATE.loggedIn) sessionStorage.setItem(SESSAO_CHAVE, JSON.stringify({
            regional: STATE.regional, profile: STATE.profile, emailLocal: STATE.emailLocal, view: STATE.view
        }));
        else sessionStorage.removeItem(SESSAO_CHAVE);
    } catch (e) { /* navegação privada */ }
}
function lerSessao() {
    try { return JSON.parse(sessionStorage.getItem(SESSAO_CHAVE) || 'null'); } catch (e) { return null; }
}

/* ---------- Vídeos e PDFs das aulas (IndexedDB) ---------- */

// Ficam no IndexedDB, pela chave media.fileKey, porque podem passar do limite do localStorage.
function abrirBancoArquivos() {
    return new Promise((ok, erro) => {
        if (!window.indexedDB) return erro(new Error('IndexedDB indisponível'));
        const req = indexedDB.open('ead-arquivos', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('arquivos');
        req.onsuccess = () => ok(req.result);
        req.onerror = () => erro(req.error);
    });
}
function usarArquivos(modo, fn) {
    return abrirBancoArquivos().then(db => new Promise((ok, erro) => {
        const tx = db.transaction('arquivos', modo);
        const req = fn(tx.objectStore('arquivos'));
        tx.oncomplete = () => { db.close(); ok(req ? req.result : undefined); };
        tx.onerror = () => { db.close(); erro(tx.error); };
    }));
}
function guardarArquivo(chave, blob) { return usarArquivos('readwrite', s => s.put(blob, chave)).catch(() => null); }
function lerArquivo(chave) { return usarArquivos('readonly', s => s.get(chave)).catch(() => null); }
function limparArquivos() { return usarArquivos('readwrite', s => s.clear()).catch(() => null); }

/** Chama `fn` para cada vídeo ou PDF enviado (objetos com fileKey) em cursos e pedidos. */
function cadaArquivoGuardado(fn) {
    const visitar = v => {
        if (!v || typeof v !== 'object') return;
        if (Array.isArray(v)) return v.forEach(visitar);
        if (v.fileKey && 'url' in v) fn(v);
        Object.keys(v).forEach(k => visitar(v[k]));
    };
    visitar(COURSES);
    visitar(PEDIDOS);
}

/** Recria os endereços dos arquivos guardados; arquivo que sumiu fica sem endereço e a aula avisa. */
function restaurarArquivos() {
    const pendentes = [];
    cadaArquivoGuardado(media => pendentes.push(media));
    if (!pendentes.length) return Promise.resolve();
    return Promise.all(pendentes.map(media => lerArquivo(media.fileKey).then(blob => {
        media.url = blob ? URL.createObjectURL(blob) : '';
        if (blob) delete media.missing;
        else media.missing = true;
    }))).then(() => {
        if (!STATE.loggedIn) return;
        if (STATE.classroom && typeof renderClassroom === 'function') renderClassroom();
        else refresh();
    });
}

/* ---------- Gravação e carga automáticas ---------- */

// Grava ao sair ou recarregar a página e quando a aba fica escondida
window.addEventListener('pagehide', salvarDados);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') salvarDados();
});

// Carrega antes de qualquer tela ser desenhada
Persistencia.restaurou = carregarDados();
