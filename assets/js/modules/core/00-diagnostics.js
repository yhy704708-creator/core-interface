/* --- modules/core/00-diagnostics.js ---
   Core Diagnostics & Error Guard (خاصة بأخطاء الكود و Core AI).
   يلتقط أي خطأ برمجي (window.onerror / unhandledrejection) وأي فشل في مراحل Core AI
   مع تحديد اسم الملف والسطر والمرحلة بدقة، دون المساس بالـ Backend أو إرسال أي بيانات للخارج. */
const CoreDiagnostics = (() => {
  'use strict';

  const STORAGE_KEY = 'core:diagnostics:v1';
  const MAX_ENTRIES = 120;
  const entries = [];
  let filterKind = 'all';
  let dialogEl = null;
  let fabEl = null;

  try {
    const raw = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(raw)) entries.push(...raw.slice(-MAX_ENTRIES));
  } catch (e) {
    /* sessionStorage unavailable */
  }

  function save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)));
    } catch (e) {
      /* ignore quota */
    }
  }

  function isDebugEnabled() {
    try {
      const p = new URLSearchParams(location.search);
      if (p.get('debug') === '1') return true;
      return localStorage.getItem('core:debug') === '1';
    } catch (e) {
      return false;
    }
  }

  function extractLocation(stackOrFile, line, col) {
    if (stackOrFile && typeof stackOrFile === 'string' && !stackOrFile.includes('\n')) {
      const clean = stackOrFile.replace(/^https?:\/\/[^/]+/, '');
      return clean + (line ? ':' + line + (col ? ':' + col : '') : '');
    }
    const stack = String(stackOrFile || '');
    const match = stack.match(/(\/assets\/js\/[^\s):]+):(\d+):(\d+)/) ||
                  stack.match(/([^\s(/]+\.js):(\d+):(\d+)/);
    if (match) return `${match[1]}:${match[2]}:${match[3]}`;
    return '';
  }

  function inferModule(loc, explicitModule) {
    if (explicitModule) return explicitModule;
    if (!loc) return 'runtime';
    if (loc.includes('/ai/') || loc.includes('15-ai')) return 'CoreAI';
    if (loc.includes('request-router') || loc.includes('25-')) return 'RequestRouter';
    if (loc.includes('core-auth')) return 'CoreAuth';
    if (loc.includes('search') || loc.includes('23-')) return 'CoreSearch';
    if (loc.includes('corporate')) return 'CorporatePages';
    const m = loc.match(/\/([^/?#]+)\.js/);
    return m ? m[1] : 'runtime';
  }

  function escHtml(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function record(payload = {}) {
    const err = payload.error instanceof Error ? payload.error : null;
    const stack = String(payload.stack || (err && err.stack) || '');
    const loc = extractLocation(payload.file || stack, payload.line, payload.col);
    const mod = inferModule(loc, payload.module);
    const level = payload.level || 'error';
    const stage = String(payload.stage || '');
    const message = String(
      payload.message ||
      (err && err.message) ||
      (typeof payload.error === 'string' ? payload.error : 'Unknown error')
    ).slice(0, 600);

    /* تجاهل إلغاء الطلبات الطبيعي عند مقاطعة المستخدم للبحث */
    if (
      (err && err.name === 'AbortError') ||
      message === 'Stopped' ||
      message === 'abort' ||
      message === 'aborted'
    ) {
      return null;
    }

    const item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ts: new Date().toISOString(),
      level,
      module: mod,
      stage,
      location: loc,
      message,
      detail: payload.detail ? String(payload.detail).slice(0, 1000) : '',
      stack: stack.split('\n').slice(0, 8).join('\n')
    };

    entries.push(item);
    if (entries.length > MAX_ENTRIES) entries.splice(0, entries.length - MAX_ENTRIES);
    save();

    const prefix = `[CoreDiag][${item.module}${item.stage ? ':' + item.stage : ''}]`;
    if (level === 'error') {
      console.error(prefix, item.message, item.location || '', payload.error || '');
    } else if (level === 'warn') {
      console.warn(prefix, item.message, item.location || '');
    }

    syncFab();
    if (dialogEl && dialogEl.open) renderList();
    window.dispatchEvent(new CustomEvent('core-diagnostic', { detail: item }));
    return item;
  }

  function reportAI(stage, error, extra = {}) {
    return record({
      level: extra.level || 'error',
      module: 'CoreAI',
      stage,
      error,
      message: extra.message || (error && error.message) || String(error || 'AI stage error'),
      detail: extra.detail || ''
    });
  }

  function ensureUI() {
    if (dialogEl && document.body.contains(dialogEl)) return;
    if (!document.body) return;

    fabEl = document.createElement('button');
    fabEl.type = 'button';
    fabEl.className = 'cdiag-fab';
    fabEl.hidden = true;
    fabEl.setAttribute('aria-label', 'سجل أخطاء الكود');
    fabEl.onclick = () => open();
    document.body.appendChild(fabEl);

    dialogEl = document.createElement('dialog');
    dialogEl.id = 'core-diag-drawer';
    dialogEl.className = 'cdiag-dialog';
    dialogEl.innerHTML = `
      <div class="cdiag-head">
        <h2>فاحص أخطاء الكود و Core AI (Core Diagnostics)</h2>
        <div style="display:flex;gap:8px">
          <button type="button" class="cdiag-btn" data-cdiag-copy>نسخ التقرير</button>
          <button type="button" class="cdiag-btn" data-cdiag-clear>مسح السجل</button>
          <button type="button" class="cdiag-btn" data-cdiag-close>إغلاق ✕</button>
        </div>
      </div>
      <div class="cdiag-toolbar">
        <button type="button" class="cdiag-btn active" data-cdiag-filter="all">الكل</button>
        <button type="button" class="cdiag-btn" data-cdiag-filter="CoreAI">أخطاء Core AI فقط</button>
        <button type="button" class="cdiag-btn" data-cdiag-filter="error">الأخطاء الحرجة</button>
      </div>
      <div class="cdiag-body" id="cdiag-list"></div>
    `;
    dialogEl.addEventListener('click', e => {
      if (e.target === dialogEl || e.target.closest('[data-cdiag-close]')) {
        dialogEl.close();
        return;
      }
      const fBtn = e.target.closest('[data-cdiag-filter]');
      if (fBtn) {
        filterKind = fBtn.dataset.cdiagFilter;
        dialogEl.querySelectorAll('[data-cdiag-filter]').forEach(b =>
          b.classList.toggle('active', b === fBtn)
        );
        renderList();
        return;
      }
      if (e.target.closest('[data-cdiag-clear]')) {
        clear();
        return;
      }
      if (e.target.closest('[data-cdiag-copy]')) {
        const txt = JSON.stringify(entries, null, 2);
        navigator.clipboard?.writeText(txt).catch(() => {});
      }
    });
    document.body.appendChild(dialogEl);
  }

  function syncFab() {
    if (!document.body) return;
    ensureUI();
    if (!fabEl) return;
    const errCount = entries.filter(e => e.level === 'error').length;
    if (isDebugEnabled() && entries.length > 0) {
      fabEl.hidden = false;
      fabEl.textContent = `سجل الأخطاء (${errCount || entries.length})`;
    } else {
      fabEl.hidden = true;
    }
  }

  function renderList() {
    if (!dialogEl) return;
    const host = dialogEl.querySelector('#cdiag-list');
    if (!host) return;
    const rows = entries
      .filter(item => {
        if (filterKind === 'CoreAI') return item.module === 'CoreAI' || item.module === 'RequestRouter';
        if (filterKind === 'error') return item.level === 'error';
        return true;
      })
      .slice()
      .reverse();

    if (!rows.length) {
      host.innerHTML = '<div class="cdiag-empty">لا توجد أخطاء مسجّلة في هذا القسم حالياً — كل الوحدات تعمل بشكل سليم.</div>';
      return;
    }

    host.innerHTML = rows.map(r => `
      <article class="cdiag-item" data-level="${escHtml(r.level)}">
        <div class="cdiag-meta">
          <span class="cdiag-tag">${escHtml(r.module)}${r.stage ? ' · ' + escHtml(r.stage) : ''}</span>
          ${r.location ? `<span>📍 ${escHtml(r.location)}</span>` : ''}
          <span>🕒 ${escHtml(r.ts.replace('T', ' ').slice(0, 19))}</span>
        </div>
        <p class="cdiag-msg">${escHtml(r.message)}</p>
        ${r.detail ? `<pre class="cdiag-stack">${escHtml(r.detail)}</pre>` : ''}
        ${r.stack ? `<pre class="cdiag-stack">${escHtml(r.stack)}</pre>` : ''}
      </article>
    `).join('');
  }

  function open() {
    ensureUI();
    renderList();
    if (dialogEl && !dialogEl.open) dialogEl.showModal();
  }

  function clear() {
    entries.length = 0;
    save();
    syncFab();
    renderList();
  }

  /* التقاط الأخطاء العامة والوعود غير المعالجة مع تحديد السطر والملف */
  window.addEventListener('error', ev => {
    record({
      level: 'error',
      message: ev.message || 'Uncaught script error',
      file: ev.filename || '',
      line: ev.lineno || 0,
      col: ev.colno || 0,
      error: ev.error || null
    });
  });

  window.addEventListener('unhandledrejection', ev => {
    const reason = ev.reason;
    record({
      level: 'error',
      stage: 'promise',
      error: reason instanceof Error ? reason : null,
      message: reason instanceof Error ? reason.message : String(reason || 'Unhandled Promise rejection')
    });
  });

  /* اختصار لوحة المفاتيح للمطور: Ctrl + Shift + D لفتح فاحص الأخطاء فوراً */
  window.addEventListener('keydown', ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.shiftKey && (ev.key === 'D' || ev.key === 'd')) {
      ev.preventDefault();
      if (dialogEl && dialogEl.open) dialogEl.close();
      else open();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncFab, { once: true });
  } else {
    syncFab();
  }

  return Object.freeze({
    record,
    reportAI,
    open,
    clear,
    list: () => entries.slice(),
    aiErrors: () => entries.filter(e => e.module === 'CoreAI' || e.module === 'RequestRouter')
  });
})();
window.CoreDiagnostics = CoreDiagnostics;
