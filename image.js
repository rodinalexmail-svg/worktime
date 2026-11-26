/* Отчёт картинкой (PNG) в стиле приложения — рисуется на canvas. */
(function (g) {
  'use strict';
  const C = g.Calc, R = g.Report;
  const W = 1080, P = 44, F = 'Manrope, system-ui, sans-serif';
  const INK = '#0f1726', MUTE = '#5b6579', POS = '#1666e0', NEG = '#d81b60', ACC = '#2f80ff';

  function rr(x, c, y, w, h, r) { x.beginPath(); x.roundRect(c, y, w, h, r); }
  function card(x, c, y, w, h) {
    x.save(); x.shadowColor = 'rgba(40,60,120,.16)'; x.shadowBlur = 40; x.shadowOffsetY = 12;
    rr(x, c, y, w, h, 34); x.fillStyle = 'rgba(255,255,255,.62)'; x.fill(); x.restore();
    rr(x, c + .5, y + .5, w - 1, h - 1, 34); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; x.stroke();
  }
  function txt(x, s, px, y, size, weight, color, align) {
    x.font = `${weight} ${size}px ${F}`; x.fillStyle = color; x.textAlign = align || 'left'; x.textBaseline = 'alphabetic'; x.fillText(s, px, y);
  }
  function fit(x, s, maxW) {
    if (x.measureText(s).width <= maxW) return s;
    while (s.length > 1 && x.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }
  function sun(x, cx, cy, r) {
    x.save(); x.fillStyle = x.strokeStyle = '#e89b00'; x.lineWidth = r * .35; x.lineCap = 'round';
    x.beginPath(); x.arc(cx, cy, r * .55, 0, 7); x.fill();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * .85, cy + Math.sin(a) * r * .85); x.lineTo(cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 1.15); x.stroke(); }
    x.restore();
  }
  function moon(x, cx, cy, r) {
    x.save(); x.beginPath(); x.rect(cx - r * 2, cy - r * 2, r * 4, r * 4); x.arc(cx + r * .55, cy - r * .45, r * .85, 0, 7, true); x.clip('evenodd');
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = '#4b3fbf'; x.fill(); x.restore();
  }
  function alpha(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }

  async function render(kind, rg, A) {
    try { await document.fonts.load(`800 40px Manrope`); await document.fonts.ready; } catch (e) { /* шрифт по умолчанию */ }
    const { s, L, fmt, hp } = A, entries = A.entries;
    const t = R.periodCalc(entries, rg.start, rg.end, s);
    const inner = W - P * 2;
    const grid = kind === 'week' || kind === 'month';
    // ячейки календаря
    let cells = [];
    if (grid) {
      const lead = kind === 'month' ? (rg.start.getDay() + 6) % 7 : 0;
      for (let i = 0; i < lead; i++) cells.push(null);
      R.eachDay(rg.start, rg.end, (d, k) => cells.push({ d, k }));
    }
    const cw = (inner - 32 - 6 * 10) / 7, ch = cw * 1.15;
    const rows = Math.ceil(cells.length / 7);
    const months = grid ? [] : R.monthsIn(rg.start, rg.end);
    // журнал
    const log = [];
    if (grid) R.eachDay(rg.start, rg.end, (d, k) => {
      const e = entries[k]; if (!e) return;
      const parts = [];
      if (e.type && e.type !== 'work') parts.push(L[e.type] + (C.num(e.pay) ? ' ' + fmt(C.num(e.pay)) : ''));
      for (const x2 of C.EXTRA_KEYS) { const v = C.num((e.extras || {})[x2]); if (v) parts.push(`${L[x2]} ${x2 === 'bonus' ? '+' : '−'}${fmt(v)}`); }
      if (e.comment) parts.push('«' + e.comment.replace(/\s+/g, ' ') + '»');
      if (parts.length) log.push([C.pad(d.getDate()) + '.' + C.pad(d.getMonth() + 1), parts.join(' · ')]);
    });
    const logShown = log.slice(0, 24);

    const hHead = 150, hSum = 250;
    const hBody = grid ? 32 + 56 + rows * ch + (rows - 1) * 10 + 32 : 32 + 64 + months.length * 72 + 72 + 24;
    const hLog = logShown.length ? 90 + logShown.length * 50 + (log.length > logShown.length ? 50 : 0) : 0;
    const H = P + hHead + 24 + hSum + 24 + hBody + (hLog ? 24 + hLog : 0) + 90;

    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    // фон: свет под стеклом
    x.fillStyle = '#eef2fb'; x.fillRect(0, 0, W, H);
    for (const [cx, cy, r, c] of [[0, 0, 900, '#5aa8ff'], [W, H * .35, 850, '#b48cff'], [W * .3, H, 800, '#4fe0d0']]) {
      const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, alpha(c, .55)); gr.addColorStop(1, alpha(c, 0));
      x.fillStyle = gr; x.fillRect(0, 0, W, H);
    }
    let y = P;
    // шапка
    card(x, P, y, inner, hHead);
    txt(x, L.title, P + 36, y + 62, 40, 800, INK);
    txt(x, A.periodLabel, P + 36, y + 114, 30, 700, ACC);
    y += hHead + 24;
    // сводка
    card(x, P, y, inner, hSum);
    const col = (vals, yy) => vals.forEach(([lab, val, color, ic], i) => {
      const cx = P + inner * (i + .5) / vals.length;
      x.font = `600 24px ${F}`; const lw = x.measureText(lab).width;
      if (ic) (ic === 'sun' ? sun : moon)(x, cx - lw / 2 - 18, yy - 9, 10);
      txt(x, lab, cx + (ic ? 6 : 0), yy, 24, 600, MUTE, 'center');
      txt(x, val, cx, yy + 50, 40, 800, color, 'center');
    });
    col((s.fixedEnabled ? [[L.shiftsN, fmt(t.shifts), POS]] : []).concat(s.shiftsEnabled ? [[L.night, hp(t.nightH, t.nightOt), POS, 'moon'], [L.day, hp(t.dayH, t.dayOt), POS, 'sun']] : [[L.hours, hp(t.dayH + t.nightH, t.dayOt + t.nightOt), POS]]), y + 52);
    x.fillStyle = 'rgba(15,23,38,.08)'; x.fillRect(P + 24, y + 124, inner - 48, 2);
    col([[L.earned, fmt(t.earned), NEG], [L.deductions, fmt(t.deduct), INK], [L.total, fmt(t.total), t.total < 0 ? NEG : POS]], y + 170);
    y += hSum + 24;
    // тело
    card(x, P, y, inner, hBody);
    if (grid) {
      const x0 = P + 16, wf = new Intl.DateTimeFormat(A.loc, { weekday: 'short' });
      for (let i = 0; i < 7; i++) {
        const lab = wf.format(new Date(2024, 0, 1 + i)).replace('.', '');
        txt(x, lab[0].toUpperCase() + lab.slice(1), x0 + i * (cw + 10) + cw / 2, y + 66, 24, 700, i >= 5 ? ACC : MUTE, 'center');
      }
      cells.forEach((c, i) => {
        if (!c) return;
        const cx = x0 + (i % 7) * (cw + 10), cy = y + 88 + Math.floor(i / 7) * (ch + 10);
        const e = entries[c.k], has = C.hasData(e), dow = (c.d.getDay() + 6) % 7;
        const hol = g.Holidays.get(c.d.getFullYear(), c.d.getMonth(), c.d.getDate(), s.holidaySet, s.lang);
        let fill = 'rgba(255,255,255,.5)';
        if (dow >= 5) fill = 'rgba(255,200,215,.6)';
        if (hol) fill = 'rgba(255,170,195,.75)';
        const color = has ? (e.color || s.colors[e.type || 'work']) : null;
        if (color) fill = alpha(color, .7);
        rr(x, cx, cy, cw, ch, 22); x.fillStyle = fill; x.fill();
        if (color) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2; x.stroke(); }
        const lines = [];
        if (has) {
          const r = C.entryCalc(e, s);
          if ((e.type || 'work') === 'work') {
            const on = s.shiftsEnabled ? C.activeShifts(e, s).map(a => a[0]) : [];
            let iy = cy + 20;
            if (on.includes('day')) { sun(x, cx + 18, iy, 9); iy += 24; }
            if (on.includes('night')) moon(x, cx + 18, iy, 9);
            const hh = r.dayH + r.nightH, oo = r.dayOt + r.nightOt;
            if (e.mode === 'fixed') lines.push([fmt(r.shifts) + ' ' + L.shShort, 500]);
            else if (hh || oo) lines.push([hp(hh, oo) + ' ' + L.h, 500]);
          } else lines.push([e.type === 'sick' ? L.sickShort : L.vacShort, 600]);
          if (r.base || r.otPay) lines.push([r.otPay ? fmt(r.base, 0) + '+' + fmt(r.otPay, 0) : fmt(r.base), 800]);
          if (e.comment) { x.beginPath(); x.moveTo(cx + cw - 26, cy); x.lineTo(cx + cw - 10, cy); x.quadraticCurveTo(cx + cw, cy, cx + cw, cy + 10); x.lineTo(cx + cw, cy + 26); x.closePath(); x.fillStyle = '#ff4d7d'; x.fill(); }
        }
        const numY = cy + ch / 2 + (lines.length ? -lines.length * 14 + 10 : 12);
        const label = kind === 'week' && c.d.getDate() === 1 || (kind === 'week' && i === 0) ? c.d.getDate() + '.' + C.pad(c.d.getMonth() + 1) : String(c.d.getDate());
        txt(x, label, cx + cw / 2, numY, label.length > 2 ? 28 : 36, 800, INK, 'center');
        lines.forEach(([l, w], j) => { x.font = `${w} 21px ${F}`; txt(x, fit(x, l, cw - 12), cx + cw / 2, numY + 32 + j * 28, 21, w, INK, 'center'); });
      });
    } else {
      const cols = [P + 36, P + inner * .42, P + inner * .62, P + inner * .8, P + inner - 36];
      const hd = ['', L.hours, L.earned, L.deductions, L.total];
      hd.forEach((h, i) => { x.font = `700 22px ${F}`; txt(x, i ? fit(x, h, inner * .19) : '', cols[i], y + 72, 22, 700, MUTE, i ? 'right' : 'left'); });
      let yy = y + 96;
      const tot = { h: 0, o: 0 };
      months.forEach(m => {
        const r = R.periodCalc(entries, new Date(m.getFullYear(), m.getMonth(), 1), new Date(m.getFullYear(), m.getMonth() + 1, 0), s);
        tot.h += r.dayH + r.nightH; tot.o += r.dayOt + r.nightOt;
        x.fillStyle = 'rgba(15,23,38,.07)'; x.fillRect(P + 24, yy, inner - 48, 2);
        txt(x, A.monthName(m.getFullYear(), m.getMonth()), cols[0], yy + 48, 28, 700, INK);
        txt(x, hp(r.dayH + r.nightH, r.dayOt + r.nightOt), cols[1], yy + 48, 28, 600, POS, 'right');
        txt(x, fmt(r.earned), cols[2], yy + 48, 28, 700, NEG, 'right');
        txt(x, fmt(r.deduct), cols[3], yy + 48, 28, 600, INK, 'right');
        txt(x, fmt(r.total), cols[4], yy + 48, 28, 800, r.total < 0 ? NEG : POS, 'right');
        yy += 72;
      });
      x.fillStyle = 'rgba(15,23,38,.2)'; x.fillRect(P + 24, yy, inner - 48, 3);
      txt(x, L.total, cols[0], yy + 50, 30, 800, INK);
      txt(x, hp(tot.h, tot.o), cols[1], yy + 50, 30, 800, POS, 'right');
      txt(x, fmt(t.earned), cols[2], yy + 50, 30, 800, NEG, 'right');
      txt(x, fmt(t.deduct), cols[3], yy + 50, 30, 800, INK, 'right');
      txt(x, fmt(t.total), cols[4], yy + 50, 30, 800, t.total < 0 ? NEG : POS, 'right');
    }
    y += hBody + 24;
    // журнал
    if (hLog) {
      card(x, P, y, inner, hLog);
      txt(x, L.entries, P + 36, y + 60, 28, 800, INK);
      logShown.forEach(([d, l], i) => {
        const yy = y + 110 + i * 50;
        txt(x, d, P + 36, yy, 24, 800, INK);
        x.font = `500 24px ${F}`; txt(x, fit(x, l, inner - 190), P + 150, yy, 24, 500, INK);
      });
      if (log.length > logShown.length) txt(x, '+ ' + (log.length - logShown.length), P + 150, y + 110 + logShown.length * 50, 24, 700, MUTE);
      y += hLog;
    }
    txt(x, A.footer, W / 2, H - 40, 20, 600, MUTE, 'center');
    return new Promise(res => cv.toBlob(res, 'image/png'));
  }
  g.ImageReport = { render };
})(window);
