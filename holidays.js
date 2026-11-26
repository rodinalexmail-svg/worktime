/* Праздники. Наборы: DE-BY (Бавария), DE-BY-A (Бавария + Аугсбург), DE (вся Германия), RU, none */
(function (g) {
  'use strict';
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), gg = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - gg + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31),
      da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function md(dt) { return String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); }
  function plus(dt, n) { const x = new Date(dt); x.setDate(x.getDate() + n); return x; }

  const N = {
    ny: { ru: 'Новый год', de: 'Neujahr', en: "New Year's Day" },
    epi: { ru: 'Богоявление', de: 'Heilige Drei Könige', en: 'Epiphany' },
    gf: { ru: 'Страстная пятница', de: 'Karfreitag', en: 'Good Friday' },
    em: { ru: 'Пасхальный понедельник', de: 'Ostermontag', en: 'Easter Monday' },
    may: { ru: 'День труда', de: 'Tag der Arbeit', en: 'Labour Day' },
    asc: { ru: 'Вознесение', de: 'Christi Himmelfahrt', en: 'Ascension Day' },
    wm: { ru: 'Духов понедельник', de: 'Pfingstmontag', en: 'Whit Monday' },
    cc: { ru: 'Праздник Тела Христова', de: 'Fronleichnam', en: 'Corpus Christi' },
    peace: { ru: 'Праздник мира (Аугсбург)', de: 'Augsburger Friedensfest', en: 'Augsburg Peace Festival' },
    ass: { ru: 'Успение Богородицы', de: 'Mariä Himmelfahrt', en: 'Assumption Day' },
    unity: { ru: 'День единства Германии', de: 'Tag der Deutschen Einheit', en: 'German Unity Day' },
    all: { ru: 'День всех святых', de: 'Allerheiligen', en: "All Saints' Day" },
    x1: { ru: 'Рождество', de: '1. Weihnachtstag', en: 'Christmas Day' },
    x2: { ru: 'Второй день Рождества', de: '2. Weihnachtstag', en: "St Stephen's Day" },
    ruNy: { ru: 'Новогодние каникулы', de: 'Neujahrsferien', en: 'New Year holidays' },
    ruX: { ru: 'Рождество Христово', de: 'Orthodoxe Weihnacht', en: 'Orthodox Christmas' },
    def: { ru: 'День защитника Отечества', de: 'Tag des Vaterlandsverteidigers', en: 'Defender of the Fatherland Day' },
    wom: { ru: 'Международный женский день', de: 'Internationaler Frauentag', en: "International Women's Day" },
    spr: { ru: 'Праздник Весны и Труда', de: 'Fest des Frühlings und der Arbeit', en: 'Spring and Labour Day' },
    vic: { ru: 'День Победы', de: 'Tag des Sieges', en: 'Victory Day' },
    rus: { ru: 'День России', de: 'Tag Russlands', en: 'Russia Day' },
    uni: { ru: 'День народного единства', de: 'Tag der Einheit des Volkes', en: 'Unity Day' }
  };

  function forYear(y, set) {
    const out = {};
    const add = (dt, id) => { out[md(dt)] = N[id]; };
    const fix = (m, d, id) => add(new Date(y, m - 1, d), id);
    if (set === 'none') return out;
    if (set === 'RU') {
      for (let d = 1; d <= 6; d++) fix(1, d, 'ruNy');
      fix(1, 8, 'ruNy'); fix(1, 7, 'ruX'); fix(2, 23, 'def'); fix(3, 8, 'wom');
      fix(5, 1, 'spr'); fix(5, 9, 'vic'); fix(6, 12, 'rus'); fix(11, 4, 'uni');
      return out;
    }
    const e = easter(y);
    fix(1, 1, 'ny'); add(plus(e, -2), 'gf'); add(plus(e, 1), 'em'); fix(5, 1, 'may');
    add(plus(e, 39), 'asc'); add(plus(e, 50), 'wm'); fix(10, 3, 'unity'); fix(12, 25, 'x1'); fix(12, 26, 'x2');
    if (set === 'DE-BY' || set === 'DE-BY-A') {
      fix(1, 6, 'epi'); add(plus(e, 60), 'cc'); fix(8, 15, 'ass'); fix(11, 1, 'all');
    }
    if (set === 'DE-BY-A') fix(8, 8, 'peace');
    return out;
  }

  const cache = {};
  g.Holidays = {
    SETS: ['DE-BY', 'DE-BY-A', 'DE', 'RU', 'none'],
    get(y, m, d, set, lang) {
      const ck = y + set;
      const map = cache[ck] || (cache[ck] = forYear(y, set));
      const h = map[String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0')];
      return h ? h[lang] || h.ru : null;
    }
  };
})(window);
