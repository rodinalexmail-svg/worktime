/* Слой хранения. Сейчас — localStorage браузера.
   Для Android заменяется на Capacitor Preferences / SQLite, интерфейс load/save остаётся тем же. */
(function (g) {
  'use strict';
  const KEY = 'worktime.v1';
  let memory = null; // запасной вариант, если хранилище недоступно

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
      try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
      catch (e) { this.available = false; return false; }
    }
  };
  g.Store = Store;
})(window);
