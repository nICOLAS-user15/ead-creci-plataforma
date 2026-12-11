/*
 * Funções de apoio usadas em todo o protótipo: seletores, escape de HTML, armazenamento e datas simuladas.
 */
'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g,
        ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function icons() {
    try { if (window.lucide) window.lucide.createIcons(); } catch (err) { console.warn('[icons]', err); }
}

function storageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function storageSet(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* navegação privada */ } }

const REDUCED_MOTION = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
const DAY_MS = 86400000;
const BASE_DATE = new Date(new Date().toDateString()); // hoje 00:00
const SIM_DAY_START = 10;

// Dia simulado da plataforma, o mesmo para todos os usuários.
const SIM = { day: SIM_DAY_START };

// Soma dias pelo calendário, e não em milissegundos, para o horário de verão não mudar a data
function dateOfDay(day) {
    return new Date(BASE_DATE.getFullYear(), BASE_DATE.getMonth(), BASE_DATE.getDate() + (day - SIM_DAY_START));
}
function fmtDate(d) { return d.toLocaleDateString('pt-BR'); }
function fmtDay(day) { return fmtDate(dateOfDay(day)); }
function todayStr() { return fmtDay(SIM.day); }
// Data AAAA-MM-DD ↔ dia simulado (os dados de exemplo usam datas; as regras usam dias)
function dayOfIso(iso) {
    return SIM_DAY_START + Math.round((new Date(`${iso}T00:00:00`).getTime() - BASE_DATE.getTime()) / DAY_MS);
}
function isoOfDay(day) {
    const d = dateOfDay(day);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Data AAAA-MM-DD para DD/MM/AAAA ('—' se vazia ou inválida)
function isoToBr(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
}

// Minúsculas e sem acentos, para a busca ignorar essas diferenças
function normalize(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

// Número com a palavra no singular ou no plural: 1 aula, 2 aulas
function plural(n, um, varios) { return `${n} ${n === 1 ? um : varios}`; }

function hashStr(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
}

function initials(name) {
    return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
}

// Código único para registros criados na sessão. Usa contador, e não o relógio,
// para dois registros criados no mesmo instante não terem o mesmo código.
let idCounter = 0;
function newId(prefix) { idCounter += 1; return `${prefix}-${idCounter}`; }
