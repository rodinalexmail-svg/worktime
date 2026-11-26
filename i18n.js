(function (g) {
  'use strict';
  const T = {
    ru: {
      title: 'Учёт рабочего времени', titleShort: 'Рабочее время', night: 'Ночь', day: 'День', hours: 'Часы', earned: 'Заработано',
      deductions: 'Вычеты', total: 'Итого', h: 'ч', shift: 'Смена', dayShift: 'Дневная', nightShift: 'Ночная',
      dayType: 'Тип дня', work: 'Работа', vacation: 'Отпуск', sick: 'Больничный', vacShort: 'Отп.', sickShort: 'Бол.',
      hoursF: 'Часы', overtime: 'Переработка', rate: 'Ставка/час', otRate: 'Ставка перераб.', payment: 'Оплата за день',
      extras: 'Дополнительно', advance: 'Аванс', bonus: 'Премия', fine: 'Штраф', fuel: 'Заправка', other: 'Прочие расходы',
      color: 'Цвет отметки', selected: 'Выбранный цвет', quick: 'Быстрый выбор', byDefault: 'По умолчанию',
      currency: 'Валюта', mainCur: 'Основная валюта', otherCur: 'Другая валюта', rateTo: 'Курс к', rateByDate: 'Курс на дату',
      needsNet: 'Появится позже: нужен интернет', comment: 'Комментарий', clear: 'Очистить', cancel: 'Отмена', save: 'Сохранить',
      settings: 'Настройки', language: 'Язык', splitShifts: 'Дневная и ночная смены', showLog: 'Список записей под календарём',
      extrasFields: 'Поля «Дополнительно»', currencySection: 'Раздел «Валюта» в карточке', defRate: 'Курс по умолчанию',
      tax: 'Налог с «Заработано» за месяц', taxPct: 'Налог, %', holidays: 'Праздники', colorsDefault: 'Цвета по умолчанию',
      data: 'Данные', exportData: 'Экспорт', importData: 'Импорт', copy: 'Копировать', copied: 'Скопировано',
      download: 'Скачать файл', importBtn: 'Загрузить', importOk: 'Данные загружены', importErr: 'Не удалось прочитать данные', importEmpty: 'Файл пустой — скачайте его заново', chars: 'символов',
      importHint: 'Вставьте JSON или выберите файл. Текущие данные будут заменены.', noEntries: 'В этом месяце записей нет',
      year: 'Год', close: 'Закрыть', saved: 'Сохранено', storageWarn: 'Хранилище недоступно — данные пропадут после закрытия',
      hol: { 'DE-BY': 'Бавария', 'DE-BY-A': 'Бавария + Аугсбург (8 авг.)', 'DE': 'Германия (общие)', 'RU': 'Россия', 'none': 'Без праздников' },
      date: 'Дата', fixedShift: 'Постоянная смена', remind: 'Напоминание', remindOn: 'Напоминать отметить смену', remindTime: 'Время', remindTitle: 'Рабочее время', remindBody: 'Отметьте смену за сегодня', remindDenied: 'Уведомления запрещены — разрешите их в настройках Android', remindOk: 'Напоминание включено', savedDocs: 'Сохранено в «Документы»', manual: 'Вручную', shiftsN: 'Смены', shShort: 'см.', perShiftH: 'Часов за смену', perShiftPay: 'Оплата за смену', shiftKind: 'Тип смены', editThisDay: 'Изменить для этого дня', setFixedHint: 'Укажите часы и оплату смены в настройках', fixedNote: 'Изменения шаблона не меняют уже сохранённые дни.', exp: 'Экспорт и импорт', report: 'Отчёт', week: 'Неделя', month: 'Месяц', quarter: 'Квартал', yearK: 'Год', image: 'Картинка', csv: 'Таблица (Excel)', make: 'Создать', share: 'Поделиться', backup: 'Резервная копия (JSON)', replace: 'Заменить всё', merge: 'Добавить к текущим', entries: 'Записи', longPress: 'Если кнопки не сработали — удерживайте картинку, чтобы сохранить.', made: 'Создано', fileErr: 'Сохранение файла недоступно здесь — используйте «Копировать» или откройте установленное приложение.',
      on: 'Вкл', holiday: 'Праздник', today: 'Сегодня'
    },
    de: {
      title: 'Arbeitszeiterfassung', titleShort: 'Arbeitszeit', night: 'Nacht', day: 'Tag', hours: 'Stunden', earned: 'Verdient',
      deductions: 'Abzüge', total: 'Gesamt', h: 'Std', shift: 'Schicht', dayShift: 'Tagschicht', nightShift: 'Nachtschicht',
      dayType: 'Tagesart', work: 'Arbeit', vacation: 'Urlaub', sick: 'Krank', vacShort: 'Url.', sickShort: 'Kr.',
      hoursF: 'Stunden', overtime: 'Überstunden', rate: 'Satz/Std', otRate: 'Satz Überst.', payment: 'Vergütung',
      extras: 'Zusätzlich', advance: 'Vorschuss', bonus: 'Prämie', fine: 'Strafe', fuel: 'Tanken', other: 'Sonstige Ausgaben',
      color: 'Markierung', selected: 'Gewählte Farbe', quick: 'Schnellwahl', byDefault: 'Standard',
      currency: 'Währung', mainCur: 'Hauptwährung', otherCur: 'Andere Währung', rateTo: 'Kurs zu', rateByDate: 'Kurs zum Datum',
      needsNet: 'Kommt später: Internet nötig', comment: 'Kommentar', clear: 'Leeren', cancel: 'Abbrechen', save: 'Speichern',
      settings: 'Einstellungen', language: 'Sprache', splitShifts: 'Tag- und Nachtschicht', showLog: 'Einträge unter dem Kalender',
      extrasFields: 'Felder „Zusätzlich“', currencySection: 'Bereich „Währung“ in der Karte', defRate: 'Standardkurs',
      tax: 'Steuer auf „Verdient“ pro Monat', taxPct: 'Steuer, %', holidays: 'Feiertage', colorsDefault: 'Standardfarben',
      data: 'Daten', exportData: 'Export', importData: 'Import', copy: 'Kopieren', copied: 'Kopiert',
      download: 'Datei herunterladen', importBtn: 'Laden', importOk: 'Daten geladen', importErr: 'Daten nicht lesbar', importEmpty: 'Datei ist leer – bitte erneut herunterladen', chars: 'Zeichen',
      importHint: 'JSON einfügen oder Datei wählen. Aktuelle Daten werden ersetzt.', noEntries: 'Keine Einträge in diesem Monat',
      year: 'Jahr', close: 'Schließen', saved: 'Gespeichert', storageWarn: 'Speicher nicht verfügbar – Daten gehen beim Schließen verloren',
      hol: { 'DE-BY': 'Bayern', 'DE-BY-A': 'Bayern + Augsburg (8. Aug.)', 'DE': 'Deutschland (bundesweit)', 'RU': 'Russland', 'none': 'Keine Feiertage' },
      date: 'Datum', fixedShift: 'Feste Schicht', remind: 'Erinnerung', remindOn: 'An Schicht-Eintrag erinnern', remindTime: 'Uhrzeit', remindTitle: 'Arbeitszeit', remindBody: 'Heutige Schicht eintragen', remindDenied: 'Benachrichtigungen blockiert – in den Android-Einstellungen erlauben', remindOk: 'Erinnerung aktiviert', savedDocs: 'In „Dokumente“ gespeichert', manual: 'Manuell', shiftsN: 'Schichten', shShort: 'Sch.', perShiftH: 'Stunden pro Schicht', perShiftPay: 'Vergütung pro Schicht', shiftKind: 'Schichtart', editThisDay: 'Für diesen Tag ändern', setFixedHint: 'Stunden und Vergütung in den Einstellungen festlegen', fixedNote: 'Änderungen gelten nicht für bereits gespeicherte Tage.', exp: 'Export & Import', report: 'Bericht', week: 'Woche', month: 'Monat', quarter: 'Quartal', yearK: 'Jahr', image: 'Bild', csv: 'Tabelle (Excel)', make: 'Erstellen', share: 'Teilen', backup: 'Sicherung (JSON)', replace: 'Alles ersetzen', merge: 'Zu aktuellen hinzufügen', entries: 'Einträge', longPress: 'Falls die Tasten nicht gehen: Bild gedrückt halten zum Speichern.', made: 'Erstellt', fileErr: 'Dateien speichern geht hier nicht – „Kopieren“ nutzen oder die installierte App öffnen.',
      on: 'An', holiday: 'Feiertag', today: 'Heute'
    },
    en: {
      title: 'Work time tracker', titleShort: 'Work time', night: 'Night', day: 'Day', hours: 'Hours', earned: 'Earned',
      deductions: 'Deductions', total: 'Total', h: 'h', shift: 'Shift', dayShift: 'Day', nightShift: 'Night',
      dayType: 'Day type', work: 'Work', vacation: 'Vacation', sick: 'Sick leave', vacShort: 'Vac.', sickShort: 'Sick',
      hoursF: 'Hours', overtime: 'Overtime', rate: 'Rate/hour', otRate: 'Overtime rate', payment: 'Pay for the day',
      extras: 'Extras', advance: 'Advance', bonus: 'Bonus', fine: 'Fine', fuel: 'Fuel', other: 'Other expenses',
      color: 'Marker colour', selected: 'Selected colour', quick: 'Quick pick', byDefault: 'Default',
      currency: 'Currency', mainCur: 'Main currency', otherCur: 'Other currency', rateTo: 'Rate to', rateByDate: 'Rate on date',
      needsNet: 'Coming later: needs internet', comment: 'Comment', clear: 'Clear', cancel: 'Cancel', save: 'Save',
      settings: 'Settings', language: 'Language', splitShifts: 'Day and night shifts', showLog: 'Entry list under calendar',
      extrasFields: '“Extras” fields', currencySection: '“Currency” section in card', defRate: 'Default rate',
      tax: 'Tax on monthly “Earned”', taxPct: 'Tax, %', holidays: 'Holidays', colorsDefault: 'Default colours',
      data: 'Data', exportData: 'Export', importData: 'Import', copy: 'Copy', copied: 'Copied',
      download: 'Download file', importBtn: 'Load', importOk: 'Data loaded', importErr: 'Could not read data', importEmpty: 'File is empty — download it again', chars: 'characters',
      importHint: 'Paste JSON or choose a file. Current data will be replaced.', noEntries: 'No entries this month',
      year: 'Year', close: 'Close', saved: 'Saved', storageWarn: 'Storage unavailable — data will be lost on close',
      hol: { 'DE-BY': 'Bavaria', 'DE-BY-A': 'Bavaria + Augsburg (8 Aug)', 'DE': 'Germany (nationwide)', 'RU': 'Russia', 'none': 'No holidays' },
      date: 'Date', fixedShift: 'Fixed shift', remind: 'Reminder', remindOn: 'Remind me to log my shift', remindTime: 'Time', remindTitle: 'Work time', remindBody: 'Log today’s shift', remindDenied: 'Notifications are blocked — allow them in Android settings', remindOk: 'Reminder on', savedDocs: 'Saved to Documents', manual: 'Manual', shiftsN: 'Shifts', shShort: 'sh.', perShiftH: 'Hours per shift', perShiftPay: 'Pay per shift', shiftKind: 'Shift type', editThisDay: 'Change for this day', setFixedHint: 'Set hours and pay per shift in Settings', fixedNote: 'Template changes do not affect saved days.', exp: 'Export & import', report: 'Report', week: 'Week', month: 'Month', quarter: 'Quarter', yearK: 'Year', image: 'Image', csv: 'Table (Excel)', make: 'Create', share: 'Share', backup: 'Backup (JSON)', replace: 'Replace all', merge: 'Add to current', entries: 'Entries', longPress: 'If the buttons do nothing, long-press the image to save it.', made: 'Created', fileErr: 'Saving files is not available here – use Copy or open the installed app.',
      on: 'On', holiday: 'Holiday', today: 'Today'
    }
  };
  const LOCALE = { ru: 'ru-RU', de: 'de-DE', en: 'en-GB' };
  g.I18n = { T, LOCALE };
})(window);
