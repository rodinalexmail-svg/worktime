/* Периоды и отчёты — без DOM (переносится в Android). */
(function (g) {
  'use strict';
  const C = g.Calc;
  const KINDS = ['week', 'month', 'quarter', 'year'];

  function range(kind, a) {
    const y = a.getFullYear(), m = a.getMonth();
    if (kind === 'week') {
      const s = new Date(y, m, a.getDate() - ((a.getDay() + 6) % 7));
      return { start: s, end: new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6) };
    }
    if (kind === 'month') return { start: new Date(y, m, 1), end: new Date(y, m + 1, 0) };
    if (kind === 'quarter') { const q = Math.floor(m / 3) * 3; return { start: new Date(y, q, 1), end: new Date(y, q + 3, 0) }; }
    return { start: new Date(y, 0, 1), end: new Date(y, 11, 31) };
  }
  function shift(kind, a, dir) {
    const d = new Date(a);
    if (kind === 'week') d.setDate(d.getDate() + 7 * dir);
    else { d.setDate(1); d.setMonth(d.getMonth() + dir * ({ month: 1, quarter: 3, year: 12 })[kind]); }
    return d;
  }
  function eachDay(start, end, fn) {
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) fn(new Date(d), C.key(d.getFullYear(), d.getMonth(), d.getDate()));
  }
  function periodCalc(entries, start, end, s) {
    const t = { shifts: 0, dayH: 0, dayOt: 0, nightH: 0, nightOt: 0, earned: 0, deduct: 0, tax: 0, total: 0 };
    eachDay(start, end, (d, k) => {
      const r = C.entryCalc(entries[k], s);
      for (const f of ['shifts', 'dayH', 'dayOt', 'nightH', 'nightOt', 'earned', 'deduct']) t[f] += r[f];
    });
    if (s.taxEnabled) t.tax = t.earned * C.num(s.taxPercent) / 100;
    t.deduct += t.tax; t.total = t.earned - t.deduct;
    return t;
  }
  function monthsIn(start, end) {
    const out = [];
    for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) out.push(d);
    return out;
  }

  // CSV для Excel: «;» как разделитель, десятичный разделитель по языку, BOM для кириллицы
  function csv(entries, start, end, s, L, lang) {
    const dec = lang === 'en' ? '.' : ',';
    const n = v => v ? String(Math.round(v * 100) / 100).replace('.', dec) : '';
    const q = v => { v = String(v == null ? '' : v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const head = [L.date, L.dayType, L.shift, L.shiftsN, L.dayShift + ' ' + L.h, L.dayShift + ' ' + L.overtime, L.nightShift + ' ' + L.h, L.nightShift + ' ' + L.overtime,
      L.earned, ...C.EXTRA_KEYS.map(k => L[k]), L.deductions, L.currency, L.rateTo + ' ' + s.mainCurrency, L.comment];
    const rows = [head];
    eachDay(start, end, (d, k) => {
      const e = entries[k]; if (!C.hasData(e)) return;
      const r = C.entryCalc(e, s), x = e.extras || {};
      const on = C.activeShifts(e, s).map(a => a[0]);
      rows.push([k, L[e.type || 'work'], e.type === 'work' ? on.map(o => o === 'day' ? L.dayShift : L.nightShift).join('+') : '', n(r.shifts),
        n(r.dayH), n(r.dayOt), n(r.nightH), n(r.nightOt), n(r.earned), ...C.EXTRA_KEYS.map(k2 => n(C.num(x[k2]))), n(r.deduct),
        e.cur && e.cur.code && e.cur.code !== s.mainCurrency ? e.cur.code : '', e.cur && e.cur.code !== s.mainCurrency ? n(C.num(e.cur.rate)) : '', e.comment || '']);
    });
    const t = periodCalc(entries, start, end, s);
    rows.push([]);
    rows.push([L.total, '', '', n(t.shifts), n(t.dayH), n(t.dayOt), n(t.nightH), n(t.nightOt), n(t.earned), '', '', '', '', '', n(t.deduct)]);
    if (s.taxEnabled) rows.push([L.taxPct, n(C.num(s.taxPercent)), '', '', '', '', '', '', '', '', '', '', '', '', n(t.tax)]);
    rows.push([L.earned + ' − ' + L.deductions, '', '', '', '', '', '', '', n(t.total)]);
    return '﻿' + rows.map(r => r.map(q).join(';')).join('\r\n');
  }

  g.Report = { KINDS, range, shift, eachDay, periodCalc, monthsIn, csv };
})(window);
