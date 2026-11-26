/* Интерфейс. Логика — в calc.js, хранение — в storage.js, тексты — в i18n.js. */
{
  'use strict';
  const { T, LOCALE } = I18n;
  const C = Calc;
  const COLORS = ['#ffb74d', '#66bb6a', '#42a5f5', '#ab47bc', '#ef5350', '#ffa726'];
  const CURS = ['EUR', 'RUB', 'USD', 'UAH', 'PLN', 'CHF', 'GBP', 'TRY', 'KZT', 'BYN', 'CZK'];
  const DEF = {
    lang: 'ru', shiftsEnabled: true, showLog: true,
    extras: { advance: true, bonus: true, fine: true, fuel: true, other: true },
    currencyEnabled: false, mainCurrency: 'EUR', otherCurrency: 'RUB', defaultRate: 1,
    taxEnabled: false, taxPercent: 0, holidaySet: 'DE-BY',
    fixedEnabled: false, fixed: { kind: 'night', h: '', pay: '', otRate: '' },
    remind: { on: false, time: '06:00', days: [1, 2, 3, 4, 5, 6, 0] },
    colors: { work: '#42a5f5', vacation: '#66bb6a', sick: '#ab47bc' }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  function merge(a, b) {
    const o = clone(a);
    for (const k in (b || {})) {
      o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object')
        ? Object.assign(o[k], b[k]) : b[k];
    }
    return o;
  }
  function normalize(d) {
    d = d && typeof d === 'object' ? d : {};
    return { version: 1, settings: merge(DEF, d.settings), entries: d.entries || {}, last: d.last || {} };
  }

  let D = normalize(Store.load());
  const S = () => D.settings;
  const L = () => T[S().lang] || T.ru;
  const loc = () => LOCALE[S().lang] || 'ru-RU';
  const today = new Date();
  const cur = { y: today.getFullYear(), m: today.getMonth() };
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (v, max = 2) => new Intl.NumberFormat(loc(), { maximumFractionDigits: max }).format(Math.round(v * 100) / 100);
  const hp = (h, o) => o ? fmt(h) + '+' + fmt(o) : fmt(h);
  const ICON = {
    sun: '<svg class="sun" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 1.5v2.5M12 20v2.5M1.5 12h2.5M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></g></svg>',
    moon: '<svg class="moon" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>'
  };
  const icon = (k, cls) => ICON[k].replace('class="' + k + '"', 'class="' + k + ' ' + (cls || '') + '"');
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const monthName = (y, m) => cap(new Intl.DateTimeFormat(loc(), { month: 'long' }).format(new Date(y, m, 1)));
  const longDate = (y, m, d) => new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(y, m, d)).replace(/\s?г\.$/, '');
  const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return { y, m: m - 1, d }; };

  function persist() { if (!Store.save(D)) showWarn(); pushWidget(); }
  // Android: сводка текущего месяца для виджета на рабочем столе
  function pushWidget() {
    if (!Native.isNative) return;
    const t = L(), s = S(), y = today.getFullYear(), m = today.getMonth();
    const r = C.monthCalc(D.entries, y, m, s);
    Native.updateWidget({
      title: monthName(y, m) + ' ' + y,
      cells: [
        s.fixedEnabled ? [t.shiftsN, fmt(r.shifts)] : [t.hours, hp(r.dayH + r.nightH, r.dayOt + r.nightOt)],
        [t.earned, fmt(r.earned)], [t.deductions, fmt(r.deduct)], [t.total, fmt(r.total)]
      ]
    });
  }
  function applyReminders(showResult) {
    if (!Native.isNative) return;
    const t = L();
    Native.scheduleReminders(S().remind, t.remindTitle, t.remindBody).then(res => {
      if (res === 'denied') toast(t.remindDenied);
      else if (showResult && res === 'ok') toast(t.remindOk);
    });
  }
  function showWarn() { $('warn').innerHTML = '<div class="warn glass">' + esc(L().storageWarn) + '</div>'; }
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast glass'; el.textContent = msg; el.setAttribute('role', 'status');
    document.body.appendChild(el); setTimeout(() => el.remove(), 1800);
  }

  /* ---------- главный экран ---------- */
  function render() {
    document.documentElement.lang = S().lang;
    $('ttl').textContent = L().titleShort; document.title = L().title;
    renderSum(); renderTabs(); renderGrid(); renderLog();
  }

  function renderSum() {
    const r = C.monthCalc(D.entries, cur.y, cur.m, S()), t = L();
    const hrs = (S().fixedEnabled ? `<div><small>${t.shiftsN}</small><b>${fmt(r.shifts)}</b></div>` : '') + (S().shiftsEnabled
      ? `<div><small>${icon('moon', 'ic')}${t.night}</small><b>${hp(r.nightH, r.nightOt)}</b></div>
         <div><small>${icon('sun', 'ic')}${t.day}</small><b>${hp(r.dayH, r.dayOt)}</b></div>`
      : `<div><small>${t.hours}</small><b>${hp(r.dayH + r.nightH, r.dayOt + r.nightOt)}</b></div>`);
    $('sum').innerHTML = `<div class="row h">${hrs}</div>
      <div class="row">
        <div class="e"><small>${t.earned}</small><b>${fmt(r.earned)}</b></div>
        <div><small>${t.deductions}</small><b>${fmt(r.deduct)}</b></div>
        <div><small>${t.total}</small><b style="color:${r.total < 0 ? 'var(--neg)' : 'var(--pos)'}">${fmt(r.total)}</b></div>
      </div>`;
  }

  function renderTabs() {
    let h = '';
    for (let i = -12; i <= 12; i++) {
      const d = new Date(cur.y, cur.m + i, 1);
      h += `<button class="tab${i === 0 ? ' on' : ''}" data-y="${d.getFullYear()}" data-m="${d.getMonth()}">${monthName(d.getFullYear(), d.getMonth())} ${d.getFullYear()}</button>`;
    }
    const tabs = $('tabs'); tabs.innerHTML = h;
    const a = tabs.querySelector('.on');
    if (a) tabs.scrollLeft = a.offsetLeft - (tabs.clientWidth - a.offsetWidth) / 2;
  }

  function renderGrid() {
    const wf = new Intl.DateTimeFormat(loc(), { weekday: 'short' });
    let w = '';
    for (let i = 0; i < 7; i++) w += `<div class="${i >= 5 ? 'we' : ''}">${cap(wf.format(new Date(2024, 0, 1 + i)).replace('.', ''))}</div>`;
    $('wd').innerHTML = w;

    const { y, m } = cur, t = L(), s = S();
    const first = (new Date(y, m, 1).getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const tk = C.key(today.getFullYear(), today.getMonth(), today.getDate());
    let h = '';
    for (let i = 0; i < first; i++) h += '<div class="cell empty"></div>';
    for (let d = 1; d <= days; d++) {
      const k = C.key(y, m, d), e = D.entries[k], dow = (first + d - 1) % 7;
      const hol = Holidays.get(y, m, d, s.holidaySet, s.lang);
      const has = C.hasData(e);
      const cls = ['cell'];
      if (dow >= 5) cls.push('we');
      if (hol) cls.push('hol');
      if (has) cls.push('has');
      if (k === tk) cls.push('today');
      let inner = '', l1 = '', l2 = '';
      if (has) {
        const r = C.entryCalc(e, s), type = e.type || 'work';
        if (type === 'work') {
          if (s.shiftsEnabled) {
            const on = C.activeShifts(e, s).map(x => x[0]);
            if (on.length) inner += '<span class="sh">' + (on.includes('day') ? ICON.sun : '') + (on.includes('night') ? ICON.moon : '') + '</span>';
          }
          const hh = r.dayH + r.nightH, oo = r.dayOt + r.nightOt;
          if (e.mode === 'fixed') l1 = fmt(r.shifts) + ' ' + t.shShort;
          else if (hh || oo) l1 = hp(hh, oo) + ' ' + t.h;
        } else l1 = type === 'sick' ? t.sickShort : t.vacShort;
        if (r.base || r.otPay) l2 = r.otPay ? fmt(r.base, 0) + '+' + fmt(r.otPay, 0) : fmt(r.base);
        if (e.comment) inner += '<span class="cm"></span>';
      }
      const color = has ? (e.color || s.colors[e.type || 'work']) : '';
      h += `<button class="${cls.join(' ')}" data-k="${k}" ${color ? `style="--c:${esc(color)}"` : ''} ${hol ? `title="${esc(hol)}"` : ''} aria-label="${esc(longDate(y, m, d) + (hol ? ', ' + hol : ''))}">
        ${inner}<span class="n">${d}</span>${l1 ? `<span class="l1">${esc(l1)}</span>` : ''}${l2 ? `<span class="l2">${esc(l2)}</span>` : ''}</button>`;
    }
    $('grid').innerHTML = h;
  }

  function renderLog() {
    const box = $('log'), s = S(), t = L();
    if (!s.showLog) { box.hidden = true; return; }
    box.hidden = false;
    const days = new Date(cur.y, cur.m + 1, 0).getDate();
    let li = '';
    for (let d = 1; d <= days; d++) {
      const e = D.entries[C.key(cur.y, cur.m, d)];
      if (!e) continue;
      const parts = [];
      if (e.type && e.type !== 'work') parts.push(`<b>${esc(t[e.type])}</b>${C.num(e.pay) ? ' ' + fmt(C.num(e.pay)) : ''}`);
      const x = e.extras || {};
      for (const k of C.EXTRA_KEYS) {
        const v = C.num(x[k]); if (!v) continue;
        parts.push(`${esc(t[k])} <span class="${k === 'bonus' ? 'pos' : 'neg'}">${k === 'bonus' ? '+' : '−'}${fmt(v)}</span>`);
      }
      if (parts.length && s.currencyEnabled && e.cur && e.cur.code && e.cur.code !== s.mainCurrency) parts.push(`${esc(e.cur.code)} × ${fmt(C.num(e.cur.rate), 4)}`);
      if (e.comment) parts.push(`<q>${esc(e.comment)}</q>`);
      if (!parts.length) continue;
      li += `<li><span class="d">${C.pad(d)}.${C.pad(cur.m + 1)}</span><span>${parts.join(' · ')}</span></li>`;
    }
    box.innerHTML = `<h2>${monthName(cur.y, cur.m)} ${cur.y}</h2>` + (li ? `<ul>${li}</ul>` : `<div style="color:var(--mute)">${t.noEntries}</div>`);
  }

  /* ---------- карточка дня ---------- */
  let draft = null, draftKey = null;

  function lastRates(k) { const l = (D.last.rates || {})[k] || {}; return { rate: l.rate || '', otRate: l.otRate || '' }; }
  function blankEntry() {
    const on = D.last.shiftsOn || { day: true, night: false };
    const sh = k => Object.assign({ on: !!on[k], h: '', ot: '' }, lastRates(k));
    const fx = S().fixed;
    return { type: 'work', mode: S().fixedEnabled ? 'fixed' : 'manual',
      fixed: { n: 1, kind: fx.kind, h: fx.h, pay: fx.pay, ot: '', otRate: fx.otRate || lastRates(fx.kind).otRate },
      shifts: { day: sh('day'), night: sh('night') }, extras: {}, color: '', pay: '', cur: { code: S().mainCurrency, rate: '' }, comment: '' };
  }
  function openDay(k) {
    draftKey = k;
    const base = blankEntry();
    const e = D.entries[k] ? clone(D.entries[k]) : base;
    for (const s of ['day', 'night']) {
      e.shifts = e.shifts || {};
      e.shifts[s] = Object.assign({}, base.shifts[s], e.shifts[s] || {});
      if (!e.shifts[s].rate) e.shifts[s].rate = base.shifts[s].rate;
      if (!e.shifts[s].otRate) e.shifts[s].otRate = base.shifts[s].otRate;
    }
    e.extras = e.extras || {}; e.cur = e.cur || base.cur;
    e.mode = e.mode || 'manual'; e.fixed = e.fixed || base.fixed;
    if (!S().shiftsEnabled) e.shifts.day.on = true;
    draft = e; drawCard();
  }

  const field = (p, label, val) => `<label class="f"><span>${esc(label)}</span><input inputmode="decimal" data-p="${p}" value="${esc(val)}" autocomplete="off"></label>`;

  function drawCard() {
    const t = L(), s = S(), e = draft, { y, m, d } = parseKey(draftKey);
    const hol = Holidays.get(y, m, d, s.holidaySet, s.lang);
    let h = `<div class="date">${esc(longDate(y, m, d))}${hol ? `<div class="hint" style="text-align:center">${esc(hol)}</div>` : ''}</div>`;
    if (s.shiftsEnabled && e.type === 'work' && e.mode !== 'fixed') {
      h += `<div class="sec"><h3>${t.shift}</h3><div class="chips">
        <button class="chip${e.shifts.day.on ? ' on' : ''}" data-shift="day" aria-pressed="${e.shifts.day.on}">${ICON.sun}${t.dayShift}</button>
        <button class="chip${e.shifts.night.on ? ' on' : ''}" data-shift="night" aria-pressed="${e.shifts.night.on}">${ICON.moon}${t.nightShift}</button></div></div>`;
    }
    h += `<div class="sec"><h3>${t.dayType}</h3><div class="chips">` +
      ['work', 'vacation', 'sick'].map(k => `<button class="chip${e.type === k ? ' on' : ''}" data-type="${k}">${t[k]}</button>`).join('') + '</div>';
    const fixedMode = e.type === 'work' && e.mode === 'fixed';
    if (s.fixedEnabled && e.type === 'work') {
      h += `<div class="chips" style="margin-top:10px"><button class="chip${fixedMode ? ' on' : ''}" data-mode="fixed">${t.fixedShift}</button><button class="chip${!fixedMode ? ' on' : ''}" data-mode="manual">${t.manual}</button></div>`;
    }
    if (fixedMode) {
      const f = e.fixed, n = C.num(f.n), ready = C.num(f.h) || C.num(f.pay);
      h += `<div class="blk"><p class="t">${ICON[f.kind === 'day' ? 'sun' : 'moon']}${f.kind === 'day' ? t.dayShift : t.nightShift} · ${t.shiftsN}</p>
        <div class="stepper"><button data-step="-1" aria-label="-1">−</button><b>${fmt(n)}</b><button data-step="1" aria-label="+1">+</button></div>
        <p class="hint" style="text-align:center">${ready ? `${fmt(n)} × ${fmt(C.num(f.h))} ${t.h} = ${fmt(n * C.num(f.h))} ${t.h} · ${fmt(n * C.num(f.pay))}` : esc(t.setFixedHint)}</p>
        <div class="two" style="margin-top:8px">${field('fixed.ot', t.overtime, f.ot)}${field('fixed.otRate', t.otRate, f.otRate)}</div>
        <details class="ed"${e.editOpen ? ' open' : ''}><summary>${t.editThisDay}</summary><div class="two">${field('fixed.h', t.perShiftH, f.h)}${field('fixed.pay', t.perShiftPay, f.pay)}</div></details></div>`;
    } else if (e.type === 'work') {
      const list = s.shiftsEnabled ? ['day', 'night'].filter(k => e.shifts[k].on) : ['day'];
      for (const k of list) {
        const sh = e.shifts[k];
        h += `<div class="blk">${s.shiftsEnabled ? `<p class="t">${ICON[k === 'day' ? 'sun' : 'moon']}${k === 'day' ? t.dayShift : t.nightShift}</p>` : ''}
          <div class="two">${field(`shifts.${k}.h`, t.hoursF, sh.h)}${field(`shifts.${k}.ot`, t.overtime, sh.ot)}</div>
          <div class="two">${field(`shifts.${k}.rate`, t.rate, sh.rate)}${field(`shifts.${k}.otRate`, t.otRate, sh.otRate)}</div></div>`;
      }
    } else {
      h += `<div class="blk">${field('pay', t.payment, e.pay)}</div>`;
    }
    h += '</div>';
    const ex = C.EXTRA_KEYS.filter(k => s.extras[k]);
    if (ex.length) h += `<div class="sec"><h3>${t.extras}</h3><div class="two">${ex.map(k => field('extras.' + k, t[k], e.extras[k])).join('')}</div></div>`;
    const col = e.color || s.colors[e.type];
    h += `<div class="sec"><h3>${t.color}</h3><div class="sw">
      <span class="hint" style="margin:0 6px 0 0">${t.selected}:</span><button style="--c:${esc(col)}" class="on" disabled aria-label="${esc(col)}"></button>
      ${!e.color ? '' : `<button class="def" data-color="">${t.byDefault}</button>`}</div>
      <p class="hint">${t.quick}:</p><div class="sw">${COLORS.map(c => `<button style="--c:${c}" data-color="${c}" class="${e.color === c ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div></div>`;
    if (s.currencyEnabled) {
      const other = e.cur.code && e.cur.code !== s.mainCurrency;
      h += `<div class="sec"><h3>${t.currency}</h3><div class="chips">
        <button class="chip${!other ? ' on' : ''}" data-cur="${esc(s.mainCurrency)}">${esc(s.mainCurrency)}</button>
        <button class="chip${other ? ' on' : ''}" data-cur="${esc(s.otherCurrency)}">${esc(s.otherCurrency)}</button></div>
        ${other ? `<div class="cur" style="margin-top:8px">${field('cur.rate', t.rateTo + ' ' + s.mainCurrency, e.cur.rate || s.defaultRate)}
          <button class="btn" disabled title="${esc(t.needsNet)}">${t.rateByDate}</button></div><p class="hint">${t.needsNet}</p>` : ''}</div>`;
    }
    h += `<div class="sec"><h3>${t.comment}</h3><textarea data-p="comment" rows="3">${esc(e.comment)}</textarea></div>
      <button class="btn wide" data-act="clear">${t.clear.toUpperCase()}</button>
      <div class="acts"><button class="btn" data-act="close">${t.cancel}</button><button class="btn pri" data-act="save">${t.save}</button></div>`;
    openSheet(h, 'card');
  }

  function readForm() {
    document.querySelectorAll('#modal [data-p]').forEach(el => {
      const path = el.dataset.p.split('.'); let o = draft;
      while (path.length > 1) { const p = path.shift(); o = o[p] = o[p] || {}; }
      o[path[0]] = el.value.trim();
    });
  }

  function saveCard() {
    readForm();
    const e = draft, s = S();
    if (e.type !== 'work') e.shifts = { day: { on: false }, night: { on: false } };
    if (e.cur && e.cur.code === s.mainCurrency) e.cur = { code: s.mainCurrency, rate: '' };
    else if (e.cur && !C.num(e.cur.rate)) e.cur.rate = String(s.defaultRate);
    if (C.hasData(e)) {
      D.entries[draftKey] = e;
      delete e.editOpen;
      if (e.type === 'work' && e.mode !== 'fixed') {
        D.last.rates = D.last.rates || {};
        for (const [k, sh] of C.activeShifts(e, s)) D.last.rates[k] = { rate: sh.rate, otRate: sh.otRate };
        if (s.shiftsEnabled) D.last.shiftsOn = { day: !!e.shifts.day.on, night: !!e.shifts.night.on };
      }
    } else delete D.entries[draftKey];
    persist(); closeSheet(); render(); toast(L().saved);
  }

  /* ---------- настройки ---------- */
  function drawSettings(extra) {
    const t = L(), s = S();
    const tg = (k, label, on, attr = 'data-s') => `<label class="set"><span>${esc(label)}</span><input type="checkbox" class="tg" ${attr}="${k}" ${on ? 'checked' : ''}></label>`;
    const sel = (k, label, opts, val) => `<label class="set"><span>${esc(label)}</span><select data-s="${k}">${opts.map(([v, n]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
    let h = `<h2>${t.settings}</h2><div class="sec">
      ${sel('lang', t.language, [['ru', 'Русский'], ['de', 'Deutsch'], ['en', 'English']], s.lang)}
      ${tg('shiftsEnabled', t.splitShifts, s.shiftsEnabled)}
      ${tg('showLog', t.showLog, s.showLog)}
      ${sel('holidaySet', t.holidays, Holidays.SETS.map(k => [k, t.hol[k]]), s.holidaySet)}</div>
      <div class="sec"><h3>${t.fixedShift}</h3>${tg('fixedEnabled', t.fixedShift, s.fixedEnabled)}
      ${s.fixedEnabled ? `<label class="set"><span>${t.shiftKind}</span><select data-f="kind"><option value="night" ${s.fixed.kind !== 'day' ? 'selected' : ''}>${t.nightShift}</option><option value="day" ${s.fixed.kind === 'day' ? 'selected' : ''}>${t.dayShift}</option></select></label>
        <label class="set"><span>${t.perShiftH}</span><input type="number" step="any" min="0" data-f="h" value="${esc(s.fixed.h)}"></label>
        <label class="set"><span>${t.perShiftPay}</span><input type="number" step="any" min="0" data-f="pay" value="${esc(s.fixed.pay)}"></label>
        <label class="set"><span>${t.otRate}</span><input type="number" step="any" min="0" data-f="otRate" value="${esc(s.fixed.otRate)}"></label>
        <p class="hint">${t.fixedNote}</p>` : ''}</div>
      ${Native.isNative ? `<div class="sec"><h3>${t.remind}</h3>${tg('on', t.remindOn, s.remind.on, 'data-r')}
        ${s.remind.on ? `<label class="set"><span>${t.remindTime}</span><input type="time" data-r="time" value="${esc(s.remind.time)}" style="width:auto"></label>
        <div class="chips" style="margin-top:6px">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="chip${s.remind.days.includes(d) ? ' on' : ''}" data-rd="${d}" style="flex:1 0 12%;padding:0 4px">${cap(new Intl.DateTimeFormat(loc(), { weekday: 'short' }).format(new Date(2024, 0, d === 0 ? 7 : d)).replace('.', ''))}</button>`).join('')}</div>` : ''}</div>` : ''}
      <div class="sec"><h3>${t.extrasFields}</h3>${C.EXTRA_KEYS.map(k => tg(k, t[k], s.extras[k], 'data-x')).join('')}</div>
      <div class="sec"><h3>${t.currency}</h3>${tg('currencyEnabled', t.currencySection, s.currencyEnabled)}
      ${s.currencyEnabled ? sel('mainCurrency', t.mainCur, CURS.map(c => [c, c]), s.mainCurrency) + sel('otherCurrency', t.otherCur, CURS.map(c => [c, c]), s.otherCurrency) +
        `<label class="set"><span>${t.defRate} (${esc(s.otherCurrency)} → ${esc(s.mainCurrency)})</span><input type="number" step="any" min="0" data-s="defaultRate" value="${esc(s.defaultRate)}"></label>
         <label class="set"><span>${t.rateByDate}</span><button class="btn" disabled>${t.needsNet}</button></label>` : ''}</div>
      <div class="sec"><h3>${t.deductions}</h3>${tg('taxEnabled', t.tax, s.taxEnabled)}
      ${s.taxEnabled ? `<label class="set"><span>${t.taxPct}</span><input type="number" step="any" min="0" max="100" data-s="taxPercent" value="${esc(s.taxPercent)}"></label>` : ''}</div>
      <div class="sec"><h3>${t.colorsDefault}</h3>${['work', 'vacation', 'sick'].map(k => `<div class="set"><span>${t[k]}</span><div class="sw">${COLORS.map(c => `<button style="--c:${c}" data-ct="${k}" data-c="${c}" class="${s.colors[k] === c ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div></div>`).join('')}</div>
      <div class="sec"><h3>${t.data}</h3><div class="chips"><button class="chip" data-act="openExp">${t.exp}</button></div></div>
      <div class="acts"><button class="btn pri" data-act="close">${t.close}</button></div>`;
    openSheet(h, 'settings');
  }
  /* ---------- экспорт / импорт ---------- */
  const exp = { kind: 'month', anchor: null, fmt: 'png', out: null, imp: false };
  function periodLabel(kind, rg) {
    const lc = loc();
    if (kind === 'week') {
      const f = new Intl.DateTimeFormat(lc, { day: 'numeric', month: 'short', year: 'numeric' });
      try { return f.formatRange(rg.start, rg.end); } catch (e) { return f.format(rg.start) + ' – ' + f.format(rg.end); }
    }
    if (kind === 'month') return monthName(rg.start.getFullYear(), rg.start.getMonth()) + ' ' + rg.start.getFullYear();
    if (kind === 'quarter') return 'Q' + (Math.floor(rg.start.getMonth() / 3) + 1) + ' ' + rg.start.getFullYear();
    return String(rg.start.getFullYear());
  }
  const fileStamp = (kind, rg) => 'worktime-' + kind + '-' + C.key(rg.start.getFullYear(), rg.start.getMonth(), rg.start.getDate());
  function drawExport() {
    const t = L();
    if (!exp.anchor) exp.anchor = (cur.y === today.getFullYear() && cur.m === today.getMonth()) ? new Date(today) : new Date(cur.y, cur.m, 1);
    const rg = Report.range(exp.kind, exp.anchor), r = Report.periodCalc(D.entries, rg.start, rg.end, S());
    let out = '';
    if (exp.out) {
      const o = exp.out;
      out = `<div class="blk" style="margin-top:12px">` + (o.type === 'png'
        ? `<img src="${o.url}" alt="${esc(periodLabel(exp.kind, rg))}" style="width:100%;border-radius:14px;display:block">`
        : `<p class="t">${esc(o.name)}</p><textarea id="exTxt" readonly rows="5" style="font-size:12px">${esc(o.text)}</textarea>`) +
        `<div class="chips" style="margin-top:8px">${o.canShare ? `<button class="chip" data-act="share">${t.share}</button>` : ''}<button class="chip" data-act="download">${t.download}</button>${o.text != null ? `<button class="chip" data-act="copy">${t.copy}</button>` : ''}</div>
        ${o.type === 'png' ? `<p class="hint">${t.longPress}</p>` : ''}</div>`;
    }
    openSheet(`<h2>${t.exp}</h2>
      <div class="sec"><h3>${t.report}</h3><div class="chips">${Report.KINDS.map(k => `<button class="chip${exp.kind === k ? ' on' : ''}" data-kind="${k}">${t[k === 'year' ? 'yearK' : k]}</button>`).join('')}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px">
        <button class="ibtn" data-nav="-1" aria-label="-1">‹</button><b style="font-size:18px;text-align:center">${esc(periodLabel(exp.kind, rg))}</b><button class="ibtn" data-nav="1" aria-label="+1">›</button></div>
      <p class="hint" style="text-align:center">${t.earned} ${fmt(r.earned)} · ${t.deductions} ${fmt(r.deduct)} · ${t.total} ${fmt(r.total)}</p>
      <div class="chips" style="margin-top:8px"><button class="chip${exp.fmt === 'png' ? ' on' : ''}" data-fmt="png">${t.image}</button><button class="chip${exp.fmt === 'csv' ? ' on' : ''}" data-fmt="csv">${t.csv}</button></div>
      <button class="btn pri wide" data-act="make">${t.make}</button>${out}</div>
      <div class="sec"><h3>${t.backup}</h3><div class="chips"><button class="chip" data-act="backup">${t.exportData}</button><button class="chip${exp.imp ? ' on' : ''}" data-act="importOpen">${t.importData}</button></div>
      ${exp.imp ? `<p class="hint">${t.importHint}</p><input type="file" id="imFile" style="margin-top:8px"><p class="hint" id="imInfo"></p>
        <textarea id="imTxt" rows="4" style="margin-top:8px;font-size:12px" placeholder="{ ... }"></textarea>
        <div class="chips" style="margin-top:8px"><button class="chip" data-act="imMerge">${t.merge}</button><button class="chip" data-act="imReplace">${t.replace}</button></div>` : ''}</div>
      <div class="acts"><button class="btn pri" data-act="close">${t.close}</button></div>`, 'exp');
  }
  function setOut(o) { if (exp.out && exp.out.url) URL.revokeObjectURL(exp.out.url); exp.out = o; }
  async function makeOut(kind) { // 'png' | 'csv' | 'json'
    const rg = Report.range(exp.kind, exp.anchor), t = L();
    let blob, name, text = null;
    if (kind === 'json') {
      text = JSON.stringify(D); blob = new Blob([JSON.stringify(D, null, 1)], { type: 'application/json' });
      name = 'worktime-backup-' + C.key(today.getFullYear(), today.getMonth(), today.getDate()) + '.json';
    } else if (kind === 'csv') {
      text = Report.csv(D.entries, rg.start, rg.end, S(), t, S().lang); blob = new Blob([text], { type: 'text/csv' });
      name = fileStamp(exp.kind, rg) + '.csv';
    } else {
      blob = await ImageReport.render(exp.kind, rg, {
        entries: D.entries, s: S(), L: t, loc: loc(), fmt, hp, monthName, periodLabel: periodLabel(exp.kind, rg),
        footer: t.made + ' ' + new Intl.DateTimeFormat(loc(), { dateStyle: 'medium' }).format(new Date())
      });
      name = fileStamp(exp.kind, rg) + '.png';
    }
    let canShare = false;
    if (Native.isNative) canShare = true;
    else try { canShare = !!(navigator.canShare && navigator.canShare({ files: [new File([blob], name, { type: blob.type })] })); } catch (e) { /* нет Web Share */ }
    setOut({ type: kind, blob, name, text: kind === 'png' ? null : text, url: kind === 'png' ? URL.createObjectURL(blob) : null, canShare });
    drawExport();
  }
  async function shareOut() {
    const o = exp.out; if (!o) return;
    if (Native.isNative) { try { await Native.shareFile(o.blob, o.name); } catch (e) { toast(L().fileErr); } return; }
    try { await navigator.share({ files: [new File([o.blob], o.name, { type: o.blob.type })], title: o.name }); } catch (e) { /* отменено */ }
  }
  function downloadOut() {
    const o = exp.out; if (!o) return;
    if (Native.isNative) { Native.saveFile(o.blob, o.name).then(() => toast(L().savedDocs + ': ' + o.name), () => toast(L().fileErr)); return; }
    try {
      const url = URL.createObjectURL(o.blob), a = document.createElement('a');
      a.href = url; a.download = o.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch (e) { toast(L().fileErr); }
  }
  function copyOut() {
    const ta = $('exTxt'); if (!ta) return;
    try { navigator.clipboard.writeText(ta.value).then(() => toast(L().copied), () => ta.select()); } catch (e) { ta.select(); }
  }

  /* ---------- год ---------- */
  function drawYear() {
    const t = L(); let rows = '', tot = { earned: 0, deduct: 0, total: 0 };
    for (let m = 0; m < 12; m++) {
      const r = C.monthCalc(D.entries, cur.y, m, S());
      tot.earned += r.earned; tot.deduct += r.deduct; tot.total += r.total;
      rows += `<tr data-m="${m}" style="cursor:pointer"><td>${monthName(cur.y, m)}</td><td>${fmt(r.earned)}</td><td>${fmt(r.deduct)}</td><td>${fmt(r.total)}</td></tr>`;
    }
    openSheet(`<h2 style="display:flex;align-items:center;gap:8px"><button class="ibtn" data-yr="-1" aria-label="-1">‹</button>${cur.y}<button class="ibtn" data-yr="1" aria-label="+1">›</button></h2>
      <div class="scroll"><table class="yr"><thead><tr><th></th><th>${t.earned}</th><th>${t.deductions}</th><th>${t.total}</th></tr></thead>
      <tbody>${rows}<tr class="tot"><td>${t.year}</td><td>${fmt(tot.earned)}</td><td>${fmt(tot.deduct)}</td><td>${fmt(tot.total)}</td></tr></tbody></table></div>
      <div class="acts"><button class="btn pri" data-act="close">${t.close}</button></div>`, 'year');
  }

  /* ---------- общий лист ---------- */
  let sheetKind = null;
  function openSheet(html, kind) {
    if (!sheetKind) { try { history.pushState({ sheet: 1 }, ''); } catch (e) { /* без истории */ } }
    const keepScroll = sheetKind === kind ? (document.querySelector('#modal .sheet') || {}).scrollTop : 0;
    sheetKind = kind;
    $('modal').innerHTML = `<div class="scrim" data-act="scrim"><div class="sheet glass" role="dialog" aria-modal="true">${html}</div></div>`;
    const sh = document.querySelector('#modal .sheet'); if (sh && keepScroll) sh.scrollTop = keepScroll;
  }
  function closeSheet(fromPop) {
    const was = sheetKind;
    $('modal').innerHTML = ''; sheetKind = null; draft = null;
    if (!fromPop && was && history.state && history.state.sheet) { try { history.back(); } catch (e) { /* без истории */ } }
  }
  // системная кнопка «Назад» закрывает открытый лист, а не приложение
  window.addEventListener('popstate', () => { if (sheetKind) closeSheet(true); });

  /* ---------- события ---------- */
  $('tabs').addEventListener('click', ev => {
    const b = ev.target.closest('.tab'); if (!b) return;
    cur.y = +b.dataset.y; cur.m = +b.dataset.m; render();
  });
  $('grid').addEventListener('click', ev => { const b = ev.target.closest('.cell[data-k]'); if (b) openDay(b.dataset.k); });
  $('fab').addEventListener('click', () => { cur.y = today.getFullYear(); cur.m = today.getMonth(); render(); });
  $('bSet').addEventListener('click', () => drawSettings());
  $('bYear').addEventListener('click', drawYear);
  $('bExp').addEventListener('click', () => { exp.anchor = null; drawExport(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && sheetKind) closeSheet(); });

  $('modal').addEventListener('click', ev => {
    const el = ev.target.closest('[data-act],[data-shift],[data-type],[data-color],[data-cur],[data-ct],[data-rd],[data-yr],[data-mode],[data-step],[data-kind],[data-nav],[data-fmt],tr[data-m]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'scrim') { if (ev.target === el) closeSheet(); return; }
    if (a === 'close') return closeSheet();
    if (sheetKind === 'card') {
      readForm();
      if (el.dataset.shift) { const sh = draft.shifts[el.dataset.shift]; sh.on = !sh.on; return drawCard(); }
      if (el.dataset.type) { draft.type = el.dataset.type; return drawCard(); }
      if (el.dataset.mode) { draft.mode = el.dataset.mode; return drawCard(); }
      if (el.dataset.step) { const d = document.querySelector('#modal details.ed'); draft.editOpen = !!(d && d.open); draft.fixed.n = Math.max(0, C.num(draft.fixed.n) + +el.dataset.step); return drawCard(); }
      if ('color' in el.dataset) { draft.color = el.dataset.color; return drawCard(); }
      if (el.dataset.cur) { draft.cur = { code: el.dataset.cur, rate: draft.cur.rate || '' }; return drawCard(); }
      if (a === 'clear') {
        const keepType = draft.type; draft = blankEntry(); draft.type = keepType;
        for (const k of ['day', 'night']) draft.shifts[k].rate = draft.shifts[k].otRate = '';
        return drawCard();
      }
      if (a === 'save') return saveCard();
    }
    if (sheetKind === 'settings') {
      if (el.dataset.ct) { S().colors[el.dataset.ct] = el.dataset.c; persist(); render(); return drawSettings(); }
      if (el.dataset.rd) {
        const d = +el.dataset.rd, days = S().remind.days;
        S().remind.days = days.includes(d) ? days.filter(x => x !== d) : days.concat(d);
        persist(); applyReminders(false); return drawSettings();
      }
      if (a === 'openExp') { exp.anchor = null; return drawExport(); }
    }
    if (sheetKind === 'exp') {
      if (el.dataset.kind) { exp.kind = el.dataset.kind; setOut(null); return drawExport(); }
      if (el.dataset.nav) { exp.anchor = Report.shift(exp.kind, exp.anchor, +el.dataset.nav); setOut(null); return drawExport(); }
      if (el.dataset.fmt) { exp.fmt = el.dataset.fmt; setOut(null); return drawExport(); }
      if (a === 'make') return makeOut(exp.fmt);
      if (a === 'backup') return makeOut('json');
      if (a === 'share') return shareOut();
      if (a === 'download') return downloadOut();
      if (a === 'copy') return copyOut();
      if (a === 'importOpen') { exp.imp = !exp.imp; return drawExport(); }
      if (a === 'imMerge' || a === 'imReplace') return doImport(a === 'imMerge');
    }
    if (sheetKind === 'year') {
      if (el.dataset.yr) { cur.y += +el.dataset.yr; render(); return drawYear(); }
      if (el.matches('tr[data-m]')) { cur.m = +el.dataset.m; closeSheet(); return render(); }
    }
  });

  $('modal').addEventListener('change', ev => {
    const el = ev.target, s = S();
    if (el.id === 'imFile' && el.files[0]) {
      const f = el.files[0], rd = new FileReader();
      rd.onload = () => { $('imTxt').value = String(rd.result || ''); $('imInfo').textContent = f.name + ' — ' + f.size + ' B' + (f.size ? '' : ' · ' + L().importEmpty); };
      rd.onerror = () => { $('imInfo').textContent = L().importErr; };
      rd.readAsText(f);
      return;
    }
    if (sheetKind !== 'settings') return;
    if (el.dataset.x) { s.extras[el.dataset.x] = el.checked; }
    else if (el.dataset.r) {
      s.remind[el.dataset.r] = el.type === 'checkbox' ? el.checked : el.value;
      persist(); drawSettings(); applyReminders(el.type === 'checkbox' && el.checked); return;
    }
    else if (el.dataset.f) { s.fixed[el.dataset.f] = el.dataset.f === 'kind' ? el.value : el.value.trim(); }
    else if (el.dataset.s) {
      const k = el.dataset.s;
      s[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? C.num(el.value) : el.value;
    } else return;
    persist(); render(); drawSettings();
  });

  function doImport(add) {
    let txt = String($('imTxt').value || '').replace(/^\uFEFF/, '').trim();
    if (!txt) { toast(L().importEmpty); return; }
    const a = txt.indexOf('{'), b = txt.lastIndexOf('}');
    if (a > 0 || (b > -1 && b < txt.length - 1)) txt = txt.slice(a, b + 1); // лишний текст вокруг JSON
    try {
      let data;
      try { data = JSON.parse(txt); } catch (e1) { data = JSON.parse(txt.replace(/[\u201C\u201D\u201E]/g, '"')); } // «умные» кавычки после мессенджеров
      if (!data || typeof data !== 'object' || !data.entries || typeof data.entries !== 'object') throw new Error('bad');
      if (add) Object.assign(D.entries, data.entries); else D = normalize(data);
      exp.imp = false; persist(); closeSheet(); render(); toast(L().importOk);
    } catch (e) { toast(L().importErr + ' (' + txt.length + ' ' + L().chars + ')'); }
  }

  if (!Store.load() && !Store.available) showWarn();
  render();
  Store.restore().then(ok => { if (ok) { D = normalize(Store.load()); render(); } pushWidget(); });
  try { if (!Native.isNative && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* окно без SW */ }
}
