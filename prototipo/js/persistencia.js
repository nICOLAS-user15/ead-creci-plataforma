/*
 * Dados guardados no navegador: o que acontece no protótipo (inscrições, notas, PTAM, certificados, cursos,
 * pedidos, relatórios, usuários e o dia simulado) continua lá depois de recarregar a página.
 *
 * - Os dados ficam no localStorage deste navegador. Não há servidor: outro navegador ou computador
 *   começa com os dados de exemplo.
 * - Vídeos e PDFs enviados nas aulas ficam no IndexedDB (podem ser grandes demais para o localStorage).
 * - "Restaurar dados de exemplo" (menu do usuário e tela de login) apaga tudo e volta ao começo.
 * - O dia simulado continua de onde parou: a data de referência é guardada junto com os dados.
 * - Quem entrou continua dentro ao recarregar a mesma aba (sessionStorage); ao fechar a aba, sai.
 *
 * Precisa ser carregado depois de dados.js e estado.js e antes das telas.
 */
'use strict';

const DADOS_CHAVE = 'ead-dados';
// Muda quando os dados de exemplo ou o formato mudam: dados guardados de outra versão são descartados.
const DADOS_VERSAO = 'v2-2026-12-08b';
const SESSAO_CHAVE = 'ead-sessao';

// Listas e objetos guardados. Os nomes são os de dados.js e utilitarios.js; o conteúdo é trocado no lugar
// (as constantes continuam apontando para a mesma lista).
const DADOS_LISTAS = { COURSES, MATRICULAS, CERTS, PTAM_QUEUE, SENT_REPORTS, PEDIDOS, SOLICITACOES, CORRETORES_ATIVOS, ADMINISTRADORES, CATEGORIAS, LISTA_ESPERA };
const DADOS_OBJETOS = { NOTIFS, USERS, SIM, VIDEO_POS };

const Persistencia = { carregou: false, avisouCheio: false, desligada: false };

function storageRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* modo privado */ } }

function salvarDados() {
    if (Persistencia.desligada) return;
    const pacote = { versao: DADOS_VERSAO, base: BASE_DATE.getTime(), idCounter, listas: {}, objetos: {} };
    Object.keys(DADOS_LISTAS).forEach(k => { pacote.listas[k] = DADOS_LISTAS[k]; });
    Object.keys(DADOS_OBJETOS).forEach(k => { pacote.objetos[k] = DADOS_OBJETOS[k]; });
    try {
        localStorage.setItem(DADOS_CHAVE, JSON.stringify(pacote));
    } catch (e) {
        // Navegador sem espaço (por exemplo, foto de perfil muito grande) ou em modo privado
        if (!Persistencia.avisouCheio && typeof showToast === 'function') {
            Persistencia.avisouCheio = true;
            showToast('Não foi possível guardar os dados neste navegador. O que for feito agora se perde ao recarregar.', 'warning');
        }
    }
    salvarSessao();
}

// Lê os dados guardados e troca os dados de exemplo por eles. Devolve true se havia dados desta versão.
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
    // Endereços de vídeo e PDF da página anterior não valem mais: são recriados a partir do IndexedDB
    cadaArquivoGuardado(media => { media.url = ''; });
    Persistencia.carregou = true;
    return true;
}

// Apaga os dados guardados e recarrega a página com os dados de exemplo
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
    try { sessionStorage.removeItem(SESSAO_CHAVE); } catch (e) { /* modo privado */ }
    limparArquivos().finally(() => location.reload());
}

/* Sessão: quem entrou e em que tela estava. Fica só nesta aba. */
function salvarSessao() {
    try {
        if (STATE.loggedIn) sessionStorage.setItem(SESSAO_CHAVE, JSON.stringify({ regional: STATE.regional, profile: STATE.profile, emailLocal: STATE.emailLocal, view: STATE.view }));
        else sessionStorage.removeItem(SESSAO_CHAVE);
    } catch (e) { /* modo privado */ }
}
function lerSessao() {
    try { return JSON.parse(sessionStorage.getItem(SESSAO_CHAVE) || 'null'); } catch (e) { return null; }
}

/* Arquivos das aulas (vídeo e PDF) no IndexedDB, pela chave media.fileKey. */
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

// Percorre cursos e pedidos atrás de vídeos e PDFs enviados (objetos com fileKey)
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

// Recria os endereços dos arquivos guardados. Arquivo que não está mais lá fica sem endereço (a aula avisa).
function restaurarArquivos() {
    const pendentes = [];
    cadaArquivoGuardado(media => pendentes.push(media));
    if (!pendentes.length) return Promise.resolve();
    return Promise.all(pendentes.map(media => lerArquivo(media.fileKey).then(blob => {
        media.url = blob ? URL.createObjectURL(blob) : '';
        if (!blob) media.missing = true;
    }))).then(() => {
        if (!STATE.loggedIn) return;
        if (STATE.classroom && typeof renderClassroom === 'function') renderClassroom();
        else refresh();
    });
}

// Grava ao sair ou recarregar a página e quando a aba fica escondida
window.addEventListener('pagehide', salvarDados);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salvarDados(); });

// Troca os dados de exemplo pelos guardados antes de qualquer tela ser desenhada
carregarDados();
