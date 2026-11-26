/* Чистая логика расчётов — без DOM. Переносится в Android (Capacitor) без изменений. */
(function (g) {
  'use strict';
  const EXTRA_KEYS = ['advance', 'bonus', 'fine', 'fuel', 'other'];
  const DEDUCT_KEYS = ['advance', 'fine', 'fuel', 'other']; // премия идёт в «Заработано»

  function num(v) {
    const x = parseFloat(String(v == null ? '' : v).replace(',', '.'));
    return isFinite(x) ? x : 0;
  }

  function pad(n) { return String(n).padStart(2, '0'); }
  function key(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); } // m: 0..11

  // Коэффициент пересчёта суммы дня в основную валюту
  function fxOf(e, s) {
    if (!s.currencyEnabled || !e.cur || !e.cur.code || e.cur.code === s.mainCurrency) return 1;
    return num(e.cur.rate) || 1;
  }

  // Активные смены дня с учётом настройки «раздельные смены»
  function activeShifts(e, s) {
    if (e.mode === 'fixed' && e.fixed) return [[e.fixed.kind === 'day' ? 'day' : 'night', e.fixed]];
    const out = [];
    const sh = e.shifts || {};
    if (!s.shiftsEnabled) { if (sh.day) out.push(['day', sh.day]); return out; }
    for (const k of ['day', 'night']) if (sh[k] && sh[k].on) out.push([k, sh[k]]);
    return out;
  }

  function entryCalc(e, s) {
    const r = { shifts: 0, dayH: 0, dayOt: 0, nightH: 0, nightOt: 0, base: 0, otPay: 0, bonus: 0, earned: 0, deduct: 0 };
    if (!e) return r;
    const fx = fxOf(e, s);
    if (e.type === 'work' && e.mode === 'fixed' && e.fixed) {
      // постоянная смена: кол-во смен × шаблон, сохранённый в самом дне
      const f = e.fixed, n = num(f.n), o = num(f.ot), k = f.kind === 'day' ? 'day' : 'night';
      r.shifts += n; r[k + 'H'] += n * num(f.h); r[k + 'Ot'] += o;
      r.base += n * num(f.pay); r.otPay += o * num(f.otRate);
    } else if (e.type === 'work') {
      for (const [k, sh] of activeShifts(e, s)) {
        const h = num(sh.h), o = num(sh.ot);
        r[k + 'H'] += h; r[k + 'Ot'] += o;
        if (h || o) r.shifts += 1;
        r.base += h * num(sh.rate);
        r.otPay += o * num(sh.otRate);
      }
    } else {
      r.base += num(e.pay); // оплата отпуска/больничного (необязательно)
    }
    const x = e.extras || {};
    r.base *= fx; r.otPay *= fx;
    r.bonus = num(x.bonus) * fx;
    r.earned = r.base + r.otPay + r.bonus;
    r.deduct = DEDUCT_KEYS.reduce((a, k) => a + num(x[k]), 0) * fx;
    return r;
  }

  function monthCalc(entries, y, m, s) {
    const t = { shifts: 0, dayH: 0, dayOt: 0, nightH: 0, nightOt: 0, earned: 0, deduct: 0, tax: 0, total: 0 };
    const days = new Date(y, m + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const r = entryCalc(entries[key(y, m, d)], s);
      t.shifts += r.shifts; t.dayH += r.dayH; t.dayOt += r.dayOt; t.nightH += r.nightH; t.nightOt += r.nightOt;
      t.earned += r.earned; t.deduct += r.deduct;
    }
    if (s.taxEnabled) t.tax = t.earned * num(s.taxPercent) / 100; // налог — с «Заработано» за месяц
    t.deduct += t.tax;
    t.total = t.earned - t.deduct;
    return t;
  }

  function hasData(e) {
    if (!e) return false;
    if (e.type && e.type !== 'work') return true;
    if (e.comment || e.color) return true;
    if (e.mode === 'fixed' && e.fixed) return !!(num(e.fixed.n) || num(e.fixed.ot)) || Object.values(e.extras || {}).some(v => num(v));
    if (Object.values(e.extras || {}).some(v => num(v))) return true;
    return Object.values(e.shifts || {}).some(sh => sh && (num(sh.h) || num(sh.ot)));
  }

  g.Calc = { EXTRA_KEYS, DEDUCT_KEYS, num, key, pad, entryCalc, monthCalc, activeShifts, hasData };
})(window);
