/* Мост к Android (Capacitor). В браузере/PWA — всё отключено, isNative = false. */
(function (g) {
  'use strict';
  const Cap = g.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.registerPlugin);
  const reg = n => { try { return Cap.registerPlugin(n); } catch (e) { return null; } };
  const P = isNative ? {
    Preferences: reg('Preferences'), LocalNotifications: reg('LocalNotifications'),
    Filesystem: reg('Filesystem'), Share: reg('Share'), WidgetBridge: reg('WidgetBridge')
  } : {};

  function toB64(blob) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1]);
      r.onerror = rej; r.readAsDataURL(blob);
    });
  }

  // Напоминания: по выбранным дням недели в заданное время (weekday: 1 = воскресенье … 7 = суббота)
  async function scheduleReminders(rem, title, body) {
    const LN = P.LocalNotifications; if (!LN) return 'na';
    try {
      const pend = await LN.getPending();
      if (pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
      if (!rem.on || !rem.days.length) return 'off';
      let perm = await LN.checkPermissions();
      if (perm.display !== 'granted') perm = await LN.requestPermissions();
      if (perm.display !== 'granted') return 'denied';
      const [hh, mm] = String(rem.time || '06:00').split(':').map(Number);
      await LN.schedule({
        notifications: rem.days.map(d => ({
          id: 100 + d, title, body,
          schedule: { on: { weekday: d + 1, hour: hh, minute: mm }, allowWhileIdle: true }
        }))
      });
      return 'ok';
    } catch (e) { return 'error'; }
  }

  async function shareFile(blob, name) {
    const r = await P.Filesystem.writeFile({ path: name, data: await toB64(blob), directory: 'CACHE' });
    await P.Share.share({ title: name, files: [r.uri] });
  }
  async function saveFile(blob, name) {
    await P.Filesystem.writeFile({ path: name, data: await toB64(blob), directory: 'DOCUMENTS', recursive: true });
  }
  function updateWidget(obj) {
    if (!P.WidgetBridge) return;
    try { P.WidgetBridge.update({ data: JSON.stringify(obj) }).catch(() => {}); } catch (e) { /* нет виджета */ }
  }

  g.Native = { isNative, P, scheduleReminders, shareFile, saveFile, updateWidget };
})(window);
