/* Слой хранения.
   Браузер/PWA: localStorage.
   Android: localStorage + копия в Capacitor Preferences (переживает очистку кэша WebView). */
(function (g) {
  'use strict';
  const KEY = 'worktime.v1';
  let memory = null; // запасной вариант, если хранилище недоступно
  const prefs = () => (g.Native && g.Native.isNative && g.Native.P.Preferences) || null;

  const Store = {
    available: true,
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : memory;
      } catch (e) { this.available = false; return memory; }
    },
    save(data) {
      memory = data;
      const json = JSON.stringify(data);
      const p = prefs();
      if (p) p.set({ key: KEY, value: json }).catch(() => {});
      try { localStorage.setItem(KEY, json); return true; }
      catch (e) { this.available = false; return !!p; }
    },
    // На Android: если localStorage пуст, а в Preferences есть копия — вернуть её. Возвращает true, если восстановили.
    async restore() {
      const p = prefs(); if (!p) return false;
      try {
        if (localStorage.getItem(KEY)) return false;
        const r = await p.get({ key: KEY });
        if (!r || !r.value) return false;
        memory = JSON.parse(r.value);
        try { localStorage.setItem(KEY, r.value); } catch (e) { /* только память */ }
        return true;
      } catch (e) { return false; }
    }
  };
  g.Store = Store;
})(window);
