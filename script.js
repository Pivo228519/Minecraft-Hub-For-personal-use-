
(() => {
'use strict';




const MOTD_COLORS = [
  ['0','#000000'],['1','#0000AA'],['2','#00AA00'],['3','#00AAAA'],
  ['4','#AA0000'],['5','#AA00AA'],['6','#FFAA00'],['7','#AAAAAA'],
  ['8','#555555'],['9','#5555FF'],['a','#55FF55'],['b','#55FFFF'],
  ['c','#FF5555'],['d','#FF55FF'],['e','#FFFF55'],['f','#FFFFFF'],
  ['k','obf'],['l','bold'],['m','strike'],['n','under'],['o','italic'],['r','reset']
];

function motdColorHex(code) {
  const map = {0:'#000000',1:'#0000AA',2:'#00AA00',3:'#00AAAA',4:'#AA0000',5:'#AA00AA',6:'#FFAA00',7:'#AAAAAA',8:'#555555',9:'#5555FF',a:'#55FF55',b:'#55FFFF',c:'#FF5555',d:'#FF55FF',e:'#FFFF55',f:'#FFFFFF'};
  return map[code] || null;
}

function initMotdTool() {
  const ui = toolsUi;
  if (!ui.motdColors || !ui.motdLine1) return;
  let active = ui.motdLine1;
  [ui.motdLine1, ui.motdLine2].forEach((inp) => {
    if (!inp) return;
    inp.addEventListener('focus', () => { active = inp; });
    inp.addEventListener('input', renderMotdPreview);
  });
  ui.motdColors.textContent = '';
  MOTD_COLORS.forEach(([code, label]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'small-btn';
    btn.textContent = '&' + code;
    if (motdColorHex(code)) btn.style.color = motdColorHex(code);
    btn.addEventListener('click', () => {
      if (!active) active = ui.motdLine1;
      const start = active.selectionStart != null ? active.selectionStart : active.value.length;
      const end = active.selectionEnd != null ? active.selectionEnd : active.value.length;
      active.value = active.value.slice(0, start) + '&' + code + active.value.slice(end);
      const pos = start + 2;
      try { active.setSelectionRange(pos, pos); } catch (e) {}
      active.focus();
      renderMotdPreview();
      saveMotdDraft();
    });
    ui.motdColors.appendChild(btn);
  });
  if (ui.motdCopy) ui.motdCopy.addEventListener('click', () => {
    const text = (ui.motdLine1.value || '') + '\n' + (ui.motdLine2.value || '');
    try { navigator.clipboard.writeText(text); notify('MOTD скопирован'); } catch (e) { notify('Не удалось скопировать'); }
    haptic();
  });
  if (ui.motdReset) ui.motdReset.addEventListener('click', () => {
    ui.motdLine1.value = '';
    ui.motdLine2.value = '';
    try { removeStorage('mc_motd_draft'); } catch (e) {}
    renderMotdPreview();
    haptic();
  });
  loadMotdDraft();
  renderMotdPreview();
}

function loadMotdDraft() {
  try {
    const raw = readStorage('mc_motd_draft');
    if (!raw) return;
    const obj = JSON.parse(raw);
    if (obj && typeof obj === 'object') {
      if (toolsUi.motdLine1 && typeof obj.line1 === 'string') toolsUi.motdLine1.value = obj.line1;
      if (toolsUi.motdLine2 && typeof obj.line2 === 'string') toolsUi.motdLine2.value = obj.line2;
    }
  } catch (e) {}
}

function saveMotdDraft() {
  try { writeStorage('mc_motd_draft', JSON.stringify({ line1: toolsUi.motdLine1.value || '', line2: toolsUi.motdLine2.value || '' })); } catch (e) {}
}

function renderMotdPreview() {
  const ui = toolsUi;
  if (!ui.motdPreview) return;
  ui.motdPreview.textContent = '';
  const lines = [ui.motdLine1 && ui.motdLine1.value || '', ui.motdLine2 && ui.motdLine2.value || ''];
  lines.forEach((line, idx) => {
    if (idx > 0) ui.motdPreview.appendChild(document.createElement('br'));
    let color = '#FFFFFF';
    let bold = false, italic = false, under = false, strike = false, obf = false;
    const parts = line.split(/(&[0-9a-fk-or])/gi);
    parts.forEach((part) => {
      if (!part) return;
      if (/^&[0-9a-fk-or]$/i.test(part)) {
        const c = part[1].toLowerCase();
        if (motdColorHex(c)) color = motdColorHex(c);
        else if (c === 'l') bold = true;
        else if (c === 'o') italic = true;
        else if (c === 'n') under = true;
        else if (c === 'm') strike = true;
        else if (c === 'k') obf = true;
        else if (c === 'r') { color = '#FFFFFF'; bold = false; italic = false; under = false; strike = false; obf = false; }
        return;
      }
      const span = document.createElement('span');
      span.textContent = part;
      span.style.color = color;
      if (bold) span.style.fontWeight = 'bold';
      if (italic) span.style.fontStyle = 'italic';
      if (under) span.style.textDecoration = 'underline';
      if (strike) span.style.textDecoration = (span.style.textDecoration ? span.style.textDecoration + ' line-through' : 'line-through');
      if (obf) span.style.filter = 'blur(2px)';
      ui.motdPreview.appendChild(span);
    });
  });
  saveMotdDraft();
}

let serverIconImage = null;
function initServerIconTool() {
  const ui = toolsUi;
  if (!ui.serverIconFile || !ui.serverIconCanvas) return;
  ui.serverIconFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => { serverIconImage = img; drawServerIcon(); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
  if (ui.serverIconSmooth) ui.serverIconSmooth.addEventListener('change', drawServerIcon);
  if (ui.serverIconDownload) ui.serverIconDownload.addEventListener('click', () => {
    const canvas = ui.serverIconCanvas;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'server-icon.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    haptic();
    notify('Иконка скачана');
  });
  drawServerIcon();
}

function drawServerIcon() {
  const ui = toolsUi;
  const canvas = ui.serverIconCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, 64, 64);
  ctx.imageSmoothingEnabled = !!(ui.serverIconSmooth && ui.serverIconSmooth.checked);
  if (!serverIconImage) {
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, 64, 64);
    return;
  }
  const img = serverIconImage;
  const scale = Math.max(64 / img.width, 64 / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const x = (64 - w) / 2;
  const y = (64 - h) / 2;
  ctx.drawImage(img, x, y, w, h);
}

const SERVER_PROPS_RULES = {
  difficulty: { type: 'enum', values: ['peaceful','easy','normal','hard'] },
  gamemode: { type: 'enum', values: ['survival','creative','adventure','spectator'] },
  'max-players': { type: 'int', min: 1, max: 100000 },
  'server-port': { type: 'int', min: 1, max: 65535 },
  'online-mode': { type: 'bool' },
  pvp: { type: 'bool' },
  'view-distance': { type: 'int', min: 3, max: 32 },
  'simulation-distance': { type: 'int', min: 3, max: 32 },
  'enable-command-block': { type: 'bool' },
  'white-list': { type: 'bool' },
  'enforce-whitelist': { type: 'bool' },
  'allow-nether': { type: 'bool' },
  'spawn-protection': { type: 'int', min: 0, max: 1000 },
  'hardcore': { type: 'bool' },
  'enable-status': { type: 'bool' },
  'motd': { type: 'str', maxLen: 59 },
  'level-name': { type: 'str', minLen: 1 }
};

function initServerPropsTool() {
  const ui = toolsUi;
  if (!ui.serverPropsCheck) return;
  if (ui.serverPropsFile) ui.serverPropsFile.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { if (ui.serverPropsText) ui.serverPropsText.value = ev.target.result; };
    reader.readAsText(file);
  });
  ui.serverPropsCheck.addEventListener('click', checkServerProps);
}

function checkServerProps() {
  const ui = toolsUi;
  const out = ui.serverPropsOut;
  if (!out) return;
  out.textContent = '';
  const text = ui.serverPropsText && ui.serverPropsText.value || '';
  const lines = text.split(/\r?\n/);
  const issues = [];
  const seen = new Set();
  let parsedCount = 0;
  lines.forEach((raw) => {
    const line = raw.trim();
    if (!line || line.startsWith('#') || line.startsWith('!')) return;
    const eq = line.indexOf('=');
    if (eq < 0) { issues.push({ key: line, msg: 'строка без = (ключ=значение)' }); return; }
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    if (!key) { issues.push({ key: '?', msg: 'пустой ключ' }); return; }
    if (seen.has(key)) issues.push({ key, msg: 'дублирующийся ключ' });
    seen.add(key);
    parsedCount++;
    const rule = SERVER_PROPS_RULES[key];
    if (!rule) return;
    if (rule.type === 'bool') {
      if (val !== 'true' && val !== 'false') issues.push({ key, msg: 'ожидается true или false, получено: ' + val });
    } else if (rule.type === 'enum') {
      if (rule.values.indexOf(val) < 0) issues.push({ key, msg: 'допустимые значения: ' + rule.values.join(', ') + '; получено: ' + val });
    } else if (rule.type === 'int') {
      if (!/^-?\d+$/.test(val)) issues.push({ key, msg: 'ожидается целое число, получено: ' + val });
      else {
        const n = parseInt(val, 10);
        if (rule.min != null && n < rule.min) issues.push({ key, msg: 'минимум ' + rule.min + ', получено ' + n });
        if (rule.max != null && n > rule.max) issues.push({ key, msg: 'максимум ' + rule.max + ', получено ' + n });
      }
    } else if (rule.type === 'str') {
      if (rule.minLen && val.length < rule.minLen) issues.push({ key, msg: 'значение не должно быть пустым' });
      if (rule.maxLen && val.length > rule.maxLen) issues.push({ key, msg: 'длина не более ' + rule.maxLen + ', сейчас ' + val.length });
    }
  });
  if (issues.length === 0) {
    const ok = document.createElement('div');
    ok.textContent = 'Ошибок не найдено' + (parsedCount ? ' (' + parsedCount + ' параметров)' : '');
    ok.style.color = '#55FF55';
    out.appendChild(ok);
  } else {
    issues.forEach((it) => {
      const row = document.createElement('div');
      row.style.color = '#FF5555';
      row.textContent = it.key + ': ' + it.msg;
      out.appendChild(row);
    });
  }
  haptic();
}


// 3D-библиотека лежит в отдельном файле и грузится только когда нужна.
const SKIN_CDNS = [
    'skinview3d.js?v=' + ((document.querySelector('meta[name="app-version"]') || {}).content || '10.14'),
    'https://cdn.jsdelivr.net/npm/skinview3d@3.2.0/bundles/skinview3d.bundle.js',
    'https://unpkg.com/skinview3d@3.2.0/bundles/skinview3d.bundle.js'
];
const DEFAULT_SKIN = 'https://mc-heads.net/skin/Steve';
const FORUM_URL = 'https://minecraft-inside.ru/forum/';
const skinUrl = (nick) => 'https://mc-heads.net/skin/' + encodeURIComponent(nick);

const THEMES = ['classic', 'standard', 'dark', 'custom'];
const THEME_NAMES = { classic: 'как раньше', standard: 'стандартная', dark: 'тёмная', custom: 'своя' };
const CUSTOM_THEME_KEY = 'mc_custom_theme';
const THEME_KEY = 'mc_theme';
let themeUserChosen = false;
const BLUR_KEY = 'mc_blur';
const LANG_KEY = 'mc_lang';
let deferredInstallPrompt = null;
const LANGUAGES = [
  { code: 'ru', name: 'Русский' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'pt', name: 'Português' },
  { code: 'it', name: 'Italiano' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'uk', name: 'Українська' },
  { code: 'pl', name: 'Polski' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'sv', name: 'Svenska' },
  { code: 'no', name: 'Norsk' },
  { code: 'fi', name: 'Suomi' },
  { code: 'cs', name: 'Čeština' },
  { code: 'ro', name: 'Română' },
  { code: 'hu', name: 'Magyar' },
  { code: 'el', name: 'Ελληνικά' },
  { code: 'bg', name: 'Български' },
  { code: 'sr', name: 'Српски' },
  { code: 'hr', name: 'Hrvatski' },
  { code: 'sk', name: 'Slovenčina' },
  { code: 'sl', name: 'Slovenščina' },
  { code: 'lt', name: 'Lietuvių' },
  { code: 'lv', name: 'Latviešu' },
  { code: 'et', name: 'Eesti' },
  { code: 'da', name: 'Dansk' },
  { code: 'is', name: 'Íslenska' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'th', name: 'ไทย' },
  { code: 'id', name: 'Bahasa Indonesia' },
  { code: 'ms', name: 'Bahasa Melayu' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'ar', name: 'العربية' },
  { code: 'he', name: 'עברית' },
  { code: 'fa', name: 'فارسی' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'ur', name: 'اردو' }
];
const NICK_KEY = 'mc_nickname';
const HISTORY_KEY = 'mc_recent_players';
const HISTORY_MAX = 6;
const FAV_KEY = 'mc_favorites';
const GEAR_ORDER = ['none', 'cape', 'elytra'];
const GEAR_LABELS = {
    none: icon('cape') + 'Надеть плащ',
    cape: icon('wings') + 'Сменить на элитры',
    elytra: icon('ban') + 'Снять плащ'
};

const APP_VERSION = window.__appVersion || (document.querySelector('meta[name="app-version"]') || {}).content || '10.24';
const SEEN_KEY = 'mc_seen_version';
const CLOUD_KEYS = [NICK_KEY, HISTORY_KEY, THEME_KEY, BLUR_KEY, FAV_KEY];
const SKIN_CACHE_KEY = 'mc_skin_cache';
const PASSPORT_CACHE_KEY = 'mc_passport_cache';
const PASSPORT_CACHE_MAX = 10;
const CHANGELOG = [
    'v10.39: убраны тёмные полосы на карте, усилен объёмный рельеф, округлён масштаб.',
    'v10.38: карта мира перенесена на главный экран отдельной плиткой.',
    'v10.37: рельеф на карте мира (высоты и затенение склонов), полностью непрерывный зум.',
    'v10.36: плавный динамический зум карты (щипок, колесо, кнопки), иконки структур в стиле карт.',
    'v10.35: иконки структур на карте мира по сиду вместо точек, легенда структур.',
    'v10.34: исправлено: в инструментах осталась одна карта мира по сиду; карта предзагружается с запасом, меньше чёрных краёв; список языка открывается вверх.',
    'v10.33: исправлено: в мастерской скин вращается вокруг вертикальной оси (кнопка «Крутить модель»); блок «Скин по описанию» — одна кнопка «Действие» с выезжающим меню; улучшены промпты ИИ-скинов.',
    'v10.32: исправлено: выбор цвета в настройках (фон и акцент) теперь в собственном стеклянном окне вместо системного; кнопки в шторке «Аватарка» и других шторках больше не перекрываются и фон плотный.',
    'v10.31: исправлено: цвет текста кнопок читается во всех темах (включая no-blur); панели «Что нового» и настроек сделаны плотнее; акцент в настройках синхронизирован с применённым; язык — стеклянный выпадающий список.',
    'v10.30: исправлено: страницу нельзя сдвинуть вбок на Android WebView — добавлены overflow-x: clip для html/body, ограничены широкие и фиксированные слои.',
    'v10.29: исправлено: кнопка настроек снова в левом верхнем углу и открывает настройки (исключена из общего блока liquid glass, сохранены position/radius/overflow); экран загрузки центрируется через абсолютный блок, логотип ограничен до 220px.',
    'v10.28: исправлено: в Android WebView убраны артефакты вложенного размытия — blur оставлен только у верхних слоёв (.app-container, .sheet-backdrop, .passport-sheet, .toast), кнопки, поля и карточки внутри них используют полупрозрачный градиент, рамку и внутреннюю подсветку без blur; режим no-blur сохранён.',
    'v10.27: изменено: визуальный редизайн в стиле liquid glass — стеклянные панели, кнопки, поля и оверлеи, плавные анимации, поддержка тем и режима без размытия.',
    'v10.26: изменено: карточка «Статус сервера» убрана с главного экрана (остались «Мои серверы» и «Инструменты»); исправлен резкий перепад цветов фона.',
    'v10.25: добавлено: карта сида мира — приблизительные биомы, 2D/3D, зум и перетаскивание, поиск биома.',
    'v10.24: добавлено: инструменты для владельцев серверов — генератор MOTD, иконка 64×64, проверка server.properties.',
    'v10.23: изменено: «Мои серверы» вынесены на главный экран, раздел «История просмотров» полностью удалён.',
    'v10.22: добавлено: раздел «Сборки модов» — создание сборки, добавление модов из Modrinth, экспорт .mrpack, копирование списка.',
    'v10.21: добавлено: ИИ-перекраска текущего скина в мастерской (генерация по описанию с учётом исходного скина, откат через Undo).',
    'v10.20: улучшено: в Мастерской добавлен инструмент «Выделить», копирование/вставка/вырезание выделения, импорт PNG с подтверждением, экспорт и 3D-превью.',
    'v10.19: добавлено: «Мои серверы» — мониторинг сохранённых серверов (до 10), проверка всех сразу, история онлайна со sparkline, уведомления при появлении онлайна, автообновление.',
    'v10.18.2: добавлено: на главном экране карточка «Статус сервера» (проверка без захода в «Инструменты») и заметная кнопка перехода в панель «Инструменты».',
    'v10.18.1: улучшено: в «Статусе сервера» при онлайн-сервере показывается заметный счётчик «Сейчас играют: N из M всего» с реальным числом игроков; список ников онлайн под счётчиком.',
    'v10.18: добавлено: «Мои скины» в Мастерской (сохранение текущего скина в localStorage, до 12 слотов с миниатюрой, загрузка и удаление), недавние цвета (до 10) и ввод HEX; инструмент «Статус сервера» (api.mcsrvstat.us, онлайн/оффлайн, иконка, MOTD, версия, игроки, пинг).',
    'v10.17: добавлено: жесты в Мастерской — пинч-зум, поворот двумя пальцами, панорамирование; вращение одним пальцем при инструменте «Крутить модель»; колесо мыши — зум; кнопки зум +/- и сброс камеры; подсказка по жестам.',
    'v10.16: добавлено: поделиться скином/модом/аддоном (navigator.share с фолбэком копирования ссылки), открытие по ссылке ?skin/?mod/?addon; история просмотров (до 50, шторка); свои темы (цвет фона и акцента, mc_custom_theme); фильтр модов по загрузчику и версии с сохранением (mc_mod_profile).',
    'v10.15: добавлено: раздел «Избранное» — звёздочка на карточках скинов, модов и аддонов, шторка с фильтром по типу, хранение в localStorage (mc_favorites, до 100 элементов), счётчик на кнопке.',
    'v10.14: исправлено: проверка ника работает (playerdb.co добавлен в CSP connect-src); невалидный ник в мастерской больше не даёт CORS-ошибку и не рисует коричневый черновик; язык по умолчанию русский; фон .bg-blobs привязан ко всей странице; версия поднята до 10.14.',
    'v10.13: улучшено: «Скин по описанию» переводит описание на английский (translateSkinPrompt: цвета, броня/одежда, существа, предметы) и подставляет английские слова в начало промпта, поэтому нейросеть рисует то, что просят; русский запрос сохраняется целиком.',
    'v10.12: улучшено: «Скин по описанию» теперь учитывает все слова запроса (русский запрос сохраняется целиком, английские ключевые слова добавляются), сэмплинг идёт напрямую в родном разрешении граней (8×8, 8×12, 4×12) вместо сжатия в 16×32, цвета усилены по контрасту/насыщенности и сокращены по оттенкам — скин чётче; лимит сервиса картинок — одна картинка в 45 секунд.',
    'v10.11: улучшено: «Скин по описанию» в «Мастерской» теперь аккуратнее — фон картинки определяется и убирается, фигура обрезается по контуру, пропорции головы/торса/рук/ног приведены к Minecraft (8/12/12), все 6 сторон каждой части заполнены; промпт просит полную фигуру на однотонном фоне.',
    'v10.10: исправлено: в «Мастерской» старый коричневый черновик (mc_workshop_draft, записанный фолбэком #8b5a2b) больше не восстанавливается поверх загруженного скина — такие черновики отбрасываются и удаляются; автосохранение больше не срабатывает при загрузке скина, только после реальных правок; при восстановлении черновика 3D-вид синхронизируется с 2D; шторки в режиме «без размытия» сделаны плотнее (classic ~rgba(28,38,58,.94), тёмная тема ~.92), чтобы фон не просвечивал.',
    'v10.09: исправлено: в шторках «Аватарка» и «Мастерская» 3D-скин снова рендерится с реальной текстурой (CSP img-src не разрешал blob:-URL, из-за чего мастерская показывала коричневый силуэт); кнопки в мастерской больше не перекрываются на 360px (полная ширина, вертикальный стек); шторки сделаны менее прозрачными в теме «как раньше» (glass-strong 0.52 → 0.85).',
    'v10.07: добавлена отдельная тема «как раньше» (прежний вид хаба v9.37: неоновые голубые акценты, сине-фиолетовый фон с бликами и снежинками, стеклянные карточки) — теперь тема по умолчанию; текущая светлая тема оставлена как «стандартная», тёмная (зелёные акценты) — третьим вариантом. Одноразовая миграция: у кого была сохранена «стандартная» тема прежних версий, при первом запуске включается «как раньше».',
    'v10.06: стандартная тема снова всегда тёмная (как в 10.03), автоподбор по теме Telegram и автопереключение по themeChanged отключены; тема меняется только кнопкой в настройках и сохраняется. Остальные улучшения 10.05 сохранены.',
    'v10.05: полировка дизайна и деталей Telegram: светлая тема приведена к единой системе переменных (шторки, карточки, кнопки, поля, тост) с читаемым контрастом в обеих темах; подписка на themeChanged/viewportChanged, корректный expand, вибрация при открытии/закрытии шторок и на backdrop, плавные анимации; улучшены отступы и состояния нажатия, главный экран и «Инструменты» на 360px без горизонтального скролла.',
    'v10.04: исправлен контраст: «Настройки» и тост теперь читаемы в обеих темах; отключено переопределение цветов темы параметрами Telegram, вызывавшее белый текст на белом; тема по умолчанию подбирается по Telegram (тёмная/светлая).',
    'v10.03: улучшения для Telegram: кнопка «Назад» закрывает все шторки (включая Настройки), лёгкая вибрация при нажатиях, безопасные зоны; в «Инструментах» у каждого результата появилась кнопка «Копировать»; карта мира больше не перехватывает вертикальный свайп страницы; подтянут дизайн и скорость загрузки.',
    'v10.02: исправлено: на телефоне в Telegram снова работает вертикальная прокрутка (убран overflow-x: hidden с html, мешавший тач-скроллу).',
    'v10.01: исправлено: страница больше не блокируется всплывающим окном «Что нового» при открытии, прокрутка и кнопки работают сразу.',
    'v10.0: большая переделка: новый взрослый дизайн, тёмная тема по умолчанию, выборы заменены на свои окна, «Инструменты» пересобраны из полезных калькуляторов, исправлены аддоны Bedrock.',
    'v9.37: добавлена кнопка «Обводка пикселей» в Мастерской (по умолчанию выключена, запоминается), улучшено создание скина по описанию, звук утки заменён на реальный клип.',
    'v9.36: иконка настроек заменена на шестерёнку, сглажены цветовые переходы фона.',
    'v9.35: удалена ссылка «Перейти к содержимому» (#appContainer), из-за которой приложение в Telegram съезжало.',
    'v9.34: исправлены CSP для Google Translate, перенос сайта на GitHub Pages, упрощён viewport и центрирование для Telegram.',
    'v9.33: добавлены таблицы еды и зелий, конвертер опыта/уровней, калькуляторы торговли жителей, спавна мобов, брони, рейда, добычи.',
    'v9.33: добавлены новые калькуляторы — цена сделки с жителем, репутация жителя, спавн мобов по свету, защита брони и Protection, волны рейда, опыт жителя до мастера, время добычи блока.',
    'v9.33: объединены новые калькуляторы «Инструментов» (печь, зелья, падение, еда, маяк, проводник, прочность, портал, элитры, день/ночь, зачарование, чанк, мобы) с настоящей картой мира по сиду (биомы и структуры Java 1.21), звуком «кря» у скина и починенной гифкой загрузки.',
    'Карта мира по сиду теперь настоящая: цветные биомы и все структуры Java Edition 1.21 (деревни, храмы, крепости, древние города, испытательные камеры, руины портала и другие). Карта строится в браузере: сначала быстро, потом уточняется. Её можно двигать и приближать, переключать 2D/3D, а в списке «Структуры» — отключать ненужные. Масштаб выбирается в окне в стиле приложения. Нажатие на карту показывает биом, координаты и кнопку «Копировать».',
    'Скин в главном меню отвечает на нажатие: короткое «кря», как у утки, и модель на миг чуть сжимается.',
    'Экран загрузки снова в порядке: гифка с кубиком Minecraft Hub починена (после сжатия цвета сломались) и снова крутится при входе.',
    'Инструменты расширены: печь/топливо/опыт плавки, зельеварение, урон от падения, еда и бег, маяк, проводник, прочность и Unbreaking, портал в Незер, элитры и фейерверк, день и ночь, зачарование (уровень и лазурит), чанк и регион (включая слайм-чанки Java/Bedrock), мобы и опыт.',
    'Карта по сиду исправлена: убраны выдуманные деревни, данжи и адские крепости. Теперь на ней только точное из Java Edition — слайм-чанки и кольца крепостей (128 точек; реальная крепость стоит не дальше 112 блоков от точки кольца). Под картой честно написано, что точное, а что примерное.',
    'Новое: в «Мастерской» кнопка «Скин по описанию» — пишешь словами, нейросеть рисует картинку, а приложение собирает из неё готовый скин 64×64.',
    'Новое: раздел «Инструменты» — карта по сиду (слайм-чанки и кольца крепостей) и калькуляторы опыта, координат Незера, расстояния и площади.',
    'Приложение стало быстрее: словарь поиска скинов теперь грузится только в разделе «Скины», а картинка загрузки стала легче вдвое.',
    'Поиск скинов умнее: понимает разные окончания слов («учителя», «педагога») и, если список почти пустой, сам пробует запасной вариант без лишнего слова.',
    '«Мастерская» теперь сама сохраняет рисунок: если случайно закрыть приложение, работа восстановится при следующем открытии.',
    'Поиск скинов стал строже: убраны ложные совпадения (слово ищется целиком, а не кусочком чужого слова), длинные переводы из словаря сокращены до главных слов, чтобы каталог их находил, а пустая страница выдачи сама подгружает следующую.',
    'Поиск скинов исправлен: раньше каталог показывал просто популярные скины, теперь — только совпадения по запросу (например, по слову «кот» больше не будет чужих скинов).',
    'В режиме для слабых устройств прозрачность стекол вернулась: окна снова полупрозрачные, тяжёлое размытие при этом выключено, как и раньше.',
    'Новое: недавние запросы в поиске скинов. Искал «учитель» — он останется под поиском одной кнопкой, лишнее убирается крестиком.',
    'Большой словарь умного поиска (~1700 готовых фраз): животные, профессии, породы собак и кошек, аниме, супергерои, мифология, народы мира, одежда, динозавры, змеи, насекомые и ещё много тем — теперь поиск понимает почти любое описание скина своими словами.',
    'Умный поиск скинов: напиши своими словами, например «учитель» или «скин накачанного мужика», и приложение найдёт похожие скины в каталоге.',
    'В «Bedrock» исправлена кнопка скачивания: если в релизе нет файла .mcaddon, кнопка «Скачать» теперь неактивна и приглушена, а не выглядит рабочей.',
    'В «Мастерской» двумя пальцами можно не только приближать и отдалять вид щипком, но и вращать 3D-скин: поверните два пальца вокруг центра — модель повернётся следом. Камера при приближении двигается выше и ниже до головы и ног.',
    'При входе теперь экран загрузки с каменным кубиком Minecraft Hub: пока грузится приложение и текстуры, кубик прыгает на месте.',
    'Описание аддона в «Bedrock» можно перевести на русский, как у модов.',
    'Кнопка «Включить ходьбу» в тёмной теме оформлена чисто, без белой обводки.',
    'Эмодзи из описаний аддонов больше не вырезаются.',
    '«Bedrock» работает без GitHub: список берётся из кэша или из готового набора аддонов.',
    'В карточке аддона есть окно «Подробнее»: описание с GitHub, файл и кнопка скачивания.',
    'Шапка Telegram меняет цвет вместе с темой приложения.',
    'Приложение запускается быстрее: 3D-библиотека теперь в отдельном файле skinview3d.js.',
    'Кнопка «Скачать» в «Bedrock» больше не дёргает карточку при нажатии.',
    'Тёмная тема: панели и кнопки стали плотными, текст и кнопки видно чётко.',
    'В карточках «Bedrock» заранее видно имя файла и его вес.',
    'Новый раздел «Bedrock»: поиск аддонов на GitHub, карточки и кнопка «Скачать» с файлом .mcaddon из релиза.',
    'Старые снежинки на фоне вернулись.',
    'Все эмодзи в оформлении заменены на нарисованные иконки.',
    'Фильтры в «Модах» открываются закруглённым окном поверх списка и выглядят как остальные кнопки.',
    'Фильтры в «Модах» теперь как в приложении: нажал — список плавно выезжает вниз.',
    'Скачивание скинов починили: если Telegram не принял файл, он сохраняется другим способом.',
    'В фотостудии новая кнопка «Скачать развёртку скина» — готовый PNG 64×64.',
    'Все файлы скачиваются через встроенные загрузки Telegram. В «Скинах» кнопка сохранения даёт готовую развёртку PNG.',
    'Скачивание модов идёт через загрузки Telegram, без перехода в браузер.',
    'Раздел «Моды»: поиск по Modrinth, кнопки CurseForge и Minecraft Inside, фильтры и скачивание .jar. Описание мода можно перевести на русский.',
    'В Telegram новая версия открывается сама.',
    'Кнопка «Моды» одна на всю ширину, «Сменить» рядом с ней.',
    'Кнопка размытия отключает размытие на слабых телефонах.',
    'Тёмная тема почти чёрная: фон, панели и окна без цветных огней.',
];

const $ = (id) => document.getElementById(id);
function icon(name) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"></use></svg>'; }

let tg = null;
let inTelegram = false;
let viewer = null;
let viewerLoading = null;
let walking = false;
let gear = 'none';
let requestId = 0;
let themeIndex = 0;
let toastTimer = 0;
let capeCache = '';
let capeTexture = '';
let loginVisible = true;
let currentPassport = null;
let passportNick = '';
let passportTrigger = null;
const passportCache = new Map();
let avatarViewer = null;
const viewerSizes = new WeakMap();
function setViewerSizeIfChanged(instance, width, height) {
    if (!instance || width <= 0 || height <= 0) return;
    const prev = viewerSizes.get(instance);
    if (prev && prev[0] === width && prev[1] === height) return;
    viewerSizes.set(instance, [width, height]);
    if (typeof instance.setSize === 'function') instance.setSize(width, height);
    else {
        instance.width = width;
        instance.height = height;
    }
}
function pauseViewerIfHidden(instance) {
    if (!instance || !('renderPaused' in instance)) return;
    try { instance.renderPaused = true; } catch (e) {  }
}
function resumeViewerIfVisible(instance) {
    if (!instance || !('renderPaused' in instance)) return;
    try { instance.renderPaused = document.hidden; } catch (e) {  }
}
let avatarMode = 'full';
let avatarTexture = '';
let avatarTrigger = null;
let nickCheckId = 0;

const toolsUi = {
    btn: null, overlay: null, close: null,
    seed: null, seedRandom: null, seedScale: null, seedMap: null, seedOut: null,
    mapStatus: null, mapInfo: null, mapInfoTitle: null, mapInfoSub: null, mapInfoCoords: null,
    mapInfoCopy: null, mapInfoClose: null, map2d: null, map3d: null,
    xpFrom: null, xpTo: null, xpOut: null,
    coordX: null, coordZ: null, coordOut: null,
    distX1: null, distZ1: null, distX2: null, distZ2: null, distOut: null,
    areaW: null, areaL: null, areaH: null, areaOut: null,
    serverAddMine: null
};
const homeUi = {
    toolsBtn: null, myServersBtn: null, myServersMainBtn: null
};
const myServersUi = {
    overlay: null, close: null, addr: null, add: null, refresh: null, checkNow: null,
    notify: null, autoMin: null, list: null
};
let myServers = [];
let serverHistory = {};
let myServersAutoTimer = null;
let myServersPrevOnline = {};
const modsUi = {
    btn: $('modsBtn'), overlay: $('modsOverlay'), close: $('modsClose'),
    query: $('modsQuery'), searchBtn: $('modsSearchBtn'),
    category: $('modsCategory'), loader: $('modsLoader'), version: $('modsVersion'), sort: $('modsSort'),
    srcModrinth: $('modsSrcModrinth'), srcCurse: $('modsSrcCurse'), srcInside: $('modsSrcInside'),
    list: $('modsList'),     more: $('modsMore'), status: $('modsStatus'), reset: $('modsResetBtn'),
    error: $('modsError'), errorTitle: $('modsErrorTitle'), errorText: $('modsErrorText'), retry: $('modsRetry'),
    detailOverlay: $('modDetailOverlay'), detailClose: $('modDetailClose'), detailRetry: $('modDetailRetry'),
    detailTitle: $('modDetailTitle'), detailAuthor: $('modDetailAuthor'), detailIcon: $('modDetailIcon'),
    detailStatus: $('modDetailStatus'), detailShort: $('modDetailShort'), detailDownload: $('modDetailDownload'),
    detailPage: $('modDetailPage'), detailMeta: $('modDetailMeta'), detailTags: $('modDetailTags'),
    detailShare: $('modShareBtn'),
    detailBody: $('modDetailBody'), detailTranslate: $('modDetailTranslate'),
    detailError: $('modDetailError'), detailErrorTitle: $('modDetailErrorTitle'), detailErrorText: $('modDetailErrorText')
};
const MOD_DETAIL = { hit: null, full: null, translated: null, showRu: false, trigger: null };
const MODS = { source: 'modrinth', query: '', offset: 0, total: 0, loading: false, fetched: false, seen: new Set() };
let modsTrigger = null;
const mpUi = {
    overlay: $('modpacksOverlay'), close: $('modpacksClose'),
    packsList: $('mpPacksList'), packName: $('mpPackName'), mcVersion: $('mpMcVersion'), loader: $('mpLoader'), createBtn: $('mpCreateBtn'),
    listView: $('mpListView'), detailView: $('mpDetailView'), backBtn: $('mpBackBtn'), detailTitle: $('mpDetailTitle'), detailSub: $('mpDetailSub'),
    searchQuery: $('mpSearchQuery'), searchBtn: $('mpSearchBtn'), searchResults: $('mpSearchResults'),
    modsList: $('mpModsList'), modCount: $('mpModCount'), exportBtn: $('mpExportBtn'), copyBtn: $('mpCopyBtn'), deleteBtn: $('mpDeleteBtn'), status: $('mpStatus')
};
let mpPacks = [];
let mpActiveId = null;
function mpLoad() {
    try { mpPacks = JSON.parse(localStorage.getItem('mc_modpacks') || '[]'); } catch (e) { mpPacks = []; }
    try { mpActiveId = localStorage.getItem('mc_modpack_active') || null; } catch (e) { mpActiveId = null; }
}
function mpSave() {
    try { localStorage.setItem('mc_modpacks', JSON.stringify(mpPacks)); } catch (e) {}
    try { if (mpActiveId) localStorage.setItem('mc_modpack_active', mpActiveId); else localStorage.removeItem('mc_modpack_active'); } catch (e) {}
}
function mpActive() { return mpPacks.find(p => p.id === mpActiveId) || null; }
function mpSetStatus(text) { if (mpUi.status) mpUi.status.textContent = text || ''; }
function openModpacks() { mpLoad(); if (mpUi.overlay) mpUi.overlay.hidden = false; mpShowList(); }
function closeModpacks() { if (mpUi.overlay) mpUi.overlay.hidden = true; }
function mpShowList() { if (mpUi.listView) mpUi.listView.hidden = false; if (mpUi.detailView) mpUi.detailView.hidden = true; mpRenderPacks(); }
function mpRenderPacks() {
    const el = mpUi.packsList; if (!el) return;
    el.innerHTML = '';
    if (!mpPacks.length) { el.innerHTML = '<div class="gallery-error-text">Сборок пока нет. Создай первую выше.</div>'; return; }
    mpPacks.forEach(p => {
        const btn = document.createElement('button');
        btn.className = 'small-btn wide';
        btn.style.textAlign = 'left';
        btn.textContent = p.name + ' — ' + p.mcVersion + ' / ' + p.loader + ' (' + (p.mods||[]).length + ' модов)';
        btn.addEventListener('click', () => mpSelectPack(p.id));
        el.appendChild(btn);
    });
}
function mpSelectPack(id) {
    mpActiveId = id; mpSave();
    const p = mpActive(); if (!p) return;
    if (mpUi.listView) mpUi.listView.hidden = true;
    if (mpUi.detailView) mpUi.detailView.hidden = false;
    if (mpUi.detailTitle) mpUi.detailTitle.textContent = p.name;
    if (mpUi.detailSub) mpUi.detailSub.textContent = p.mcVersion + ' / ' + p.loader;
    mpRenderMods();
    if (mpUi.searchResults) mpUi.searchResults.innerHTML = '';
    mpSetStatus('');
}
function mpCreatePack() {
    const name = (mpUi.packName && mpUi.packName.value.trim()) || '';
    if (!name) { mpSetStatus('Введи название сборки'); return; }
    if (mpPacks.length >= 5) { mpSetStatus('Максимум 5 сборок. Удали одну.'); return; }
    const p = { id: 'mp_' + Date.now(), name: name, mcVersion: mpUi.mcVersion.value, loader: mpUi.loader.value, mods: [], created: Date.now() };
    mpPacks.push(p); mpActiveId = p.id; mpSave();
    if (mpUi.packName) mpUi.packName.value = '';
    mpSelectPack(p.id);
}
function mpRenderMods() {
    const p = mpActive(); if (!p) return;
    const el = mpUi.modsList; if (!el) return;
    el.innerHTML = '';
    (p.mods||[]).forEach((m, idx) => {
        const div = document.createElement('div');
        div.className = 'mod-card';
        const t = document.createElement('div'); t.className = 'mod-card-title'; t.textContent = m.title; div.appendChild(t);
        const meta = document.createElement('div'); meta.className = 'mod-card-meta'; meta.textContent = m.versionNumber + ' · ' + (m.fileSize ? Math.round(m.fileSize/1024) + ' КБ' : ''); div.appendChild(meta);
        const rm = document.createElement('button'); rm.className = 'small-btn'; rm.textContent = 'Удалить';
        rm.addEventListener('click', () => { p.mods.splice(idx,1); mpSave(); mpRenderMods(); });
        div.appendChild(rm);
        el.appendChild(div);
    });
    if (mpUi.modCount) mpUi.modCount.textContent = (p.mods||[]).length;
}
async function mpSearchMods() {
    const q = mpUi.searchQuery ? mpUi.searchQuery.value.trim() : '';
    const p = mpActive(); if (!p) return;
    if (!q) { mpSetStatus('Введи запрос'); return; }
    mpSetStatus('Ищем моды…');
    try {
        const facets = JSON.stringify([['project_type:mod'], ['versions:' + p.mcVersion], ['categories:' + p.loader]]);
        const url = 'https://api.modrinth.com/v2/search?query=' + encodeURIComponent(q) + '&facets=' + encodeURIComponent(facets) + '&limit=20';
        const res = await fetch(url, { headers: { 'User-Agent': 'MinecraftHub/' + APP_VERSION } });
        const data = await res.json();
        const hits = (data && data.hits) || [];
        const el = mpUi.searchResults; if (!el) return;
        el.innerHTML = '';
        if (!hits.length) { mpSetStatus('Ничего не найдено'); return; }
        hits.forEach(h => {
            const div = document.createElement('div');
            div.className = 'mod-card';
            const t = document.createElement('div'); t.className = 'mod-card-title'; t.textContent = h.title || h.slug; div.appendChild(t);
            const meta = document.createElement('div'); meta.className = 'mod-card-meta'; meta.textContent = h.description || ''; div.appendChild(meta);
            const btn = document.createElement('button'); btn.className = 'small-btn'; btn.textContent = 'Добавить';
            btn.addEventListener('click', () => mpAddMod(h, p));
            div.appendChild(btn);
            el.appendChild(div);
        });
        mpSetStatus('');
    } catch (e) { mpSetStatus('Нет связи с Modrinth'); }
}
async function mpAddMod(hit, pack) {
    mpSetStatus('Добавляем…');
    try {
        const url = 'https://api.modrinth.com/v2/project/' + encodeURIComponent(hit.project_id || hit.slug) + '/version?game_versions=' + encodeURIComponent(JSON.stringify([pack.mcVersion])) + '&loaders=' + encodeURIComponent(JSON.stringify([pack.loader]));
        const res = await fetch(url, { headers: { 'User-Agent': 'MinecraftHub/' + APP_VERSION } });
        const versions = await res.json();
        if (!Array.isArray(versions) || !versions.length) { mpSetStatus('Нет подходящей версии'); return; }
        const v = versions[0];
        const file = (v.files && (v.files.find(f => f.primary) || v.files[0])) || null;
        if (!file) { mpSetStatus('Нет файла'); return; }
        if (pack.mods.some(m => m.projectId === (hit.project_id || hit.slug))) { mpSetStatus('Уже в сборке'); return; }
        pack.mods.push({
            projectId: hit.project_id || hit.slug,
            slug: hit.slug,
            title: hit.title || hit.slug,
            icon: hit.icon_url,
            versionId: v.id,
            versionNumber: v.version_number,
            fileName: file.filename,
            url: file.url,
            sha1: file.hashes && file.hashes.sha1,
            sha512: file.hashes && file.hashes.sha512,
            fileSize: file.size
        });
        mpSave(); mpRenderMods(); mpSetStatus('Добавлено: ' + (hit.title || hit.slug));
    } catch (e) { mpSetStatus('Не удалось добавить'); }
}
function mpDeletePack() {
    const p = mpActive(); if (!p) return;
    if (!window.confirm('Удалить сборку «' + p.name + '»?')) return;
    mpPacks = mpPacks.filter(x => x.id !== p.id);
    mpActiveId = mpPacks.length ? mpPacks[0].id : null;
    mpSave();
    if (mpActiveId) mpSelectPack(mpActiveId); else mpShowList();
}
function mpCopyList() {
    const p = mpActive(); if (!p) return;
    const text = (p.mods||[]).map(m => m.title + ' — ' + m.versionNumber + ' — https://modrinth.com/mod/' + (m.slug||'')).join('\n');
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => mpSetStatus('Скопировано')).catch(() => mpSetStatus('Не удалось скопировать'));
    else mpSetStatus('Буфер недоступен');
}
function mpCrc32(data) {
    let crc = 0xFFFFFFFF;
    const table = (function(){ const t=[]; for(let i=0;i<256;i++){ let c=i; for(let k=0;k<8;k++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); t[i]=c>>>0; } return t; })();
    for (let i=0;i<data.length;i++) crc = table[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
}
function createZip(entries) {
    const encoder = new TextEncoder();
    const records = [];
    let offset = 0;
    for (const entry of entries) {
        const nameBytes = encoder.encode(entry.name);
        const data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
        const crc = mpCrc32(data);
        const localHeader = new Uint8Array(30 + nameBytes.length);
        const dv = new DataView(localHeader.buffer);
        dv.setUint32(0, 0x04034b50, true);
        dv.setUint16(4, 20, true);
        dv.setUint16(6, 0, true);
        dv.setUint16(8, 0, true);
        dv.setUint16(10, 0, true);
        dv.setUint16(12, 0, true);
        dv.setUint32(14, crc, true);
        dv.setUint32(18, data.length, true);
        dv.setUint32(22, data.length, true);
        dv.setUint16(26, nameBytes.length, true);
        dv.setUint16(28, 0, true);
        localHeader.set(nameBytes, 30);
        records.push({ nameBytes: nameBytes, data: data, crc: crc, offset: offset, localHeader: localHeader });
        offset += localHeader.length + data.length;
    }
    const centralChunks = [];
    let centralSize = 0;
    for (const rec of records) {
        const cd = new Uint8Array(46 + rec.nameBytes.length);
        const dv = new DataView(cd.buffer);
        dv.setUint32(0, 0x02014b50, true);
        dv.setUint16(4, 20, true);
        dv.setUint16(6, 20, true);
        dv.setUint16(8, 0, true);
        dv.setUint16(10, 0, true);
        dv.setUint16(12, 0, true);
        dv.setUint16(14, 0, true);
        dv.setUint32(16, rec.crc, true);
        dv.setUint32(20, rec.data.length, true);
        dv.setUint32(24, rec.data.length, true);
        dv.setUint16(28, rec.nameBytes.length, true);
        dv.setUint16(30, 0, true);
        dv.setUint16(32, 0, true);
        dv.setUint16(34, 0, true);
        dv.setUint16(36, 0, true);
        dv.setUint32(38, 0, true);
        dv.setUint32(42, rec.offset, true);
        cd.set(rec.nameBytes, 46);
        centralChunks.push(cd);
        centralSize += cd.length;
    }
    const centralOffset = offset;
    const eocd = new Uint8Array(22);
    const dv2 = new DataView(eocd.buffer);
    dv2.setUint32(0, 0x06054b50, true);
    dv2.setUint16(4, 0, true);
    dv2.setUint16(6, 0, true);
    dv2.setUint16(8, records.length, true);
    dv2.setUint16(10, records.length, true);
    dv2.setUint32(12, centralSize, true);
    dv2.setUint32(16, centralOffset, true);
    dv2.setUint16(20, 0, true);
    const total = centralOffset + centralSize + 22;
    const out = new Uint8Array(total);
    let pos = 0;
    for (const rec of records) { out.set(rec.localHeader, pos); pos += rec.localHeader.length; out.set(rec.data, pos); pos += rec.data.length; }
    for (const cd of centralChunks) { out.set(cd, pos); pos += cd.length; }
    out.set(eocd, pos);
    return out;
}
async function mpExport() {
    const p = mpActive(); if (!p) return;
    if (!p.mods || !p.mods.length) { mpSetStatus('Добавь хотя бы один мод'); return; }
    mpSetStatus('Собираем .mrpack…');
    const loaderDepKey = p.loader === 'fabric' ? 'fabric-loader' : (p.loader === 'quilt' ? 'quilt-loader' : p.loader);
    const loaderVersion = 'latest';
    const index = {
        formatVersion: 1,
        game: 'minecraft',
        versionId: p.mcVersion + '-' + p.loader,
        name: p.name,
        summary: '',
        dependencies: { minecraft: p.mcVersion },
        files: (p.mods||[]).map(m => ({
            path: 'mods/' + m.fileName,
            hashes: { sha1: m.sha1, sha512: m.sha512 },
            env: { client: 'required', server: 'required' },
            downloads: [m.url],
            fileSize: m.fileSize || 0
        }))
    };
    index.dependencies[loaderDepKey] = loaderVersion;
    const indexBytes = new TextEncoder().encode(JSON.stringify(index, null, 2));
    const zipBytes = createZip([{ name: 'modrinth.index.json', data: indexBytes }]);
    const blob = new Blob([zipBytes], { type: 'application/zip' });
    const safe = (p.name || 'modpack').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'modpack';
    const fileName = safe + '.mrpack';
    const objUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objUrl; link.download = fileName;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
    mpSetStatus('Скачано: ' + fileName);
}

const bedrockUi = {
    btn: $('bedrockBtn'), overlay: $('bedrockOverlay'), close: $('bedrockClose'),
    query: $('bedrockQuery'), searchBtn: $('bedrockSearchBtn'), sort: $('bedrockSort'),
    list: $('bedrockList'), more: $('bedrockMore'), status: $('bedrockStatus'),
    error: $('bedrockError'), errorTitle: $('bedrockErrorTitle'), errorText: $('bedrockErrorText'), retry: $('bedrockRetry')
};
const bedrockDetailUi = {
    overlay: $('bedrockDetailOverlay'), close: $('bedrockDetailClose'), retry: $('bedrockDetailRetry'),
    title: $('bedrockDetailTitle'), author: $('bedrockDetailAuthor'), icon: $('bedrockDetailIcon'),
    meta: $('bedrockDetailMeta'), tags: $('bedrockDetailTags'), file: $('bedrockDetailFile'),
    body: $('bedrockDetailBody'), download: $('bedrockDetailDownload'),     page: $('bedrockDetailPage'),
    share: $('bedrockShareBtn'),
    translate: $('bedrockDetailTranslate'), error: $('bedrockDetailError')
};
const BEDROCK_DETAIL = { repo: null, trigger: null, text: '', translated: '', showRu: false };
const GITHUB_API = 'https://api.github.com';
const BEDROCK_PAGE = 20;
const BEDROCK = { page: 1, total: 0, loading: false, fetched: false, seen: new Set() };
let bedrockTrigger = null;
const BEDROCK_FILES = new Map();
const BEDROCK_FILES_KEY = 'mc_bedrock_files';
// Файл релиза почти не меняется, поэтому кэш держим сутки и тратим меньше запросов.
const BEDROCK_FILE_TTL = 24 * 60 * 60 * 1000;
const BEDROCK_SEARCH_KEY = 'mc_bedrock_search';
const BEDROCK_SEARCH_TTL = 60 * 60 * 1000;
const BEDROCK_FALLBACK = [
    { full_name: 'SIsilicon/WorldEdit-BE', name: 'WorldEdit-BE', description: 'A Minecraft Bedrock addon port of the famous WorldEdit mod for Minecraft: Java Edition.', stargazers_count: 436, pushed_at: '2026-12-07T18:28:19Z', html_url: 'https://github.com/SIsilicon/WorldEdit-BE', topics: ['minecraft', 'minecraft-addon', 'minecraft-bedrock-addon'], owner: { login: 'SIsilicon', avatar_url: 'https://avatars.githubusercontent.com/u/34734122?v=4' } },
    { full_name: 'ForestOfLight/Canopy', name: 'Canopy', description: 'An addon for Minecraft Bedrock that adds technical informatics, new features, and QoL options.', stargazers_count: 147, pushed_at: '2026-12-11T05:16:39Z', html_url: 'https://github.com/ForestOfLight/Canopy', topics: ['bedrock-dedicated-server', 'mcaddon', 'mcpack'], owner: { login: 'ForestOfLight', avatar_url: 'https://avatars.githubusercontent.com/u/77603428?v=4' } },
    { full_name: 'xBoyMinemc/FlashFakePlayerPack', name: 'FlashFakePlayerPack', description: 'SimulatedPlayer addon for Minecraft Bedrock.', stargazers_count: 119, pushed_at: '2025-12-08T22:44:38Z', html_url: 'https://github.com/xBoyMinemc/FlashFakePlayerPack', topics: ['addon', 'bedrock', 'fakeplayer'], owner: { login: 'xBoyMinemc', avatar_url: 'https://avatars.githubusercontent.com/u/86919167?v=4' } },
    { full_name: 'GlitchyTurtle/avatar-addon', name: 'avatar-addon', description: 'This addon adds the four nations bending abilities from Avatar the Last Airbender to Minecraft Bedrock Edition.', stargazers_count: 54, pushed_at: '2024-12-04T00:44:30Z', html_url: 'https://github.com/GlitchyTurtle/avatar-addon', topics: ['atla', 'avatar-the-last-airbender', 'mcpe-addon'], owner: { login: 'GlitchyTurtle', avatar_url: 'https://avatars.githubusercontent.com/u/93545476?v=4' } },
    { full_name: 'ForestOfLight/Construct', name: 'Construct', description: 'A Minecraft Bedrock addon to ease the survival building process.', stargazers_count: 49, pushed_at: '2026-12-11T18:52:26Z', html_url: 'https://github.com/ForestOfLight/Construct', topics: ['mcpack', 'minecraft', 'minecraft-bedrock'], owner: { login: 'ForestOfLight', avatar_url: 'https://avatars.githubusercontent.com/u/77603428?v=4' } },
    { full_name: 'Nusiq/mcblena', name: 'mcblena', description: 'A Blender 4.5 plugin for designing and animating Minecraft Bedrock Edition models.', stargazers_count: 122, pushed_at: '2026-09-12T00:00:00Z', html_url: 'https://github.com/Nusiq/mcblena', topics: ['bedrock', 'blender', 'addon'], owner: { login: 'Nusiq', avatar_url: 'https://avatars.githubusercontent.com/u/2520870?v=4' } },
    { full_name: 'Bedrock-OSS/regolith', name: 'regolith', description: 'Bedrock addons compiler pipeline.', stargazers_count: 109, pushed_at: '2026-12-09T00:00:00Z', html_url: 'https://github.com/Bedrock-OSS/regolith', topics: ['bedrock', 'addon', 'pipeline'], owner: { login: 'Bedrock-OSS', avatar_url: 'https://avatars.githubusercontent.com/u/86919167?v=4' } }
];
const bedrockFileQueue = [];
let bedrockFileBusy = false;

const ui = {};

const validNick = (nick) => /^[a-zA-Z0-9_]{3,16}$/.test(nick);

function readStorage(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
}

function writeStorage(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {  }
    if (CLOUD_KEYS.indexOf(key) !== -1) cloudSet(key, value);
}

function removeStorage(key) {
    try { localStorage.removeItem(key); } catch (e) {  }
    if (CLOUD_KEYS.indexOf(key) !== -1) cloudRemove(key);
}

function cloudGet(key, done) {
    try {
        if (!inTelegram || !tg || !tg.CloudStorage) { done(null); return; }
        tg.CloudStorage.getItem(key, (err, value) => {
            done(!err && typeof value === 'string' && value ? value : null);
        });
    } catch (e) { done(null); }
}

function cloudSet(key, value) {
    try {
        if (!inTelegram || !tg || !tg.CloudStorage) return;
        tg.CloudStorage.setItem(key, String(value), () => {});
    } catch (e) {  }
}

function cloudRemove(key) {
    try {
        if (!inTelegram || !tg || !tg.CloudStorage) return;
        tg.CloudStorage.removeItem(key, () => {});
    } catch (e) {  }
}

function restoreCloud(linkNick) {
    if (!inTelegram || !tg || !tg.CloudStorage) return;

    cloudGet(NICK_KEY, (nick) => {
        if (linkNick || readStorage(NICK_KEY)) return;
        if (!nick || !validNick(nick)) return;
        writeStorage(NICK_KEY, nick);
        ui.nickInput.value = nick;
        showProfile(nick);
    });

    cloudGet(HISTORY_KEY, (raw) => {
        if (!raw) return;
        let cloud = [];
        try { cloud = JSON.parse(raw); } catch (e) { return; }
        if (!Array.isArray(cloud)) return;

        const merged = [];
        const seen = new Set();
        getHistory().concat(cloud).forEach((nick) => {
            if (typeof nick !== 'string' || !validNick(nick)) return;
            const key = nick.toLowerCase();
            if (seen.has(key)) return;
            seen.add(key);
            merged.push(nick);
        });
        saveHistory(merged);
        renderHistory();
    });
}

function haptic(style = 'light') {
    try {
        if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(style);
    } catch (e) {  }
}

// Звук утки «кря»: настоящий клип, встроенный в приложение для офлайн-работы.
let duckAudioEl = null;
function playDuckQuack() {
    try {
        if (!duckAudioEl) {
            duckAudioEl = new Audio('sounds/mac-quack.mp3');
            duckAudioEl.preload = 'auto';
            duckAudioEl.volume = 0.5;
        }
        duckAudioEl.currentTime = 0;
        const p = duckAudioEl.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {  }
}

let duckAnimTimer = 0;
function duckTap() {
    if (ui.canvas) {
        ui.canvas.classList.remove('skin-quack');
        void ui.canvas.offsetWidth;
        ui.canvas.classList.add('skin-quack');
        clearTimeout(duckAnimTimer);
        duckAnimTimer = setTimeout(() => {
            if (ui.canvas) ui.canvas.classList.remove('skin-quack');
        }, 360);
    }
    playDuckQuack();
    haptic();
}

function bindDuckTap() {
    if (!ui.canvas) return;
    let down = null;
    ui.canvas.addEventListener('pointerdown', (e) => {
        if (e.isPrimary === false) return;
        down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId };
    });
    ui.canvas.addEventListener('pointerup', (e) => {
        if (!down || e.pointerId !== down.id) return;
        const dx = e.clientX - down.x;
        const dy = e.clientY - down.y;
        const dt = performance.now() - down.t;
        down = null;
        if (dx * dx + dy * dy <= 100 && dt <= 500) duckTap();
    });
    ui.canvas.addEventListener('pointercancel', () => { down = null; });
}

function notify(message) {
    if (!ui.toast) return;
    ui.toast.textContent = message;
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 2500);
}

function openShortcuts() {
    if (ui.shortcutsOverlay) ui.shortcutsOverlay.hidden = false;
}

function closeShortcuts() {
    if (ui.shortcutsOverlay) ui.shortcutsOverlay.hidden = true;
}

function focusSearchField() {
    const candidates = Array.from(document.querySelectorAll('input[type="search"], input[placeholder*="поиск" i], input[placeholder*="Search" i]'));
    const target = candidates.find((el) => !el.disabled && el.offsetParent !== null);
    if (target) { target.focus(); target.select && target.select(); }
}

function toRgba(color, alpha) {
    if (!color) return '';
    let hex = String(color).trim();
    if (!hex.startsWith('#')) return hex;
    hex = hex.slice(1);
    if (hex.length === 3) hex = hex.split('').map((ch) => ch + ch).join('');
    if (hex.length === 8) hex = hex.slice(0, 6);
    if (hex.length !== 6) return color;
    const num = parseInt(hex, 16);
    if (Number.isNaN(num)) return color;
    return 'rgba(' + ((num >> 16) & 255) + ', ' + ((num >> 8) & 255) + ', ' + (num & 255) + ', ' + alpha + ')';
}

function applyTelegramTheme() {
    if (!tg || !tg.themeParams) return;
    if (document.body.dataset.theme) return;
    // Не переопределяем цвета темы приложения параметрами Telegram:
    // это ломало контраст (светлый текст на светлой плашке).
    // Цвет шапки/фона Telegram настраивается отдельно в syncTelegramChrome().
    document.body.dataset.tgScheme = tg.colorScheme === 'dark' ? 'dark' : 'light';
}

function clearTelegramTheme() {
    const root = document.documentElement.style;
    ['--bg', '--text', '--primary', '--glass', '--input', '--border'].forEach((name) => {
        root.removeProperty(name);
    });
    delete document.body.dataset.tgScheme;
}

// Красим шапку и фон Telegram под тему приложения.
function syncTelegramChrome(theme) {
    if (!inTelegram || !tg) return;
    let color;
    if (theme === 'dark') color = '#020409';
    else if (theme === 'classic') color = '#060913';
    else color = '#0f0c29';
    if (theme !== 'dark' && theme !== 'classic' && tg.themeParams && tg.themeParams.bg_color) color = tg.themeParams.bg_color;
    try { if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor(color); } catch (e) {  }
    try { if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor(color); } catch (e) {  }
}

function applyCustomTheme() {
    try {
        const raw = readStorage(CUSTOM_THEME_KEY);
        const data = raw ? JSON.parse(raw) : null;
        if (data && data.bg && data.accent) {
            document.body.style.setProperty('--bg', data.bg);
            document.body.style.setProperty('--primary', data.accent);
            document.body.style.setProperty('--accent', data.accent);
        }
    } catch (e) {}
}
function rgbToHex(color) {
    if (!color) return '';
    const m = color.trim().match(/^#([0-9a-f]{3,8})$/i);
    if (m) {
        let h = m[1];
        if (h.length === 3) h = h.split('').map((c) => c + c).join('');
        return '#' + h.slice(0, 6).toLowerCase();
    }
    const nums = color.match(/\d+/g);
    if (!nums || nums.length < 3) return '';
    return '#' + nums.slice(0, 3).map((n) => Math.max(0, Math.min(255, +n)).toString(16).padStart(2, '0')).join('');
}
function syncCustomThemeInputs() {
    const customBg = document.getElementById('customBgColor');
    const customAccent = document.getElementById('customAccentColor');
    try {
        const raw = readStorage(CUSTOM_THEME_KEY);
        const data = raw ? JSON.parse(raw) : null;
        if (data) {
            if (customBg && data.bg) { customBg.value = data.bg; customBg.style.background = data.bg; }
            if (customAccent && data.accent) { customAccent.value = data.accent; customAccent.style.background = data.accent; }
            return;
        }
    } catch (e) {}
    // Если своих цветов ещё нет — показываем реально применённый акцент.
    try {
        const primary = getComputedStyle(document.body).getPropertyValue('--primary').trim();
        const hex = rgbToHex(primary);
        if (customAccent && hex) { customAccent.value = hex; customAccent.style.background = hex; }
        const bg = getComputedStyle(document.body).getPropertyValue('--bg').trim();
        const bgHex = rgbToHex(bg);
        if (customBg && bgHex) { customBg.value = bgHex; customBg.style.background = bgHex; }
    } catch (e) {}
}
let colorPickerTarget = null;
let colorPickerValue = '#00e5ff';
const COLOR_PICKER_PALETTE = ['#ff3b30','#00e5ff','#0066ff','#34c759','#ff2d95','#ffcc00','#000000','#ffffff','#ff9500','#af52de','#5856d6','#30b0c7'];
function colorPickerNormalize(v) {
    v = (v || '').trim();
    if (!v.startsWith('#')) v = '#' + v;
    const m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return '';
    let h = m[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return '#' + h.toLowerCase();
}
function colorPickerUpdatePreview() {
    if (ui.colorPickerPreview) {
        ui.colorPickerPreview.style.background = colorPickerValue;
    }
    if (ui.colorPickerHex && document.activeElement !== ui.colorPickerHex) {
        ui.colorPickerHex.value = colorPickerValue;
    }
}
function renderColorPickerPalette() {
    if (!ui.colorPickerPalette) return;
    ui.colorPickerPalette.innerHTML = '';
    COLOR_PICKER_PALETTE.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'color-picker-swatch';
        b.style.background = c;
        b.setAttribute('aria-label', c);
        b.addEventListener('click', () => {
            colorPickerValue = c;
            colorPickerUpdatePreview();
            haptic();
        });
        ui.colorPickerPalette.appendChild(b);
    });
}
function openColorPicker(target) {
    colorPickerTarget = target;
    const el = target === 'bg' ? document.getElementById('customBgColor') : document.getElementById('customAccentColor');
    colorPickerValue = (el && el.value) ? el.value : (target === 'bg' ? '#0f0c29' : '#00e5ff');
    colorPickerValue = colorPickerNormalize(colorPickerValue) || colorPickerValue;
    renderColorPickerPalette();
    colorPickerUpdatePreview();
    if (ui.colorPickerOverlay) {
        ui.colorPickerOverlay.hidden = false;
        ui.colorPickerOverlay.classList.add('is-open');
    }
    document.body.classList.add('sheet-open');
    if (ui.colorPickerHex) {
        ui.colorPickerHex.value = colorPickerValue;
        ui.colorPickerHex.oninput = () => {
            const n = colorPickerNormalize(ui.colorPickerHex.value);
            if (n) { colorPickerValue = n; colorPickerUpdatePreview(); }
        };
    }
    haptic();
}
function closeColorPicker() {
    if (ui.colorPickerOverlay) {
        ui.colorPickerOverlay.hidden = true;
        ui.colorPickerOverlay.classList.remove('is-open');
    }
    colorPickerTarget = null;
    syncSheetOpen();
    updateBackButton();
    haptic();
}
function applyColorPicker() {
    const el = colorPickerTarget === 'bg' ? document.getElementById('customBgColor') : document.getElementById('customAccentColor');
    if (el) {
        el.value = colorPickerValue;
        el.style.background = colorPickerValue;
        try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    }
    closeColorPicker();
}

function applyTheme(theme, persist) {
    if (persist === undefined) persist = true;
    if (theme === 'light') theme = 'standard';
    if (!THEMES.includes(theme)) theme = 'classic';
    themeIndex = Math.max(0, THEMES.indexOf(theme));
    if (theme === 'classic') {
        document.body.removeAttribute('data-theme');
        document.body.removeAttribute('data-custom');
        clearTelegramTheme();
    } else if (theme === 'standard') {
        document.body.setAttribute('data-theme', 'standard');
        document.body.removeAttribute('data-custom');
        applyTelegramTheme();
    } else if (theme === 'dark') {
        clearTelegramTheme();
        document.body.setAttribute('data-theme', 'dark');
        document.body.removeAttribute('data-custom');
    } else if (theme === 'custom') {
        clearTelegramTheme();
        document.body.setAttribute('data-theme', 'custom');
        document.body.setAttribute('data-custom', '1');
        applyCustomTheme();
    }
    if (persist) {
        writeStorage(THEME_KEY, theme);
        themeUserChosen = true;
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#020409' : (theme === 'classic' ? '#060913' : '#0f0c29');
    syncTelegramChrome(theme);
}

function applyBlur(on) {
    document.body.classList.toggle('no-blur', !on);
    if (ui.settingsBlurBtn) ui.settingsBlurBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
    writeStorage(BLUR_KEY, on ? 'on' : 'off');
}

function browserLanguage() {
    // По умолчанию — русский, если пользователь сам не выбрал другой язык.
    return 'ru';
}

function currentLanguage() {
    const saved = readStorage(LANG_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    return browserLanguage();
}

function setLanguageCookie(code) {
    try {
        if (code && code !== 'ru') {
            document.cookie = 'googtrans=/ru/' + code + '; path=/';
            document.cookie = 'googtrans=/ru/' + code + '; path=/; domain=' + location.hostname;
        } else {
            // Явно фиксируем «русский → русский», чтобы Google Translate не переводил страницу на язык браузера.
            document.cookie = 'googtrans=/ru/ru; path=/';
            document.cookie = 'googtrans=/ru/ru; path=/; domain=' + location.hostname;
        }
    } catch (e) {}
}

function populateLanguageSelect() {
    if (!ui.settingsLang) return;
    ui.settingsLang.innerHTML = '';
    LANGUAGES.forEach((lang) => {
        const opt = document.createElement('option');
        opt.value = lang.code;
        opt.textContent = lang.name;
        ui.settingsLang.appendChild(opt);
    });
}

function setLanguage(code) {
    if (!LANGUAGES.some((l) => l.code === code)) return;
    writeStorage(LANG_KEY, code);
    setLanguageCookie(code);
    try { document.documentElement.lang = code; } catch (e) {}
    if (ui.settingsLang) ui.settingsLang.value = code;
    // Перезагружаем страницу, чтобы перевод применился ко всему интерфейсу.
    try { location.reload(); } catch (e) {}
}

function blurIsOnByDefault() {
    const cores = navigator.hardwareConcurrency || 8;
    const memory = navigator.deviceMemory || 8;
    return !(cores <= 4 || memory <= 4);
}

function initTheme() {
    // Одноразовая миграция: старое значение 'standard' (светлая тема прежних версий)
    // переводим в 'classic' (прежний вид хаба), чтобы пользователи увидели старую тему.
    if (!readStorage('mc_theme_mig_v1007')) {
        const old = readStorage(THEME_KEY);
        if (old === 'standard') writeStorage(THEME_KEY, 'classic');
        writeStorage('mc_theme_mig_v1007', '1');
    }
    let saved = readStorage(THEME_KEY);
    if (saved) themeUserChosen = true;
    const hadSaved = !!saved;
    applyTheme(THEMES.includes(saved) ? saved : 'classic', hadSaved);
    syncCustomThemeInputs();
    const customRow = document.getElementById('customThemeRow');
    if (customRow) customRow.hidden = (readStorage(THEME_KEY) !== 'custom');
    const savedBlur = readStorage(BLUR_KEY);
    applyBlur(savedBlur ? savedBlur !== 'off' : blurIsOnByDefault());
    if (ui.settingsBlurBtn) {
        ui.settingsBlurBtn.addEventListener('click', () => {
            const off = document.body.classList.contains('no-blur');
            applyBlur(off);
            notify(off ? ' Размытие включено' : ' Размытие выключено: интерфейс без размытия');
            haptic();
        });
    }
    if (ui.settingsThemeBtn) {
        ui.settingsThemeBtn.addEventListener('click', () => {
            themeIndex = (themeIndex + 1) % THEMES.length;
            const next = THEMES[themeIndex];
            applyTheme(next);
            const crow = document.getElementById('customThemeRow');
            if (crow) crow.hidden = next !== 'custom';
            if (next === 'custom') syncCustomThemeInputs();
            notify('Тема: ' + THEME_NAMES[next]);
            haptic();
        });
    }
    const customBg = document.getElementById('customBgColor');
    const customAccent = document.getElementById('customAccentColor');
    if (customBg) {
        customBg.style.background = customBg.value;
        customBg.addEventListener('click', () => openColorPicker('bg'));
        customBg.addEventListener('input', () => {
            customBg.style.background = customBg.value;
            const bg = customBg.value; const accent = customAccent ? customAccent.value : '#00e5ff';
            writeStorage(CUSTOM_THEME_KEY, JSON.stringify({ bg, accent }));
            if (document.body.getAttribute('data-theme') === 'custom') applyCustomTheme();
        });
    }
    if (customAccent) {
        customAccent.style.background = customAccent.value;
        customAccent.addEventListener('click', () => openColorPicker('accent'));
        customAccent.addEventListener('input', () => {
            customAccent.style.background = customAccent.value;
            const bg = customBg ? customBg.value : '#0f0c29'; const accent = customAccent.value;
            writeStorage(CUSTOM_THEME_KEY, JSON.stringify({ bg, accent }));
            if (document.body.getAttribute('data-theme') === 'custom') applyCustomTheme();
        });
    }
    if (ui.settingsBtn) ui.settingsBtn.addEventListener('click', () => { if (ui.settingsOverlay) { syncCustomThemeInputs(); ui.settingsOverlay.hidden = false; pushSheet('settings'); updateBackButton(); haptic(); } });
    if (ui.settingsClose) ui.settingsClose.addEventListener('click', () => { if (ui.settingsOverlay) { ui.settingsOverlay.hidden = true; syncSheetOpen(); updateBackButton(); dropSheet(); haptic(); } });
    if (ui.settingsOverlay) ui.settingsOverlay.addEventListener('click', (e) => { if (e.target === ui.settingsOverlay) { ui.settingsOverlay.hidden = true; syncSheetOpen(); updateBackButton(); dropSheet(); haptic(); } });
    if (ui.colorPickerClose) ui.colorPickerClose.addEventListener('click', closeColorPicker);
    if (ui.colorPickerCancel) ui.colorPickerCancel.addEventListener('click', closeColorPicker);
    if (ui.colorPickerSet) ui.colorPickerSet.addEventListener('click', applyColorPicker);
    if (ui.colorPickerOverlay) ui.colorPickerOverlay.addEventListener('click', (e) => { if (e.target === ui.colorPickerOverlay) closeColorPicker(); });
    if (ui.settingsLang) {
        populateLanguageSelect();
        ui.settingsLang.value = currentLanguage();
        enhanceSelect(ui.settingsLang, 'Язык');
        ui.settingsLang.addEventListener('change', () => {
            setLanguage(ui.settingsLang.value);
        });
    }
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (ui.settingsInstallBtn) ui.settingsInstallBtn.disabled = false;
    });
    if (ui.settingsInstallBtn) {
        ui.settingsInstallBtn.addEventListener('click', async () => {
            if (!deferredInstallPrompt) {
                notify('Установка недоступна в этом браузере');
                return;
            }
            deferredInstallPrompt.prompt();
            try { await deferredInstallPrompt.userChoice; } catch (e) {}
            deferredInstallPrompt = null;
            if (ui.settingsInstallBtn) ui.settingsInstallBtn.disabled = true;
            haptic();
        });
    }
}

function detectTelegram() {
    try {
        if (!window.Telegram || !window.Telegram.WebApp) return null;
        const app = window.Telegram.WebApp;
        const platform = app.platform || '';
        const hasInitData = typeof app.initData === 'string' && app.initData.length > 0;
        if (!hasInitData && (!platform || platform === 'unknown')) return null;
        return app;
    } catch (e) {
        return null;
    }
}

function initTelegram() {
    tg = detectTelegram();
    inTelegram = Boolean(tg);

    if (!inTelegram) return;

    try {
        tg.ready();
        tg.expand();
    } catch (e) {  }

    applyTelegramTheme();
    if (tg.onEvent) tg.onEvent('themeChanged', () => {
        applyTelegramTheme();
        syncTelegramChrome(THEMES[themeIndex] || 'classic');
    });
    if (tg.onEvent) tg.onEvent('viewportChanged', () => {
        try { tg.expand(); } catch (e) {  }
        try {
            const vp = tg.viewportHeight || window.innerHeight;
            document.documentElement.style.setProperty('--tg-viewport-height', vp + 'px');
        } catch (e) {  }
        applyTelegramTheme();
    });
    syncTelegramChrome(THEMES[themeIndex] || 'classic');

    try {
        const mb = tg.MainButton;
        if (mb) {
            mb.setText('ЗАГРУЗИТЬ МОЙ СКИН');
            mb.onClick(() => { saveNick(); });
        }
        if (tg.BackButton) tg.BackButton.onClick(handleBack);
    } catch (e) {  }
}

function updateBackButton() {
    if (!inTelegram || !tg || !tg.BackButton) return;
    try {
        const open = (ui.passportOverlay && !ui.passportOverlay.hidden) ||
            (ui.avatarOverlay && !ui.avatarOverlay.hidden) ||
            (ui.whatsNewOverlay && !ui.whatsNewOverlay.hidden) ||
            (ui.galleryOverlay && !ui.galleryOverlay.hidden) ||
            (ui.studioOverlay && !ui.studioOverlay.hidden) ||
            (ui.workshopOverlay && !ui.workshopOverlay.hidden) ||
            (modsUi.overlay && !modsUi.overlay.hidden) ||
            (modsUi.detailOverlay && !modsUi.detailOverlay.hidden) ||
            (bedrockDetailUi.overlay && !bedrockDetailUi.overlay.hidden) ||
            (bedrockUi.overlay && !bedrockUi.overlay.hidden) ||
            (toolsUi.overlay && !toolsUi.overlay.hidden) ||
            (ui.settingsOverlay && !ui.settingsOverlay.hidden);
        if (open) tg.BackButton.show();
        else tg.BackButton.hide();
    } catch (e) {  }
}

function openSheetKind() {
    if (myServersUi.overlay && !myServersUi.overlay.hidden) return 'myservers';
    if (toolsUi.overlay && !toolsUi.overlay.hidden) return 'tools';
    if (toolsUi.mapOverlay && !toolsUi.mapOverlay.hidden) return 'map';
    if (bedrockDetailUi.overlay && !bedrockDetailUi.overlay.hidden) return 'bedrockdetail';
    if (modsUi.detailOverlay && !modsUi.detailOverlay.hidden) return 'moddetail';
    if (bedrockUi.overlay && !bedrockUi.overlay.hidden) return 'bedrock';
    if (modsUi.overlay && !modsUi.overlay.hidden) return 'mods';
    if (ui.workshopOverlay && !ui.workshopOverlay.hidden) return 'workshop';
    if (ui.studioOverlay && !ui.studioOverlay.hidden) return 'studio';
    if (ui.galleryOverlay && !ui.galleryOverlay.hidden) return 'gallery';
    if (ui.favOverlay && !ui.favOverlay.hidden) return 'fav';
    if (ui.whatsNewOverlay && !ui.whatsNewOverlay.hidden) return 'whatsnew';
    if (ui.avatarOverlay && !ui.avatarOverlay.hidden) return 'avatar';
    if (ui.passportOverlay && !ui.passportOverlay.hidden) return 'passport';
    if (ui.settingsOverlay && !ui.settingsOverlay.hidden) return 'settings';
    return '';
}

function pushSheet(kind) {
    try {
        history.pushState({ mhSheet: kind }, '');
    } catch (e) {  }
}

function dropSheet() {
    if (closingFromPop) return;
    try {
        if (history.state && history.state.mhSheet) {
            skipNextBack = true;
            history.back();
        }
    } catch (e) {  }
}

function closeTopSheet(fromPop) {
    if (skipNextBack) {
        skipNextBack = false;
        return true;
    }
    try { haptic('light'); } catch (e) {  }
    const kind = openSheetKind();
    if (!kind) return false;
    if (fromPop) closingFromPop = true;
    try {
        if (kind === 'myservers') closeMyServers();
        else if (kind === 'tools') closeTools();
        else if (kind === 'map') closeMap();
        else if (kind === 'workshop') closeWorkshop();
        else if (kind === 'studio') closeStudio();
        else if (kind === 'gallery') closeGallery();
        else if (kind === 'fav') closeFavOverlay();
        else if (kind === 'whatsnew') closeWhatsNew();
        else if (kind === 'avatar') closeAvatar();
        else if (kind === 'passport') closePassport();
        else if (kind === 'mods') closeMods();
        else if (kind === 'moddetail') closeModDetail();
        else if (kind === 'bedrockdetail') closeBedrockDetail();
        else if (kind === 'bedrock') closeBedrock();
        else if (kind === 'settings') { ui.settingsOverlay.hidden = true; syncSheetOpen(); dropSheet(); }
    } finally {
        closingFromPop = false;
    }
    return true;
}

function handleBack() {
    closeTopSheet();
}

function updateMainButton() {
    if (!inTelegram || !tg || !tg.MainButton) return;
    const mb = tg.MainButton;
    ui.saveBtn.classList.toggle('is-hidden', loginVisible);
    if (loginVisible) {
        mb.enable();
        mb.show();
    } else {
        mb.hide();
    }
}

function snowCount() {
    let count = 30;
    if (window.innerWidth < 480) count = 16;
    const cores = navigator.hardwareConcurrency || 8;
    if (cores <= 4) count = Math.min(count, 12);
    if (navigator.deviceMemory && navigator.deviceMemory <= 4) count = Math.min(count, 12);
    return count;
}

function createSnow() {
    const container = ui.snow;
    if (!container) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const glyphs = ['❄', '❅', '❆', '✻', '✼'];
    const count = snowCount();

    for (let i = 0; i < count; i++) {
        const flake = document.createElement('span');
        flake.className = 'snowflake';
        flake.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        flake.style.left = (Math.random() * 100).toFixed(2) + '%';
        flake.style.fontSize = (8 + Math.random() * 16).toFixed(2) + 'px';
        flake.style.opacity = (0.3 + Math.random() * 0.6).toFixed(2);
        const duration = 6 + Math.random() * 10;
        flake.style.animationDuration = duration.toFixed(2) + 's';
        flake.style.animationDelay = (-Math.random() * duration).toFixed(2) + 's';
        container.appendChild(flake);
    }
}

function loadScript(url) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => {
            script.remove();
            reject(new Error('Не загрузилось: ' + url));
        };
        document.head.appendChild(script);
    });
}

async function loadViewerLib() {
    if (window.skinview3d) return true;
    for (const url of SKIN_CDNS) {
        try {
            await loadScript(url);
            if (window.skinview3d) return true;
        } catch (e) {
            console.warn('[Minecraft Hub]', e.message);
        }
    }
    return false;
}

function createViewer() {
    viewer = new window.skinview3d.SkinViewer({
        canvas: ui.canvas,
        width: 320,
        height: 320,
        skin: DEFAULT_SKIN
    });
    viewer.controls.enableRotate = true;
    viewer.controls.enableZoom = false;
    viewer.controls.enablePan = false;
    viewer.autoRotate = true;
    viewer.autoRotateSpeed = 0.8;
    viewer.renderer.setClearColor(0x000000, 0);
    syncRenderState();
    resizeViewer();
}

function ensureViewer() {
    if (viewer) return Promise.resolve(true);
    if (viewerLoading) return viewerLoading;

    viewerLoading = (async () => {
        const loaded = await loadViewerLib();
        if (!loaded) {
            ui.skinStatus.textContent = ' 3D-библиотека не загрузилась';
            viewerLoading = null;
            return false;
        }
        try {
            createViewer();
            return true;
        } catch (e) {
            console.error('[Minecraft Hub] Ошибка 3D:', e);
            ui.skinStatus.textContent = ' 3D недоступно';
            viewerLoading = null;
            return false;
        }
    })();

    return viewerLoading;
}

function resizeViewer() {
    if (!viewer) return;
    const rect = ui.viewerContainer.getBoundingClientRect();
    setViewerSizeIfChanged(viewer, Math.round(rect.width), Math.round(rect.height));
}

function syncRenderState() {
    [viewer, avatarViewer, studioViewer, workshopViewer].forEach((instance) => {
        if (!instance || !('renderPaused' in instance)) return;
        try { instance.renderPaused = document.hidden; } catch (e) {  }
    });
}

function readModel() {
    try {
        return viewer.playerObject.skin.modelType === 'slim' ? 'slim' : 'default';
    } catch (e) {
        return 'default';
    }
}

function readSkinCache(nick) {
    try {
        const data = JSON.parse(readStorage(SKIN_CACHE_KEY) || 'null');
        if (!data || typeof data.data !== 'string') return '';
        if (nick && String(data.nick).toLowerCase() !== nick.toLowerCase()) return '';
        return data.data;
    } catch (e) { return ''; }
}

async function saveSkinCache(nick) {
    try {
        const img = await loadImageSafe(skinUrl(nick), 6000);
        if (!img) return;
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 64;
        canvas.height = img.naturalHeight || 64;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0);
        const data = canvas.toDataURL('image/png');
        if (data.length < 200) return;
        localStorage.setItem(SKIN_CACHE_KEY, JSON.stringify({ nick, data, ts: Date.now() }));
    } catch (e) {  }
}

function showProfileError(title, text) {
    if (!ui.profileError) return;
    if (ui.profileErrorTitle) ui.profileErrorTitle.textContent = title;
    if (ui.profileErrorText) ui.profileErrorText.textContent = text;
    ui.profileError.hidden = false;
}

function hideProfileError() {
    if (ui.profileError) ui.profileError.hidden = true;
}

function showViewerSkeleton(show) {
    if (ui.viewerSkeleton) ui.viewerSkeleton.hidden = !show;
}

function retrySkin() {
    const nick = ui.nickname.textContent.trim();
    if (!nick) return;
    hideProfileError();
    loadSkin(nick);
}

async function loadSkin(nick) {
    if (!viewer) return;
    const id = ++requestId;
    hideProfileError();
    showViewerSkeleton(true);
    ui.skinStatus.textContent = '⏳ Загружаем скин...';
    ui.modelInfo.textContent = '';

    const cached = readSkinCache(nick);
    let cacheLoaded = false;
    if (cached) {
        try {
            await viewer.loadSkin(cached);
            if (id !== requestId) return;
            cacheLoaded = true;
            ui.skinStatus.textContent = 'Скин из памяти';
            ui.modelInfo.textContent = readModel() === 'slim' ? 'Тонкая модель (slim)' : 'Классическая модель';
        } catch (e) {  }
    }

    try {
        await viewer.loadSkin(skinUrl(nick));
        if (id !== requestId) return;
        showViewerSkeleton(false);
        hideProfileError();
        ui.skinStatus.textContent = '● Скин загружен';
        ui.modelInfo.textContent = readModel() === 'slim' ? 'Тонкая модель (slim)' : 'Классическая модель';
        saveSkinCache(nick);
        notify('Скин загружен!');
    } catch (e) {
        if (id !== requestId) return;
        if (cacheLoaded) {
            showViewerSkeleton(false);
            ui.skinStatus.textContent = navigator.onLine === false
                ? 'Нет сети. Скин из памяти.'
                : 'Скин из памяти';
            showProfileError(
                navigator.onLine === false ? 'Нет интернета' : 'Новый скин не загрузился',
                'Показан скин из памяти. Можно попробовать ещё раз.'
            );
            return;
        }
        try {
            await viewer.loadSkin(DEFAULT_SKIN);
            if (id !== requestId) return;
            ui.modelInfo.textContent = '';
        } catch (err) {
            showViewerSkeleton(false);
            ui.skinStatus.textContent = '3D не работает';
            ui.modelInfo.textContent = '';
            showProfileError('Модель не открылась', 'Проверь интернет и попробуй ещё раз.');
            return;
        }
        showViewerSkeleton(false);
        ui.skinStatus.textContent = navigator.onLine === false
            ? 'Нет сети. Стандартный скин.'
            : ' Показан стандартный скин';
        showProfileError(
            navigator.onLine === false ? 'Нет интернета' : 'Скин не загрузился',
            'Показан стандартный скин. Проверь ник или сеть и попробуй ещё раз.'
        );
    }
}

function capeDataUrl() {
    if (capeCache) return capeCache;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 32;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return '';

    const gradient = ctx.createLinearGradient(0, 0, 0, 32);
    gradient.addColorStop(0, '#00e5ff');
    gradient.addColorStop(0.55, '#2196f3');
    gradient.addColorStop(1, '#673ab7');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 32);

    const pixel = (x, y, w = 1, h = 1) => ctx.fillRect(x, y, w, h);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    pixel(0, 0, 64, 1);
    pixel(0, 31, 64, 1);

    ctx.fillStyle = '#0d1117';
    pixel(3, 5, 2, 2);
    pixel(8, 5, 2, 2);
    pixel(5, 9, 3, 2);
    pixel(4, 11, 1, 2);
    pixel(8, 11, 1, 2);
    pixel(5, 11, 3, 3);

    capeCache = canvas.toDataURL('image/png');
    return capeCache;
}

function updateGearLabel() {
    ui.capeBtn.innerHTML = GEAR_LABELS[gear];
    ui.capeBtn.setAttribute(
        'aria-label',
        gear === 'none' ? 'Надеть плащ' : gear === 'cape' ? 'Сменить плащ на элитры' : 'Снять плащ'
    );
}

async function renderGear() {
    if (!viewer) return;
    try {
        if (gear === 'none') {
            viewer.loadCape(null);
        } else {
            await viewer.loadCape(capeTexture || capeDataUrl(), { backEquipment: gear });
        }
    } catch (e) {
        gear = 'none';
        notify(' Не удалось показать плащ');
    }
    updateGearLabel();
}

async function cycleGear() {
    if (!viewer) {
        notify(' 3D недоступно');
        return;
    }
    gear = GEAR_ORDER[(GEAR_ORDER.indexOf(gear) + 1) % GEAR_ORDER.length];
    await renderGear();
    notify(gear === 'none' ? 'Плащ убран' : gear === 'cape' ? 'Плащ надет' : 'Элитры надеты');
    haptic();
}

function getHistory() {
    let list = [];
    try {
        const raw = readStorage(HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) list = parsed;
    } catch (e) {
        list = [];
    }
    return list
        .filter((nick) => typeof nick === 'string' && validNick(nick))
        .slice(0, HISTORY_MAX);
}

function saveHistory(list) {
    writeStorage(HISTORY_KEY, JSON.stringify(list.slice(0, HISTORY_MAX)));
}

function addToHistory(nick) {
    const list = getHistory().filter((item) => item.toLowerCase() !== nick.toLowerCase());
    list.unshift(nick);
    saveHistory(list);
    renderHistory();
}

function removeFromHistory(nick) {
    saveHistory(getHistory().filter((item) => item.toLowerCase() !== nick.toLowerCase()));
    renderHistory();
}

function renderHistory() {
    if (!ui.historyList || !ui.historyBox) return;
    const list = getHistory();
    ui.historyList.textContent = '';
    ui.historyBox.hidden = list.length === 0;

    list.forEach((nick) => {
        const chip = document.createElement('span');
        chip.className = 'history-chip';

        const avatar = document.createElement('img');
        avatar.className = 'history-avatar';
        avatar.src = 'https://mc-heads.net/avatar/' + encodeURIComponent(nick) + '/48';
        avatar.alt = '';
        avatar.width = 24;
        avatar.height = 24;
        avatar.loading = 'lazy';
        avatar.addEventListener('error', () => avatar.remove());

        const open = document.createElement('button');
        open.type = 'button';
        open.className = 'history-open';
        open.textContent = nick;
        open.setAttribute('aria-label', 'Загрузить скин ' + nick);
        open.addEventListener('click', () => {
            ui.nickInput.value = nick;
            saveNick();
        });

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'history-remove';
        remove.innerHTML = icon('close');
        remove.setAttribute('aria-label', 'Удалить ' + nick + ' из истории');
        remove.addEventListener('click', () => removeFromHistory(nick));

        chip.appendChild(avatar);
        chip.appendChild(open);
        chip.appendChild(remove);
        ui.historyList.appendChild(chip);
    });
}

function setLoginVisible(visible) {
    loginVisible = visible;
    ui.loginForm.style.display = visible ? 'flex' : 'none';
    ui.profileCard.style.display = visible ? 'none' : 'flex';
    if (visible) renderHistory();
    updateMainButton();
}

async function showProfile(nick) {
    ui.nickname.textContent = nick;
    ui.modelInfo.textContent = '';
    ui.skinStatus.textContent = '⏳ Загружаем...';
    hideProfileError();
    showViewerSkeleton(true);
    gear = 'none';
    capeTexture = '';
    updateGearLabel();
    setLoginVisible(false);

    requestAnimationFrame(resizeViewer);
    setTimeout(resizeViewer, 100);
    setTimeout(resizeViewer, 400);

    if (await ensureViewer()) {
        bootSetStep(3);
        try { viewer.loadCape(null); } catch (e) {  }
        await loadSkin(nick);
        hideBootSplash(bootSteps.length - 1);
    } else {
        hideBootSplash(bootSteps.length - 1);
        showViewerSkeleton(false);
        ui.skinStatus.textContent = ' 3D недоступно';
        showProfileError('3D не запустилось', 'Браузер не дал показать модель. Обнови приложение или открой его в Telegram.');
    }
}

function checkProfile() {
    const saved = readStorage(NICK_KEY);
    if (saved && validNick(saved)) {
        showProfile(saved);
    } else {
        setLoginVisible(true);
        hideBootSplash(bootSteps.length - 1);
    }
}

async function saveNick() {
    const nick = ui.nickInput.value.trim();
    if (!validNick(nick)) {
        notify('Введи корректный ник!');
        haptic('heavy');
        return;
    }

    ui.saveBtn.disabled = true;
    if (inTelegram && tg.MainButton && tg.MainButton.showProgress) tg.MainButton.showProgress(false);

    writeStorage(NICK_KEY, nick);
    addToHistory(nick);
    await showProfile(nick);

    ui.saveBtn.disabled = false;
    if (inTelegram && tg.MainButton && tg.MainButton.hideProgress) tg.MainButton.hideProgress();
    haptic('medium');
}

async function checkNick() {
    const nick = ui.nickInput.value.trim();
    if (!validNick(nick)) {
        ui.nickCheckStatus.textContent = 'Введи ник: 3–16 символов, латиница, цифры и _';
        return;
    }
    const id = ++nickCheckId;
    ui.nickCheckBtn.disabled = true;
    ui.nickCheckStatus.classList.add('is-busy');
    ui.nickCheckStatus.textContent = '⏳ Проверяем ник...';

    try {
        const response = await fetch('https://playerdb.co/api/player/minecraft/' + encodeURIComponent(nick), {
            headers: { Accept: 'application/json' },
            cache: 'no-store'
        });
        let data = null;
        try { data = await response.json(); } catch (e) { data = null; }
        if (id !== nickCheckId) return;

        if (data && data.success) {
            ui.nickCheckStatus.innerHTML = '<span class="nick-dot bad"></span>Ник занят.';
        } else if (response.status === 400 || response.status === 404) {
            ui.nickCheckStatus.innerHTML = '<span class="nick-dot good"></span>Ник свободен — можно занять.';
        } else {
            ui.nickCheckStatus.textContent = ' Сервис не ответил. Попробуй ещё раз.';
        }
    } catch (e) {
        if (id !== nickCheckId) return;
        ui.nickCheckStatus.textContent = navigator.onLine === false
            ? 'Нет сети. Проверка не работает без интернета.'
            : ' Сервис не ответил. Попробуй ещё раз.';
    } finally {
        if (id === nickCheckId) {
            ui.nickCheckBtn.disabled = false;
            ui.nickCheckStatus.classList.remove('is-busy');
        }
    }
}

function changeNick() {
    removeStorage(NICK_KEY);
    requestId++;
    ui.nickInput.value = '';
    walking = false;
    gear = 'none';
    capeTexture = '';
    currentPassport = null;
    if (viewer) {
        viewer.animation = null;
        viewer.autoRotate = true;
        viewer.loadCape(null);
    }
    ui.animationBtn.innerHTML = icon('walk') + 'Включить ходьбу';
    updateGearLabel();
    setLoginVisible(true);
    ui.nickInput.focus();
}

async function copyNick() {
    const nick = ui.nickname.textContent;
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(nick);
        } else {
            const area = document.createElement('textarea');
            area.value = nick;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
        }
        notify('Ник скопирован!');
        haptic();
    } catch (e) {
        notify(' Не удалось скопировать');
    }
}

function shareLink(nick) {
    try {
        const url = new URL(window.location.href.split('#')[0]);
        url.search = '';
        url.searchParams.set('nick', nick);
        return url.toString();
    } catch (e) {
        return window.location.href;
    }
}

function readLinkNick() {
    let raw = '';
    try {
        const params = new URLSearchParams(window.location.search);
        raw = params.get('nick') || params.get('startapp') || '';
    } catch (e) { raw = ''; }
    if (!raw && tg && tg.initDataUnsafe && typeof tg.initDataUnsafe.start_param === 'string') {
        raw = tg.initDataUnsafe.start_param;
    }
    const nick = String(raw).trim().replace(/^@/, '');
    return validNick(nick) ? nick : '';
}

async function shareProfile() {
    const nick = ui.nickname.textContent;
    const text = 'Мой скин Minecraft: ' + nick;
    const url = shareLink(nick);

    try {
        if (navigator.share) {
            await navigator.share({ title: 'Minecraft Hub', text: text, url: url });
            haptic('medium');
            return;
        }
    } catch (e) {
        if (e && e.name === 'AbortError') return;
    }

    const shareUrl = 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
    if (tg && tg.openTelegramLink) tg.openTelegramLink(shareUrl);
    else window.open(shareUrl, '_blank', 'noopener');
    haptic('medium');
}

function toggleWalking() {
    if (!viewer) {
        notify(' 3D недоступно');
        return;
    }
    try {
        walking = !walking;
        if (walking) {
            viewer.animation = new window.skinview3d.WalkingAnimation();
            viewer.autoRotate = false;
            ui.animationBtn.innerHTML = icon('stand') + 'Остановить ходьбу';
        } else {
            viewer.animation = null;
            viewer.autoRotate = true;
            ui.animationBtn.innerHTML = icon('walk') + 'Включить ходьбу';
        }
        haptic();
    } catch (e) {
        notify(' Ошибка анимации');
    }
}

function openForum() {
    haptic('medium');
    if (tg && tg.openLink) tg.openLink(FORUM_URL);
    else window.open(FORUM_URL, '_blank', 'noopener');
}

function startEasterEgg() {
    setInterval(() => {
        if (Math.random() < 0.001) {
            const rare = document.createElement('img');
            rare.src = 'https://s.fotora.ru/b03e43aac9dce9f8.png';
            rare.alt = '';
            rare.style.position = 'fixed';
            rare.style.top = '-50px';
            rare.style.left = Math.random() * 100 + 'vw';
            rare.style.width = '40px';
            rare.style.zIndex = '99';
            rare.style.animation = 'snowfall 5s linear forwards';
            document.body.appendChild(rare);
            setTimeout(() => rare.remove(), 5000);
        }
    }, 500);
}

function readPassportCache(nick) {
    try {
        const map = JSON.parse(readStorage(PASSPORT_CACHE_KEY) || '{}');
        const item = map && map[String(nick).toLowerCase()];
        return item && item.data ? item : null;
    } catch (e) { return null; }
}

function savePassportCache(nick, data) {
    try {
        const map = JSON.parse(readStorage(PASSPORT_CACHE_KEY) || '{}') || {};
        map[String(nick).toLowerCase()] = { data, ts: Date.now() };
        const keys = Object.keys(map).sort((a, b) => (map[b].ts || 0) - (map[a].ts || 0));
        const trimmed = {};
        keys.slice(0, PASSPORT_CACHE_MAX).forEach((key) => { trimmed[key] = map[key]; });
        localStorage.setItem(PASSPORT_CACHE_KEY, JSON.stringify(trimmed));
    } catch (e) {  }
}

function formatCacheDate(ts) {
    try {
        return new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    } catch (e) { return 'раньше'; }
}

function formatUuid(raw) {
    const hex = String(raw || '').replace(/-/g, '').toLowerCase();
    if (!/^[0-9a-f]{32}$/.test(hex)) return String(raw || '');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' +
        hex.slice(16, 20) + '-' + hex.slice(20);
}

async function fetchJson(url, timeout = 9000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        let response;
        try {
            response = await fetch(url, {
                signal: controller.signal,
                headers: { Accept: 'application/json' },
                cache: 'no-store'
            });
        } catch (e) {
            const err = new Error(e && e.name === 'AbortError' ? 'timeout' : 'network');
            err.kind = e && e.name === 'AbortError' ? 'timeout' : (navigator.onLine === false ? 'offline' : 'network');
            throw err;
        }
        if (!response.ok) {
            const err = new Error('HTTP ' + response.status);
            err.kind = response.status === 404 ? 'notfound' : 'server';
            throw err;
        }
        return await response.json();
    } finally {
        clearTimeout(timer);
    }
}

function decodeTextures(properties) {
    const textures = { skin: '', cape: '', slim: false };
    if (!Array.isArray(properties)) return textures;
    const prop = properties.find((item) => item && item.name === 'textures' && typeof item.value === 'string');
    if (!prop) return textures;
    try {
        const normalized = prop.value.replace(/-/g, '+').replace(/_/g, '/');
        const data = JSON.parse(atob(normalized));
        const map = data.textures || {};
        if (map.SKIN && map.SKIN.url) textures.skin = map.SKIN.url.replace(/^http:/, 'https:');
        if (map.CAPE && map.CAPE.url) textures.cape = map.CAPE.url.replace(/^http:/, 'https:');
        if (map.SKIN && map.SKIN.metadata && map.SKIN.metadata.model === 'slim') textures.slim = true;
    } catch (e) {  }
    return textures;
}

async function fetchPassport(nick) {
    let base = null;

    try {
        const data = await fetchJson('https://playerdb.co/api/player/minecraft/' + encodeURIComponent(nick));
        const player = data && data.data && data.data.player;
        if (player && (player.raw_id || player.id)) {
            base = {
                name: player.username || nick,
                uuidRaw: String(player.raw_id || player.id).replace(/-/g, ''),
                textures: decodeTextures(player.properties),
                history: Array.isArray(player.name_history) ? player.name_history : [],
                defaultSkin: false
            };
        }
    } catch (e) {  }

    if (!base) {
        const data = await fetchJson('https://crafthead.net/profile/' + encodeURIComponent(nick));
        if (data && data.id) {
            base = {
                name: data.name || nick,
                uuidRaw: String(data.id).replace(/-/g, ''),
                textures: decodeTextures(data.properties),
                history: [],
                defaultSkin: false
            };
        }
    }

    if (!base) {
        const data = await fetchJson('https://vrc.lol/minecraft-api?username=' + encodeURIComponent(nick) + '&type=all');
        const java = data && data.java;
        if (java && java.uuid) {
            let skin = '';
            let cape = '';
            try {
                if (java.skin_url) skin = new URL(java.skin_url, 'https://vrc.lol').href;
                if (java.cape_url) cape = new URL(java.cape_url, 'https://vrc.lol').href;
            } catch (e) {  }
            base = {
                name: java.username || nick,
                uuidRaw: String(java.uuid).replace(/-/g, ''),
                textures: { skin: skin, cape: cape, slim: Boolean(java.is_slim) },
                history: Array.isArray(java.name_history) ? java.name_history : [],
                defaultSkin: Boolean(java.skin_is_default)
            };
        }
    }

    if (!base) {
        const err = new Error('Профиль не найден');
        err.kind = navigator.onLine === false ? 'offline' : 'notfound';
        throw err;
    }

    return {
        name: base.name,
        uuidRaw: base.uuidRaw,
        uuid: formatUuid(base.uuidRaw),
        skinUrl: base.textures.skin,
        capeUrl: base.textures.cape,
        slim: base.textures.slim,
        defaultSkin: base.defaultSkin,
        history: base.history
    };
}

function passportRow(label, value, mono) {
    const row = document.createElement('div');
    row.className = 'passport-row';
    const name = document.createElement('div');
    name.className = 'passport-label';
    name.textContent = label;
    const content = document.createElement('div');
    content.className = mono ? 'passport-value mono' : 'passport-value';
    content.appendChild(value);
    row.append(name, content);
    return row;
}

function renderPassportLoading(nick) {
    currentPassport = null;
    ui.passportTitle.textContent = nick;
    ui.passportSub.textContent = 'Запрашиваем Mojang...';
    ui.passportAvatar.removeAttribute('src');
    ui.passportAvatar.alt = '';
    ui.passportAvatar.hidden = true;
    ui.passportShare.disabled = true;
    ui.passportBody.textContent = '';
    const loading = document.createElement('div');
    loading.className = 'passport-loading';
    loading.textContent = '⏳ Загружаем данные игрока...';
    ui.passportBody.appendChild(loading);
    ui.passportNote.textContent = 'Данные приходят с публичного зеркала Mojang.';
    ui.passportCapeBtn.hidden = true;
    ui.passportCopyUuid.disabled = true;
}

function renderPassportError(kind) {
    currentPassport = null;
    ui.passportSub.textContent = 'Нет данных';
    ui.passportBody.textContent = '';

    let text = 'Не удалось получить профиль. Проверь ник и попробуй ещё раз.';
    if (kind === 'offline') text = 'Нет сети. Подключи интернет и нажми «Ещё раз».';
    else if (kind === 'timeout') text = '⏱ Сервер не ответил. Нажми «Ещё раз» через пару секунд.';
    else if (kind === 'server') text = 'Сервер Mojang временно не работает. Попробуй позже.';
    else if (kind === 'network') text = 'Не удалось связаться с сервером. Проверь интернет и нажми «Ещё раз».';
    else if (kind === 'notfound') text = 'Игрок с таким ником не найден. Проверь ник.';

    const box = document.createElement('div');
    box.className = 'passport-loading';
    box.textContent = text;
    ui.passportBody.appendChild(box);

    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'small-btn';
    retry.innerHTML = icon('refresh') + 'Ещё раз';
    retry.addEventListener('click', () => {
        renderPassportLoading(passportNick);
        loadPassport(passportNick);
    });
    ui.passportBody.appendChild(retry);

    ui.passportAvatar.hidden = true;
    ui.passportCapeBtn.hidden = true;
    ui.passportCopyUuid.disabled = true;
    ui.passportShare.disabled = true;
}

function renderPassport(data, staleTs) {
    currentPassport = data;
    ui.passportTitle.textContent = data.name || passportNick;
    ui.passportSub.textContent = 'Профиль Mojang';
    ui.passportAvatar.hidden = false;
    ui.passportAvatar.src = 'https://mc-heads.net/avatar/' + encodeURIComponent(data.uuidRaw || data.name) + '/128';
    ui.passportAvatar.alt = 'Голова игрока ' + (data.name || '');
    ui.passportShare.disabled = false;
    ui.passportBody.textContent = '';

    const rows = document.createElement('div');
    rows.className = 'passport-rows';

    const uuid = document.createElement('span');
    uuid.textContent = data.uuid || '—';
    rows.appendChild(passportRow('UUID', uuid, true));

    const model = document.createElement('span');
    model.textContent = data.slim ? 'Тонкая (slim)' : 'Классическая';
    rows.appendChild(passportRow('Модель', model));

    const skin = document.createElement('span');
    skin.textContent = data.defaultSkin ? 'Стандартный скин' : 'Свой скин';
    rows.appendChild(passportRow('Скин', skin));

    const cape = document.createElement('span');
    cape.className = 'passport-cape';
    if (data.capeUrl) {
        const preview = document.createElement('img');
        preview.src = data.capeUrl;
        preview.alt = 'Плащ игрока ' + (data.name || '');
        cape.appendChild(preview);
        const text = document.createElement('span');
        text.textContent = 'Есть';
        cape.appendChild(text);
    } else {
        cape.textContent = 'Нет';
    }
    rows.appendChild(passportRow('Плащ', cape));

    ui.passportBody.appendChild(rows);

    const history = document.createElement('div');
    history.className = 'passport-history';
    const historyTitle = document.createElement('div');
    historyTitle.className = 'passport-history-title';
    historyTitle.textContent = 'История ников';
    history.appendChild(historyTitle);

    const names = (data.history || [])
        .map((item) => (typeof item === 'string' ? item : item && (item.name || item.username)))
        .filter(Boolean);

    if (names.length > 1) {
        const list = document.createElement('div');
        list.className = 'passport-history-list';
        names.forEach((name) => {
            const chip = document.createElement('span');
            chip.className = 'passport-history-name';
            chip.textContent = name;
            list.appendChild(chip);
        });
        history.appendChild(list);
        ui.passportNote.textContent = 'Это наблюдаемая история ников. Полную историю Mojang закрыл в 2022 году.';
    } else {
        const none = document.createElement('div');
        none.className = 'passport-history-name';
        none.textContent = 'Старые ники недоступны';
        history.appendChild(none);
        ui.passportNote.textContent = 'Mojang закрыл историю ников в 2022 году, поэтому старые имена больше не отдают.';
    }

    ui.passportBody.appendChild(history);

    ui.passportCapeBtn.hidden = !data.capeUrl;
    ui.passportCopyUuid.disabled = !data.uuid;

    if (staleTs) {
        ui.passportSub.textContent = 'Из памяти · ' + formatCacheDate(staleTs);
        ui.passportNote.textContent = 'Сохранено ' + formatCacheDate(staleTs) +
            '. ' + ui.passportNote.textContent;
    }
}

/* Фильтры «Модов»: кнопка + плавно выезжающий список */
const MODS_FILTERS = [];
function modsFilterHeight(filter) { return Math.min(filter.list.scrollHeight, 252); }
function modsFilterClose(filter) {
    if (!filter || filter.pick.getAttribute('aria-expanded') !== 'true') return;
    filter.pick.setAttribute('aria-expanded', 'false');
    filter.pick.classList.remove('is-open');
    filter.filter.classList.remove('is-open');
    filter.menu.setAttribute('aria-hidden', 'true');
    filter.menu.style.maxHeight = filter.menu.getBoundingClientRect().height + 'px';
    requestAnimationFrame(() => { filter.menu.style.maxHeight = '0px'; });
    clearTimeout(filter.upTimer);
    filter.upTimer = setTimeout(() => { filter.filter.classList.remove('is-up'); }, 300);
}
function modsFilterOpen(filter) {
    MODS_FILTERS.forEach(f => { if (f !== filter) modsFilterClose(f); });
    let listH = modsFilterHeight(filter);
    const sheet = filter.pick.closest('.passport-sheet') || filter.pick.closest('.settings-sheet');
    let up = false;
    if (sheet && sheet.classList.contains('settings-sheet')) {
        // В шторке настроек список открывается вверх, чтобы не уходить за край.
        up = true;
        const sr = sheet.getBoundingClientRect();
        const pr = filter.pick.getBoundingClientRect();
        const above = pr.top - sr.top;
        if (above < listH + 16) listH = Math.max(80, above - 16);
    } else if (sheet) {
        const sr = sheet.getBoundingClientRect();
        const pr = filter.pick.getBoundingClientRect();
        const below = sr.bottom - pr.bottom;
        up = below < listH + 16 && (pr.top - sr.top) > listH + 16;
    }
    clearTimeout(filter.upTimer);
    filter.filter.classList.toggle('is-up', up);
    filter.pick.setAttribute('aria-expanded', 'true');
    filter.pick.classList.add('is-open');
    filter.filter.classList.add('is-open');
    filter.menu.setAttribute('aria-hidden', 'false');
    filter.menu.style.maxHeight = '0px';
    requestAnimationFrame(() => { filter.menu.style.maxHeight = listH + 'px'; });
}
function closeAllModsFilters() { MODS_FILTERS.forEach(modsFilterClose); }
function enhanceToolSelects() {
    const selects = Array.from(document.querySelectorAll('#toolsOverlay select')).filter((sel) => sel.id !== 'toolSeedScale' && !sel.classList.contains('mods-native') && !(sel.parentElement && sel.parentElement.classList.contains('mods-filter')));
    selects.forEach((sel) => {
        const label = document.querySelector('label[for="' + sel.id + '"]');
        const title = label ? label.textContent.trim() : sel.id;
        const filter = document.createElement('div');
        filter.className = 'mods-filter tool-filter';
        const pick = document.createElement('button');
        pick.type = 'button';
        pick.className = 'mods-pick';
        pick.setAttribute('aria-expanded', 'false');
        const titleEl = document.createElement('span');
        titleEl.className = 'mods-pick-title';
        titleEl.textContent = title;
        const valueEl = document.createElement('span');
        valueEl.className = 'mods-pick-value';
        const caret = document.createElement('span');
        caret.className = 'mods-pick-caret';
        caret.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-chevron-down"></use></svg>';
        pick.append(titleEl, valueEl, caret);
        const menu = document.createElement('div');
        menu.className = 'mods-menu';
        menu.setAttribute('aria-hidden', 'true');
        const list = document.createElement('div');
        list.className = 'mods-menu-list';
        menu.appendChild(list);
        const parent = sel.parentNode;
        parent.insertBefore(filter, sel);
        filter.appendChild(pick);
        sel.classList.add('mods-native');
        sel.tabIndex = -1;
        sel.setAttribute('aria-hidden', 'true');
        filter.appendChild(sel);
        filter.appendChild(menu);
        const f = { filter, sel, pick, valueEl, menu, list, items: [] };
        Array.from(sel.options).forEach((opt) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'mods-option';
            item.setAttribute('role', 'option');
            item.dataset.value = opt.value;
            item.textContent = opt.textContent;
            item.addEventListener('click', () => {
                if (sel.value !== opt.value) {
                    sel.value = opt.value;
                    modsFilterSync(f);
                    sel.dispatchEvent(new Event('change', { bubbles: true }));
                }
                modsFilterClose(f);
            });
            list.appendChild(item);
            f.items.push(item);
        });
        pick.addEventListener('click', (e) => {
            e.stopPropagation();
            if (pick.getAttribute('aria-expanded') === 'true') modsFilterClose(f);
            else modsFilterOpen(f);
        });
        MODS_FILTERS.push(f);
        modsFilterSync(f);
    });
}
function modsFilterSync(filter) {
    const opt = filter.sel.options[filter.sel.selectedIndex];
    const text = opt ? opt.textContent : '';
    if (filter.valueEl) filter.valueEl.textContent = text;
    filter.pick.classList.toggle('is-changed', filter.sel.value !== '');
    filter.items.forEach(item => {
        const on = item.dataset.value === filter.sel.value;
        item.classList.toggle('is-active', on);
        item.setAttribute('aria-selected', on ? 'true' : 'false');
    });
}
function enhanceSelect(sel, title) {
    if (!sel || sel.dataset.enhanced === '1') return null;
    sel.dataset.enhanced = '1';
    const filter = document.createElement('div');
    filter.className = 'mods-filter settings-filter';
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'mods-pick';
    pick.setAttribute('aria-expanded', 'false');
    const titleEl = document.createElement('span');
    titleEl.className = 'mods-pick-title';
    titleEl.textContent = title || 'Выбор';
    const valueEl = document.createElement('span');
    valueEl.className = 'mods-pick-value';
    const caret = document.createElement('span');
    caret.className = 'mods-pick-caret';
    caret.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-chevron-down"></use></svg>';
    pick.append(titleEl, valueEl, caret);
    const menu = document.createElement('div');
    menu.className = 'mods-menu';
    menu.setAttribute('aria-hidden', 'true');
    const list = document.createElement('div');
    list.className = 'mods-menu-list';
    menu.appendChild(list);
    const parent = sel.parentNode;
    parent.insertBefore(filter, sel);
    filter.appendChild(pick);
    sel.classList.add('mods-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    filter.appendChild(sel);
    filter.appendChild(menu);
    const f = { filter, sel, pick, valueEl, menu, list, items: [] };
    Array.from(sel.options).forEach((opt) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'mods-option';
        item.setAttribute('role', 'option');
        item.dataset.value = opt.value;
        item.textContent = opt.textContent;
        item.addEventListener('click', () => {
            if (sel.value !== opt.value) {
                sel.value = opt.value;
                modsFilterSync(f);
                sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
            modsFilterClose(f);
        });
        list.appendChild(item);
        f.items.push(item);
    });
    pick.addEventListener('click', (e) => {
        e.stopPropagation();
        if (pick.getAttribute('aria-expanded') === 'true') modsFilterClose(f);
        else modsFilterOpen(f);
    });
    MODS_FILTERS.push(f);
    modsFilterSync(f);
    return f;
}
function setupModsFilters() {
    const map = [
        ['modsCategory', 'modsPickCategory', 'modsPickValueCategory', 'modsMenuCategory'],
        ['modsLoader', 'modsPickLoader', 'modsPickValueLoader', 'modsMenuLoader'],
        ['modsVersion', 'modsPickVersion', 'modsPickValueVersion', 'modsMenuVersion'],
        ['modsSort', 'modsPickSort', 'modsPickValueSort', 'modsMenuSort'],
        ['bedrockSort', 'bedrockPickSort', 'bedrockPickValueSort', 'bedrockMenuSort']
    ];
    map.forEach(ids => {
        const sel = $(ids[0]), pick = $(ids[1]), valueEl = $(ids[2]), menu = $(ids[3]);
        if (!sel || !pick || !menu) return;
        const list = menu.querySelector('.mods-menu-list') || menu;
        const filter = { filter: pick.parentElement, sel, pick, valueEl, menu, list, items: [] };
        Array.from(sel.options).forEach(opt => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'mods-option';
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', 'false');
            item.dataset.value = opt.value;
            item.textContent = opt.textContent;
            item.addEventListener('click', () => {
                if (sel.value !== opt.value) {
                    sel.value = opt.value;
                    modsFilterSync(filter);
                    sel.dispatchEvent(new Event('change', { bubbles: true }));
                }
                modsFilterClose(filter);
            });
            list.appendChild(item);
            filter.items.push(item);
        });
        pick.addEventListener('click', (e) => {
            e.stopPropagation();
            if (pick.getAttribute('aria-expanded') === 'true') modsFilterClose(filter);
            else modsFilterOpen(filter);
        });
        MODS_FILTERS.push(filter);
        modsFilterSync(filter);
    });
    if (!MODS_FILTERS.length) return;
    document.addEventListener('pointerdown', (e) => {
        MODS_FILTERS.forEach(f => {
            if (f.pick.getAttribute('aria-expanded') !== 'true') return;
            if (f.filter.contains(e.target)) return;
            modsFilterClose(f);
        });
    }, true);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAllModsFilters();
    });
}

function openMods() {
    if (!modsUi.overlay) return;
    modsTrigger = document.activeElement;
    pushSheet('mods');
    modsUi.overlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (modsUi.close) modsUi.close.focus();
    if (modsUi.reset) modsUi.reset.onclick = () => {
        if (modsUi.category) modsUi.category.value = '';
        if (modsUi.loader) modsUi.loader.value = '';
        if (modsUi.version) modsUi.version.value = '';
        if (modsUi.sort) modsUi.sort.value = 'downloads';
        if (modsUi.query) modsUi.query.value = '';
        try { removeStorage('mc_mod_profile'); } catch (e) {}
        loadMods(true);
        haptic();
    };
    try {
        const raw = readStorage('mc_mod_profile');
        if (raw) {
            const p = JSON.parse(raw);
            if (p.category !== undefined && modsUi.category) modsUi.category.value = p.category;
            if (p.loader !== undefined && modsUi.loader) modsUi.loader.value = p.loader;
            if (p.version !== undefined && modsUi.version) modsUi.version.value = p.version;
            if (p.sort !== undefined && modsUi.sort) modsUi.sort.value = p.sort;
        }
    } catch (e) {}
    if (!MODS.fetched) { MODS.fetched = true; loadMods(true); }
    setTimeout(() => modsUi.query && modsUi.query.focus({ preventScroll: true }), 60);
}
function closeMods() {
    if (!modsUi.overlay || modsUi.overlay.hidden) return;
    modsUi.overlay.hidden = true;
    closeAllModsFilters();
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (modsTrigger && modsTrigger.focus) modsTrigger.focus();
}
function modsExternalUrl() {
    const q = encodeURIComponent((modsUi.query.value || '').trim());
    if (MODS.source === 'curse') return 'https://www.curseforge.com/minecraft/search?search=' + q;
    return 'https://www.minecraft-inside.ru/mods/?q=' + q;
}
function modsSetSource(src) {
    MODS.source = src;
    [modsUi.srcModrinth, modsUi.srcCurse, modsUi.srcInside].forEach(b => b && b.classList.remove('is-active'));
    const btn = src === 'curse' ? modsUi.srcCurse : (src === 'inside' ? modsUi.srcInside : modsUi.srcModrinth);
    if (btn) btn.classList.add('is-active');
    const ext = src !== 'modrinth';
    modsUi.more.hidden = true;
    modsUi.error.hidden = true;
    modsUi.status.textContent = '';
    if (ext) {
        modsUi.status.textContent = 'Откроется поиск на сайте источника.';
        const a = document.createElement('a');
        a.href = modsExternalUrl(); a.target = '_blank'; a.rel = 'noopener';
        a.className = 'small-btn wide mods-open-link';
        a.innerHTML = icon('globe') + (src === 'curse' ? 'Открыть поиск на CurseForge' : 'Открыть поиск на Minecraft Inside');
        modsUi.list.textContent = '';
        modsUi.list.append(a);
        modsUi.list.hidden = false;
    } else if (MODS.fetched) {
        loadMods(true);
    } else {
        MODS.fetched = true;
        loadMods(true);
    }
}
function modsFmt(n) { const x = Number(n) || 0; if (x >= 1e6) return (x / 1e6).toFixed(1) + ' млн'; if (x >= 1e3) return (x / 1e3).toFixed(1) + ' тыс.'; return String(Math.round(x)); }
function modsFmtDate(ico) { try { return new Date(ico).toLocaleDateString('ru-RU', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return ''; } }
function modsCard(h) {
    const card = document.createElement('article'); card.className = 'mod-card mod-card-tap'; card.setAttribute('role', 'button'); card.setAttribute('tabindex', '0'); card.setAttribute('aria-label', 'Open card: ' + (h.title || 'mod'));
    card.addEventListener('click', () => openModDetail(h, card));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModDetail(h, card); } });
    const head = document.createElement('div'); head.className = 'mod-card-head';
    if (h.icon_url) { const img = document.createElement('img'); img.className = 'mod-icon'; img.src = h.icon_url; img.alt = ''; img.loading = 'lazy'; head.append(img); }
    const titles = document.createElement('div'); titles.className = 'mod-titles';
    const t = document.createElement('div'); t.className = 'mod-title'; t.textContent = h.title || 'Мод';
    const a = document.createElement('div'); a.className = 'mod-author'; a.textContent = h.author ? ('от ' + h.author) : '';
    titles.append(t, a); head.append(titles);
    const d = document.createElement('p'); d.className = 'mod-desc'; d.textContent = h.description || '';
    const tags = document.createElement('div'); tags.className = 'mod-tags';
    const allCats = h.display_categories || h.categories || [];
    const selectedLoader = modsUi.loader && modsUi.loader.value;
    const orderedCats = selectedLoader && allCats.indexOf(selectedLoader) !== -1
        ? [selectedLoader].concat(allCats.filter(c => c !== selectedLoader))
        : allCats;
    orderedCats.slice(0, 4).forEach(c => { const s2 = document.createElement('span'); s2.className = 'mod-tag' + (c === selectedLoader ? ' mod-tag-loader' : ''); s2.textContent = c; tags.append(s2); });
    (h.versions || []).filter(v => String(v).charAt(0) === '1').slice(-3).forEach(v => { const s2 = document.createElement('span'); s2.className = 'mod-tag mod-tag-ver'; s2.textContent = v; tags.append(s2); });
    const meta = document.createElement('div'); meta.className = 'mod-meta';
    meta.innerHTML = icon('arrow-down') + modsFmt(h.downloads) + ' · ' + modsFmtDate(h.date_created);
    const actions = document.createElement('div'); actions.className = 'mod-actions';
    const dl = document.createElement('button'); dl.type = 'button'; dl.className = 'small-btn mod-dl'; dl.innerHTML = icon('download') + 'Скачать .jar';
    dl.addEventListener('click', (e) => { e.stopPropagation(); downloadModFile(h.latest_version, (h.title || 'mod')); });
    const page = document.createElement('a'); page.className = 'small-btn mod-page'; page.target = '_blank'; page.rel = 'noopener';
    page.href = 'https://modrinth.com/mod/' + encodeURIComponent(h.slug || h.project_id);
    page.innerHTML = 'Страница мода ' + icon('external');
    page.addEventListener('click', (e) => e.stopPropagation());
    const favPayload = { type: 'mod', id: h.project_id || h.slug, title: h.title || 'Мод', thumb: h.icon_url || '', meta: h.author || '', data: h };
    const favBtn = favStarBtn('mod', h.project_id || h.slug, favPayload);
    actions.append(dl, page, favBtn);
    card.append(head, d, tags, meta, actions);
    return card;
}
/* v10.08: мост с Android-приложением (Minecraft Hub). В Telegram и браузере его нет. */
const appDownloadCallbacks = new Map();
let appDownloadSeq = 0;

function appBridge() {
    try { return window.MCHubAndroid || null; } catch (e) { return null; }
}

function appSaveBlob(blob, fileName) {
    const B = appBridge();
    if (!B || typeof B.saveBase64Sync !== 'function') return Promise.resolve('no');
    return new Promise((resolve) => {
        try {
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const s = String(reader.result || '');
                    const comma = s.indexOf(',');
                    if (comma < 0) { resolve('fail'); return; }
                    const res = B.saveBase64Sync(fileName, blob.type || 'application/octet-stream', s.slice(comma + 1));
                    resolve(res ? 'fail' : 'ok');
                } catch (e) { resolve('fail'); }
            };
            reader.onerror = () => resolve('fail');
            reader.readAsDataURL(blob);
        } catch (e) { resolve('fail'); }
    });
}

function appDownload(url, fileName) {
    const B = appBridge();
    if (!B || typeof B.downloadUrlAsync !== 'function') return Promise.resolve({ state: 'no', info: '' });
    return new Promise((resolve) => {
        const id = 'dl' + (++appDownloadSeq) + '_' + Date.now();
        appDownloadCallbacks.set(id, (state, info) => resolve({ state: state, info: String(info || '') }));
        try { B.downloadUrlAsync(url, fileName, id); }
        catch (e) { appDownloadCallbacks.delete(id); resolve({ state: 'fail', info: '' }); }
    });
}

window.__mcHubDownloadResult = function (id, ok, info) {
    const cb = appDownloadCallbacks.get(id);
    if (!cb) return;
    appDownloadCallbacks.delete(id);
    cb(ok ? 'ok' : 'fail', info);
};

async function saveDownload(url, fileName) {
    if (inTelegram && tg && typeof tg.downloadFile === 'function') {
        notify('Файл скачивается');
        haptic('medium');
        tg.downloadFile({ url: url, file_name: fileName }, (ok) => {
            if (ok) notify('Файл сохранён в загрузках Telegram');
            else notify('Скачивание отменено');
        });
        return;
    }
    const B = appBridge();
    if (B && typeof B.downloadUrlAsync === 'function') {
        notify('Скачивание началось');
        haptic('medium');
        const res = await appDownload(url, fileName);
        if (res.state === 'ok') notify(res.info ? 'Сохранено в Загрузки: ' + res.info : 'Файл сохранён в Загрузки');
        else if (res.state === 'fail') notify('Не удалось скачать файл');
        return;
    }
    const a = document.createElement('a');
    a.href = url; a.download = fileName;
    a.target = '_blank'; a.rel = 'noopener';
    document.body.append(a); a.click(); a.remove();
    notify('Скачивание началось');
}
async function downloadModFile(versionId, title) {
    if (!versionId) { notify('Файл не найден'); return; }
    try {
        const res = await fetch('https://api.modrinth.com/v2/version/' + encodeURIComponent(versionId), { headers: { 'User-Agent': 'MinecraftHub/' + APP_VERSION + '' } });
        if (!res.ok) throw new Error('bad');
        const v = await res.json();
        const f = (v.files || []).find(x => x.primary) || (v.files || [])[0];
        if (!f || !f.url) { notify('Файл не найден'); return; }
        saveDownload(f.url, f.filename || (title + '.jar'));
    } catch (e) { notify('Не удалось скачать'); }
}
async function loadMods(reset) {
    if (MODS.loading) return;
    if (reset) { MODS.offset = 0; MODS.total = 0; MODS.seen = new Set(); modsUi.list.textContent = ''; }
    MODS.loading = true;
    modsUi.error.hidden = true;
    modsUi.status.textContent = 'Загружаем моды…';
    const facets = [['project_type:mod']];
    const cat = modsUi.category.value; const ldr = modsUi.loader && modsUi.loader.value; const ver = modsUi.version.value;
    if (cat) facets.push(['categories:' + cat]);
    if (ldr) facets.push(['categories:' + ldr]);
    if (ver) facets.push(['versions:' + ver]);
    const params = new URLSearchParams({
        query: modsUi.query.value.trim(), facets: JSON.stringify(facets),
        limit: '20', offset: String(MODS.offset), index: modsUi.sort.value
    });
    try {
        const res = await fetch('https://api.modrinth.com/v2/search?' + params.toString(), { headers: { 'User-Agent': 'MinecraftHub/' + APP_VERSION + '' } });
        if (!res.ok) throw new Error('bad');
        const data = await res.json();
        MODS.total = data.total_hits || 0;
        MODS.offset += (data.hits || []).length;
        let added = 0;
        (data.hits || []).forEach(h => { if (!MODS.seen.has(h.project_id)) { MODS.seen.add(h.project_id); modsUi.list.append(modsCard(h)); added++; } });
        modsUi.status.textContent = added ? ('Показано ' + MODS.seen.size + ' из ' + MODS.total) : '';
        modsUi.more.hidden = !(MODS.offset < MODS.total && added > 0);
        if (!MODS.seen.size) modsUi.status.textContent = 'Ничего не нашлось. Попробуй другой запрос.';
    } catch (e) {
        modsUi.error.hidden = false;
        modsUi.errorTitle.textContent = 'Моды не загрузились';
        modsUi.errorText.textContent = 'Нет связи с Modrinth. Проверь сеть и попробуй ещё раз.';
    } finally { MODS.loading = false; }
}

/* Bedrock: поиск аддонов на GitHub и файлы .mcaddon из релизов */
function openBedrock() {
    if (!bedrockUi.overlay) return;
    bedrockTrigger = document.activeElement;
    pushSheet('bedrock');
    bedrockUi.overlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (bedrockUi.close) bedrockUi.close.focus();
    if (!BEDROCK.fetched) { BEDROCK.fetched = true; loadBedrock(true); }
    setTimeout(() => bedrockUi.query && bedrockUi.query.focus({ preventScroll: true }), 60);
}
function closeBedrock() {
    if (!bedrockUi.overlay || bedrockUi.overlay.hidden) return;
    bedrockUi.overlay.hidden = true;
    closeAllModsFilters();
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (bedrockTrigger && bedrockTrigger.focus) bedrockTrigger.focus();
}
function bedrockSearchUrl() {
    const typed = (bedrockUi.query.value || '').trim();
    const words = typed ? typed + ' bedrock' : 'minecraft bedrock (addon OR mcaddon OR mcpack)';
    let url = GITHUB_API + '/search/repositories?q=' + encodeURIComponent(words) +
        '&per_page=' + BEDROCK_PAGE + '&page=' + BEDROCK.page;
    const sort = bedrockUi.sort ? bedrockUi.sort.value : 'stars';
    if (sort !== 'best') url += '&sort=' + encodeURIComponent(sort) + '&order=desc';
    return url;
}
// только служебные невидимые знаки: эмоции в описаниях оставляем как есть
function bedrockClean(text) {
    return String(text || '')
        .replace(/[\u200B-\u200D\uFE0F]/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
}
function bedrockReadFiles() {
    try {
        const raw = readStorage(BEDROCK_FILES_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        Object.keys(data).forEach((key) => {
            const item = data[key];
            if (item && item.name && Date.now() - (item.ts || 0) < BEDROCK_FILE_TTL) BEDROCK_FILES.set(key, item);
        });
    } catch (e) {  }
}
function bedrockWriteFiles() {
    try {
        const out = {};
        BEDROCK_FILES.forEach((item, key) => { out[key] = item; });
        writeStorage(BEDROCK_FILES_KEY, JSON.stringify(out));
    } catch (e) {  }
}
function bedrockSearchKey() {
    const q = ((bedrockUi.query && bedrockUi.query.value) || '').trim().toLowerCase();
    const sort = (bedrockUi.sort && bedrockUi.sort.value) || 'stars';
    return q + '|' + sort;
}
function bedrockCompactRepo(repo) {
    return {
        full_name: repo.full_name, name: repo.name, description: repo.description || '',
        stargazers_count: repo.stargazers_count || 0, pushed_at: repo.pushed_at || '',
        html_url: repo.html_url || ('https://github.com/' + repo.full_name),
        topics: (repo.topics || []).slice(0, 3),
        owner: repo.owner ? { login: repo.owner.login, avatar_url: repo.owner.avatar_url } : null
    };
}
function bedrockCacheRead(key) {
    try {
        const raw = readStorage(BEDROCK_SEARCH_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || data.key !== key || Date.now() - (data.ts || 0) > BEDROCK_SEARCH_TTL) return null;
        if (!Array.isArray(data.items) || !data.items.length) return null;
        return data;
    } catch (e) { return null; }
}
function bedrockCacheWrite(key, items, total) {
    try {
        writeStorage(BEDROCK_SEARCH_KEY, JSON.stringify({
            key, ts: Date.now(), total: total || 0,
            items: items.slice(0, BEDROCK_PAGE).map(bedrockCompactRepo)
        }));
    } catch (e) { }
}
function bedrockShowFallback() {
    if (!bedrockUi.list) return;
    bedrockUi.list.textContent = '';
    BEDROCK_FALLBACK.forEach(repo => {
        if (BEDROCK.seen.has(repo.full_name)) return;
        BEDROCK.seen.add(repo.full_name);
        bedrockUi.list.append(bedrockCard(repo));
    });
    if (bedrockUi.error) bedrockUi.error.hidden = true;
    if (bedrockUi.more) bedrockUi.more.hidden = true;
    if (bedrockUi.status) bedrockUi.status.textContent = 'GitHub не ответил. Показываем популярные аддоны.';
}
function bedrockSizeLabel(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '';
    if (n >= 1048576) return (n / 1048576).toFixed(1).replace('.', ',') + ' МБ';
    return Math.max(1, Math.round(n / 1024)) + ' КБ';
}
function bedrockPaintFile(el, info, text, btn) {
    if (!el) return;
    el.textContent = '';
    if (info) {
        el.classList.remove('is-err');
        el.insertAdjacentHTML('beforeend', icon('box'));
        const name = document.createElement('span');
        name.className = 'bedrock-file-name'; name.textContent = info.name; name.title = info.name;
        const size = document.createElement('span');
        size.className = 'bedrock-file-size'; size.textContent = bedrockSizeLabel(info.size);
        el.append(name, size);
    } else {
        el.classList.add('is-err');
        el.textContent = text || 'Файл не проверить';
    }
    if (btn) {
        const noFile = !info && /нет файла/i.test(text || '');
        btn.disabled = noFile;
        btn.classList.toggle('is-no-file', noFile);
        btn.setAttribute('aria-disabled', noFile ? 'true' : 'false');
        if (noFile) btn.title = 'В релизе нет файла для скачивания';
        else btn.removeAttribute('title');
    }
}
async function bedrockLoadFile(repo, el, btn) {
    const key = repo.full_name;
    if (!key) return;
    const saved = BEDROCK_FILES.get(key);
    if (saved) { bedrockPaintFile(el, saved, '', btn); return; }
    try {
        const res = await fetch(GITHUB_API + '/repos/' + key + '/releases/latest', {
            headers: { 'Accept': 'application/vnd.github+json' }
        });
        if (res.status === 404) { bedrockPaintFile(el, null, 'В релизе нет файла', btn); return; }
        if (res.status === 403 || res.status === 429) { bedrockPaintFile(el, null, 'Не проверить: лимит GitHub', btn); return; }
        if (!res.ok) { bedrockPaintFile(el, null, 'Файл не проверить', btn); return; }
        const rel = await res.json();
        const assets = (rel.assets || []).filter(a => /\.(mcaddon|mcpack|mcworld)$/i.test(a.name || ''));
        if (!assets.length) { bedrockPaintFile(el, null, 'В релизе нет файла', btn); return; }
        const asset = assets[0];
        const info = { name: asset.name, size: asset.size || 0, url: asset.browser_download_url, ts: Date.now() };
        BEDROCK_FILES.set(key, info);
        bedrockWriteFiles();
        bedrockPaintFile(el, info, '', btn);
    } catch (e) {
        bedrockPaintFile(el, null, 'Файл не проверить', btn);
    }
}
async function bedrockRunFileQueue() {
    if (bedrockFileBusy) return;
    bedrockFileBusy = true;
    while (bedrockFileQueue.length) {
        const job = bedrockFileQueue.shift();
        await bedrockLoadFile(job.repo, job.el, job.btn);
    }
    bedrockFileBusy = false;
}
function bedrockWatchFile(repo, el, btn) {
    const start = () => { bedrockFileQueue.push({ repo, el, btn }); bedrockRunFileQueue(); };
    if (typeof IntersectionObserver === 'undefined') { start(); return; }
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            io.disconnect();
            start();
        });
    }, { rootMargin: '140px' });
    io.observe(el);
}
function bedrockCard(repo) {
    const card = document.createElement('article');
    card.className = 'mod-card bedrock-card mod-card-tap';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Подробнее: ' + (bedrockClean(repo.name || repo.full_name) || 'аддон'));
    card.addEventListener('click', () => openBedrockDetail(repo, card));
    card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBedrockDetail(repo, card); }
    });
    const head = document.createElement('div'); head.className = 'mod-card-head';
    const owner = (repo.owner && repo.owner.login) || '';
    if (repo.owner && repo.owner.avatar_url) {
        const img = document.createElement('img');
        img.className = 'mod-icon'; img.loading = 'lazy'; img.alt = '';
        img.src = repo.owner.avatar_url;
        head.append(img);
    }
    const titles = document.createElement('div'); titles.className = 'mod-titles';
    const title = document.createElement('div'); title.className = 'mod-title';
    title.textContent = bedrockClean(repo.name || repo.full_name) || 'Аддон';
    const author = document.createElement('div'); author.className = 'mod-author';
    author.textContent = 'GitHub · ' + bedrockClean(owner);
    titles.append(title, author);
    head.append(titles);

    const desc = document.createElement('p'); desc.className = 'mod-desc';
    desc.textContent = bedrockClean(repo.description) || 'Описание не указано.';

    const tags = document.createElement('div'); tags.className = 'mod-tags';
    const tag = document.createElement('span'); tag.className = 'mod-tag mod-tag-loader';
    tag.textContent = 'Bedrock';
    tags.append(tag);
    (repo.topics || []).slice(0, 3).forEach(name => {
        const t = document.createElement('span'); t.className = 'mod-tag';
        t.textContent = bedrockClean(name); tags.append(t);
    });

    const meta = document.createElement('div'); meta.className = 'mod-meta';
    meta.innerHTML = icon('star') + modsFmt(repo.stargazers_count) + ' · обновлён ' + modsFmtDate(repo.pushed_at);

    const actions = document.createElement('div'); actions.className = 'mod-actions';
    const dl = document.createElement('button');
    dl.type = 'button'; dl.className = 'small-btn mod-dl';
    dl.innerHTML = icon('download') + 'Скачать .mcaddon';
    dl.addEventListener('click', (e) => { e.stopPropagation(); bedrockDownload(repo, dl); });

    const file = document.createElement('div'); file.className = 'bedrock-file';
    const savedFile = BEDROCK_FILES.get(repo.full_name);
    if (savedFile) bedrockPaintFile(file, savedFile, '', dl);
    else { file.textContent = 'Смотрим файл…'; bedrockWatchFile(repo, file, dl); }
    const page = document.createElement('a');
    page.className = 'small-btn mod-page'; page.target = '_blank'; page.rel = 'noopener';
    page.href = repo.html_url || ('https://github.com/' + (repo.full_name || ''));
    page.innerHTML = 'На GitHub ' + icon('external');
    page.addEventListener('click', (e) => e.stopPropagation());
    const favPayload = { type: 'addon', id: repo.full_name, title: bedrockClean(repo.name || repo.full_name) || 'Аддон', thumb: (repo.owner && repo.owner.avatar_url) || '', meta: (repo.owner && repo.owner.login) || '', data: repo };
    const favBtn = favStarBtn('addon', repo.full_name, favPayload);
    actions.append(dl, page, favBtn);

    card.append(head, desc, tags, meta, file, actions);
    return card;
}
async function bedrockDownload(repo, btn) {
    if (!repo || !repo.full_name) { notify('Проект не найден'); return; }
    if (btn && btn.dataset.busy === '1') return;
    const known = BEDROCK_FILES.get(repo.full_name);
    if (known && known.url) { saveDownload(known.url, known.name); return; }
    // Надпись и размер кнопки не меняем: иначе карточка дёргается.
    if (btn) {
        btn.dataset.busy = '1';
        btn.classList.add('is-busy');
        btn.setAttribute('aria-busy', 'true');
    }
    try {
        const res = await fetch(GITHUB_API + '/repos/' + repo.full_name + '/releases/latest', {
            headers: { 'Accept': 'application/vnd.github+json' }
        });
        if (res.status === 404) { if (btn) { btn.disabled = true; btn.classList.add('is-no-file'); btn.setAttribute('aria-disabled','true'); } notify('В проекте нет релиза с файлом'); return; }
        if (res.status === 403 || res.status === 429) { notify('GitHub: лимит запросов, попробуй позже'); return; }
        if (!res.ok) throw new Error('bad');
        const rel = await res.json();
        const assets = (rel.assets || []).filter(a => /\.(mcaddon|mcpack|mcworld)$/i.test(a.name || ''));
        if (!assets.length) { if (btn) { btn.disabled = true; btn.classList.add('is-no-file'); btn.setAttribute('aria-disabled','true'); } notify('В релизе нет файла .mcaddon'); return; }
        const asset = assets[0];
        BEDROCK_FILES.set(repo.full_name, { name: asset.name, size: asset.size || 0, url: asset.browser_download_url, ts: Date.now() });
        bedrockWriteFiles();
        if (btn) { btn.disabled = false; btn.classList.remove('is-no-file'); btn.setAttribute('aria-disabled','false'); }
        saveDownload(asset.browser_download_url, asset.name);
    } catch (e) {
        notify('Не удалось скачать');
    } finally {
        if (btn) {
            btn.dataset.busy = '';
            btn.classList.remove('is-busy');
            btn.removeAttribute('aria-busy');
        }
    }
}
function bedrockReadmeText(md) {
    return String(md || '')
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/<[^>]+>/g, ' ')
        .replace(/^\s{0,3}#{1,6}\s*/gm, '')
        .replace(/[*_`>]/g, '')
        .replace(/\r/g, '')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}
function bedrockRenderDetailBody() {
    if (!bedrockDetailUi.body) return;
    const original = BEDROCK_DETAIL.text;
    const text = (BEDROCK_DETAIL.showRu && BEDROCK_DETAIL.translated)
        ? BEDROCK_DETAIL.translated
        : (original || bedrockClean((BEDROCK_DETAIL.repo || {}).description) || 'Описание не указано.');
    bedrockDetailUi.body.textContent = text;
    if (bedrockDetailUi.translate) {
        const canTranslate = !!original && !modHasCyrillic(original);
        bedrockDetailUi.translate.hidden = !canTranslate;
        bedrockDetailUi.translate.disabled = false;
        bedrockDetailUi.translate.innerHTML = BEDROCK_DETAIL.showRu
            ? 'Показать оригинал'
            : icon('translate') + 'Перевести на русский';
    }
}
async function bedrockTranslateDetail() {
    if (!BEDROCK_DETAIL.text) return;
    if (BEDROCK_DETAIL.showRu) { BEDROCK_DETAIL.showRu = false; bedrockRenderDetailBody(); return; }
    if (BEDROCK_DETAIL.translated) { BEDROCK_DETAIL.showRu = true; bedrockRenderDetailBody(); return; }
    const btn = bedrockDetailUi.translate;
    if (btn) { btn.disabled = true; btn.textContent = 'Переводим…'; }
    const src = BEDROCK_DETAIL.text;
    try {
        const parts = [];
        for (let i = 0; i < src.length; i += 1500) {
            const chunk = src.slice(i, i + 1500);
            const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=' + encodeURIComponent(chunk);
            const res = await fetch(url);
            if (!res.ok) throw new Error('bad');
            const data = await res.json();
            parts.push(((data && data[0]) || []).map(part => part[0] || '').join(''));
        }
        BEDROCK_DETAIL.translated = parts.join(' ').trim();
        BEDROCK_DETAIL.showRu = true;
        bedrockRenderDetailBody();
    } catch (e) {
        notify('Перевод не загрузился. Проверь сеть.');
        if (btn) btn.disabled = false;
        bedrockRenderDetailBody();
    }
}
async function loadBedrockReadme(repo) {
    if (!bedrockDetailUi.body) return;
    let text = null;
    for (const file of ['README.md', 'readme.md']) {
        try {
            const res = await fetch('https://raw.githubusercontent.com/' + repo.full_name + '/HEAD/' + file, { cache: 'no-store' });
            if (!res.ok) continue;
            text = bedrockReadmeText(await res.text());
            break;
        } catch (e) {  }
    }
    if (BEDROCK_DETAIL.repo !== repo) return;
    BEDROCK_DETAIL.text = text ? (text.length > 3000 ? (text.slice(0, 3000).trim() + '…') : text) : '';
    if (bedrockDetailUi.error) bedrockDetailUi.error.hidden = !!BEDROCK_DETAIL.text;
    bedrockRenderDetailBody();
}
function openBedrockDetail(repo, trigger) {
    if (!bedrockDetailUi.overlay || !repo || !repo.full_name) return;
    BEDROCK_DETAIL.repo = repo;
    BEDROCK_DETAIL.trigger = trigger || document.activeElement;
    if (bedrockDetailUi.share) {
        bedrockDetailUi.share.onclick = (e) => { e.stopPropagation(); shareItem('addon', repo.full_name, bedrockClean(repo.name || repo.full_name) || 'Аддон', ''); };
    }
    BEDROCK_DETAIL.text = '';
    BEDROCK_DETAIL.translated = '';
    BEDROCK_DETAIL.showRu = false;
    if (bedrockDetailUi.translate) bedrockDetailUi.translate.hidden = true;
    const name = bedrockClean(repo.name || repo.full_name) || 'Аддон';
    if (bedrockDetailUi.title) bedrockDetailUi.title.textContent = name;
    if (bedrockDetailUi.author) bedrockDetailUi.author.textContent = 'GitHub · ' + (bedrockClean(repo.owner && repo.owner.login) || repo.full_name);
    if (bedrockDetailUi.icon) {
        if (repo.owner && repo.owner.avatar_url) {
            bedrockDetailUi.icon.src = repo.owner.avatar_url;
            bedrockDetailUi.icon.hidden = false;
        } else bedrockDetailUi.icon.hidden = true;
    }
    if (bedrockDetailUi.meta) {
        bedrockDetailUi.meta.innerHTML = icon('star') + modsFmt(repo.stargazers_count) +
            '  ·  ' + icon('refresh') + 'обновлён ' + modsFmtDate(repo.pushed_at);
    }
    if (bedrockDetailUi.tags) {
        bedrockDetailUi.tags.textContent = '';
        const bedrockTag = document.createElement('span');
        bedrockTag.className = 'mod-tag mod-tag-loader';
        bedrockTag.textContent = 'Bedrock';
        bedrockDetailUi.tags.append(bedrockTag);
        (repo.topics || []).slice(0, 4).forEach(name2 => {
            const tag = document.createElement('span');
            tag.className = 'mod-tag';
            tag.textContent = bedrockClean(name2);
            bedrockDetailUi.tags.append(tag);
        });
    }
    if (bedrockDetailUi.file) {
        bedrockDetailUi.file.classList.remove('is-err');
        const saved = BEDROCK_FILES.get(repo.full_name);
        if (saved) bedrockPaintFile(bedrockDetailUi.file, saved, '', bedrockDetailUi.download);
        else {
            bedrockDetailUi.file.textContent = 'Смотрим файл…';
            bedrockLoadFile(repo, bedrockDetailUi.file, bedrockDetailUi.download);
        }
    }
    if (bedrockDetailUi.download) {
        const savedNow = BEDROCK_FILES.get(repo.full_name);
        const noFileNow = !!bedrockDetailUi.file && bedrockDetailUi.file.classList.contains('is-err') && /нет файла/i.test(bedrockDetailUi.file.textContent || '');
        bedrockDetailUi.download.disabled = noFileNow;
        bedrockDetailUi.download.classList.toggle('is-no-file', noFileNow);
        bedrockDetailUi.download.setAttribute('aria-disabled', noFileNow ? 'true' : 'false');
        bedrockDetailUi.download.onclick = () => bedrockDownload(repo, bedrockDetailUi.download);
    }
    if (bedrockDetailUi.page) bedrockDetailUi.page.href = repo.html_url || ('https://github.com/' + repo.full_name);
    if (bedrockDetailUi.body) bedrockDetailUi.body.textContent = 'Загружаем описание…';
    if (bedrockDetailUi.error) bedrockDetailUi.error.hidden = true;
    pushSheet('bedrockdetail');
    bedrockDetailUi.overlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (bedrockDetailUi.close) bedrockDetailUi.close.focus();
    loadBedrockReadme(repo);
}
function closeBedrockDetail() {
    if (!bedrockDetailUi.overlay || bedrockDetailUi.overlay.hidden) return;
    bedrockDetailUi.overlay.hidden = true;
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    BEDROCK_DETAIL.repo = null;
    if (BEDROCK_DETAIL.trigger && BEDROCK_DETAIL.trigger.focus) BEDROCK_DETAIL.trigger.focus();
}
async function loadBedrock(reset) {
    if (BEDROCK.loading || !bedrockUi.list) return;
    const cacheKey = bedrockSearchKey();
    if (reset) {
        BEDROCK.page = 1; BEDROCK.total = 0; BEDROCK.seen = new Set();
        bedrockUi.list.textContent = '';
    }
    bedrockReadFiles();
    if (reset) {
        const cached = bedrockCacheRead(cacheKey);
        if (cached) {
            cached.items.forEach(repo => {
                if (!repo || !repo.full_name || BEDROCK.seen.has(repo.full_name)) return;
                BEDROCK.seen.add(repo.full_name);
                bedrockUi.list.append(bedrockCard(repo));
            });
            BEDROCK.total = cached.total || 0;
            BEDROCK.page = 2;
            if (bedrockUi.error) bedrockUi.error.hidden = true;
            if (bedrockUi.more) bedrockUi.more.hidden = true;
            if (bedrockUi.status) bedrockUi.status.textContent = 'Показано ' + BEDROCK.seen.size + ' · из кэша';
            return;
        }
    }
    BEDROCK.loading = true;
    if (bedrockUi.error) bedrockUi.error.hidden = true;
    if (bedrockUi.more) bedrockUi.more.hidden = true;
    if (bedrockUi.status) bedrockUi.status.textContent = 'Ищем аддоны на GitHub…';
    try {
        const res = await fetch(bedrockSearchUrl(), { headers: { 'Accept': 'application/vnd.github+json' } });
        if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? 'rate' : 'bad');
        const data = await res.json();
        BEDROCK.total = data.total_count || 0;
        const items = data.items || [];
        const firstPage = BEDROCK.page === 1;
        let added = 0;
        items.forEach(repo => {
            if (BEDROCK.seen.has(repo.full_name)) return;
            BEDROCK.seen.add(repo.full_name);
            bedrockUi.list.append(bedrockCard(repo));
            added++;
        });
        if (firstPage) bedrockCacheWrite(cacheKey, items, BEDROCK.total);
        BEDROCK.page += 1;
        if (bedrockUi.more) bedrockUi.more.hidden = !(added > 0 && BEDROCK.seen.size < 100);
        if (bedrockUi.status) {
            bedrockUi.status.textContent = BEDROCK.seen.size
                ? ('Показано ' + BEDROCK.seen.size + ' · всего найдено ' + modsFmt(BEDROCK.total))
                : 'Ничего не нашлось. Попробуй другое слово.';
        }
    } catch (e) {
        if (!BEDROCK.seen.size) {
            bedrockShowFallback();
        } else if (bedrockUi.status) {
            bedrockUi.status.textContent = e && e.message === 'rate'
                ? 'GitHub: лимит запросов. Список ниже уже загружен.'
                : 'Сеть пропала. Список ниже уже загружен.';
        }
    } finally {
        BEDROCK.loading = false;
    }
}

function modHasCyrillic(text) { return /[А-Яа-яЁё]/.test(String(text || '')); }
function modShowDetailError(title, text) {
    if (!modsUi.detailError) return;
    modsUi.detailError.hidden = false;
    if (modsUi.detailErrorTitle) modsUi.detailErrorTitle.textContent = title;
    if (modsUi.detailErrorText) modsUi.detailErrorText.textContent = text;
}
function modMdInline(text, parent) {
    const str = String(text || '');
    const pattern = /!\[([^\]]*)\]\((https?:[^)\s]+)\)|\[([^\]]+)\]\((https?:[^)\s]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_|`([^`]+)`/g;
    let last = 0;
    let m;
    const pushText = (t) => { if (t) parent.append(document.createTextNode(t)); };
    while ((m = pattern.exec(str)) !== null) {
        pushText(str.slice(last, m.index));
        if (m[1] !== undefined || m[2] !== undefined) {
            const img = document.createElement('img');
            img.src = m[2];
            img.alt = m[1] || '';
            img.loading = 'lazy';
            img.className = 'mod-md-img';
            parent.append(img);
        } else if (m[3] !== undefined) {
            const a = document.createElement('a');
            a.href = m[4];
            a.target = '_blank';
            a.rel = 'noopener';
            a.textContent = m[3];
            parent.append(a);
        } else if (m[5] !== undefined || m[6] !== undefined) {
            const b = document.createElement('strong');
            b.textContent = m[5] !== undefined ? m[5] : m[6];
            parent.append(b);
        } else if (m[7] !== undefined || m[8] !== undefined) {
            const it = document.createElement('em');
            it.textContent = m[7] !== undefined ? m[7] : m[8];
            parent.append(it);
        } else if (m[9] !== undefined) {
            const code = document.createElement('code');
            code.textContent = m[9];
            parent.append(code);
        }
        last = pattern.lastIndex;
    }
    pushText(str.slice(last));
    return parent.childNodes.length > 0;
}
function modMdBlock(lines) {
    const frag = document.createDocumentFragment();
    let i = 0;
    const isBlank = (l) => !String(l).trim();
    const isHr = (l) => /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l);
    const isTableSep = (l) => /^\s*\|?[\s:|-]+\|?\s*$/.test(l) && l.indexOf('-') !== -1;
    while (i < lines.length) {
        const line = lines[i];
        if (isBlank(line)) { i++; continue; }
        if (isHr(line)) {
            const hr = document.createElement('hr');
            hr.className = 'mod-md-hr';
            frag.append(hr);
            i++;
            continue;
        }
        const heading = line.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
            const level = Math.min(heading[1].length + 2, 6);
            const h = document.createElement('h' + level);
            modMdInline(heading[2].trim(), h);
            frag.append(h);
            i++;
            continue;
        }
        if (/^\s*([-*]|\+)\s+/.test(line)) {
            const ul = document.createElement('ul');
            ul.className = 'mod-md-list';
            while (i < lines.length && /^\s*([-*]|\+)\s+/.test(lines[i])) {
                const li = document.createElement('li');
                modMdInline(lines[i].replace(/^\s*([-*]|\+)\s+/, ''), li);
                ul.append(li);
                i++;
            }
            frag.append(ul);
            continue;
        }
        if (/^\s*\d+[.)]\s+/.test(line)) {
            const ol = document.createElement('ol');
            ol.className = 'mod-md-list';
            while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
                const li = document.createElement('li');
                modMdInline(lines[i].replace(/^\s*\d+[.)]\s+/, ''), li);
                ol.append(li);
                i++;
            }
            frag.append(ol);
            continue;
        }
        if (line.trim().indexOf('|') !== -1 && i + 1 < lines.length && isTableSep(lines[i + 1])) {
            const splitRow = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
            const table = document.createElement('table');
            table.className = 'mod-md-table';
            const headRow = splitRow(line);
            const thead = document.createElement('thead');
            const htr = document.createElement('tr');
            headRow.forEach(cell => {
                const th = document.createElement('th');
                modMdInline(cell, th);
                htr.append(th);
            });
            thead.append(htr);
            table.append(thead);
            const tbody = document.createElement('tbody');
            i += 2;
            while (i < lines.length && !isBlank(lines[i]) && lines[i].trim().indexOf('|') !== -1) {
                const tr = document.createElement('tr');
                splitRow(lines[i]).forEach(cell => {
                    const td = document.createElement('td');
                    modMdInline(cell, td);
                    tr.append(td);
                });
                tbody.append(tr);
                i++;
            }
            table.append(tbody);
            frag.append(table);
            continue;
        }
        if (/^\s*>/.test(line)) {
            const quoteLines = [];
            while (i < lines.length && /^\s*>/.test(lines[i])) {
                quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
                i++;
            }
            const bq = document.createElement('blockquote');
            bq.className = 'mod-md-quote';
            bq.append(modMdBlock(quoteLines));
            frag.append(bq);
            continue;
        }
        const paraLines = [line];
        i++;
        while (i < lines.length && !isBlank(lines[i])
            && !/^(#{1,6})\s+/.test(lines[i])
            && !/^\s*([-*]|\+)\s+/.test(lines[i])
            && !/^\s*\d+[.)]\s+/.test(lines[i])
            && !/^\s*>/.test(lines[i])
            && !isHr(lines[i])) {
            paraLines.push(lines[i]);
            i++;
        }
        const para = document.createElement('p');
        modMdInline(paraLines.join(' '), para);
        frag.append(para);
    }
    return frag;
}
function modRenderMarkdown(text) {
    const frag = document.createDocumentFragment();
    const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    let i = 0;
    while (i < lines.length) {
        if (/^\s*```/.test(lines[i])) {
            i++;
            const codeLines = [];
            while (i < lines.length && !/^\s*```/.test(lines[i])) {
                codeLines.push(lines[i]);
                i++;
            }
            if (i < lines.length) i++;
            const pre = document.createElement('pre');
            pre.className = 'mod-md-code';
            const code = document.createElement('code');
            code.textContent = codeLines.join('\n');
            pre.append(code);
            frag.append(pre);
            continue;
        }
        const chunk = [];
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
            chunk.push(lines[i]);
            i++;
        }
        frag.append(modMdBlock(chunk));
    }
    return frag;
}
function modRenderDetailBody() {
    if (!modsUi.detailBody) return;
    const full = MOD_DETAIL.full;
    const original = full ? (full.body || full.description || '') : '';
    const text = (MOD_DETAIL.showRu && MOD_DETAIL.translated) ? MOD_DETAIL.translated : original;
    modsUi.detailBody.textContent = '';
    if (!text) { modsUi.detailBody.textContent = 'Описание не указано.'; return; }
    modsUi.detailBody.append(modRenderMarkdown(text));
    if (modsUi.detailTranslate) {
        const canTranslate = original && !modHasCyrillic(original) && !modHasCyrillic(MOD_DETAIL.hit && MOD_DETAIL.hit.description);
        modsUi.detailTranslate.hidden = !canTranslate;
        modsUi.detailTranslate.disabled = false;
        modsUi.detailTranslate.innerHTML = MOD_DETAIL.showRu ? 'Показать оригинал' : icon('translate') + 'Перевести на русский';
    }
}
async function modLoadFullDetail() {
    const hit = MOD_DETAIL.hit;
    if (!hit) return;
    if (modsUi.detailError) modsUi.detailError.hidden = true;
    if (modsUi.detailStatus) modsUi.detailStatus.textContent = 'Загружаем описание…';
    if (modsUi.detailBody) modsUi.detailBody.textContent = 'Загружаем…';
    try {
        const id = hit.project_id || hit.slug;
        const res = await fetch('https://api.modrinth.com/v2/project/' + encodeURIComponent(id), { headers: { 'User-Agent': 'MinecraftHub/' + APP_VERSION } });
        if (!res.ok) throw new Error('bad');
        MOD_DETAIL.full = await res.json();
        if (MOD_DETAIL.hit !== hit || !modsUi.detailOverlay || modsUi.detailOverlay.hidden) return;
        if (modsUi.detailStatus) modsUi.detailStatus.textContent = '';
        modRenderDetailBody();
    } catch (e) {
        if (MOD_DETAIL.hit !== hit) return;
        if (modsUi.detailStatus) modsUi.detailStatus.textContent = '';
        if (modsUi.detailBody) modsUi.detailBody.textContent = hit.description || 'Описание не указано.';
        modShowDetailError('Описание не загрузилось', 'Нет связи с Modrinth. Короткое описание сверху — то, что было в списке.');
    }
}
async function modTranslateDetail() {
    const full = MOD_DETAIL.full;
    const original = full ? (full.body || full.description || '') : '';
    if (!original) return;
    if (MOD_DETAIL.showRu) { MOD_DETAIL.showRu = false; modRenderDetailBody(); return; }
    if (MOD_DETAIL.translated) { MOD_DETAIL.showRu = true; modRenderDetailBody(); return; }
    if (modsUi.detailTranslate) { modsUi.detailTranslate.disabled = true; modsUi.detailTranslate.textContent = 'Переводим…'; }
    try {
        const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ru&dt=t&q=' + encodeURIComponent(original);
        const res = await fetch(url);
        if (!res.ok) throw new Error('bad');
        const data = await res.json();
        const parts = (data && data[0]) || [];
        MOD_DETAIL.translated = parts.map(pp => pp[0] || '').join('').trim();
        MOD_DETAIL.showRu = true;
        modRenderDetailBody();
    } catch (e) {
        notify('Перевод не загрузился. Проверь сеть.');
        if (modsUi.detailTranslate) { modsUi.detailTranslate.disabled = false; modRenderDetailBody(); }
    }
}
function modFillDetailMeta(full, hit) {
    const proj = full || hit || {};
    const bits = [];
    if (proj.downloads != null) bits.push(icon('arrow-down') + modsFmt(proj.downloads));
    if (proj.followers != null) bits.push(icon('heart') + modsFmt(proj.followers));
    if (proj.date_created) bits.push(icon('calendar') + modsFmtDate(proj.date_created));
    if (proj.date_modified) bits.push(icon('refresh') + modsFmtDate(proj.date_modified));
    if (modsUi.detailMeta) modsUi.detailMeta.innerHTML = bits.join('  ·  ');
    if (modsUi.detailTags) {
        modsUi.detailTags.textContent = '';
        const cats = (proj.display_categories || proj.categories || hit.display_categories || hit.categories || []);
        const selectedLoader = modsUi.loader && modsUi.loader.value;
        cats.forEach(c => {
            const tag = document.createElement('span');
            tag.className = 'mod-tag' + (c === selectedLoader ? ' mod-tag-loader' : '');
            tag.textContent = c;
            modsUi.detailTags.append(tag);
        });
        (hit.versions || []).slice(-5).forEach(v => {
            const tag = document.createElement('span');
            tag.className = 'mod-tag mod-tag-ver';
            tag.textContent = v;
            modsUi.detailTags.append(tag);
        });
    }
}
function openModDetail(h, trigger) {
    if (!modsUi.detailOverlay || !h) return;
    MOD_DETAIL.hit = h;
    MOD_DETAIL.full = null;
    MOD_DETAIL.translated = null;
    MOD_DETAIL.showRu = false;
    MOD_DETAIL.trigger = trigger || document.activeElement;
    if (modsUi.detailShare) {
        modsUi.detailShare.onclick = (e) => { e.stopPropagation(); shareItem('mod', h.slug || h.project_id, h.title || 'Мод', ''); };
    }
    const slug = h.slug || h.project_id;
    if (modsUi.detailTitle) modsUi.detailTitle.textContent = h.title || 'Мод';
    if (modsUi.detailAuthor) modsUi.detailAuthor.textContent = h.author ? ('от ' + h.author) : '';
    if (modsUi.detailShort) modsUi.detailShort.textContent = h.description || '';
    if (modsUi.detailIcon) {
        if (h.icon_url) { modsUi.detailIcon.src = h.icon_url; modsUi.detailIcon.hidden = false; }
        else modsUi.detailIcon.hidden = true;
    }
    if (modsUi.detailPage) modsUi.detailPage.href = 'https://modrinth.com/mod/' + encodeURIComponent(slug);
    if (modsUi.detailDownload) {
        modsUi.detailDownload.disabled = !h.latest_version;
        modsUi.detailDownload.onclick = () => downloadModFile(h.latest_version, h.title || 'mod');
    }
    if (modsUi.detailError) modsUi.detailError.hidden = true;
    if (modsUi.detailTranslate) modsUi.detailTranslate.hidden = true;
    modFillDetailMeta(null, h);
    if (modsUi.detailBody) modsUi.detailBody.textContent = 'Загружаем…';
    pushSheet('moddetail');
    modsUi.detailOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (modsUi.detailClose) modsUi.detailClose.focus();
    modLoadFullDetail();
}
function closeModDetail() {
    if (!modsUi.detailOverlay || modsUi.detailOverlay.hidden) return;
    modsUi.detailOverlay.hidden = true;
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    MOD_DETAIL.hit = null;
    if (MOD_DETAIL.trigger && MOD_DETAIL.trigger.focus) MOD_DETAIL.trigger.focus();
}

function openPassport() {
    const nick = ui.nickname.textContent.trim();
    if (!nick) return;
    passportNick = nick;
    passportTrigger = document.activeElement;
    renderPassportLoading(nick);
    pushSheet('passport');
    ui.passportOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    ui.passportClose.focus();
    updateBackButton();
    loadPassport(nick);
}

function closePassport() {
    if (ui.passportOverlay.hidden) return;
    ui.passportOverlay.hidden = true;
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (passportTrigger && passportTrigger.focus) passportTrigger.focus();
}

async function loadPassport(nick) {
    const cached = passportCache.get(nick.toLowerCase());
    if (cached) {
        renderPassport(cached);
        return;
    }
    try {
        const data = await fetchPassport(nick);
        passportCache.set(nick.toLowerCase(), data);
        savePassportCache(nick, data);
        if (passportNick === nick) renderPassport(data);
    } catch (e) {
        if (passportNick !== nick) return;
        const saved = readPassportCache(nick);
        if (saved) {
            passportCache.set(nick.toLowerCase(), saved.data);
            renderPassport(saved.data, saved.ts);
        } else {
            renderPassportError(e && e.kind);
        }
    }
}

async function copyText(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
        }
        return true;
    } catch (e) {
        return false;
    }
}

async function copyPassportUuid() {
    if (!currentPassport || !currentPassport.uuid) return;
    const ok = await copyText(currentPassport.uuid);
    notify(ok ? 'UUID скопирован!' : ' Не удалось скопировать');
    haptic();
}

async function usePassportCape() {
    if (!currentPassport || !currentPassport.capeUrl) return;
    const url = currentPassport.capeUrl;
    closePassport();
    if (!(await ensureViewer())) {
        notify(' 3D недоступно');
        return;
    }
    capeTexture = url;
    gear = 'cape';
    await renderGear();
    updateGearLabel();
    notify('Настоящий плащ в 3D');
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
        return;
    }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function loadImageSafe(src, timeout = 4000) {
    return new Promise((resolve) => {
        if (!src) { resolve(null); return; }
        let done = false;
        const finish = (value) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            resolve(value);
        };
        const timer = setTimeout(() => finish(null), timeout);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => finish(img);
        img.onerror = () => finish(null);
        img.src = src;
    });
}

function drawPassportCard(data, avatar) {
    const W = 360;
    const H = 520;
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.scale(2, 2);

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0b1220');
    bg.addColorStop(0.55, '#12233d');
    bg.addColorStop(1, '#0a1a2a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(300, 40, 10, 300, 40, 260);
    glow.addColorStop(0, 'rgba(0, 229, 255, 0.35)');
    glow.addColorStop(1, 'rgba(0, 229, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 2;
    roundRect(ctx, 8, 8, W - 16, H - 16, 22);
    ctx.stroke();

    ctx.fillStyle = '#00e5ff';
    ctx.font = '700 10px Montserrat, sans-serif';
    ctx.fillText('MINECRAFT HUB', 24, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 20px Montserrat, sans-serif';
    ctx.fillText('ПАСПОРТ ИГРОКА', 24, 70);

    roundRect(ctx, 24, 94, 88, 88, 16);
    ctx.save();
    ctx.clip();
    if (avatar) {
        ctx.drawImage(avatar, 24, 94, 88, 88);
    } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(24, 94, 88, 88);
    }
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Montserrat, sans-serif';
    ctx.fillText(data.name || passportNick || 'Игрок', 128, 126);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '700 10px Montserrat, sans-serif';
    ctx.fillText('ПРОФИЛЬ MOJANG', 128, 146);
    ctx.fillStyle = '#00e5ff';
    ctx.font = '700 11px Montserrat, sans-serif';
    ctx.fillText(data.slim ? 'ТОНКАЯ МОДЕЛЬ (SLIM)' : 'КЛАССИЧЕСКАЯ МОДЕЛЬ', 128, 166);

    const rows = [
        ['UUID', data.uuid || '—', true],
        ['Модель', data.slim ? 'Тонкая (slim)' : 'Классическая', false],
        ['Скин', data.defaultSkin ? 'Стандартный' : 'Свой скин', false],
        ['Плащ', data.capeUrl ? 'Есть' : 'Нет', false]
    ];

    let y = 218;
    rows.forEach((row) => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.font = '700 9px Montserrat, sans-serif';
        ctx.fillText(row[0].toUpperCase(), 24, y);
        ctx.fillStyle = '#ffffff';
        ctx.font = row[2] ? '700 10px ui-monospace, Menlo, monospace' : '700 12px Montserrat, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(String(row[1]), W - 24, y);
        ctx.textAlign = 'left';

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(24, y + 13);
        ctx.lineTo(W - 24, y + 13);
        ctx.stroke();
        ctx.setLineDash([]);
        y += 42;
    });

    const names = (data.history || [])
        .map((item) => (typeof item === 'string' ? item : item && (item.name || item.username)))
        .filter(Boolean)
        .slice(0, 4);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '700 9px Montserrat, sans-serif';
    ctx.fillText('ИСТОРИЯ НИКОВ', 24, y + 4);

    if (names.length > 1) {
        ctx.font = '700 11px Montserrat, sans-serif';
        let x = 24;
        let lineY = y + 30;
        names.forEach((name) => {
            const width = ctx.measureText(name).width + 20;
            if (x + width > W - 24) { x = 24; lineY += 30; }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
            roundRect(ctx, x, lineY - 14, width, 24, 8);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(name, x + 10, lineY + 2);
            x += width + 8;
        });
    } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.font = '700 11px Montserrat, sans-serif';
        ctx.fillText('Старые ники недоступны', 24, y + 30);
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '700 9px Montserrat, sans-serif';
    ctx.fillText('MINECRAFT HUB · v' + APP_VERSION, 24, H - 26);
    ctx.textAlign = 'right';
    ctx.fillText('3D-скин в Telegram', W - 24, H - 26);
    ctx.textAlign = 'left';

    return canvas;
}

async function sharePassportImage() {
    if (!currentPassport) {
        notify('⏳ Данные ещё загружаются');
        return;
    }
    const data = currentPassport;
    const avatar = await loadImageSafe(
        'https://mc-heads.net/avatar/' + encodeURIComponent(data.uuidRaw || data.name) + '/128'
    );
    const canvas = drawPassportCard(data, avatar);
    if (!canvas) {
        notify(' Не удалось создать картинку');
        return;
    }

    let blob = null;
    try {
        blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    } catch (e) {
        blob = null;
    }
    if (!blob) {
        notify(' Не удалось создать картинку');
        return;
    }

    const safeName = String(data.name || 'player').replace(/[^a-zA-Z0-9_-]/g, '') || 'player';
    const fileName = 'passport-' + safeName + '.png';
    const text = 'Паспорт игрока ' + (data.name || '') + ' в Minecraft Hub';

    const touchDevice = navigator.maxTouchPoints > 0;
    if (touchDevice && typeof File === 'function' && navigator.canShare) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
            const result = await Promise.race([
                navigator.share({ files: [file], title: 'Паспорт ' + safeName, text: text })
                    .then(() => 'ok')
                    .catch((e) => (e && e.name === 'AbortError' ? 'abort' : 'fail')),
                new Promise((resolve) => setTimeout(() => resolve('timeout'), 8000))
            ]);
            if (result === 'ok') {
                haptic('medium');
                return;
            }
            if (result === 'abort') return;
        }
    }

    await saveOrSharePng(blob, fileName, 'Паспорт ' + safeName, text);
}

function tgDownloadFile(url, fileName) {
    if (!inTelegram || !tg || typeof tg.downloadFile !== 'function') return Promise.resolve('no');
    try {
        if (typeof tg.isVersionAtLeast === 'function' && !tg.isVersionAtLeast('8.0')) return Promise.resolve('no');
    } catch (e) {  }
    return new Promise((resolve) => {
        let settled = false;
        let eventHandler = null;
        const cleanup = () => {
            if (eventHandler && typeof tg.offEvent === 'function') {
                try { tg.offEvent('fileDownloadRequested', eventHandler); } catch (e) {  }
            }
        };
        const done = (state) => {
            if (settled) return;
            settled = true;
            cleanup();
            resolve(state);
        };
        try {
            if (typeof tg.onEvent === 'function') {
                eventHandler = (event) => {
                    const status = event && (event.status || (event.detail && event.detail.status));
                    if (status === 'downloading') done('ok');
                    else if (status === 'cancelled') done('no');
                };
                tg.onEvent('fileDownloadRequested', eventHandler);
            }
        } catch (e) {  }
        try {
            tg.downloadFile({ url: url, file_name: fileName }, (ok) => done(ok ? 'ok' : 'no'));
        } catch (e) {
            done('no');
            return;
        }
        // Окно Telegram могла подтвердить не сразу - ждём дольше и не шлём второй запрос поверх.
        setTimeout(() => done('wait'), 30000);
    });
}

async function tgSaveBlob(blob, fileName) {
    // Встроенные загрузки Telegram: сначала blob-ссылка, потом data-ссылка.
    if (!inTelegram || !tg || typeof tg.downloadFile !== 'function') return 'no';
    const blobUrl = URL.createObjectURL(blob);
    try {
        let state = await tgDownloadFile(blobUrl, fileName);
        if (state === 'ok' || state === 'wait') return state;
        const dataUrl = await blobToDataUrl(blob);
        if (dataUrl) {
            state = await tgDownloadFile(dataUrl, fileName);
            if (state === 'ok' || state === 'wait') return state;
        }
        return 'no';
    } finally {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    }
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('read'));
        reader.readAsDataURL(blob);
    });
}

async function saveOrSharePng(blob, fileName, title, text) {
    // В Telegram все файлы идут через встроенную загрузку, без браузера.
    if (inTelegram && tg && typeof tg.downloadFile === 'function') {
        try {
            const dataUrl = await blobToDataUrl(blob);
            if (dataUrl) {
                notify('Готовим файл для Telegram');
                haptic('medium');
                const state = await tgDownloadFile(dataUrl, fileName);
                if (state === 'ok') {
                    notify('Файл сохранён в загрузках Telegram');
                    return;
                }
                if (state === 'wait') return;
            }
        } catch (e) {  }
        // Telegram не принял файл — ниже сохраняем другим способом.
    }

    // v10.08: в Android-приложении сохраняем файл напрямую и ждём результат.
    const appState = await appSaveBlob(blob, fileName);
    if (appState === 'ok') {
        notify('Картинка сохранена');
        haptic('medium');
        return;
    }
    if (appState === 'fail') {
        notify('Не удалось сохранить картинку');
        return;
    }

    const touchDevice = navigator.maxTouchPoints > 0;
    if (touchDevice && typeof File === 'function' && navigator.canShare) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
            const result = await Promise.race([
                navigator.share({ files: [file], title: title, text: text })
                    .then(() => 'ok')
                    .catch((e) => (e && e.name === 'AbortError' ? 'abort' : 'fail')),
                new Promise((resolve) => setTimeout(() => resolve('timeout'), 8000))
            ]);
            if (result === 'ok') {
                haptic('medium');
                return;
            }
            if (result === 'abort') return;
        }
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    notify('Картинка сохранена');
    haptic('medium');
}

function resizeAvatarViewer() {
    if (!avatarViewer) return;
    const rect = ui.avatarCanvas.parentElement.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    setViewerSizeIfChanged(avatarViewer, width, height);
}

function ensureAvatarViewer() {
    if (avatarViewer) return true;
    if (!window.skinview3d || !ui.avatarCanvas) return false;
    try {
        avatarViewer = new window.skinview3d.SkinViewer({
            canvas: ui.avatarCanvas,
            width: 320,
            height: 300,
            skin: DEFAULT_SKIN
        });
        avatarViewer.controls.enableRotate = true;
        avatarViewer.controls.enableZoom = false;
        avatarViewer.controls.enablePan = false;
        avatarViewer.autoRotate = false;
        avatarViewer.renderer.setClearColor(0x000000, 0);
        return true;
    } catch (e) {
        console.error('[Minecraft Hub] Ошибка аватарки:', e);
        return false;
    }
}

async function avatarSkinData(nick) {
    const cached = readSkinCache(nick);
    if (cached) return cached;
    const img = await loadImageSafe(skinUrl(nick), 6000);
    if (!img) return '';
    try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 64;
        canvas.height = img.naturalHeight || 64;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return '';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0);
        return canvas.toDataURL('image/png');
    } catch (e) {
        return '';
    }
}

async function openAvatar() {
    const nick = ui.nickname.textContent.trim();
    if (!nick) return;
    avatarTrigger = document.activeElement;
    ui.avatarSub.textContent = nick + ' · крути пальцем';
    pushSheet('avatar');
    ui.avatarOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    ui.avatarClose.focus();

    if (!ensureAvatarViewer()) {
        notify(' 3D недоступно');
        return;
    }
    resumeViewerIfVisible(avatarViewer);
    requestAnimationFrame(resizeAvatarViewer);
    setTimeout(resizeAvatarViewer, 120);

    ui.avatarSub.textContent = '⏳ Загружаем скин...';
    let loaded = false;
    avatarTexture = '';
    const data = await avatarSkinData(nick);
    if (data) {
        try {
            await avatarViewer.loadSkin(data);
            avatarTexture = data;
            loaded = true;
        } catch (e) {  }
    }
    if (!loaded) {
        try {
            await avatarViewer.loadSkin(skinUrl(nick));
            avatarTexture = skinUrl(nick);
            loaded = true;
        } catch (e) { loaded = false; }
    }
    if (ui.avatarOverlay.hidden) return;
    ui.avatarSub.textContent = loaded
        ? nick + ' · крути пальцем'
        : ' Скин не загрузился. Нажми ещё раз.';
}

function closeAvatar() {
    if (!ui.avatarOverlay || ui.avatarOverlay.hidden) return;
    ui.avatarOverlay.hidden = true;
    pauseViewerIfHidden(avatarViewer);
    resumeViewerIfVisible(viewer);
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (avatarTrigger && avatarTrigger.focus) avatarTrigger.focus();
}

function setAvatarMode(mode) {
    avatarMode = mode === 'head' ? 'head' : 'full';
    ui.avatarModeFull.classList.toggle('is-active', avatarMode === 'full');
    ui.avatarModeHead.classList.toggle('is-active', avatarMode === 'head');
}

function avatarTextureUrl(nick) {
    return skinUrl(nick);
}

function legacySkinTo64x64(img) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h || h * 2 !== w) return null;
    const s = w / 64;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = w;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);

    const mirror = (sx, sy, sw, sh, dx, dy) => {
        ctx.save();
        ctx.translate((dx + sw) * s, dy * s);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx * s, sy * s, sw * s, sh * s, 0, 0, sw * s, sh * s);
        ctx.restore();
    };

    mirror(4, 16, 4, 4, 20, 48);
    mirror(8, 16, 4, 4, 24, 48);
    mirror(0, 20, 4, 12, 24, 52);
    mirror(4, 20, 4, 12, 20, 52);
    mirror(8, 20, 4, 12, 16, 52);
    mirror(12, 20, 4, 12, 28, 52);
    mirror(44, 16, 4, 4, 36, 48);
    mirror(48, 16, 4, 4, 40, 48);
    mirror(40, 20, 4, 12, 40, 52);
    mirror(44, 20, 4, 12, 36, 52);
    mirror(48, 20, 4, 12, 32, 52);
    mirror(52, 20, 4, 12, 44, 52);
    return canvas;
}

async function saveAvatarTexture() {
    const nick = ui.nickname.textContent.trim();
    if (!nick) return;
    const url = avatarTextureUrl(nick);
    const safeName = nick.replace(/[^a-zA-Z0-9_-]/g, '') || 'player';
    const fileName = safeName + '-skin.png';

    ui.avatarSaveTexture.disabled = true;
    ui.avatarSaveTexture.textContent = '⏳ Готовим скин...';

    try {
        const img = await loadImageSafe(url, 8000);
        const fixed = img ? legacySkinTo64x64(img) : null;

        if (fixed) {
            const blob = await new Promise((resolve) => fixed.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error('blob');

            if (inTelegram && tg && typeof tg.downloadFile === 'function') {
                const dataUrl = fixed.toDataURL('image/png');
                const ok = await new Promise((resolve) => {
                    let settled = false;
                    const done = (value) => {
                        if (settled) return;
                        settled = true;
                        resolve(!!value);
                    };
                    try {
                        tg.downloadFile({ url: dataUrl, file_name: fileName }, done);
                    } catch (e) {
                        done(false);
                    }
                    setTimeout(() => done(false), 8000);
                });
                if (ok) {
                    notify('Скин уходит в память телефона');
                    haptic('medium');
                    return;
                }
            }

            await saveOrSharePng(blob, fileName, 'Скин ' + nick, 'Развёртка скина ' + nick + ' из Minecraft Hub');
            return;
        }

        if (inTelegram && tg && typeof tg.downloadFile === 'function') {
            tg.downloadFile({ url: url, file_name: fileName }, (ok) => {
                notify(ok ? 'Скин уходит в память телефона' : ' Скачивание отменено');
            });
            haptic('medium');
            return;
        }

        let blob = null;
        try {
            const response = await fetch(url, { cache: 'no-store' });
            if (response.ok) blob = await response.blob();
        } catch (e) {  }

        if (!blob) {
            const img = await loadImageSafe(url, 8000);
            if (!img) throw new Error('image');
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || 64;
            canvas.height = img.naturalHeight || 64;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) throw new Error('canvas');
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(img, 0, 0);
            blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        }
        if (!blob) throw new Error('blob');

        await saveOrSharePng(blob, fileName, 'Скин ' + nick, 'Развёртка скина ' + nick + ' из Minecraft Hub');
    } catch (e) {
        notify(' Скин не скачался. Попробуй ещё раз.');
    } finally {
        ui.avatarSaveTexture.disabled = false;
        ui.avatarSaveTexture.innerHTML = icon('puzzle') + 'Скачать развёртку скина';
    }
}

function cropVisible(source) {
    const work = document.createElement('canvas');
    work.width = source.width;
    work.height = source.height;
    const workCtx = work.getContext('2d');
    if (!workCtx) return null;
    workCtx.drawImage(source, 0, 0);

    let minX = source.width;
    let maxX = -1;
    let minY = source.height;
    let maxY = -1;
    const data = workCtx.getImageData(0, 0, work.width, work.height).data;
    for (let y = 0; y < work.height; y += 1) {
        for (let x = 0; x < work.width; x += 1) {
            if (data[(y * work.width + x) * 4 + 3] > 16) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    if (maxX < minX || maxY < minY) return null;

    const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.05);
    const x0 = minX - pad;
    const y0 = minY - pad;
    const width = (maxX - minX) + pad * 2;
    const height = (maxY - minY) + pad * 2;

    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(work, x0, y0, width, height, 0, 0, width, height);
    return out;
}

// Лицо для режима «Голова»: берём его прямо из текстуры скина.
async function renderHeadBlob() {
    const img = await loadImageSafe(avatarTexture, 8000);
    if (!img) return null;
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 8, 8, 8, 8, 0, 0, size, size);
    if ((img.naturalHeight || 0) >= 64) ctx.drawImage(img, 40, 8, 8, 8, 0, 0, size, size);
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// Рисуем PNG из того же скина, что видит игрок: свой рендер, без чужих картинок.
async function renderAvatarBlob() {
    if (!avatarTexture || !window.skinview3d) return null;
    if (avatarMode === 'head') return renderHeadBlob();
    const canvas = document.createElement('canvas');
    const view = new window.skinview3d.SkinViewer({ canvas: canvas, width: 1000, height: 1200 });
    try {
        await view.loadSkin(avatarTexture);
        view.autoRotate = false;
        view.renderer.setClearColor(0x000000, 0);
        view.render();
        const cropped = cropVisible(view.renderer.domElement);
        if (!cropped) return null;
        return await new Promise((resolve) => cropped.toBlob(resolve, 'image/png'));
    } catch (e) {
        return null;
    } finally {
        if (typeof view.dispose === 'function') view.dispose();
    }
}

async function saveAvatarImage() {
    const nick = ui.nickname.textContent.trim();
    if (!nick) return;
    const safeName = nick.replace(/[^a-zA-Z0-9_-]/g, '') || 'player';
    const fileName = 'skin-' + safeName + (avatarMode === 'head' ? '-head' : '') + '.png';

    if (!avatarTexture) {
        notify(' Скин не загрузился. Подожди и попробуй ещё раз.');
        return;
    }

    ui.avatarSave.disabled = true;
    ui.avatarSave.textContent = '⏳ Готовим PNG...';

    try {
        const blob = await renderAvatarBlob();
        if (!blob) throw new Error('blob');
        await saveOrSharePng(blob, fileName, 'Скин ' + nick, 'Скин игрока ' + nick + ' из Minecraft Hub');
    } catch (e) {
        notify(' PNG не сохранился. Попробуй ещё раз.');
    } finally {
        ui.avatarSave.disabled = false;
        ui.avatarSave.innerHTML = icon('download') + 'Сохранить PNG';
    }
}

const GALLERY_URL = 'https://mosaicary.com/api/skins';
const GALLERY_LIMIT = 30;
const GALLERY_KEEP = 300;
const STUDIO_BGS = {
    night: ['#2b2a63', '#0f0c29', '#00e5ff'],
    sunset: ['#302b63', '#fc6076', '#ffb36b'],
    grass: ['#8fd3f4', '#56ab2f', '#d9f7a8'],
    snow: ['#cfe8ff', '#b3d4f5', '#ffffff'],
    plain: ['#2a2a2a', '#15181c', '#00e5ff']
};
function hslToHex(h, s, l) {
    const sat = s / 100, light = l / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = sat * Math.min(light, 1 - light);
    const f = (n) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
    return '#' + toHex(f(0)) + toHex(f(8)) + toHex(f(4));
}

// 6 цветов в строке. Блоки: серые, телесные, а дальше по одной строке на тон.
const WORKSHOP_NEUTRALS = [
    '#000000', '#1a1a1a', '#333333', '#4d4d4d', '#666666', '#808080',
    '#999999', '#b3b3b3', '#cccccc', '#e0e0e0', '#f1f1f1', '#ffffff'
];
const WORKSHOP_EARTH = ['#2b1a0e', '#4b2e18', '#6d4520', '#8b5a2b', '#c68642', '#e9c9a8'];
const WORKSHOP_HUES = (() => {
    const list = [];
    const hues = [0, 15, 30, 45, 60, 90, 120, 150, 180, 200, 220, 245, 270, 300, 330];
    const levels = [[70, 20], [68, 34], [62, 48], [58, 63], [52, 80], [45, 92]];
    hues.forEach((hue) => {
        levels.forEach((level) => {
            list.push(hslToHex(hue, level[0], level[1]));
        });
    });
    return list;
})();
const WORKSHOP_COLORS = WORKSHOP_NEUTRALS.concat(WORKSHOP_EARTH, WORKSHOP_HUES);
const WORKSHOP_SCALES = [4, 6, 8, 10, 14, 18, 24, 32];

let skipNextBack = false;
let closingFromPop = false;
let galleryCat = 'popular';
let galleryCache = {};
let galleryTrigger = null;
let galleryMoreObserver = null;
let galleryThumbObserver = null;
const galleryPagesAhead = {};
const galleryState = {
    cat: 'popular',
    page: 0,
    pages: 1,
    total: 0,
    loading: false,
    error: false,
    token: 0,
    items: [],
    seen: new Set()
};
let studioViewer = null;
let studioBg = 'night';
let studioPose = 'idle';
let studioTrigger = null;
let studioBlobUrl = '';
let studioSkinUrl = '';
let studioLabel = '';
let workshopTrigger = null;
let workshopViewer = null;
let workshopTex = null;
let workshopNick = '';
let workshopView = '3d';
let workshopScale = 6;
let workshopTool = 'brush';
let workshopSelection = null;
let workshopSelecting = false;
let workshopSelStart = null;
let workshopClipboard = null;
let workshopMirrorEnabled = false;
let workshopPixelOutlineEnabled = readStorage('mc_workshop_pixel_outline', '0') === '1';
let workshopColor = '#00e5ff';
let workshopUndoStack = [];
let workshopRedoStack = [];
let workshopDrawing = false;
let workshopZoom3d = 1;
let workshopGridTemplate = null;
let workshopPanY = 0;
let workshopPanX = 0;
let workshopPinch = null;
let workshopGesture = null;
const workshopPointers = new Map();

function anySheetOpen() {
    return [ui.passportOverlay, ui.avatarOverlay, ui.whatsNewOverlay, ui.galleryOverlay, ui.studioOverlay, ui.workshopOverlay, modsUi.overlay, modsUi.detailOverlay, bedrockUi.overlay, toolsUi.overlay, myServersUi.overlay, ui.settingsOverlay, ui.favOverlay]
        .some((el) => el && !el.hidden);
}

function syncSheetOpen() {
    document.body.classList.toggle('sheet-open', anySheetOpen());
}

async function skinBlobUrl(url) {
    if (!url) return '';
    try {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) throw new Error('http');
        return URL.createObjectURL(await response.blob());
    } catch (e) {
        return url;
    }
}


/* Умный поиск скинов: человек пишет фразу по-русски, каталог ищет по-английски. */
/* Словарь живёт в gallery-dict.js и грузится только когда нужен поиск. */
let galleryDictPromise = null;
function ensureGalleryDict() {
    if (window.GALLERY_SMART_DICT && window.GALLERY_SMART_PHRASES) return Promise.resolve(true);
    if (!galleryDictPromise) {
        const ver = ((document.querySelector('meta[name="app-version"]') || {}).content || APP_VERSION || '10.13');
        galleryDictPromise = loadScript('gallery-dict.js?v=' + ver)
            .then(() => !!(window.GALLERY_SMART_DICT && window.GALLERY_SMART_PHRASES))
            .catch(() => false);
    }
    return galleryDictPromise;
}
function galleryDict() { return window.GALLERY_SMART_DICT || {}; }
function galleryPhrases() { return window.GALLERY_SMART_PHRASES || []; }
function gallerySmartNormalize(text) {
    return String(text || '').toLowerCase().replace(/ё/g, 'е').replace(/[«»"']/g, ' ').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}
// Одна основа для разных форм слова («учителя», «учителем», «учитель» -> «учител...»).
// Нужна только для поиска ключа в словаре, сам запрос пользователя не меняет.
function galleryWordStem(word) {
    let w = String(word || '');
    const suffixes = ['ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ым', 'ем', 'ом', 'ах', 'ях', 'ую', 'юю', 'ая', 'яя', 'ое', 'ые', 'ий', 'ый', 'ой', 'ать', 'ить', 'ешь', 'ет', 'ут', 'ют', 'ла', 'ло', 'ли', 'ть', 'ти', 'а', 'я', 'у', 'ю', 'е', 'и', 'о', 'ы', 'ь'];
    for (let pass = 0; pass < 2; pass++) {
        let cut = '';
        for (const suf of suffixes) {
            if (w.length - suf.length >= 3 && w.endsWith(suf)) { cut = suf; break; }
        }
        if (!cut) break;
        w = w.slice(0, w.length - cut.length);
    }
    return w.length >= 3 ? w : String(word || '');
}
function galleryDictLookup(word) {
    const dict = galleryDict();
    if (dict.hasOwnProperty(word)) return dict[word];
    const stem = galleryWordStem(word);
    if (stem && stem !== word && dict.hasOwnProperty(stem)) return dict[stem];
    // «педагога» -> в словаре может быть «педагог»; пробуем и наоборот через поиск по ключам.
    for (const key of Object.keys(dict)) {
        if (galleryWordStem(key) === stem) return dict[key];
    }
    return '';
}
function gallerySmartQuery(raw) {
    let text = gallerySmartNormalize(raw);
    if (!text) return '';
    const dict = galleryDict();
    galleryPhrases().forEach(([from, to]) => { text = text.split(from).join(' ' + to + ' '); });
    // Сначала пробуем длинные фразы («кот ниндзя» целиком), потом отдельные слова.
    const words = text.split(' ').filter(Boolean);
    const out = [];
    const seen = new Set();
    const pushVal = (v) => {
        if (!v) return;
        v.split(/\s+/).filter(Boolean).forEach((tok) => {
            const low = tok.toLowerCase();
            if (low === 'skin' || low === 'real') return; // каталог ищет лучше без мусора
            if (!seen.has(low)) { seen.add(low); out.push(tok); }
        });
    };
    let i = 0;
    while (i < words.length) {
        let matched = '';
        for (let len = Math.min(6, words.length - i); len >= 2; len--) {
            const cand = words.slice(i, i + len).join(' ');
            if (dict.hasOwnProperty(cand)) { matched = cand; break; }
        }
        if (matched) {
            pushVal(dict[matched]);
            i += matched.split(' ').length;
            continue;
        }
        const w = words[i];
        if (dict.hasOwnProperty(w)) {
            pushVal(dict[w]);
        } else {
            const byStem = galleryDictLookup(w);
            if (byStem) pushVal(byStem);
            // маленькие русские слова («котик» и т.п.) пробуем через уменьшительные формы словаря
            else {
                const small = w.replace(/(ик|ек|ок|ка|чка)$/, '');
                const bySmall = small && small !== w ? galleryDictLookup(small) : '';
                if (bySmall) pushVal(bySmall);
                else if (/[a-z]/.test(w)) pushVal(w);
                else if (/^\d+$/.test(w)) pushVal(w);
            }
            // незнакомое русское слово без перевода пропускаем: каталог его всё равно не найдёт
        }
        i++;
    }
    let query = out.join(' ').replace(/\s+/g, ' ').trim();
    if (!query) return '';
    return query;
}
// Запасные варианты запроса: полный, без первого слова, без последнего, только главное слово.
// Нужны, когда каталог по полному запросу даёт пусто или 1-2 скина.
function gallerySmartVariants(raw) {
    const full = gallerySmartQuery(raw);
    if (!full) return [];
    const words = full.split(/\s+/).filter(Boolean);
    const variants = [full];
    const add = (v) => { if (v && variants.indexOf(v) === -1) variants.push(v); };
    if (words.length >= 2) {
        add(words.slice(1).join(' '));
        add(words.slice(0, -1).join(' '));
        // главное слово — самое длинное (чаще всего смысл, а не «girl/man»)
        let main = words[0];
        words.forEach((w) => { if (w.length > main.length) main = w; });
        add(main);
        words.forEach((w) => add(w));
    }
    return variants.slice(0, 4);
}
function gallerySmartSearchText() {
    return ui.galleryQuery ? ui.galleryQuery.value.trim() : '';
}
function gallerySetSmartHint(text) {
    if (ui.gallerySmartHint) ui.gallerySmartHint.textContent = text || '';
}
function gallerySearchMode() {
    return !!gallerySmartSearchText();
}

function galleryUrl(cat, page, smartQuery) {
    const smart = smartQuery !== undefined ? smartQuery : (window.__galleryActiveQuery || gallerySmartQuery(gallerySmartSearchText()));
    // В поиске НЕ шлём sort=popular: иначе каталог отдаёт просто популярные скины,
    // а не совпадения. Реальный параметр поиска у Mosaicary — q (все слова должны совпасть:
    // в имени, тегах, имени автора). Без поиска — как раньше, популярные/категория.
    let url = GALLERY_URL + '?size=64&per=' + GALLERY_LIMIT + '&page=' + (page || 1);
    if (smart) url += '&q=' + encodeURIComponent(smart);
    else {
        url += '&sort=popular';
        if (cat && cat !== 'popular') url += '&category=' + encodeURIComponent(cat);
    }
    return url;
}
function gallerySearchWords(query) {
    const q = query !== undefined ? query : gallerySmartQuery(gallerySmartSearchText());
    return q ? String(q).toLowerCase().split(/\s+/).filter(Boolean) : [];
}
function galleryWordTokens(item) {
    const name = String(item.name || '').toLowerCase();
    const tags = Array.isArray(item.tags) ? item.tags.join(' ').toLowerCase() : '';
    const hay = name + ' ' + tags;
    return new Set(hay.split(/[^a-z0-9а-яё]+/i).filter(Boolean));
}
function galleryItemMatches(item) {
    // Строгий фильтр без ложных совпадений: слово запроса должно быть целым словом
    // в имени или тегах скина (не кусочком другого слова: «cat» не матчит «cation»).
    // Для запроса из нескольких слов нужно совпадение не меньше половины слов.
    const words = window.__gallerySearchWords || [];
    if (!words.length) return true;
    const toks = galleryWordTokens(item);
    let hits = 0;
    words.forEach((w) => {
        if (toks.has(w)) hits += 1;
        else if (w.length >= 5 && [...toks].some((t) => t.startsWith(w))) hits += 1; // длинные слова: начало слова тоже зачёт
    });
    const need = words.length <= 1 ? 1 : Math.ceil(words.length / 2);
    return hits >= need;
}
function gallerySortByMatch(items) {
    const words = window.__gallerySearchWords || [];
    if (!words.length) return items;
    const score = (item) => {
        const nameToks = new Set(String(item.name || '').toLowerCase().split(/[^a-z0-9а-яё]+/i).filter(Boolean));
        const tagToks = new Set((Array.isArray(item.tags) ? item.tags.join(' ') : '').toLowerCase().split(/[^a-z0-9а-яё]+/i).filter(Boolean));
        let sc = 0;
        words.forEach((w) => {
            if (nameToks.has(w)) sc += 3;
            else if (tagToks.has(w)) sc += 1;
        });
        return sc;
    };
    return items.map((item, idx) => ({ item, idx, sc: score(item) }))
        .sort((a, b) => (b.sc - a.sc) || (a.idx - b.idx))
        .map((x) => x.item);
}
function galleryEffectiveCat() {
    return gallerySmartSearchText() ? 'smart:' + gallerySmartQuery(gallerySmartSearchText()) : galleryCat;
}

function galleryNumber(value) {
    return Number(value || 0).toLocaleString('ru-RU');
}

function setGalleryMore(text, mode) {
    if (!ui.galleryMore) return;
    ui.galleryMore.hidden = !text;
    ui.galleryMore.disabled = mode === 'loading' || mode === 'done';
    ui.galleryMore.classList.toggle('is-loading', mode === 'loading');
    ui.galleryMore.textContent = text || '';
}

function setGallerySubtitle() {
    if (!ui.gallerySub) return;
    const raw = gallerySmartSearchText();
    if (raw) {
        const q = gallerySmartQuery(raw);
        const label = q ? ('«' + raw + '» → ' + q) : ('«' + raw + '»');
        const shown = galleryState.items ? galleryState.items.length : 0;
        ui.gallerySub.textContent = shown
            ? 'Поиск: ' + label + ' · показано совпадений: ' + galleryNumber(shown) + (galleryState.page < galleryState.pages ? '+' : '')
            : 'Поиск: ' + label;
        return;
    }
    ui.gallerySub.textContent = galleryState.total
        ? 'Каталог Mosaicary · ' + galleryNumber(galleryState.total) + ' скинов'
        : 'Готовые скины по категориям';
}

function updateGalleryMore() {
    if (galleryState.loading) return;
    if (!galleryState.page) {
        setGalleryMore('');
        return;
    }
    if (galleryState.page >= galleryState.pages) {
        setGalleryMore('Это все скины в этой категории', 'done');
        return;
    }
    if (galleryState.error) {
        setGalleryMore(' Не загрузилось. Ещё раз', '');
        return;
    }
    setGalleryMore('Показать ещё', '');
}

function gallerySheet() {
    return ui.galleryMore ? ui.galleryMore.closest('.passport-sheet') : null;
}

function galleryMoreVisible() {
    if (!ui.galleryMore || ui.galleryMore.hidden) return false;
    const sheet = gallerySheet();
    const rect = ui.galleryMore.getBoundingClientRect();
    const top = sheet ? sheet.getBoundingClientRect().top : 0;
    const bottom = sheet ? sheet.getBoundingClientRect().bottom : (window.innerHeight || 0);
    return rect.top < bottom + 120 && rect.bottom > top;
}

function maybeLoadMore() {
    if (galleryState.loading || galleryState.error) return;
    if (!galleryMoreVisible()) return;
    loadMoreGallery();
}

function initGalleryMore() {
    if (galleryMoreObserver || !ui.galleryMore) return;
    if (typeof IntersectionObserver !== 'function') return;
    galleryMoreObserver = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (!galleryMoreVisible()) return;
        loadMoreGallery();
    }, { root: gallerySheet(), rootMargin: '200px 0px' });
    galleryMoreObserver.observe(ui.galleryMore);
}

function galleryThumbObserverInstance() {
    if (galleryThumbObserver) return galleryThumbObserver;
    if (typeof IntersectionObserver !== 'function') return null;
    galleryThumbObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            galleryThumbObserver.unobserve(img);
            if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            }
        });
    }, { root: gallerySheet(), rootMargin: '200px 0px' });
    return galleryThumbObserver;
}

function prefetchGalleryPage(cat, page) {
    if (!cat || !page || page < 1) return;
    const key = cat + '|' + page;
    if (galleryPagesAhead[key]) return;
    galleryPagesAhead[key] = fetchJson(galleryUrl(cat, page), 12000);
    galleryPagesAhead[key].catch(() => { delete galleryPagesAhead[key]; });
}

async function takePrefetchedPage(cat, page) {
    const key = cat + '|' + page;
    const pending = galleryPagesAhead[key];
    if (!pending) return null;
    delete galleryPagesAhead[key];
    try {
        return await pending;
    } catch (e) {
        return null;
    }
}

function resetGalleryState(cat) {
    galleryState.cat = cat;
    galleryState.page = 0;
    galleryState.pages = 1;
    galleryState.total = 0;
    galleryState.loading = false;
    galleryState.error = false;
    galleryState.items = [];
    galleryState.seen = new Set();
}

function takeGalleryPage(data) {
    let list = Array.isArray(data && data.skins) ? data.skins : [];
    if (gallerySearchMode()) {
        // Не показываем случайные популярные скины: только совпадения по имени/тегам,
        // точные совпадения — наверх.
        list = gallerySortByMatch(list.filter(galleryItemMatches));
    }
    const fresh = [];
    list.forEach((item) => {
        if (!item || !item.id || galleryState.seen.has(item.id)) return;
        galleryState.seen.add(item.id);
        fresh.push(item);
    });
    const reported = Number(data && data.page);
    galleryState.page = reported > galleryState.page ? reported : galleryState.page + 1;
    galleryState.pages = Number(data && data.pages) || galleryState.page;
    galleryState.total = Number(data && data.total) || galleryState.total;
    return fresh;
}

function saveGalleryCache() {
    galleryCache[galleryState.cat] = {
        items: galleryState.items,
        page: galleryState.page,
        pages: galleryState.pages,
        total: galleryState.total
    };
}

function openGallery() {
    if (!ui.galleryOverlay) return;
    galleryTrigger = document.activeElement;
    pushSheet('gallery');
    ui.galleryOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    ui.galleryClose.focus();
    renderGalleryRecent();
    // Словарь поиска грузится только здесь: при старте приложения он не нужен.
    ensureGalleryDict();
    loadGallery(galleryCat);
}

function closeGallery() {
    if (!ui.galleryOverlay || ui.galleryOverlay.hidden) return;
    ui.galleryOverlay.hidden = true;
    resumeViewerIfVisible(viewer);
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (galleryTrigger && galleryTrigger.focus) galleryTrigger.focus();
}

function showGalleryError(title, text) {
    if (!ui.galleryError) return;
    if (ui.galleryErrorTitle) ui.galleryErrorTitle.textContent = title;
    if (ui.galleryErrorText) ui.galleryErrorText.textContent = text;
    ui.galleryError.hidden = false;
}

function hideGalleryError() {
    if (ui.galleryError) ui.galleryError.hidden = true;
}

function renderGallerySkeleton(count) {
    if (!ui.galleryGrid) return;
    ui.galleryGrid.textContent = '';
    for (let i = 0; i < count; i += 1) {
        const tile = document.createElement('div');
        tile.className = 'gallery-card is-skeleton';
        tile.setAttribute('aria-hidden', 'true');
        ui.galleryGrid.appendChild(tile);
    }
}


const GALLERY_RECENT_KEY = 'mc_gallery_recent';
function galleryRecentList() {
    try {
        const v = JSON.parse(readStorage(GALLERY_RECENT_KEY) || '[]');
        return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).slice(0, 6) : [];
    } catch (e) { return []; }
}
function galleryPushRecent(raw) {
    const t = String(raw || '').trim();
    if (!t) return;
    let list = galleryRecentList().filter((x) => x.toLowerCase() !== t.toLowerCase());
    list.unshift(t);
    list = list.slice(0, 6);
    writeStorage(GALLERY_RECENT_KEY, JSON.stringify(list));
    renderGalleryRecent();
}
function renderGalleryRecent() {
    const box = ui.galleryRecent;
    if (!box) return;
    const list = galleryRecentList();
    box.textContent = '';
    box.hidden = !list.length;
    list.forEach((text) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'gallery-recent-chip';
        chip.textContent = text;
        const x = document.createElement('span');
        x.className = 'rx';
        x.textContent = '×';
        x.setAttribute('aria-label', 'Убрать «' + text + '» из недавних');
        x.addEventListener('click', (e) => {
            e.stopPropagation();
            writeStorage(GALLERY_RECENT_KEY, JSON.stringify(galleryRecentList().filter((y) => y !== text)));
            renderGalleryRecent();
        });
        chip.appendChild(x);
        chip.addEventListener('click', () => {
            if (ui.galleryQuery) ui.galleryQuery.value = text;
            runGallerySmartSearch();
        });
        box.appendChild(chip);
    });
}
async function runGallerySmartSearch() {
    const raw = gallerySmartSearchText();
    if (!raw) {
        gallerySetSmartHint('Пиши как угодно: учитель, сильный мужчина, пират, аниме девушка. Найдём похожие скины в каталоге.');
        loadGallery(galleryCat === 'smart' ? 'popular' : galleryCat);
        return;
    }
    await ensureGalleryDict();
    if (!gallerySmartSearchText()) return;
    const q = gallerySmartQuery(raw);
    if (!q) {
        gallerySetSmartHint('Не понял запрос. Попробуй короче, например: учитель, пират, рыцарь, аниме девушка, сильный мужчина.');
        if (ui.galleryStatus) ui.galleryStatus.textContent = 'Не понял запрос. Попробуй другие слова.';
        return;
    }
    gallerySetSmartHint('Ищем «' + raw + '» как ' + q + ' в каталоге…');
    galleryPushRecent(raw);
    loadGallery('smart');
}
function clearGallerySmartSearch() {
    if (ui.galleryQuery) ui.galleryQuery.value = '';
    gallerySetSmartHint('Пиши как угодно: учитель, сильный мужчина, пират, аниме девушка. Найдём похожие скины в каталоге.');
}

async function loadGallery(cat) {
    galleryCat = cat || 'popular';
    if (gallerySmartSearchText()) await ensureGalleryDict();
    window.__galleryActiveQuery = gallerySmartQuery(gallerySmartSearchText()) || '';
    window.__gallerySearchWords = gallerySearchWords();
    const effectiveCat = galleryEffectiveCat();
    const token = ++galleryState.token;
    const tabs = ui.galleryTabs ? ui.galleryTabs.querySelectorAll('.gallery-tab') : [];
    tabs.forEach((tab) => tab.classList.toggle('is-active', !gallerySearchMode() && tab.dataset.cat === galleryCat));
    hideGalleryError();
    ui.galleryStatus.textContent = '';

    const cached = galleryCache[effectiveCat];
    if (cached && Array.isArray(cached.items) && cached.items.length) {
        resetGalleryState(effectiveCat);
        galleryState.page = cached.page;
        galleryState.pages = cached.pages;
        galleryState.total = cached.total;
        galleryState.items = cached.items.slice();
        galleryState.seen = new Set(galleryState.items.map((item) => item.id));
        renderGalleryCards(galleryState.items, true);
        setGallerySubtitle();
        updateGalleryMore();
        maybeLoadMore();
        return;
    }

    resetGalleryState(effectiveCat);
    setGalleryMore('');
    setGallerySubtitle();
    renderGallerySkeleton(9);
    try {
        prefetchGalleryPage(effectiveCat, 1);
        const data = (await takePrefetchedPage(effectiveCat, 1)) || await fetchJson(galleryUrl(galleryCat, 1), 12000);
        if (token !== galleryState.token) return;
        let fresh = takeGalleryPage(data);
        if (gallerySearchMode() && !fresh.length) {
            // Страница каталога целиком отфильтровалась: пробуем следующие страницы сама,
            // а не показываем пустоту при живых результатах дальше.
            let tries = 0;
            while (!fresh.length && galleryState.page < galleryState.pages && tries < 3) {
                tries += 1;
                const more = await fetchJson(galleryUrl(galleryCat, galleryState.page + 1), 12000);
                if (token !== galleryState.token) return;
                fresh = takeGalleryPage(more);
            }
        }
        if (gallerySearchMode() && fresh.length && fresh.length < 3) {
            // Результат почти пустой: пробуем запасные варианты (убрать лишнее слово),
            // чтобы человек не упирался в 1-2 скина из-за длинного запроса.
            const rawText = gallerySmartSearchText();
            const variants = gallerySmartVariants(rawText).slice(1);
            for (const variant of variants) {
                const prevWords = window.__gallerySearchWords;
                window.__gallerySearchWords = gallerySearchWords(variant);
                try {
                    const alt = await fetchJson(galleryUrl(galleryCat, 1, variant), 12000);
                    if (token !== galleryState.token) return;
                    const altFresh = takeGalleryPage(alt);
                    if (altFresh.length > fresh.length) {
                        fresh = altFresh;
                        window.__galleryActiveQuery = variant;
                        break;
                    }
                } catch (e) { /* пробуем следующий вариант */ }
                window.__gallerySearchWords = prevWords;
                if (token !== galleryState.token) return;
            }
        }
        if (!fresh.length) {
            if (gallerySearchMode()) {
                galleryState.items = [];
                ui.galleryGrid.textContent = '';
                setGalleryMore('');
                setGallerySubtitle();
                gallerySetSmartHint('Ничего не нашлось. Попробуй другие слова: учитель, пират, рыцарь, сильная девушка, аниме парень.');
                if (ui.galleryStatus) ui.galleryStatus.textContent = 'Ничего не нашлось. Попробуй другой запрос.';
                return;
            }
            throw new Error('empty');
        }
        galleryState.items = fresh;
        renderGalleryCards(fresh, true);
        saveGalleryCache();
        hideGalleryError();
        setGallerySubtitle();
        updateGalleryMore();
        if (galleryState.page < galleryState.pages) prefetchGalleryPage(effectiveCat, galleryState.page + 1);
        maybeLoadMore();
    } catch (e) {
        if (token !== galleryState.token) return;
        galleryState.page = 0;
        galleryState.items = [];
        ui.galleryGrid.textContent = '';
        setGalleryMore('');
        showGalleryError(
            navigator.onLine === false ? 'Нет интернета' : 'Скины не загрузились',
            navigator.onLine === false
                ? 'Подключи интернет и нажми «Ещё раз».'
                : 'Каталог Mosaicary не ответил. Проверь сеть и попробуй ещё раз.'
        );
    }
}

async function loadMoreGallery() {
    if (galleryState.loading || galleryState.error) return;
    if (ui.galleryOverlay && ui.galleryOverlay.hidden) return;
    if (!galleryState.page || galleryState.page >= galleryState.pages) {
        updateGalleryMore();
        return;
    }
    const token = galleryState.token;
    galleryState.loading = true;
    galleryState.error = false;
    setGalleryMore('Загружаем ещё скины…', 'loading');
    try {
        const nextPage = galleryState.page + 1;
        const data = (await takePrefetchedPage(galleryState.cat, nextPage)) ||
            await fetchJson(galleryUrl(galleryState.cat, nextPage), 12000);
        if (token !== galleryState.token) return;
        const fresh = takeGalleryPage(data);
        if (fresh.length) {
            galleryState.items = galleryState.items.concat(fresh);
            trimGalleryItems();
            renderGalleryCards(fresh, false);
            saveGalleryCache();
            setGallerySubtitle();
            if (galleryState.page < galleryState.pages) prefetchGalleryPage(galleryState.cat, galleryState.page + 1);
        }
    } catch (e) {
        if (token !== galleryState.token) return;
        galleryState.error = true;
    }
    if (token !== galleryState.token) return;
    galleryState.loading = false;
    updateGalleryMore();
    if (!galleryState.error) maybeLoadMore();
}

function trimGalleryCards(extra) {
    const grid = ui.galleryGrid;
    if (!grid || extra <= 0) return;
    const sheet = grid.closest('.passport-sheet');
    const before = sheet ? sheet.scrollHeight : 0;
    const oldTop = sheet ? sheet.scrollTop : 0;
    for (let i = 0; i < extra && grid.firstElementChild; i += 1) {
        grid.firstElementChild.remove();
    }
    if (sheet && oldTop > 0) {
        sheet.scrollTop = Math.max(0, oldTop - (before - sheet.scrollHeight));
    }
}

function trimGalleryItems() {
    if (galleryState.items.length > GALLERY_KEEP) {
        galleryState.items = galleryState.items.slice(-GALLERY_KEEP);
    }
}

async function downloadGalleryTexture(item, btn) {
    const url = item && item.png;
    if (!url) { notify('Развёртка не найдена'); return; }
    const safe = String(item.name || 'skin').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'skin';
    const fileName = safe + '-skin.png';
    if (btn) { btn.disabled = true; btn.innerHTML = icon('clock'); }
    try {
        const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
        if (!res.ok) throw new Error('fetch');
        let blob = await res.blob();
        const w = Number(item.width) || 0;
        const h = Number(item.height) || 0;
        const legacy = item.legacy === true || (w > 0 && h > 0 && w === h * 2);
        const hd = w > 64;

        // Готовый PNG 64×64 отдаём Telegram по прямой ссылке, без пересохранения.
        if (!legacy && !hd && /^https?:/i.test(url)) {
            const state = await tgDownloadFile(url, fileName);
            if (state === 'ok') {
                notify('Файл сохранён в загрузках Telegram');
                haptic('medium');
                return;
            }
            if (state === 'wait') return;
        }

        if (legacy || hd) {
            const objUrl = URL.createObjectURL(blob);
            try {
                const img = await loadImageSafe(objUrl, 8000);
                let canvas = legacy && img ? legacySkinTo64x64(img) : null;
                if (!canvas && img && hd) {
                    canvas = document.createElement('canvas');
                    canvas.width = 64;
                    canvas.height = 64;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    if (ctx) {
                        ctx.imageSmoothingEnabled = false;
                        ctx.drawImage(img, 0, 0, 64, 64);
                    }
                }
                if (canvas) {
                    const converted = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
                    if (converted) blob = converted;
                }
            } finally {
                URL.revokeObjectURL(objUrl);
            }
        }

        await saveOrSharePng(blob, fileName, 'Скин ' + safe, 'Развёртка скина из Minecraft Hub');
    } catch (e) {
        notify('Не удалось скачать');
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = icon('download'); }
    }
}

function renderGalleryCards(list, replace) {
    if (!ui.galleryGrid) return;
    if (replace) ui.galleryGrid.textContent = '';
    else trimGalleryCards(ui.galleryGrid.children.length + list.length - GALLERY_KEEP);
    list.forEach((item) => {
        if (!item || !item.id) return;
        const card = document.createElement('div');
        card.className = 'gallery-card';
        card.setAttribute('role', 'button');
        card.tabIndex = 0;
        card.setAttribute('aria-label', 'Открыть скин «' + (item.name || 'Скин') + '» в фотостудии');

        const img = document.createElement('img');
        const src = item.picture || item.render || '';
        img.alt = '';
        img.width = 96;
        img.height = 96;
        img.loading = 'lazy';
        img.decoding = 'async';
        const thumbs = src ? galleryThumbObserverInstance() : null;
        if (thumbs) {
            img.dataset.src = src;
            thumbs.observe(img);
        } else {
            img.src = src;
        }
        img.addEventListener('error', () => img.remove());

        const name = document.createElement('span');
        name.className = 'gallery-name';
        name.textContent = item.name || 'Скин';

        const by = document.createElement('span');
        by.className = 'gallery-by';
        by.textContent = item.by || '';

        if (gallerySearchMode()) {
            if (galleryItemMatches(item)) {
                const badge = document.createElement('span');
                badge.className = 'gallery-match';
                badge.textContent = 'совпадение';
                card.appendChild(badge);
            }
        }
        const download = document.createElement('button');
        download.type = 'button';
        download.className = 'gallery-dl';
        download.innerHTML = icon('download');
        download.setAttribute('aria-label', 'Скачать развёртку скина «' + (item.name || 'Скин') + '»');
        download.addEventListener('click', (e) => {
            e.stopPropagation();
            downloadGalleryTexture(item, download);
        });

        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(by);
        card.appendChild(download);
        const favPayload = { type: 'skin', id: item.id, title: item.name || 'Скин', thumb: item.picture || item.render || '', meta: item.by || '', data: item };
        const favBtn = favStarBtn('skin', item.id, favPayload);
        card.appendChild(favBtn);
        card.addEventListener('click', () => {
            openStudio({
                url: item.png || '',
                label: (item.name || 'Скин') + (item.by ? ' · ' + item.by : '')
            });
        });
        card.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            openStudio({
                url: item.png || '',
                label: (item.name || 'Скин') + (item.by ? ' · ' + item.by : '')
            });
        });
        ui.galleryGrid.appendChild(card);
    });
}

function resizeStudioViewer() {
    if (!studioViewer || !ui.studioCanvas) return;
    const rect = ui.studioCanvas.parentElement.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    setViewerSizeIfChanged(studioViewer, width, height);
}

function ensureStudioViewer() {
    if (studioViewer) return true;
    if (!window.skinview3d || !ui.studioCanvas) return false;
    try {
        studioViewer = new window.skinview3d.SkinViewer({
            canvas: ui.studioCanvas,
            width: 320,
            height: 280,
            skin: DEFAULT_SKIN,
            preserveDrawingBuffer: true
        });
        studioViewer.controls.enableRotate = true;
        studioViewer.controls.enableZoom = false;
        studioViewer.controls.enablePan = false;
        studioViewer.autoRotate = false;
        studioViewer.renderer.setClearColor(0x000000, 0);
        return true;
    } catch (e) {
        console.error('[Minecraft Hub] Ошибка фотостудии:', e);
        return false;
    }
}

function setStudioBackground(bg) {
    studioBg = STUDIO_BGS[bg] ? bg : 'night';
    if (ui.studioStage) {
        Object.keys(STUDIO_BGS).forEach((key) => ui.studioStage.classList.toggle('bg-' + key, key === studioBg));
    }
    if (ui.studioBgs) {
        ui.studioBgs.querySelectorAll('.studio-chip').forEach((chip) => {
            chip.classList.toggle('is-active', chip.dataset.bg === studioBg);
        });
    }
}

function setStudioPose(pose) {
    studioPose = pose === 'walk' || pose === 'run' ? pose : 'idle';
    if (ui.studioPoses) {
        ui.studioPoses.querySelectorAll('.studio-chip').forEach((chip) => {
            chip.classList.toggle('is-active', chip.dataset.pose === studioPose);
        });
    }
    if (!studioViewer || !window.skinview3d) return;
    try {
        if (studioPose === 'walk') studioViewer.animation = new window.skinview3d.WalkingAnimation();
        else if (studioPose === 'run') studioViewer.animation = new window.skinview3d.RunningAnimation();
        else studioViewer.animation = null;
    } catch (e) {  }
}

async function openStudio(options) {
    if (!ui.studioOverlay) return;
    studioTrigger = document.activeElement;
    const nick = ui.nickname.textContent.trim();
    const label = options && options.label ? options.label : (nick || 'Мой скин');
    const skinId = (options && options.label) ? (options.label) : (nick || 'self');
    if (ui.studioShareBtn) {
        ui.studioShareBtn.onclick = (e) => { e.stopPropagation(); shareItem('skin', nick || 'self', label, ''); };
    }

    pushSheet('studio');
    ui.studioOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    ui.studioClose.focus();

    setStudioBackground(studioBg);
    if (!ensureStudioViewer()) {
        notify(' 3D недоступно');
        ui.studioSub.textContent = '3D недоступно';
        return;
    }
    resumeViewerIfVisible(studioViewer);
    requestAnimationFrame(resizeStudioViewer);
    setTimeout(resizeStudioViewer, 150);
    setStudioPose(studioPose);

    const url = options && options.url ? options.url : skinUrl(nick || 'Steve');
    ui.studioSub.textContent = '⏳ Загружаем скин...';
    const blobUrl = await skinBlobUrl(url);
    let loaded = false;
    if (blobUrl) {
        try {
            await studioViewer.loadSkin(blobUrl);
            loaded = true;
        } catch (e) { loaded = false; }
    }
    if (ui.studioOverlay.hidden) return;
    if (studioBlobUrl && studioBlobUrl !== blobUrl) URL.revokeObjectURL(studioBlobUrl);
    studioBlobUrl = blobUrl.indexOf('blob:') === 0 ? blobUrl : '';
    studioSkinUrl = blobUrl;
    studioLabel = label;
    ui.studioSub.textContent = loaded ? label : ' Скин не загрузился';
}

function closeStudio() {
    if (!ui.studioOverlay || ui.studioOverlay.hidden) return;
    ui.studioOverlay.hidden = true;
    pauseViewerIfHidden(studioViewer);
    resumeViewerIfVisible(viewer);
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (studioTrigger && studioTrigger.focus) studioTrigger.focus();
}

async function saveStudioTexture() {
    const url = studioSkinUrl;
    if (!url) {
        notify(' Скин ещё не готов. Подожди секунду.');
        return;
    }
    if (!ui.studioTexture) return;
    ui.studioTexture.disabled = true;
    ui.studioTexture.textContent = '⏳ Готовим PNG...';
    try {
        const img = await loadImageSafe(url, 8000);
        if (!img) throw new Error('image');
        const w = img.naturalWidth || 64;
        const h = img.naturalHeight || 64;
        let canvas = null;

        if (w === 64 && h === 64) {
            canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(img, 0, 0);
            }
        } else if (h * 2 === w) {
            canvas = legacySkinTo64x64(img);
        }

        if (!canvas) {
            canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (ctx) {
                ctx.imageSmoothingEnabled = false;
                ctx.drawImage(img, 0, 0, 64, 64);
            }
        }

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('blob');
        const safe = String(studioLabel || 'skin').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'skin';
        await saveOrSharePng(blob, safe + '-skin.png', 'Скин ' + safe, 'Развёртка скина из Minecraft Hub');
    } catch (e) {
        notify(' Скин не скачался. Попробуй ещё раз.');
    } finally {
        ui.studioTexture.disabled = false;
        ui.studioTexture.innerHTML = icon('puzzle') + 'Скачать развёртку скина';
    }
}

async function saveStudioImage() {
    if (!studioViewer) return;
    const source = studioViewer.canvas;
    if (!source || !source.width || !source.height) {
        notify(' Скин ещё не готов. Подожди секунду.');
        return;
    }

    // Сразу снимаем кадр: сохранится та поза, где нажали кнопку.
    const shot = document.createElement('canvas');
    shot.width = source.width;
    shot.height = source.height;
    const shotCtx = shot.getContext('2d');
    if (!shotCtx) return;
    shotCtx.drawImage(source, 0, 0);

    const animation = studioViewer.animation;
    if (animation) animation.paused = true;

    const nick = ui.nickname.textContent.trim();
    ui.studioSave.disabled = true;
    ui.studioSave.textContent = '⏳ Готовим PNG...';
    try {
        const size = 1024;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('canvas');

        const colors = STUDIO_BGS[studioBg] || STUDIO_BGS.night;
        const sky = ctx.createLinearGradient(0, 0, 0, size);
        sky.addColorStop(0, colors[0]);
        sky.addColorStop(1, colors[1]);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, size, size);

        const glow = ctx.createRadialGradient(size / 2, size * 0.3, 0, size / 2, size * 0.3, size * 0.62);
        glow.addColorStop(0, toRgba(colors[2], 0.3));
        glow.addColorStop(1, toRgba(colors[2], 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);

        const sw = shot.width;
        const sh = shot.height;
        if (!sw || !sh) throw new Error('empty');
        const scale = Math.min((size * 0.94) / sw, (size * 0.94) / sh);
        const dw = sw * scale;
        const dh = sh * scale;
        ctx.drawImage(shot, (size - dw) / 2, (size - dh) / 2, dw, dh);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('blob');
        const safeName = (nick || 'skin').replace(/[^a-zA-Z0-9_-]/g, '') || 'skin';
        await saveOrSharePng(blob, 'studio-' + safeName + '.png', 'Мой скин', 'Скин из Minecraft Hub');
    } catch (e) {
        notify(' Картинка не сохранилась. Попробуй ещё раз.');
    } finally {
        if (animation) animation.paused = false;
        ui.studioSave.disabled = false;
        ui.studioSave.innerHTML = icon('download') + 'Сохранить PNG';
    }
}

// Автосохранение работы в мастерской: случайное закрытие не сотрёт рисунок.
const WORKSHOP_DRAFT_KEY = 'mc_workshop_draft';
let workshopDraftTimer = 0;
function workshopAutosaveNow() {
    if (!workshopTex) return;
    try {
        const ctx = workshopTex.getContext('2d');
        if (!ctx) return;
        const data = ctx.getImageData(0, 0, 64, 64).data;
        // Храним только изменённые и непрозрачные пиксели: так запись маленькая.
        const pixels = [];
        for (let y = 0; y < 64; y++) {
            for (let x = 0; x < 64; x++) {
                const i = (y * 64 + x) * 4;
                if (data[i + 3] === 0) continue;
                pixels.push(x, y, data[i], data[i + 1], data[i + 2], data[i + 3]);
            }
        }
        writeStorage(WORKSHOP_DRAFT_KEY, JSON.stringify({ nick: workshopNick || '', ts: Date.now(), pixels }));
    } catch (e) {  }
}
function workshopAutosaveSoon() {
    clearTimeout(workshopDraftTimer);
    workshopDraftTimer = setTimeout(workshopAutosaveNow, 600);
}
function isBrownishPixel(r, g, b) {
    return Math.abs(r - 139) <= 24 && Math.abs(g - 90) <= 24 && Math.abs(b - 43) <= 24;
}
function workshopLoadDraft(nick) {
    try {
        const raw = readStorage(WORKSHOP_DRAFT_KEY);
        if (!raw || !workshopTex) return false;
        const draft = JSON.parse(raw);
        if (!draft || !Array.isArray(draft.pixels) || !draft.pixels.length) return false;
        if (String(draft.nick || '').toLowerCase() !== String(nick || '').toLowerCase()) return false;

        // Проверяем черновик на «коричневый» фолбэк #8b5a2b ДО применения,
        // чтобы не красить холст поверх нормально загруженного скина.
        let draftBrown = 0, draftOpaque = 0;
        for (let i = 0; i + 5 < draft.pixels.length; i += 6) {
            const a = draft.pixels[i + 5];
            if (a < 128) continue;
            draftOpaque++;
            if (isBrownishPixel(draft.pixels[i + 2], draft.pixels[i + 3], draft.pixels[i + 4])) draftBrown++;
        }
        if (draftOpaque > 0 && draftBrown / draftOpaque > 0.8) {
            workshopClearDraft();
            return false;
        }

        // Применяем черновик сначала на клона, чтобы проверить итоговый холст.
        const clone = document.createElement('canvas');
        clone.width = 64; clone.height = 64;
        const cctx = clone.getContext('2d');
        if (!cctx) return false;
        cctx.imageSmoothingEnabled = false;
        cctx.drawImage(workshopTex, 0, 0);
        for (let i = 0; i + 5 < draft.pixels.length; i += 6) {
            const x = draft.pixels[i], y = draft.pixels[i + 1];
            if (x < 0 || x > 63 || y < 0 || y > 63) continue;
            cctx.fillStyle = 'rgba(' + draft.pixels[i + 2] + ',' + draft.pixels[i + 3] + ',' + draft.pixels[i + 4] + ',' + (draft.pixels[i + 5] / 255) + ')';
            cctx.fillRect(x, y, 1, 1);
        }
        const data = cctx.getImageData(0, 0, 64, 64).data;
        let brown = 0, opaque = 0;
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] === 0) continue;
            opaque++;
            if (isBrownishPixel(data[i], data[i + 1], data[i + 2])) brown++;
        }
        if (opaque > 0 && brown / opaque > 0.8) {
            workshopClearDraft();
            return false;
        }

        // Всё в порядке — применяем к реальному холсту.
        const ctx = workshopTex.getContext('2d');
        if (!ctx) return false;
        for (let i = 0; i + 5 < draft.pixels.length; i += 6) {
            const x = draft.pixels[i], y = draft.pixels[i + 1];
            if (x < 0 || x > 63 || y < 0 || y > 63) continue;
            ctx.fillStyle = 'rgba(' + draft.pixels[i + 2] + ',' + draft.pixels[i + 3] + ',' + draft.pixels[i + 4] + ',' + (draft.pixels[i + 5] / 255) + ')';
            ctx.fillRect(x, y, 1, 1);
        }
        return true;
    } catch (e) { return false; }
}
function workshopClearDraft() {
    clearTimeout(workshopDraftTimer);
    removeStorage(WORKSHOP_DRAFT_KEY);
}

async function checkServerStatusAt(addrInput, outEl) {
    if (!outEl) return;
    const addr = String(addrInput && addrInput.value || '').trim();
    if (!addr) { outEl.textContent = 'Введи адрес сервера'; return; }
    try { writeStorage('mc_server_addr', addr); } catch (e) {}
    outEl.textContent = 'Проверяем…';
    outEl.classList.remove('server-offline', 'server-error');
    let controller = null;
    try { controller = new AbortController(); } catch (e) { controller = null; }
    const timer = setTimeout(() => { try { if (controller) controller.abort(); } catch (e) {} }, 12000);
    try {
        const url = 'https://api.mcsrvstat.us/3/' + encodeURIComponent(addr).replace(/%3A/g, ':').replace(/%2F/g, '/');
        const res = await fetch(url, { signal: controller ? controller.signal : undefined });
        clearTimeout(timer);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        renderServerStatus(data, addr, outEl);
    } catch (e) {
        clearTimeout(timer);
        outEl.classList.add('server-error');
        outEl.textContent = 'Не удалось проверить сервер. Проверь адрес и соединение.';
    }
}
function checkServerStatus() {
    checkServerStatusAt(toolsUi.serverAddr, toolsUi.serverOut);
}

function renderServerStatus(data, addr, outEl) {
    outEl = outEl || toolsUi.serverOut;
    if (!outEl) return;
    outEl.classList.remove('server-offline', 'server-error');
    outEl.textContent = '';
    const wrap = document.createElement('div');
    wrap.className = 'server-status-body';
    const online = !!(data && data.online);
    const head = document.createElement('div');
    head.className = 'server-status-head';
    const dot = document.createElement('span');
    dot.className = 'server-dot ' + (online ? 'on' : 'off');
    head.appendChild(dot);
    const title = document.createElement('strong');
    title.textContent = online ? 'Сервер онлайн' : 'Сервер оффлайн';
    head.appendChild(title);
    wrap.appendChild(head);
    if (!online) {
        const off = document.createElement('p');
        off.className = 'server-offline-text';
        off.textContent = 'Сервер не отвечает или адрес неверен.';
        wrap.appendChild(off);
        outEl.appendChild(wrap);
        outEl.classList.add('server-offline');
        return;
    }
    // Крупный счётчик играющих (только при онлайн-сервере).
    let onlineCount = null;
    let maxCount = null;
    if (data && data.players) {
        if (data.players.online != null) onlineCount = data.players.online;
        else if (Array.isArray(data.players.list)) onlineCount = data.players.list.length;
        if (data.players.max != null) maxCount = data.players.max;
    }
    const counter = document.createElement('div');
    counter.className = 'server-players-counter';
    const counterLabel = document.createElement('span');
    counterLabel.className = 'server-players-counter-label';
    counterLabel.textContent = 'Сейчас играют:';
    counter.appendChild(counterLabel);
    const counterNum = document.createElement('span');
    counterNum.className = 'server-players-count';
    counterNum.textContent = (onlineCount != null ? String(onlineCount) : '?');
    counter.appendChild(counterNum);
    const counterOf = document.createElement('span');
    counterOf.className = 'server-players-counter-of';
    counterOf.textContent = 'из ' + (maxCount != null ? String(maxCount) : '?') + ' всего';
    counter.appendChild(counterOf);
    wrap.appendChild(counter);

    if (data.icon) {
        const img = document.createElement('img');
        img.className = 'server-icon';
        img.alt = 'Иконка сервера';
        img.src = data.icon;
        wrap.appendChild(img);
    }
    const motd = (data.motd && (data.motd.clean || data.motd.html)) ? (data.motd.clean || []) : [];
    if (Array.isArray(motd) && motd.length) {
        const motdEl = document.createElement('div');
        motdEl.className = 'server-motd';
        motd.forEach((line) => {
            const p = document.createElement('div');
            p.textContent = String(line);
            motdEl.appendChild(p);
        });
        wrap.appendChild(motdEl);
    }
    const info = document.createElement('div');
    info.className = 'server-info';
    const rows = [];
    if (data.version) rows.push(['Версия', data.version]);
    if (data.ping != null) rows.push(['Пинг', data.ping + ' мс']);
    if (data.hostname) rows.push(['Хост', data.hostname]);
    if (data.ip) rows.push(['IP', data.ip]);
    if (data.port) rows.push(['Порт', data.port]);
    rows.forEach(([k, v]) => {
        const r = document.createElement('div');
        r.className = 'server-row';
        const kk = document.createElement('span'); kk.className = 'server-key'; kk.textContent = k;
        const vv = document.createElement('span'); vv.className = 'server-val'; vv.textContent = String(v);
        r.appendChild(kk); r.appendChild(vv);
        info.appendChild(r);
    });
    wrap.appendChild(info);
    if (data.players && Array.isArray(data.players.list) && data.players.list.length) {
        const plTitle = document.createElement('div');
        plTitle.className = 'server-players-title';
        plTitle.textContent = 'Игроки онлайн:';
        wrap.appendChild(plTitle);
        const plList = document.createElement('div');
        plList.className = 'server-players';
        data.players.list.forEach((p) => {
            const name = (typeof p === 'string') ? p : (p && p.name ? p.name : '');
            if (!name) return;
            const chip = document.createElement('span');
            chip.className = 'server-player';
            chip.textContent = name;
            plList.appendChild(chip);
        });
        wrap.appendChild(plList);
    }
    outEl.appendChild(wrap);
}

/* v10.19: Мои серверы (мониторинг) */
function getMyServers() {
    try { const raw = readStorage('mc_servers'); const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
}
function saveMyServers(arr) {
    try { writeStorage('mc_servers', JSON.stringify((arr || []).slice(0, 10))); } catch (e) {}
}
function getServerHistory() {
    try { const raw = readStorage('mc_server_history'); const obj = raw ? JSON.parse(raw) : {}; return (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {}; } catch (e) { return {}; }
}
function saveServerHistory(obj) {
    try { writeStorage('mc_server_history', JSON.stringify(obj || {})); } catch (e) {}
}
function openMyServers() {
    if (!myServersUi.overlay) return;
    myServers = getMyServers();
    serverHistory = getServerHistory();
    myServersUi.overlay.hidden = false;
    document.body.classList.add('sheet-open');
    pushSheet('myservers');
    if (myServersUi.close) myServersUi.close.focus();
    renderMyServers();
    if (myServers.length) checkAllMyServers();
    startMyServersAuto();
}
function closeMyServers() {
    if (!myServersUi.overlay || myServersUi.overlay.hidden) return;
    myServersUi.overlay.hidden = true;
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    stopMyServersAuto();
}
function addMyServer(addr) {
    myServers = getMyServers();
    addr = String(addr || '').trim();
    if (!addr) { toast('Введи адрес сервера'); return; }
    if (myServers.indexOf(addr) !== -1) { toast('Уже в списке'); if (myServersUi.addr) myServersUi.addr.value = ''; return; }
    if (myServers.length >= 10) { toast('Максимум 10 серверов'); return; }
    myServers.push(addr);
    saveMyServers(myServers);
    if (myServersUi.addr) myServersUi.addr.value = '';
    toast('Добавлено: ' + addr);
    renderMyServers();
    checkAllMyServers();
}
function removeMyServer(addr) {
    myServers = getMyServers();
    myServers = myServers.filter((a) => a !== addr);
    saveMyServers(myServers);
    delete serverHistory[addr];
    delete myServersPrevOnline[addr];
    saveServerHistory(serverHistory);
    if (window._myServerData) delete window._myServerData[addr];
    renderMyServers();
}
async function fetchMyServer(addr) {
    const url = 'https://api.mcsrvstat.us/3/' + encodeURIComponent(addr).replace(/%3A/g, ':').replace(/%2F/g, '/');
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
}
function recordServerHistory(addr, data) {
    const online = !!(data && data.online);
    let players = 0;
    if (online && data && data.players) {
        if (data.players.online != null) players = data.players.online;
        else if (Array.isArray(data.players.list)) players = data.players.list.length;
    }
    const max = (data && data.players && data.players.max != null) ? data.players.max : null;
    if (!serverHistory[addr]) serverHistory[addr] = [];
    serverHistory[addr].push({ t: Date.now(), online: players, max: max });
    if (serverHistory[addr].length > 48) serverHistory[addr] = serverHistory[addr].slice(-48);
    saveServerHistory(serverHistory);
}
function notifyServerUp(addr) {
    toast('Сервер ' + addr + ' онлайн');
    try {
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Minecraft Hub', { body: 'Сервер ' + addr + ' онлайн' });
        }
    } catch (e) {}
}
async function checkAllMyServers() {
    if (!myServers.length) { renderMyServers(); return; }
    if (!window._myServerData) window._myServerData = {};
    await Promise.allSettled(myServers.map(async (addr) => {
        try {
            const data = await fetchMyServer(addr);
            const wasPrev = myServersPrevOnline[addr];
            const nowOnline = !!(data && data.online);
            if (wasPrev === false && nowOnline) notifyServerUp(addr);
            myServersPrevOnline[addr] = nowOnline;
            window._myServerData[addr] = data;
            recordServerHistory(addr, data);
        } catch (e) {
            myServersPrevOnline[addr] = false;
            window._myServerData[addr] = { online: false, error: true };
        }
    }));
    renderMyServers();
}
function renderMyServers() {
    if (!myServersUi.list) return;
    myServersUi.list.innerHTML = '';
    if (!myServers.length) {
        const empty = document.createElement('p');
        empty.className = 'passport-note';
        empty.textContent = 'Список пуст. Добавь адрес сервера выше.';
        myServersUi.list.appendChild(empty);
        return;
    }
    myServers.forEach((addr) => {
        const card = document.createElement('div');
        card.className = 'my-server-card';
        const data = (window._myServerData && window._myServerData[addr]) || null;
        const online = !!(data && data.online);
        const head = document.createElement('div');
        head.className = 'my-server-head';
        const dot = document.createElement('span');
        dot.className = 'server-dot ' + (online ? 'on' : 'off');
        head.appendChild(dot);
        const title = document.createElement('strong');
        title.textContent = addr;
        head.appendChild(title);
        const del = document.createElement('button');
        del.className = 'small-btn';
        del.textContent = 'Удалить';
        del.addEventListener('click', () => removeMyServer(addr));
        head.appendChild(del);
        card.appendChild(head);
        if (data && data.icon) {
            const img = document.createElement('img');
            img.className = 'server-icon';
            img.src = data.icon;
            img.alt = '';
            card.appendChild(img);
        }
        let onlineCount = null, maxCount = null;
        if (data && data.players) {
            if (data.players.online != null) onlineCount = data.players.online;
            else if (Array.isArray(data.players.list)) onlineCount = data.players.list.length;
            if (data.players.max != null) maxCount = data.players.max;
        }
        if (online) {
            const counter = document.createElement('div');
            counter.className = 'server-players-counter';
            const label = document.createElement('span');
            label.className = 'server-players-counter-label';
            label.textContent = 'Сейчас играют:';
            counter.appendChild(label);
            const num = document.createElement('span');
            num.className = 'server-players-count';
            num.textContent = (onlineCount != null ? String(onlineCount) : '?');
            counter.appendChild(num);
            const of = document.createElement('span');
            of.className = 'server-players-counter-of';
            of.textContent = 'из ' + (maxCount != null ? String(maxCount) : '?') + ' всего';
            counter.appendChild(of);
            card.appendChild(counter);
        } else {
            const off = document.createElement('p');
            off.className = 'server-offline-text';
            off.textContent = (data && data.error) ? 'Ошибка проверки' : 'Сервер оффлайн';
            card.appendChild(off);
        }
        if (data && data.motd) {
            const motd = (data.motd.clean || data.motd.html || []);
            if (Array.isArray(motd) && motd.length) {
                const motdEl = document.createElement('div');
                motdEl.className = 'server-motd';
                motd.forEach((line) => { const p = document.createElement('div'); p.textContent = String(line); motdEl.appendChild(p); });
                card.appendChild(motdEl);
            }
        }
        if (data && data.version) {
            const v = document.createElement('div');
            v.className = 'server-row';
            const kk = document.createElement('span'); kk.className = 'server-key'; kk.textContent = 'Версия';
            const vv = document.createElement('span'); vv.className = 'server-val'; vv.textContent = String(data.version);
            v.appendChild(kk); v.appendChild(vv);
            card.appendChild(v);
        }
        const hist = serverHistory[addr] || [];
        if (hist.length > 1) {
            const canvas = document.createElement('canvas');
            canvas.className = 'my-server-sparkline';
            canvas.width = 200; canvas.height = 40;
            card.appendChild(canvas);
            drawSparkline(canvas, hist);
        }
        myServersUi.list.appendChild(card);
    });
}
function drawSparkline(canvas, points) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const vals = points.map((p) => (p && typeof p.online === 'number' ? p.online : 0));
    const max = Math.max(1, ...vals);
    const n = vals.length;
    const step = w / (n > 1 ? (n - 1) : 1);
    let color = '#7ef1ff';
    try { color = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || color; } catch (e) {}
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    vals.forEach((v, i) => {
        const x = i * step;
        const y = h - (v / max) * (h - 4) - 2;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
}
function startMyServersAuto() {
    stopMyServersAuto();
    const min = Math.min(10, Math.max(2, parseInt(myServersUi.autoMin && myServersUi.autoMin.value, 10) || 3));
    if (myServersUi.autoMin) myServersUi.autoMin.value = String(min);
    if (!myServers.length) return;
    myServersAutoTimer = setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        checkAllMyServers();
    }, min * 60 * 1000);
}
function stopMyServersAuto() {
    if (myServersAutoTimer) { clearInterval(myServersAutoTimer); myServersAutoTimer = null; }
}
function requestMyServersNotify() {
    try {
        if (typeof Notification === 'undefined') { toast('Уведомления не поддерживаются'); return; }
        Notification.requestPermission().then((p) => {
            toast(p === 'granted' ? 'Уведомления включены' : 'Уведомления отключены');
        }).catch(() => { toast('Уведомления отключены'); });
    } catch (e) { toast('Уведомления не поддерживаются'); }
}

const MY_SKINS_KEY = 'mc_my_skins';
const RECENT_COLORS_KEY = 'mc_recent_colors';
const MY_SKINS_MAX = 12;
const RECENT_COLORS_MAX = 10;

function getMySkins() {
    try { const raw = readStorage(MY_SKINS_KEY); const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
}
function saveMySkins(arr) {
    try { writeStorage(MY_SKINS_KEY, JSON.stringify(arr.slice(0, MY_SKINS_MAX))); } catch (e) {}
}
function getRecentColors() {
    try { const raw = readStorage(RECENT_COLORS_KEY); const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
}
function saveRecentColors(arr) {
    try { writeStorage(RECENT_COLORS_KEY, JSON.stringify(arr.slice(0, RECENT_COLORS_MAX))); } catch (e) {}
}
function pushRecentColor(hex) {
    if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const norm = hex.toLowerCase();
    const arr = getRecentColors().filter((c) => String(c).toLowerCase() !== norm);
    arr.unshift(norm);
    saveRecentColors(arr);
    renderRecentColors();
}
function renderRecentColors() {
    if (!ui.workshopRecentColors) return;
    ui.workshopRecentColors.textContent = '';
    const arr = getRecentColors();
    if (!arr.length) {
        const empty = document.createElement('span');
        empty.className = 'workshop-recent-empty';
        empty.textContent = 'Недавних цветов пока нет';
        ui.workshopRecentColors.appendChild(empty);
        return;
    }
    arr.forEach((color) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'workshop-swatch workshop-recent-swatch';
        btn.style.background = color;
        btn.dataset.color = color;
        btn.setAttribute('aria-label', 'Цвет ' + color);
        btn.addEventListener('click', () => {
            workshopColor = color;
            workshopTool = 'brush';
            if (ui.workshopColor) ui.workshopColor.value = color;
            syncWorkshopColorDot();
            syncWorkshopTools();
        });
        ui.workshopRecentColors.appendChild(btn);
    });
}
function applyHexColor() {
    if (!ui.workshopHexInput) return;
    const raw = String(ui.workshopHexInput.value || '').trim();
    const hex = raw.startsWith('#') ? raw : '#' + raw;
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
        notify('Неверный формат HEX (например #ff00aa)');
        return;
    }
    workshopColor = hex.toLowerCase();
    workshopTool = 'brush';
    if (ui.workshopColor) ui.workshopColor.value = workshopColor;
    syncWorkshopColorDot();
    syncWorkshopTools();
    pushRecentColor(workshopColor);
    notify('Цвет применён');
}
function saveMySkin() {
    if (!workshopTex) { notify('Нет скина для сохранения'); return; }
    let dataUrl = '';
    try { dataUrl = workshopTex.toDataURL('image/png'); } catch (e) { dataUrl = ''; }
    if (!dataUrl) { notify('Не удалось сохранить'); return; }
    const arr = getMySkins();
    if (arr.length >= MY_SKINS_MAX) {
        notify('Достигнут лимит ' + MY_SKINS_MAX + ' скинов');
        return;
    }
    const nick = (ui.nickname && ui.nickname.textContent.trim()) || '';
    const slot = {
        id: 'skin_' + Date.now(),
        title: nick ? (nick + ' · ' + new Date().toLocaleDateString('ru-RU')) : ('Мой скин · ' + new Date().toLocaleDateString('ru-RU')),
        thumb: dataUrl,
        data: dataUrl,
        date: Date.now()
    };
    arr.unshift(slot);
    saveMySkins(arr);
    renderMySkins();
    notify('Скин сохранён');
}
function renderMySkins() {
    if (!ui.workshopMySkinsGrid) return;
    const grid = ui.workshopMySkinsGrid;
    grid.textContent = '';
    const arr = getMySkins();
    if (!arr.length) {
        grid.hidden = true;
        if (ui.workshopMySkinsEmpty) ui.workshopMySkinsEmpty.hidden = false;
        return;
    }
    if (ui.workshopMySkinsEmpty) ui.workshopMySkinsEmpty.hidden = true;
    grid.hidden = false;
    arr.forEach((slot) => {
        const card = document.createElement('div');
        card.className = 'my-skin-card';
        const img = document.createElement('img');
        img.className = 'my-skin-thumb';
        img.alt = slot.title || 'Скин';
        img.src = slot.thumb || slot.data;
        card.appendChild(img);
        const title = document.createElement('div');
        title.className = 'my-skin-title';
        title.textContent = slot.title || 'Мой скин';
        card.appendChild(title);
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'my-skin-del';
        del.textContent = '×';
        del.setAttribute('aria-label', 'Удалить');
        del.addEventListener('click', (e) => { e.stopPropagation(); deleteMySkin(slot.id); });
        card.appendChild(del);
        card.addEventListener('click', () => loadMySkin(slot));
        grid.appendChild(card);
    });
}
function deleteMySkin(id) {
    const arr = getMySkins().filter((s) => s.id !== id);
    saveMySkins(arr);
    renderMySkins();
    notify('Скин удалён');
}
async function loadMySkin(slot) {
    if (!slot || !slot.data) return;
    const img = await loadImageSafe(slot.data, 8000);
    if (!img) { notify('Не удалось загрузить скин'); return; }
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) { notify('Ошибка холста'); return; }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    ctx.drawImage(img, 0, 0, 64, 64);
    workshopTex = canvas;
    workshopNick = (ui.nickname && ui.nickname.textContent.trim()) || 'imported';
    workshopUndoStack = [];
    workshopRedoStack = [];
    drawWorkshop();
    syncWorkshopModel();
    renderWorkshopColors();
    workshopAutosaveSoon && workshopAutosaveSoon();
    notify('Скин загружен');
}

async function openWorkshop() {
    if (!ui.workshopOverlay) return;
    workshopTrigger = document.activeElement;
    pushSheet('workshop');
    ui.workshopOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    ui.workshopClose.focus();
    renderWorkshopColors();
    renderRecentColors();
    renderMySkins();
    syncWorkshopTools();
    if (ui.workshopPixelOutlineBtn) {
        ui.workshopPixelOutlineBtn.classList.toggle('is-active', workshopPixelOutlineEnabled);
        ui.workshopPixelOutlineBtn.setAttribute('aria-pressed', workshopPixelOutlineEnabled ? 'true' : 'false');
    }
    const sheet = ui.workshopOverlay.querySelector('.passport-sheet');
    const boxWidth = (sheet && sheet.clientWidth ? sheet.clientWidth : 380) - 40;
    workshopScale = WORKSHOP_SCALES.filter((scale) => 64 * scale <= boxWidth).pop() || 4;
    setWorkshopView(workshopView);
    const viewerOk = ensureWorkshopViewer();
    if (viewerOk) { applyWorkshop3dZoom(); resumeViewerIfVisible(workshopViewer); resizeWorkshopViewer(); }
    const nick = ui.nickname.textContent.trim();
    if (!workshopTex || workshopNick !== nick) await loadWorkshopTexture();
    else drawWorkshop();
    if (workshopLoadDraft(nick)) {
        drawWorkshop();
        syncWorkshopModel();
        if (ui.workshopSub) ui.workshopSub.textContent = (nick || 'Скин') + ' · восстановлена несохранённая работа';
    }
    if (viewerOk && workshopTex) {
        try {
            await workshopViewer.loadSkin(workshopTex);
            syncWorkshopModel();
        } catch (e) {  }
    }
    requestAnimationFrame(resizeWorkshopViewer);
    setTimeout(resizeWorkshopViewer, 150);
}

function resizeWorkshopViewer() {
    if (!workshopViewer || !ui.workshopCanvas3d) return;
    const rect = ui.workshopCanvas3d.parentElement.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    setViewerSizeIfChanged(workshopViewer, width, height);
}

function ensureWorkshopViewer() {
    if (workshopViewer) return true;
    if (!window.skinview3d || !ui.workshopCanvas3d) return false;
    try {
        workshopViewer = new window.skinview3d.SkinViewer({
            canvas: ui.workshopCanvas3d,
            width: 300,
            height: 220,
            skin: DEFAULT_SKIN,
            preserveDrawingBuffer: true
        });
        workshopViewer.controls.enableZoom = false;
        workshopViewer.controls.enablePan = false;
        workshopViewer.controls.enableRotate = false;
        workshopViewer.autoRotate = false;
        workshopViewer.renderer.setClearColor(0x000000, 0);
        if (workshopViewer.camera && typeof workshopViewer.camera.zoom === 'number') workshopViewer.camera.zoom = workshopZoom3d;
        return true;
    } catch (e) {
        console.error('[Minecraft Hub] Ошибка мастерской:', e);
        return false;
    }
}

function workshopGridTemplateCanvas() {
    // Шаблон чёрной сетки 512x512: 8 px на каждый пиксель скина 64x64.
    if (workshopGridTemplate) return workshopGridTemplate;
    const grid = document.createElement('canvas');
    grid.width = 512;
    grid.height = 512;
    const ctx = grid.getContext('2d');
    if (!ctx) return null;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
        ctx.moveTo(i * 8, 0);
        ctx.lineTo(i * 8, 512);
        ctx.moveTo(0, i * 8);
        ctx.lineTo(512, i * 8);
    }
    ctx.stroke();
    workshopGridTemplate = grid;
    return grid;
}

function syncWorkshopModel() {
    if (!workshopViewer || !workshopTex) return;
    const canvas = workshopViewer.skinCanvas;
    if (!canvas) return;
    // Текстура для 3D крупнее (512 вместо 64): на ней видна чёрная рамка каждого пикселя.
    // В файл для игры и в Telegram уходит чистый workshopTex 64x64 без сетки.
    if (canvas.width !== 512 || canvas.height !== 512) {
        canvas.width = 512;
        canvas.height = 512;
    }
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 512, 512);
    ctx.drawImage(workshopTex, 0, 0, 512, 512);
    const template = workshopPixelOutlineEnabled ? workshopGridTemplateCanvas() : null;
    if (template) {
        // Сетку режем по прозрачным местам скина: линии только там, где есть рисунок.
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        ctx.drawImage(template, 0, 0);
        ctx.restore();
    }
    const textures = [workshopViewer.skinTexture];
    if (workshopViewer.playerObject && workshopViewer.playerObject.skin) textures.push(workshopViewer.playerObject.skin.map);
    textures.forEach((texture) => {
        if (texture) texture.needsUpdate = true;
    });
}

function syncWorkshopControls() {
    if (!workshopViewer) return;
    workshopViewer.controls.enableRotate = (workshopView === '3d' && workshopTool === 'move');
    workshopViewer.controls.enableZoom = false;
    workshopViewer.controls.enablePan = false;
}

function setWorkshopView(view) {
    workshopView = view === '2d' ? '2d' : '3d';
    const is3d = workshopView === '3d';
    if (ui.workshopStage) ui.workshopStage.hidden = !is3d;
    if (ui.workshopScroll) ui.workshopScroll.hidden = is3d;
    if (ui.workshopView3d) ui.workshopView3d.classList.toggle('is-active', is3d);
    if (ui.workshopView2d) ui.workshopView2d.classList.toggle('is-active', !is3d);
    if (ui.workshopZoomIn) ui.workshopZoomIn.hidden = false;
    if (ui.workshopZoomOut) ui.workshopZoomOut.hidden = false;
    if (ui.workshopPanUp) ui.workshopPanUp.hidden = !is3d;
    if (ui.workshopPanDown) ui.workshopPanDown.hidden = !is3d;
    if (ui.workshopMove) ui.workshopMove.disabled = !is3d;
    syncWorkshopControls();
    if (is3d) {
        requestAnimationFrame(resizeWorkshopViewer);
        setTimeout(resizeWorkshopViewer, 120);
    } else {
        drawWorkshop();
    }
}

function closeWorkshop() {
    if (!ui.workshopOverlay || ui.workshopOverlay.hidden) return;
    workshopAutosaveNow();
    ui.workshopOverlay.hidden = true;
    pauseViewerIfHidden(workshopViewer);
    resumeViewerIfVisible(viewer);
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (workshopTrigger && workshopTrigger.focus) workshopTrigger.focus();
}

async function loadWorkshopTexture() {
    const nick = ui.nickname.textContent.trim();
    ui.workshopSub.textContent = '⏳ Загружаем скин...';
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    let image = null;
    let blobUrl = null;
    const validNick = /^[a-zA-Z0-9_]{3,16}$/.test(String(nick || '').trim());
    try {
        if (validNick) {
            blobUrl = await skinBlobUrl(skinUrl(nick || 'Steve'));
            if (blobUrl) image = await loadImageSafe(blobUrl, 8000);
        }
    } catch (e) { image = null; }
    if (blobUrl && String(blobUrl).indexOf('blob:') === 0) URL.revokeObjectURL(blobUrl);

    let usedFallback = false;
    if (image) {
        const fixed = legacySkinTo64x64(image) || image;
        ctx.clearRect(0, 0, 64, 64);
        ctx.drawImage(fixed, 0, 0, 64, 64);
    } else {
        // Не рисуем коричневый черновик: оставляем пустой фон и показываем сообщение.
        ctx.clearRect(0, 0, 64, 64);
        usedFallback = false;
        try { if (ui.workshopSub) ui.workshopSub.textContent = 'Скин не загрузился — нарисуй свой или введи другой ник'; } catch (e) {}
    }

    workshopTex = canvas;
    workshopNick = nick;
    workshopUndoStack = [];
    workshopRedoStack = [];
    if (usedFallback) workshopClearDraft();
    drawWorkshop();
    syncWorkshopModel();
    renderWorkshopColors();
    if (!ui.workshopOverlay.hidden) {
        if (image) {
            ui.workshopSub.textContent = nick ? nick + ' · рисуй пиксели' : 'Рисуй пиксели';
        } else {
            ui.workshopSub.textContent = 'Скин не загрузился — нарисуй свой или введи другой ник';
        }
    }
}

async function importWorkshopSkin(event) {
    const input = event && event.target ? event.target : ui.workshopImportInput;
    const file = input && input.files && input.files[0];
    if (!file) return;
    if (workshopHasDrawing()) {
        if (!window.confirm('Заменить текущий рисунок импортированным PNG?')) {
            if (input) input.value = '';
            return;
        }
    }
    if (!/^image\/png$/i.test(file.type) && !/\.png$/i.test(file.name)) {
        notify('Нужен файл PNG');
        if (input) input.value = '';
        return;
    }
    let img = null;
    try {
        const url = URL.createObjectURL(file);
        img = await loadImageSafe(url, 10000);
        URL.revokeObjectURL(url);
    } catch (e) { img = null; }
    if (!img) { notify('Не удалось открыть PNG'); if (input) input.value = ''; return; }
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (w < 1 || h < 1 || w > 2048 || h > 2048) {
        notify('Не удалось прочитать размер PNG');
        if (input) input.value = '';
        return;
    }
    const okSize = (w === 64 && h === 64) || (w === 64 && h === 32) || (w === 128 && h === 128);
    if (!okSize) notify('Размер PNG нестандартный — масштабируем в 64×64');
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) { notify('Ошибка холста'); if (input) input.value = ''; return; }
    ctx.imageSmoothingEnabled = false;
    if (w === 64 && h === 32) {
        const fixed = legacySkinTo64x64(img);
        if (fixed) ctx.drawImage(fixed, 0, 0, 64, 64);
        else ctx.drawImage(img, 0, 0, 64, 32, 0, 0, 64, 32);
    } else {
        ctx.drawImage(img, 0, 0, w, h, 0, 0, 64, 64);
    }
    if (workshopTex) workshopSnapshot();
    workshopTex = canvas;
    workshopNick = (ui.nickname && ui.nickname.textContent.trim()) || 'imported';
    workshopRedoStack = [];
    drawWorkshop();
    syncWorkshopModel();
    renderWorkshopColors();
    workshopAutosaveSoon();
    notify('Скин импортирован');
    if (input) input.value = '';
}
function drawWorkshop() {
    if (!workshopTex || !ui.workshopCanvas) return;
    const canvas = ui.workshopCanvas;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const scale = workshopScale;
    canvas.width = 64 * scale;
    canvas.height = 64 * scale;
    canvas.style.width = canvas.width + 'px';
    canvas.style.height = canvas.height + 'px';
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(workshopTex, 0, 0, canvas.width, canvas.height);

    if (workshopPixelOutlineEnabled) {
    // Чёрная рамка вокруг каждого пикселя: пользователь видит, где он рисует.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= 64; x++) {
        ctx.moveTo(x * scale + 0.5, 0);
        ctx.lineTo(x * scale + 0.5, canvas.height);
    }
    for (let y = 0; y <= 64; y++) {
        ctx.moveTo(0, y * scale + 0.5);
        ctx.lineTo(canvas.width, y * scale + 0.5);
    }
    ctx.stroke();
    // Границы блоков 8x8 - чуть жирнее, те же чёрные.
    const step = scale * 8;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.lineWidth = Math.max(2, Math.round(scale / 4));
    ctx.beginPath();
    for (let i = step; i < canvas.width; i += step) {
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
    }
    ctx.stroke();
    }
    if (workshopSelection) {
        const s = workshopSelection;
        const x1 = Math.min(s.x1, s.x2), y1 = Math.min(s.y1, s.y2);
        const x2 = Math.max(s.x1, s.x2), y2 = Math.max(s.y1, s.y2);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(x1 * scale + 0.5, y1 * scale + 0.5, (x2 - x1 + 1) * scale - 1, (y2 - y1 + 1) * scale - 1);
        ctx.setLineDash([]);
        ctx.restore();
    }
}

function skinPaletteColors(limit) {
    if (!workshopTex || !workshopTex.width) return [];
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return [];
    let data = null;
    try {
        data = ctx.getImageData(0, 0, 64, 64).data;
    } catch (e) {
        return [];
    }
    const counts = new Map();
    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 40) continue;
        const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
        counts.set(key, (counts.get(key) || 0) + 1);
    }
    const picked = [];
    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    for (const entry of sorted) {
        if (picked.length >= limit) break;
        const r = (entry[0] >> 16) & 255;
        const g = (entry[0] >> 8) & 255;
        const b = entry[0] & 255;
        const near = picked.some((color) => {
            const dr = color[0] - r, dg = color[1] - g, db = color[2] - b;
            return dr * dr + dg * dg + db * db < 900;
        });
        if (near) continue;
        picked.push([r, g, b]);
    }
    return picked.map((c) => '#' + ((c[0] << 16) | (c[1] << 8) | c[2]).toString(16).padStart(6, '0'));
}

function hexHueSort(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const light = (max + min) / 2;
    const d = max - min;
    if (d < 0.02) return [999, light];
    let hue;
    if (max === r) hue = ((g - b) / d + 6) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    return [hue * 60, light];
}

function sortByTone(colors) {
    return colors.slice().sort((a, b) => {
        const ka = hexHueSort(a);
        const kb = hexHueSort(b);
        if (ka[0] !== kb[0]) return ka[0] - kb[0];
        return ka[1] - kb[1];
    });
}

function appendColorGrid(colors, pad) {
    const grid = document.createElement('div');
    grid.className = 'workshop-color-grid';
    const list = pad ? colors.slice() : colors;
    if (pad) {
        while (list.length % 6) list.push('');
    }
    list.forEach((color) => {
        if (!color) {
            const gap = document.createElement('span');
            gap.className = 'workshop-swatch is-empty';
            grid.appendChild(gap);
            return;
        }
        const swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'workshop-swatch';
        swatch.style.background = color;
        swatch.dataset.color = color;
        swatch.setAttribute('aria-label', 'Цвет ' + color);
        swatch.addEventListener('click', () => {
            workshopColor = color;
            workshopTool = 'brush';
            if (ui.workshopColor) ui.workshopColor.value = color;
            syncWorkshopColorDot();
            syncWorkshopTools();
            pushRecentColor(color);
        });
        grid.appendChild(swatch);
    });
    ui.workshopColors.appendChild(grid);
}

function renderWorkshopColors() {
    if (!ui.workshopColors) return;
    ui.workshopColors.textContent = '';
    const skinColors = sortByTone(skinPaletteColors(24));
    if (skinColors.length) {
        appendColorGrid(skinColors, true);
        const split = document.createElement('div');
        split.className = 'workshop-colors-split';
        ui.workshopColors.appendChild(split);
    }
    appendColorGrid(WORKSHOP_NEUTRALS);
    appendColorGrid(WORKSHOP_EARTH);
    appendColorGrid(WORKSHOP_HUES);
}

function syncWorkshopColorDot() {
    if (ui.workshopColorDot) ui.workshopColorDot.style.background = workshopColor;
}

function syncWorkshopTools() {
    const tools = [
        ['move', ui.workshopMove],
        ['brush', ui.workshopBrush],
        ['eraser', ui.workshopEraser],
        ['fill', ui.workshopFill],
        ['pick', ui.workshopPick],
        ['select', ui.workshopSelect]
    ];
    tools.forEach((entry) => {
        if (entry[1]) entry[1].classList.toggle('is-active', workshopTool === entry[0]);
    });
    if (ui.workshopColors) {
        ui.workshopColors.querySelectorAll('.workshop-swatch').forEach((swatch) => {
            swatch.classList.toggle('is-active', workshopTool === 'brush' && swatch.dataset.color === workshopColor);
        });
    }
    if (ui.workshopUndo) ui.workshopUndo.disabled = !workshopUndoStack.length;
    if (ui.workshopRedo) ui.workshopRedo.disabled = !workshopRedoStack.length;
    syncWorkshopControls();
}

function toggleWorkshopPixelOutline() {
    workshopPixelOutlineEnabled = !workshopPixelOutlineEnabled;
    writeStorage('mc_workshop_pixel_outline', workshopPixelOutlineEnabled ? '1' : '0');
    if (ui.workshopPixelOutlineBtn) {
        ui.workshopPixelOutlineBtn.classList.toggle('is-active', workshopPixelOutlineEnabled);
        ui.workshopPixelOutlineBtn.setAttribute('aria-pressed', workshopPixelOutlineEnabled ? 'true' : 'false');
    }
    if (workshopView === '2d') drawWorkshop();
    syncWorkshopModel();
}

function workshopSnapshot() {
    if (!workshopTex) return;
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    workshopUndoStack.push(ctx.getImageData(0, 0, 64, 64));
    if (workshopUndoStack.length > 25) workshopUndoStack.shift();
    workshopRedoStack = [];
    workshopAutosaveSoon();
}

function workshopApplyState(state) {
    if (!workshopTex || !state) return;
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(state, 0, 0);
    if (workshopView === '2d') drawWorkshop();
    syncWorkshopModel();
    workshopAutosaveSoon();
}

function workshopUndo() {
    if (!workshopUndoStack.length) {
        notify(' Отменять нечего');
        return;
    }
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    workshopRedoStack.push(ctx.getImageData(0, 0, 64, 64));
    if (workshopRedoStack.length > 25) workshopRedoStack.shift();
    workshopApplyState(workshopUndoStack.pop());
    syncWorkshopTools();
}

function workshopRedo() {
    if (!workshopRedoStack.length) {
        notify(' Возвращать нечего');
        return;
    }
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    workshopUndoStack.push(ctx.getImageData(0, 0, 64, 64));
    workshopApplyState(workshopRedoStack.pop());
    syncWorkshopTools();
}

function workshopTexelAt(event) {
    if (workshopView === '3d') return pickModelTexel(workshopViewer, event);
    const canvas = ui.workshopCanvas;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * 64);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * 64);
    if (x < 0 || y < 0 || x > 63 || y > 63) return null;
    return { x, y };
}

function hexToRgba(hex) {
    const value = String(hex || '').replace('#', '');
    if (value.length !== 6) return [0, 0, 0, 255];
    const num = parseInt(value, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255, 255];
}

function workshopFill(x, y) {
    if (!workshopTex) return;
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    const image = ctx.getImageData(0, 0, 64, 64);
    const data = image.data;
    const start = (y * 64 + x) * 4;
    const target = [data[start], data[start + 1], data[start + 2], data[start + 3]];
    const fill = workshopTool === 'eraser' ? [0, 0, 0, 0] : hexToRgba(workshopColor);
    const same = target[3] === fill[3] && target[0] === fill[0] && target[1] === fill[1] && target[2] === fill[2];
    if (same) return;
    const seen = new Uint8Array(64 * 64);
    const stack = [x, y];
    while (stack.length) {
        const py = stack.pop();
        const px = stack.pop();
        if (px < 0 || py < 0 || px > 63 || py > 63) continue;
        const index = py * 64 + px;
        if (seen[index]) continue;
        const offset = index * 4;
        const near = Math.abs(data[offset] - target[0]) < 32 &&
            Math.abs(data[offset + 1] - target[1]) < 32 &&
            Math.abs(data[offset + 2] - target[2]) < 32 &&
            Math.abs(data[offset + 3] - target[3]) < 32;
        if (!near) continue;
        seen[index] = 1;
        data[offset] = fill[0];
        data[offset + 1] = fill[1];
        data[offset + 2] = fill[2];
        data[offset + 3] = fill[3];
        stack.push(px + 1, py, px - 1, py, px, py + 1, px, py - 1);
    }
    ctx.putImageData(image, 0, 0);
    if (workshopView === '2d') drawWorkshop();
    syncWorkshopModel();
    workshopAutosaveSoon();
}

function toggleWorkshopMirror() {
    workshopMirrorEnabled = !workshopMirrorEnabled;
    if (ui.workshopMirror) {
        ui.workshopMirror.setAttribute('aria-pressed', workshopMirrorEnabled ? 'true' : 'false');
        ui.workshopMirror.textContent = workshopMirrorEnabled ? 'Зеркало: вкл' : 'Зеркало: выкл';
    }
    notify(workshopMirrorEnabled ? 'Зеркало включено' : 'Зеркало выключено');
}
function mirrorSkinCoords(x, y) {
    const selfBlocks = [
        { x0: 0, y0: 0, w: 8, h: 8 },
        { x0: 32, y0: 0, w: 8, h: 8 },
        { x0: 16, y0: 16, w: 8, h: 12 },
        { x0: 16, y0: 32, w: 8, h: 12 }
    ];
    for (const b of selfBlocks) {
        if (x >= b.x0 && x < b.x0 + b.w && y >= b.y0 && y < b.y0 + b.h) {
            return { x: b.x0 + (b.w - 1 - (x - b.x0)), y };
        }
    }
    const pairs = [
        { sx: 40, sy: 16, w: 4, h: 12, dx: 32, dy: 48 },
        { sx: 40, sy: 32, w: 4, h: 12, dx: 48, dy: 48 },
        { sx: 0, sy: 16, w: 4, h: 12, dx: 16, dy: 48 },
        { sx: 0, sy: 32, w: 4, h: 12, dx: 0, dy: 48 }
    ];
    for (const p of pairs) {
        if (x >= p.sx && x < p.sx + p.w && y >= p.sy && y < p.sy + p.h) {
            const ox = x - p.sx, oy = y - p.sy;
            return { x: p.dx + (p.w - 1 - ox), y: p.dy + oy };
        }
        if (x >= p.dx && x < p.dx + p.w && y >= p.dy && y < p.dy + p.h) {
            const ox = x - p.dx, oy = y - p.dy;
            return { x: p.sx + (p.w - 1 - ox), y: p.sy + oy };
        }
    }
    return null;
}
function workshopPaintTexel(point) {
    if (!workshopTex || !point) return;
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    if (workshopTool === 'pick') {
        const data = ctx.getImageData(point.x, point.y, 1, 1).data;
        const hex = '#' + [data[0], data[1], data[2]].map((n) => n.toString(16).padStart(2, '0')).join('');
        workshopColor = hex;
        if (ui.workshopColor) ui.workshopColor.value = hex;
        workshopTool = 'brush';
        syncWorkshopTools();
        pushRecentColor(hex);
        notify('Цвет ' + hex);
        return;
    }
    if (workshopTool === 'fill') {
        workshopFill(point.x, point.y);
        return;
    }
    if (workshopTool === 'eraser') ctx.clearRect(point.x, point.y, 1, 1);
    else {
        ctx.fillStyle = workshopColor;
        ctx.fillRect(point.x, point.y, 1, 1);
    }
    if (workshopMirrorEnabled) {
        const mirrored = mirrorSkinCoords(point.x, point.y);
        if (mirrored && (mirrored.x !== point.x || mirrored.y !== point.y)) {
            if (workshopTool === 'eraser') ctx.clearRect(mirrored.x, mirrored.y, 1, 1);
            else {
                ctx.fillStyle = workshopColor;
                ctx.fillRect(mirrored.x, mirrored.y, 1, 1);
            }
        }
    }
    if (workshopView === '2d') drawWorkshop();
    syncWorkshopModel();
    workshopAutosaveSoon();
}

function workshopPaintEvent(event, first) {
    if (!first && (workshopTool === 'fill' || workshopTool === 'pick')) return;
    const point = workshopTexelAt(event);
    if (!point) return;
    workshopPaintTexel(point);
}

function normalizeWorkshopSelection() {
    if (!workshopSelection) return null;
    const s = workshopSelection;
    const x1 = Math.min(s.x1, s.x2), y1 = Math.min(s.y1, s.y2);
    const x2 = Math.max(s.x1, s.x2), y2 = Math.max(s.y1, s.y2);
    return { x: x1, y: y1, w: x2 - x1 + 1, h: y2 - y1 + 1 };
}
function workshopHasDrawing() {
    if (!workshopTex) return false;
    try {
        const ctx = workshopTex.getContext('2d');
        const data = ctx.getImageData(0, 0, 64, 64).data;
        for (let i = 3; i < data.length; i += 4) if (data[i] > 0) return true;
    } catch (e) {}
    return false;
}
function workshopCopySelection() {
    const r = normalizeWorkshopSelection();
    if (!r) { notify('Сначала выдели область'); return; }
    const ctx = workshopTex.getContext('2d');
    workshopClipboard = ctx.getImageData(r.x, r.y, r.w, r.h);
    notify('Скопировано');
}
function workshopCutSelection() {
    const r = normalizeWorkshopSelection();
    if (!r) { notify('Сначала выдели область'); return; }
    workshopCopySelection();
    workshopSnapshot();
    const ctx = workshopTex.getContext('2d');
    ctx.clearRect(r.x, r.y, r.w, r.h);
    drawWorkshop(); syncWorkshopModel(); workshopAutosaveSoon();
    notify('Вырезано');
}
function workshopPasteSelection() {
    if (!workshopClipboard) { notify('Буфер пуст'); return; }
    workshopSnapshot();
    const ctx = workshopTex.getContext('2d');
    let x = 0, y = 0;
    const r = normalizeWorkshopSelection();
    if (r) { x = r.x; y = r.y; }
    ctx.putImageData(workshopClipboard, x, y);
    drawWorkshop(); syncWorkshopModel(); workshopAutosaveSoon();
    notify('Вставлено');
}
function workshopClearSelection() {
    workshopSelection = null;
    drawWorkshop();
}
function workshopPinchDist() {
    const pts = Array.from(workshopPointers.values());
    if (pts.length < 2) return 0;
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    return Math.sqrt(dx * dx + dy * dy);
}

function workshopGestureInfo() {
    const pts = Array.from(workshopPointers.values());
    if (pts.length < 2) return null;
    const a = pts[0];
    const b = pts[1];
    return {
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
        dist: Math.hypot(b.x - a.x, b.y - a.y),
        angle: Math.atan2(b.y - a.y, b.x - a.x)
    };
}

function workshopBeginGesture() {
    workshopPinch = { dist: workshopPinchDist(), step: 0 };
}

function rotateWorkshopModel(delta) {
    if (!workshopViewer) return;
    const wrapper = workshopViewer.playerWrapper;
    if (wrapper && wrapper.rotation && typeof wrapper.rotation.y === 'number') {
        wrapper.rotation.y += delta;
        return;
    }
}

function workshopSyncGesture() {
    const info = workshopGestureInfo();
    if (!info) { workshopGesture = null; return; }
    if (!workshopGesture) {
        workshopGesture = {
            cx: info.cx, cy: info.cy,
            dist: info.dist, angle: info.angle
        };
        return;
    }
    let da = info.angle - workshopGesture.angle;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const dcx = info.cx - workshopGesture.cx;
    const dcy = info.cy - workshopGesture.cy;
    if (workshopView === '3d' && workshopViewer) {
        rotateWorkshopModel(da);
        workshopPanX += dcx * 0.005;
        workshopPanY -= dcy * 0.005;
        applyWorkshop3dPan();
    } else if (workshopView === '2d' && ui.workshopScroll) {
        ui.workshopScroll.scrollLeft -= dcx;
        ui.workshopScroll.scrollTop -= dcy;
    }
    workshopGesture.cx = info.cx;
    workshopGesture.cy = info.cy;
    workshopGesture.angle = info.angle;
    workshopGesture.dist = info.dist;
}

function workshopApplyPinch() {
    if (!workshopPinch) return;
    const dist = workshopPinchDist();
    if (!dist || !workshopPinch.dist) return;
    const ratio = dist / workshopPinch.dist;
    workshopPinch.dist = dist;
    if (ratio <= 0 || !isFinite(ratio)) return;
    if (workshopView === '3d') {
        const next = Math.min(4, Math.max(0.5, workshopZoom3d * ratio));
        if (Math.abs(next - workshopZoom3d) > 0.001) {
            workshopZoom3d = Math.round(next * 100) / 100;
            applyWorkshop3dZoom();
        }
        return;
    }
    const step = workshopPinch.step + Math.log(ratio);
    if (step > 0.18) {
        workshopPinch.step = step - 0.18;
        workshopScaleStep(1, false);
    } else if (step < -0.18) {
        workshopPinch.step = step + 0.18;
        workshopScaleStep(-1, false);
    } else {
        workshopPinch.step = step;
    }
}

function workshopPointerDown(event) {
    if (!workshopTex) return;
    if (workshopView === '3d' && workshopTool === 'move' && workshopPointers.size === 0) return;
    event.preventDefault();
    const target = event.currentTarget;
    if (target && target.setPointerCapture) {
        try { target.setPointerCapture(event.pointerId); } catch (e) {  }
    }
    const rotating = (workshopView === '3d' && (workshopTool === 'move' || event.button === 2));
    workshopPointers.set(event.pointerId, { x: event.clientX, y: event.clientY, px: event.clientX, py: event.clientY, rotating: rotating });
    if (workshopPointers.size === 1 && workshopView === '2d' && workshopTool === 'select') {
        const point = workshopTexelAt(event);
        if (point) {
            workshopSelecting = true;
            workshopSelStart = point;
            workshopSelection = { x1: point.x, y1: point.y, x2: point.x, y2: point.y };
            workshopDrawing = false;
            drawWorkshop();
        }
        return;
    }
    if (workshopPointers.size >= 2) {
        workshopPinch = { dist: workshopPinchDist(), step: 0 };
        workshopGesture = null;
        workshopDrawing = false;
        workshopSyncGesture();
        return;
    }
    if (rotating) {
        workshopDrawing = false;
        return;
    }
    workshopDrawing = true;
    workshopSnapshot();
    syncWorkshopTools();
    workshopPaintEvent(event, true);
}

function workshopPointerMove(event) {
    const p = workshopPointers.get(event.pointerId);
    if (p) {
        p.px = p.x; p.py = p.y;
        p.x = event.clientX; p.y = event.clientY;
        workshopPointers.set(event.pointerId, p);
    }
    if (workshopPointers.size >= 2 && workshopPinch) {
        event.preventDefault();
        workshopApplyPinch();
        workshopSyncGesture();
        return;
    }
    if (workshopPointers.size === 1) {
        const pt = workshopPointers.values().next().value;
        if (pt && pt.rotating && workshopView === '3d' && workshopViewer) {
            event.preventDefault();
            const dx = pt.x - pt.px;
            const dy = pt.y - pt.py;
            rotateWorkshopModel(dx * 0.01);
            workshopPanY -= dy * 0.005;
            applyWorkshop3dPan();
            return;
        }
    }
    if (workshopSelecting && workshopPointers.size === 1) {
        const point = workshopTexelAt(event);
        if (point && workshopSelection) {
            workshopSelection.x2 = point.x;
            workshopSelection.y2 = point.y;
            drawWorkshop();
        }
        return;
    }
    if (!workshopDrawing) return;
    event.preventDefault();
    workshopPaintEvent(event, false);
}

function stopWorkshopDrawing(event) {
    if (event && event.pointerId !== undefined) workshopPointers.delete(event.pointerId);
    if (workshopPointers.size < 2) { workshopPinch = null; workshopGesture = null; }
    if (workshopPointers.size === 0) {
        workshopDrawing = false;
        if (workshopSelecting) {
            workshopSelecting = false;
            if (workshopSelection) {
                const r = normalizeWorkshopSelection();
                if (r && (r.w < 1 || r.h < 1)) workshopSelection = null;
            }
            drawWorkshop();
        }
    }
    // release capture
    const target = event && event.currentTarget;
    if (target && target.releasePointerCapture && event && event.pointerId !== undefined) {
        try { target.releasePointerCapture(event.pointerId); } catch (e) {  }
    }
}

function mat4Invert(m) {
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3];
    const a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7];
    const a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11];
    const a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10;
    const b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
    const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30;
    const b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return null;
    det = 1 / det;
    return [
        (a11 * b11 - a12 * b10 + a13 * b09) * det,
        (a02 * b10 - a01 * b11 - a03 * b09) * det,
        (a31 * b05 - a32 * b04 + a33 * b03) * det,
        (a22 * b04 - a21 * b05 - a23 * b03) * det,
        (a12 * b08 - a10 * b11 - a13 * b07) * det,
        (a00 * b11 - a02 * b08 + a03 * b07) * det,
        (a32 * b02 - a30 * b05 - a33 * b01) * det,
        (a20 * b05 - a22 * b02 + a23 * b01) * det,
        (a10 * b10 - a11 * b08 + a13 * b06) * det,
        (a01 * b08 - a00 * b10 - a03 * b06) * det,
        (a30 * b04 - a31 * b02 + a33 * b00) * det,
        (a21 * b02 - a20 * b04 - a23 * b00) * det,
        (a11 * b07 - a10 * b09 - a12 * b06) * det,
        (a00 * b09 - a01 * b07 + a02 * b06) * det,
        (a31 * b01 - a30 * b03 - a32 * b00) * det,
        (a20 * b03 - a21 * b01 + a22 * b00) * det
    ];
}

function mat4Point(m, x, y, z) {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15] || 1;
    return [
        (m[0] * x + m[4] * y + m[8] * z + m[12]) / w,
        (m[1] * x + m[5] * y + m[9] * z + m[13]) / w,
        (m[2] * x + m[6] * y + m[10] * z + m[14]) / w
    ];
}

function vecNormalize(x, y, z) {
    const len = Math.sqrt(x * x + y * y + z * z);
    if (!len) return null;
    return [x / len, y / len, z / len];
}

function rayTriangle(ox, oy, oz, dx, dy, dz, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (det > -1e-8 && det < 1e-8) return null;
    const inv = 1 / det;
    const tx = ox - ax, ty = oy - ay, tz = oz - az;
    const u = (tx * px + ty * py + tz * pz) * inv;
    if (u < -1e-4 || u > 1.0001) return null;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
    const v = (dx * qx + dy * qy + dz * qz) * inv;
    if (v < -1e-4 || u + v > 1.0001) return null;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (t <= 0) return null;
    return { t: t, u: u, v: v };
}

function pickModelTexel(viewer, event) {
    if (!viewer || !ui.workshopCanvas3d) return null;
    const canvas = ui.workshopCanvas3d;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const camera = viewer.camera;
    const root = viewer.playerObject;
    if (!camera || !root) return null;
    const invProj = mat4Invert(camera.projectionMatrix.elements);
    if (!invProj) return null;
    const camWorld = camera.matrixWorld.elements;
    const ndcX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const nearLocal = mat4Point(invProj, ndcX, ndcY, -1);
    const farLocal = mat4Point(invProj, ndcX, ndcY, 1);
    const near = mat4Point(camWorld, nearLocal[0], nearLocal[1], nearLocal[2]);
    const far = mat4Point(camWorld, farLocal[0], farLocal[1], farLocal[2]);
    const dir = vecNormalize(far[0] - near[0], far[1] - near[1], far[2] - near[2]);
    if (!dir) return null;

    root.updateMatrixWorld(true);
    const meshes = [];
    root.traverse((obj) => {
        if (obj.isMesh && obj.name === 'inner' && obj.visible) meshes.push(obj);
    });

    let best = null;
    meshes.forEach((mesh) => {
        const geometry = mesh.geometry;
        if (!geometry || !geometry.attributes) return;
        const position = geometry.attributes.position;
        const uv = geometry.attributes.uv;
        if (!position || !uv) return;
        const world = mesh.matrixWorld.elements;
        const invWorld = mat4Invert(world);
        if (!invWorld) return;
        const origin = mat4Point(invWorld, near[0], near[1], near[2]);
        const localDir = vecNormalize(
            invWorld[0] * dir[0] + invWorld[4] * dir[1] + invWorld[8] * dir[2],
            invWorld[1] * dir[0] + invWorld[5] * dir[1] + invWorld[9] * dir[2],
            invWorld[2] * dir[0] + invWorld[6] * dir[1] + invWorld[10] * dir[2]
        );
        if (!localDir) return;
        const index = geometry.index ? geometry.index.array : null;
        const count = index ? index.length : position.count;
        for (let i = 0; i + 2 < count; i += 3) {
            const ia = index ? index[i] : i;
            const ib = index ? index[i + 1] : i + 1;
            const ic = index ? index[i + 2] : i + 2;
            const hit = rayTriangle(
                origin[0], origin[1], origin[2], localDir[0], localDir[1], localDir[2],
                position.getX(ia), position.getY(ia), position.getZ(ia),
                position.getX(ib), position.getY(ib), position.getZ(ib),
                position.getX(ic), position.getY(ic), position.getZ(ic)
            );
            if (!hit) continue;
            const worldPoint = mat4Point(
                world,
                origin[0] + localDir[0] * hit.t,
                origin[1] + localDir[1] * hit.t,
                origin[2] + localDir[2] * hit.t
            );
            const dist = Math.pow(worldPoint[0] - near[0], 2) + Math.pow(worldPoint[1] - near[1], 2) + Math.pow(worldPoint[2] - near[2], 2);
            if (best && dist >= best.dist) continue;
            const uA = uv.getX(ia), vA = uv.getY(ia);
            const uB = uv.getX(ib), vB = uv.getY(ib);
            const uC = uv.getX(ic), vC = uv.getY(ic);
            best = {
                dist: dist,
                u: uA + hit.u * (uB - uA) + hit.v * (uC - uA),
                v: vA + hit.u * (vB - vA) + hit.v * (vC - vA)
            };
        }
    });

    if (!best) return null;
    const x = Math.max(0, Math.min(63, Math.floor(best.u * 64)));
    const y = Math.max(0, Math.min(63, Math.floor((1 - best.v) * 64)));
    return { x: x, y: y };
}

function workshopPanLimit() {
    return 1.1 + Math.max(0, workshopZoom3d - 1) * 1.8 + (workshopZoom3d < 1 ? (1 - workshopZoom3d) * 0.6 : 0);
}

function applyWorkshop3dPan() {
    if (!workshopViewer) return;
    const limit = workshopPanLimit();
    workshopPanY = Math.max(-limit, Math.min(limit, workshopPanY));
    workshopPanX = Math.max(-limit, Math.min(limit, workshopPanX));
    const wrapper = workshopViewer.playerWrapper;
    if (wrapper && wrapper.position) {
        if (typeof wrapper.position.y === 'number') wrapper.position.y = workshopPanY;
        if (typeof wrapper.position.x === 'number') wrapper.position.x = workshopPanX;
    }
}

function workshopPan(delta) {
    if (workshopView !== '3d') return;
    workshopPanY += delta;
    applyWorkshop3dPan();
}

function applyWorkshop3dZoom() {
    if (!workshopViewer || !workshopViewer.camera) return;
    workshopViewer.camera.zoom = workshopZoom3d;
    if (typeof workshopViewer.camera.updateProjectionMatrix === 'function') workshopViewer.camera.updateProjectionMatrix();
    applyWorkshop3dPan();
}

function workshopScaleStep(delta, center) {
    const index = WORKSHOP_SCALES.indexOf(workshopScale);
    const next = WORKSHOP_SCALES[Math.min(WORKSHOP_SCALES.length - 1, Math.max(0, index + delta))];
    if (!next || next === workshopScale) return;
    workshopScale = next;
    drawWorkshop();
    if (center && ui.workshopScroll) {
        ui.workshopScroll.scrollLeft = Math.max(0, (64 * next - ui.workshopScroll.clientWidth) / 2);
        ui.workshopScroll.scrollTop = Math.max(0, (64 * next - ui.workshopScroll.clientHeight) / 2);
    }
}

function workshopZoom(delta) {
    if (workshopView === '3d') {
        const step = 0.25;
        workshopZoom3d = Math.min(4, Math.max(0.6, Math.round((workshopZoom3d + delta * step) * 100) / 100));
        applyWorkshop3dZoom();
        return;
    }
    workshopScaleStep(delta, true);
}

async function uploadBlobForTelegram(blob, fileName) {
    // Telegram качает файлы только по HTTPS-ссылке. Отправляем готовый файл
    // на сервис с прямой ссылкой и отдаём эту ссылку менеджеру загрузок Telegram.
    // Пробуем несколько сервисов: нужна именно прямая ссылка на файл, а не страница.
    const hosts = [
        async () => {
            const fd = new FormData();
            fd.append('files[]', blob, fileName);
            const res = await fetch('https://pyon.eu.org/upload.php', { method: 'POST', body: fd });
            if (!res.ok) return '';
            const data = await res.json().catch(() => null);
            const rel = data && data.files && data.files[0] && data.files[0].url;
            if (typeof rel !== 'string' || !rel) return '';
            return /^https:\/\//i.test(rel) ? rel : 'https://pyon.eu.org' + (rel.charAt(0) === '/' ? rel : '/' + rel);
        },
        async () => {
            const fd = new FormData();
            fd.append('file', blob, fileName);
            const res = await fetch('https://transfr.one/', { method: 'POST', body: fd });
            if (!res.ok) return '';
            const text = (await res.text()).trim();
            const match = text.match(/https:\/\/transfr\.one\/\S+/);
            return match ? match[0] : '';
        }
    ];
    for (const host of hosts) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
            const url = await host();
            clearTimeout(timer);
            if (url) return url;
        } catch (e) {
            clearTimeout(timer);
        }
    }
    return '';
}

async function saveWorkshopPng(size) {
    size = size || 64;
    if (!workshopTex) return;
    const btn = size === 128 ? ui.workshopSaveHd : ui.workshopSave;
    btn.disabled = true;
    const oldHtml = btn.innerHTML;
    btn.textContent = '⏳ Готовим файл...';
    try {
        // Чистый холст 64x64 без сетки: готовая развёртка для игры.
        const clean = document.createElement('canvas');
        clean.width = size;
        clean.height = size;
        const cctx = clean.getContext('2d');
        if (!cctx) throw new Error('ctx');
        cctx.imageSmoothingEnabled = false;
        cctx.drawImage(workshopTex, 0, 0, size, size);
        const blob = await new Promise((resolve) => clean.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('blob');
        const safe = String(workshopNick || 'skin').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'skin';
        const fileName = safe + '-skin-' + size + 'x' + size + '.png';

        // 1) Прямая HTTPS-ссылка на файл, затем менеджер загрузок Telegram по этой ссылке.
        let tgState = 'no';
        if (inTelegram && tg && typeof tg.downloadFile === 'function') {
            btn.textContent = '⏳ Отправляем файл в Telegram...';
            const linkUrl = await uploadBlobForTelegram(blob, fileName);
            if (linkUrl) {
                tgState = await tgDownloadFile(linkUrl, fileName);
            }
        }
        if (tgState === 'ok') {
            notify('Скин сохранён в загрузках Telegram');
            haptic('medium');
            return;
        }
        if (tgState === 'wait') {
            notify('Telegram показывает загрузку файла');
            return;
        }

        // v10.08: в Android-приложении сохраняем файл напрямую и ждём результат.
        const appState = await appSaveBlob(blob, fileName);
        if (appState === 'ok') {
            notify('Скин сохранён');
            haptic('medium');
            return;
        }
        if (appState === 'fail') {
            notify('Файл не сохранился. Попробуй ещё раз.');
            return;
        }

        // 2) Telegram отклонил прямую загрузку - окно «Поделиться» телефона.
        if (typeof File === 'function' && navigator.canShare) {
            const file = new File([blob], fileName, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({ files: [file], title: 'Скин ' + safe, text: 'Развёртка скина ' + size + 'x' + size + ' из Minecraft Hub' });
                    notify('Скин отправлен через окно «Поделиться»');
                    haptic('medium');
                    return;
                } catch (e) {
                    if (e && e.name === 'AbortError') {
                        notify('Сохранение отменено');
                        return;
                    }
                }
            }
        }

        // 3) Обычная браузерная загрузка (работает вне Telegram).
        const objUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
        notify('Скин сохранён');
        haptic('medium');
    } catch (e) {
        notify('Файл не сохранился. Попробуй ещё раз.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
    }
}

/* v9.27: скин по описанию (нейросеть) + инструменты: сид и калькуляторы. */

/* --- Скин по описанию --- */
// Бесплатный сервис без ключа: GET image.pollinations.ai/prompt/<текст> отдаёт JPEG.
// Важно: нейросеть рисует обычную картинку, а не развёртку. Поэтому берём центр
// картинки (фигура человека крупно) и кладем её в области тела/головы готовой
// развёртки 64x64 через зеркально-симметричную сборку: так скин выглядит аккуратно
// на 3D-модели, а не как случайные пиксели. Точную развёртку вручную всё равно можно поправить кистью.
let workshopAiBusy = false;
async function workshopFallbackCatalogSkin(prompt) {
    try {
        await ensureGalleryDict();
        const smart = gallerySmartQuery(prompt) || String(prompt || '').trim();
        window.__galleryActiveQuery = smart;
        window.__gallerySearchWords = gallerySearchWords(smart);
        const data = await fetchJson(galleryUrl('popular', 1, smart), 12000);
        const list = Array.isArray(data && data.skins) ? data.skins : [];
        const filtered = list.filter(galleryItemMatches);
        const item = (filtered.length ? filtered : list)[0];
        if (!item || !item.png) return false;
        const img = await loadImageSafe(item.png, 12000);
        if (!img) return false;
        const fixed = legacySkinTo64x64(img) || img;
        const canvas = document.createElement('canvas');
        canvas.width = 64; canvas.height = 64;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return false;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(fixed, 0, 0, 64, 64);
        workshopSnapshot();
        workshopTex = canvas;
        workshopNick = (ui.nickname && ui.nickname.textContent.trim()) || 'Скин';
        workshopUndoStack = [];
        workshopRedoStack = [];
        drawWorkshop();
        if (workshopViewer) {
            try { await workshopViewer.loadSkin(workshopTex); } catch (e) {  }
            syncWorkshopModel();
        }
        workshopAutosaveSoon();
        workshopAiSetHint('ИИ не справился — подставлен похожий скин из каталога: «' + (item.name || 'Скин') + '».');
        notify('Подставлен скин из каталога');
        haptic('medium');
        return true;
    } catch (e) {
        return false;
    }
}
function workshopAiSetHint(text) {
    if (ui.workshopAiHint) ui.workshopAiHint.textContent = text;
}
function translateSkinPrompt(promptRaw) {
    const dict = {
        // цвета
        'красн': 'red', 'син': 'blue', 'голуб': 'light blue', 'зелен': 'green',
        'черн': 'black', 'бел': 'white', 'золот': 'gold', 'серебр': 'silver',
        'сер': 'gray', 'фиолет': 'purple', 'розов': 'pink', 'оранж': 'orange',
        'желт': 'yellow', 'коричнев': 'brown', 'бирюзов': 'turquoise',
        // броня и одежда
        'рыцар': 'knight', 'плащ': 'cloak', 'доспех': 'armor', 'шлем': 'helmet',
        'меч': 'sword', 'щит': 'shield', 'корон': 'crown', 'костюм': 'suit',
        'свитер': 'sweater', 'шляп': 'hat', 'плать': 'dress', 'футболк': 't-shirt',
        'куртк': 'jacket', 'штан': 'pants', 'ботинк': 'boots', 'перчатк': 'gloves',
        'капюшон': 'hood', 'маск': 'mask', 'очк': 'glasses', 'крыль': 'wings',
        'рог': 'horns', 'хвост': 'tail', 'волос': 'hair', 'бород': 'beard',
        // существа
        'кошк': 'cat', 'кот': 'cat', 'собак': 'dog', 'волк': 'wolf', 'лис': 'fox',
        'медвед': 'bear', 'зайц': 'rabbit', 'тигр': 'tiger', 'лев': 'lion',
        'панд': 'panda', 'пингвин': 'penguin', 'дракон': 'dragon', 'зомби': 'zombie',
        'скелет': 'skeleton', 'принцесс': 'princess', 'вампир': 'vampire',
        'ведм': 'witch', 'ангел': 'angel', 'демон': 'demon', 'робот': 'robot',
        'ниндз': 'ninja', 'самура': 'samurai', 'ковбо': 'cowboy', 'пират': 'pirate',
        'единорог': 'unicorn', 'феникс': 'phoenix',
        // прочее
        'дерев': 'tree', 'камен': 'stone', 'огон': 'fire', 'лед': 'ice', 'лёд': 'ice',
        'снег': 'snow', 'вод': 'water', 'цветок': 'flower', 'роз': 'rose',
        'звезд': 'star', 'лун': 'moon', 'солнц': 'sun', 'книг': 'book',
        'посох': 'staff', 'факел': 'torch'
    };
    const stop = new Set(['с','в','на','и','из','у','без','под','по','к','от','до','за','о','об','для','но','а','или','ли','же','бы','не','ни','это','этот','эта','это','этот','тот','та','то']);
    const endings = ['ами','ями','ях','ами','ами','иях','иями','ого','ому','ыми','ым','ом','ой','ую','его','ему','ем','ам','ами','ах','ов','ев','ей','ям','ями','ях','ый','ая','ое','ые','а','я','ы','и','у','ю','е','о','ь','й'].sort((a, b) => b.length - a.length);
    const tokens = String(promptRaw || '').toLowerCase().split(/[^а-яёa-z0-9]+/).filter(Boolean);
    const out = [];
    const seen = new Set();
    for (const tok of tokens) {
        if (stop.has(tok)) continue;
        let eng = dict[tok];
        if (!eng) {
            let base = tok;
            for (const e of endings) {
                if (base.length > e.length + 1 && base.endsWith(e)) { base = base.slice(0, -e.length); break; }
            }
            eng = dict[base];
        }
        if (eng && !seen.has(eng)) { seen.add(eng); out.push(eng); }
    }
    return out.join(' ');
}


async function generateWorkshopSkin() {
    if (workshopAiBusy) return;
    const promptRaw = ui.workshopAiPrompt ? ui.workshopAiPrompt.value.trim() : '';
    if (!promptRaw) {
        workshopAiSetHint('Сначала напиши описание, например: рыцарь с красным плащом, кошка в свитере, зомби в костюме.');
        if (ui.workshopAiPrompt) ui.workshopAiPrompt.focus();
        return;
    }
    if (!workshopTex) {
        workshopAiSetHint('Подожди, мастерская ещё загружает твой скин.');
        return;
    }
    workshopAiBusy = true;
    const btn = ui.workshopAiBtn;
    const oldHtml = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Рисуем…'; }
    workshopAiSetHint('Нейросеть рисует картинку… Это может занять до минуты. Не закрывай мастерскую.');
    try {
        const translated = translateSkinPrompt(promptRaw);
        const gallery = (window.gallerySmartQuery ? gallerySmartQuery(promptRaw) : '') || '';
        const english = translated || gallery;
        const scene = 'minecraft skin texture, flat 2d pixel art, ' + (english ? english + ', ' : '') + promptRaw + ', full body character, front view, centered, whole figure visible, standing pose, simple colors, plain solid light gray background, no shadows, no floor, no text, no logo';
        const seed = Math.floor(Math.random() * 1000000000);
        const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(scene) +
            '?width=512&height=512&seed=' + seed + '&nologo=true';
        const img = await loadImageSafe(url, 90000);
        if (!img) throw new Error('img');
        workshopSnapshot();
        paintWorkshopFromImage(img);
        drawWorkshop();
        syncWorkshopModel();
        workshopAutosaveSoon();
        workshopAiSetHint('Готово. Скин собран из картинки. Посмотри сверху и поправь кистью, если надо, затем нажми «Скачать скин 64×64».');
        notify('Скин по описанию готов');
        haptic('medium');
    } catch (e) {
        const ok = await workshopFallbackCatalogSkin(promptRaw);
        if (!ok) {
            workshopAiSetHint('Не получилось. Сервис картинок мог дать лимит (одна картинка в 45 секунд) или пропала сеть. Подожди минуту и нажми ещё раз.');
            notify('Картинка не получилась. Попробуй ещё раз через минуту.');
        }
    } finally {
        workshopAiBusy = false;
        if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; }
    }
}
async function generateWorkshopRecolor() {
    if (workshopAiBusy) return;
    const promptRaw = ui.workshopAiPrompt ? ui.workshopAiPrompt.value.trim() : '';
    if (!promptRaw) {
        workshopAiSetHint('Сначала напиши описание для перекраски, например: рыцарь в красном плаще.');
        if (ui.workshopAiPrompt) ui.workshopAiPrompt.focus();
        return;
    }
    if (!workshopTex) {
        workshopAiSetHint('Подожди, мастерская ещё загружает твой скин.');
        return;
    }
    workshopAiBusy = true;
    const btn = ui.workshopRecolorBtn;
    const oldHtml = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Перекрашиваем…'; }
    workshopAiSetHint('ИИ перекрашивает текущий скин по описанию. Канал текстовый: форма и расположение частей сохраняются приблизительно. До минуты.');
    try {
        const translated = translateSkinPrompt(promptRaw);
        const colors = workshopTopColors();
        const colorText = colors.length ? 'original colors ' + colors.join(' ') + ', ' : '';
        const scene = 'minecraft skin texture, flat 2d pixel art, ' + (translated ? translated + ', ' : '') + promptRaw + ', ' + colorText + 'minecraft skin recolor, keep same character shape and part layout, full body, front view, centered, simple colors, plain solid light gray background, no shadows, no text, no logo';
        const seed = Math.floor(Math.random() * 1000000000);
        const url = 'https://image.pollinations.ai/prompt/' + encodeURIComponent(scene) +
            '?width=512&height=512&seed=' + seed + '&nologo=true';
        const img = await loadImageSafe(url, 90000);
        if (!img) throw new Error('img');
        workshopSnapshot();
        paintWorkshopFromImage(img);
        drawWorkshop();
        syncWorkshopModel();
        workshopAutosaveSoon();
        workshopAiSetHint('Готово. Скин перекрашен. Откат — кнопка «Отменить».');
        notify('ИИ-перекраска готова');
        haptic('medium');
    } catch (e) {
        const ok = await workshopFallbackCatalogSkin(promptRaw);
        if (!ok) {
            workshopAiSetHint('Не получилось. Сервис картинок мог дать лимит (одна картинка в 45 секунд) или пропала сеть. Подожди минуту и нажми ещё раз.');
            notify('Перекраска не получилась. Попробуй ещё раз через минуту.');
        }
    } finally {
        workshopAiBusy = false;
        if (btn) { btn.disabled = false; btn.innerHTML = oldHtml; }
    }
}
function workshopTopColors() {
    if (!workshopTex) return [];
    try {
        const ctx = workshopTex.getContext('2d');
        const data = ctx.getImageData(0, 0, 64, 64).data;
        const counts = {};
        for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] < 128) continue;
            const hex = '#' + [data[i], data[i + 1], data[i + 2]].map((n) => n.toString(16).padStart(2, '0')).join('');
            counts[hex] = (counts[hex] || 0) + 1;
        }
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map((e) => e[0]);
    } catch (e) { return []; }
}
function paintWorkshopFromImage(img) {
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    const w = img.naturalWidth || img.width || 512;
    const h = img.naturalHeight || img.height || 512;
    const src = document.createElement('canvas');
    src.width = w; src.height = h;
    const sctx = src.getContext('2d', { willReadFrequently: true });
    if (!sctx) { paintWorkshopFromImageLegacy(img); return; }
    sctx.drawImage(img, 0, 0, w, h);
    let data = null;
    try { data = sctx.getImageData(0, 0, w, h).data; } catch (e) { data = null; }

    const fallbackOld = () => { paintWorkshopFromImageLegacy(img); };

    if (!data) { fallbackOld(); return; }

    // detect background
    const buckets = new Map();
    const edgePixels = [];
    const addEdge = (x, y) => {
        const i = (y * w + x) * 4;
        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
        let bucket;
        if (a < 40) bucket = 't';
        else bucket = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4);
        buckets.set(bucket, (buckets.get(bucket) || 0) + 1);
        edgePixels.push({ x, y, r, g, b, a, bucket });
    };
    for (let x = 0; x < w; x++) { addEdge(x, 0); addEdge(x, h - 1); }
    for (let y = 1; y < h - 1; y++) { addEdge(0, y); addEdge(w - 1, y); }
    let dominantBucket = null, dominantCount = 0;
    for (const [k, v] of buckets) { if (v > dominantCount) { dominantCount = v; dominantBucket = k; } }
    const edgeTotal = edgePixels.length;
    const dominantShare = dominantCount / edgeTotal;
    const isTransparentBg = dominantBucket === 't' && dominantShare > 0.35;
    const isSolidBg = dominantBucket !== 't' && dominantShare > 0.5;
    if (!isTransparentBg && !isSolidBg) { fallbackOld(); return; }

    let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
    if (!isTransparentBg) {
        for (const p of edgePixels) {
            if (p.bucket === dominantBucket) { bgR += p.r; bgG += p.g; bgB += p.b; bgN++; }
        }
        if (bgN) { bgR = Math.round(bgR / bgN); bgG = Math.round(bgG / bgN); bgB = Math.round(bgB / bgN); }
    }
    const colorDist = (r, g, b, r2, g2, b2) => {
        const dr = r - r2, dg = g - g2, db = b - b2;
        return Math.sqrt(dr*dr + dg*dg + db*db);
    };
    const isBg = (x, y) => {
        const i = (y * w + x) * 4;
        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
        if (a < 40) return true;
        if (isTransparentBg) return false;
        return colorDist(r, g, b, bgR, bgG, bgB) < 55;
    };

    let minX = w, minY = h, maxX = -1, maxY = -1, fgCount = 0;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (!isBg(x, y)) {
                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
                fgCount++;
            }
        }
    }
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    if (fgCount < w * h * 0.02 || bw < 8 || bh < 8) { fallbackOld(); return; }

    // enhance fg pixels: contrast, saturation, posterize
    const enhance = (r, g, b) => {
        const cf = 1.25;
        r = 128 + (r - 128) * cf;
        g = 128 + (g - 128) * cf;
        b = 128 + (b - 128) * cf;
        const gray = (r + g + b) / 3;
        const sf = 1.35;
        r = gray + (r - gray) * sf;
        g = gray + (g - gray) * sf;
        b = gray + (b - gray) * sf;
        r = Math.max(0, Math.min(255, r));
        g = Math.max(0, Math.min(255, g));
        b = Math.max(0, Math.min(255, b));
        r = Math.round(r / 32) * 32;
        g = Math.round(g / 32) * 32;
        b = Math.round(b / 32) * 32;
        return [r, g, b];
    };
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            if (isBg(x, y)) {
                data[i + 3] = 0;
            } else {
                const [r, g, b] = enhance(data[i], data[i + 1], data[i + 2]);
                data[i] = r; data[i + 1] = g; data[i + 2] = b;
            }
        }
    }
    try { sctx.putImageData(new ImageData(data, w, h), 0, 0); } catch (e) {}

    const bx = minX, by = minY;
    const headH = Math.max(1, Math.floor(bh * 0.25));
    const headW = Math.max(1, Math.floor(bw * 0.6));
    const headX = bx + Math.floor((bw - headW) / 2);
    const torsoTop = by + headH;
    const torsoH = Math.max(1, Math.floor(bh * 0.375));
    const torsoW = Math.max(1, Math.floor(bw * 0.7));
    const torsoX = bx + Math.floor((bw - torsoW) / 2);
    const armTop = by + Math.floor(bh * 0.2);
    const armH = Math.max(1, Math.floor(bh * 0.42));
    const armW = Math.max(1, Math.floor(bw * 0.18));
    const legsTop = by + headH + torsoH;
    const legsH = Math.max(1, bh - headH - torsoH);
    const legW = Math.max(1, Math.floor(bw * 0.5));

    const sampleRegion = (rx, ry, rw, rh, tw, th) => {
        const c = document.createElement('canvas');
        c.width = tw; c.height = th;
        const cx = c.getContext('2d');
        if (!cx) return c;
        cx.imageSmoothingEnabled = true;
        try { cx.drawImage(src, rx, ry, rw, rh, 0, 0, tw, th); } catch (e) {}
        return c;
    };
    const drawSample = (canvas, dx, dy, dw, dh) => {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, dx, dy, dw, dh);
    };

    // Head
    const headFace = sampleRegion(headX, by, headW, headH, 8, 8);
    drawSample(headFace, 8, 8, 8, 8);
    drawSample(headFace, 8, 0, 8, 8);
    drawSample(headFace, 16, 0, 8, 8);
    drawSample(headFace, 16, 8, 8, 8);
    drawSample(headFace, 24, 8, 8, 8);
    drawSample(headFace, 0, 8, 8, 8);

    // Torso
    const torsoFront = sampleRegion(torsoX, torsoTop, torsoW, torsoH, 8, 12);
    drawSample(torsoFront, 20, 20, 8, 12);
    drawSample(torsoFront, 32, 20, 8, 12);
    const torsoRight = sampleRegion(torsoX, torsoTop, Math.max(1, Math.floor(torsoW / 2)), torsoH, 4, 12);
    drawSample(torsoRight, 16, 20, 4, 12);
    const torsoLeft = sampleRegion(torsoX + Math.floor(torsoW / 2), torsoTop, Math.max(1, Math.ceil(torsoW / 2)), torsoH, 4, 12);
    drawSample(torsoLeft, 28, 20, 4, 12);
    const torsoTopC = sampleRegion(torsoX, torsoTop, torsoW, Math.max(1, Math.floor(torsoH / 3)), 8, 4);
    drawSample(torsoTopC, 20, 16, 8, 4);
    drawSample(torsoTopC, 28, 16, 8, 4);

    // Right arm
    const rightArm = sampleRegion(bx + bw - armW, armTop, armW, armH, 4, 12);
    drawSample(rightArm, 44, 20, 4, 12);
    drawSample(rightArm, 52, 20, 4, 12);
    drawSample(rightArm, 40, 20, 4, 12);
    drawSample(rightArm, 48, 20, 4, 12);
    const rightArmTop = sampleRegion(bx + bw - armW, armTop, armW, Math.max(1, Math.floor(armH / 3)), 4, 4);
    drawSample(rightArmTop, 44, 16, 4, 4);
    drawSample(rightArmTop, 48, 16, 4, 4);

    // Left arm
    const leftArm = sampleRegion(bx, armTop, armW, armH, 4, 12);
    drawSample(leftArm, 36, 52, 4, 12);
    drawSample(leftArm, 44, 52, 4, 12);
    drawSample(leftArm, 32, 52, 4, 12);
    drawSample(leftArm, 40, 52, 4, 12);
    const leftArmTop = sampleRegion(bx, armTop, armW, Math.max(1, Math.floor(armH / 3)), 4, 4);
    drawSample(leftArmTop, 36, 48, 4, 4);
    drawSample(leftArmTop, 40, 48, 4, 4);

    // Right leg
    const rightLeg = sampleRegion(bx + legW, legsTop, legW, legsH, 4, 12);
    drawSample(rightLeg, 4, 20, 4, 12);
    drawSample(rightLeg, 12, 20, 4, 12);
    drawSample(rightLeg, 0, 20, 4, 12);
    drawSample(rightLeg, 8, 20, 4, 12);
    const rightLegTop = sampleRegion(bx + legW, legsTop, legW, Math.max(1, Math.floor(legsH / 3)), 4, 4);
    drawSample(rightLegTop, 4, 16, 4, 4);
    drawSample(rightLegTop, 8, 16, 4, 4);

    // Left leg
    const leftLeg = sampleRegion(bx, legsTop, legW, legsH, 4, 12);
    drawSample(leftLeg, 20, 52, 4, 12);
    drawSample(leftLeg, 28, 52, 4, 12);
    drawSample(leftLeg, 16, 52, 4, 12);
    drawSample(leftLeg, 24, 52, 4, 12);
    const leftLegTop = sampleRegion(bx, legsTop, legW, Math.max(1, Math.floor(legsH / 3)), 4, 4);
    drawSample(leftLegTop, 20, 48, 4, 4);
    drawSample(leftLegTop, 24, 48, 4, 4);
}


function paintWorkshopFromImageLegacy(img) {
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 64, 64);
    const w = img.naturalWidth || img.width || 512;
    const h = img.naturalHeight || img.height || 512;
    const src = document.createElement('canvas');
    src.width = w; src.height = h;
    const sctx = src.getContext('2d', { willReadFrequently: true });
    if (!sctx) return;
    sctx.drawImage(img, 0, 0, w, h);
    let data = null;
    try { data = sctx.getImageData(0, 0, w, h).data; } catch (e) { data = null; }

    const fallbackOld = () => {
        const cw = Math.floor(w * 0.62);
        const ch = Math.floor(h * 0.92);
        const cx0 = Math.floor((w - cw) / 2);
        const cy0 = Math.floor((h - ch) / 2);
        const sample = document.createElement('canvas');
        sample.width = 16; sample.height = 32;
        const ss = sample.getContext('2d', { willReadFrequently: true });
        if (!ss) return;
        ss.imageSmoothingEnabled = true;
        ss.drawImage(img, cx0, cy0, cw, ch, 0, 0, 16, 32);
        const d = ss.getImageData(0, 0, 16, 32).data;
        const samplePx = (x, y) => {
            x = Math.max(0, Math.min(15, x | 0));
            y = Math.max(0, Math.min(31, y | 0));
            const i = (y * 16 + x) * 4;
            if (d[i + 3] >= 40) return 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')';
            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const xi = Math.max(0, Math.min(15, x + dx));
                    const yi = Math.max(0, Math.min(31, y + dy));
                    const j = (yi * 16 + xi) * 4;
                    if (d[j + 3] >= 40) return 'rgb(' + d[j] + ',' + d[j + 1] + ',' + d[j + 2] + ')';
                }
            }
            return '#8b5a2b';
        };
        const rect = (x, y, rw, rh, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, rw, rh); };
        const fillRegion = (x0, y0, rw, rh, sx0, sy0, sw, sh) => {
            for (let y = 0; y < rh; y++) {
                for (let x = 0; x < rw; x++) {
                    const sx = sx0 + Math.floor(x * sw / rw);
                    const sy = sy0 + Math.floor(y * sh / rh);
                    rect(x0 + x, y0 + y, 1, 1, samplePx(sx, sy));
                }
            }
        };
        fillRegion(8, 8, 8, 8, 4, 2, 8, 6);
        fillRegion(8, 0, 8, 8, 4, 0, 8, 2);
        fillRegion(16, 0, 8, 8, 4, 0, 8, 2);
        fillRegion(16, 8, 8, 8, 4, 2, 8, 6);
        fillRegion(24, 8, 8, 8, 7, 2, 4, 6);
        fillRegion(0, 8, 8, 8, 4, 2, 8, 6);
        const torsoX = 4, torsoY = 8, torsoW = 8, torsoH = 10;
        fillRegion(20, 20, 8, 12, torsoX, torsoY, torsoW, torsoH);
        fillRegion(32, 20, 8, 12, torsoX, torsoY, torsoW, torsoH);
        fillRegion(16, 20, 4, 12, torsoX, torsoY, 4, torsoH);
        fillRegion(28, 20, 4, 12, torsoX + 4, torsoY, 4, torsoH);
        fillRegion(20, 16, 8, 4, torsoX, torsoY, torsoW, 4);
        fillRegion(28, 16, 8, 4, torsoX, torsoY, torsoW, 4);
        fillRegion(44, 20, 4, 12, 2, 14, 4, 12);
        fillRegion(52, 20, 4, 12, 2, 14, 4, 12);
        fillRegion(40, 20, 4, 12, 2, 14, 4, 12);
        fillRegion(48, 20, 4, 12, 2, 14, 4, 12);
        fillRegion(44, 16, 4, 4, 2, 14, 4, 4);
        fillRegion(48, 16, 4, 4, 2, 14, 4, 4);
        fillRegion(36, 52, 4, 12, 2, 14, 4, 12);
        fillRegion(44, 52, 4, 12, 2, 14, 4, 12);
        fillRegion(32, 52, 4, 12, 2, 14, 4, 12);
        fillRegion(40, 52, 4, 12, 2, 14, 4, 12);
        fillRegion(36, 48, 4, 4, 2, 14, 4, 4);
        fillRegion(40, 48, 4, 4, 2, 14, 4, 4);
        fillRegion(4, 20, 4, 12, 5, 18, 4, 12);
        fillRegion(12, 20, 4, 12, 5, 18, 4, 12);
        fillRegion(0, 20, 4, 12, 5, 18, 4, 12);
        fillRegion(8, 20, 4, 12, 5, 18, 4, 12);
        fillRegion(4, 16, 4, 4, 5, 18, 4, 4);
        fillRegion(8, 16, 4, 4, 5, 18, 4, 4);
        fillRegion(20, 52, 4, 12, 5, 18, 4, 12);
        fillRegion(28, 52, 4, 12, 5, 18, 4, 12);
        fillRegion(16, 52, 4, 12, 5, 18, 4, 12);
        fillRegion(24, 52, 4, 12, 5, 18, 4, 12);
        fillRegion(20, 48, 4, 4, 5, 18, 4, 4);
        fillRegion(24, 48, 4, 4, 5, 18, 4, 4);
    };

    if (!data) { fallbackOld(); return; }

    const buckets = new Map();
    const edgePixels = [];
    const addEdge = (x, y) => {
        const i = (y * w + x) * 4;
        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
        let bucket;
        if (a < 40) bucket = 't';
        else bucket = (r >> 4) * 256 + (g >> 4) * 16 + (b >> 4);
        buckets.set(bucket, (buckets.get(bucket) || 0) + 1);
        edgePixels.push({ x, y, r, g, b, a, bucket });
    };
    for (let x = 0; x < w; x++) { addEdge(x, 0); addEdge(x, h - 1); }
    for (let y = 1; y < h - 1; y++) { addEdge(0, y); addEdge(w - 1, y); }
    let dominantBucket = null, dominantCount = 0;
    for (const [k, v] of buckets) { if (v > dominantCount) { dominantCount = v; dominantBucket = k; } }
    const edgeTotal = edgePixels.length;
    const dominantShare = dominantCount / edgeTotal;
    const isTransparentBg = dominantBucket === 't' && dominantShare > 0.35;
    const isSolidBg = dominantBucket !== 't' && dominantShare > 0.5;
    if (!isTransparentBg && !isSolidBg) { fallbackOld(); return; }

    let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
    if (!isTransparentBg) {
        for (const p of edgePixels) {
            if (p.bucket === dominantBucket) { bgR += p.r; bgG += p.g; bgB += p.b; bgN++; }
        }
        if (bgN) { bgR = Math.round(bgR / bgN); bgG = Math.round(bgG / bgN); bgB = Math.round(bgB / bgN); }
    }
    const colorDist = (r, g, b, r2, g2, b2) => {
        const dr = r - r2, dg = g - g2, db = b - b2;
        return Math.sqrt(dr*dr + dg*dg + db*db);
    };
    const isBg = (x, y) => {
        const i = (y * w + x) * 4;
        const r = data[i], g = data[i+1], b = data[i+2], a = data[i+3];
        if (a < 40) return true;
        if (isTransparentBg) return false;
        return colorDist(r, g, b, bgR, bgG, bgB) < 55;
    };

    let minX = w, minY = h, maxX = -1, maxY = -1, fgCount = 0;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (!isBg(x, y)) {
                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
                fgCount++;
            }
        }
    }
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    if (fgCount < w * h * 0.02 || bw < 8 || bh < 8) { fallbackOld(); return; }

    const sample = document.createElement('canvas');
    sample.width = 16; sample.height = 32;
    const ss = sample.getContext('2d', { willReadFrequently: true });
    if (!ss) { fallbackOld(); return; }
    ss.imageSmoothingEnabled = true;
    ss.clearRect(0, 0, 16, 32);
    const drawRegion = (sx, sy, sw, sh, dx, dy, dw, dh) => {
        try { ss.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh); } catch (e) {}
    };
    const bx = minX, by = minY;
    const headH = Math.max(1, Math.floor(bh * 0.25));
    const headW = Math.max(1, Math.floor(bw * 0.6));
    const headX = bx + Math.floor((bw - headW) / 2);
    drawRegion(headX, by, headW, headH, 4, 0, 8, 8);
    drawRegion(headX, by, headW, headH, 0, 0, 4, 8);
    drawRegion(headX, by, headW, headH, 12, 0, 4, 8);
    const torsoTop = by + headH;
    const torsoH = Math.max(1, Math.floor(bh * 0.375));
    const torsoW = Math.max(1, Math.floor(bw * 0.7));
    const torsoX = bx + Math.floor((bw - torsoW) / 2);
    drawRegion(torsoX, torsoTop, torsoW, torsoH, 4, 8, 8, 12);
    const armTop = by + Math.floor(bh * 0.2);
    const armH = Math.max(1, Math.floor(bh * 0.42));
    const armW = Math.max(1, Math.floor(bw * 0.18));
    drawRegion(bx, armTop, armW, armH, 0, 8, 4, 12);
    drawRegion(bx + bw - armW, armTop, armW, armH, 12, 8, 4, 12);
    const legsTop = by + headH + torsoH;
    const legsH = Math.max(1, bh - headH - torsoH);
    const legW = Math.max(1, Math.floor(bw * 0.5));
    drawRegion(bx, legsTop, legW, legsH, 4, 20, 4, 12);
    drawRegion(bx + legW, legsTop, legW, legsH, 8, 20, 4, 12);

    const d = ss.getImageData(0, 0, 16, 32).data;
    const samplePx = (x, y) => {
        x = Math.max(0, Math.min(15, x | 0));
        y = Math.max(0, Math.min(31, y | 0));
        const i = (y * 16 + x) * 4;
        if (d[i + 3] >= 40) return 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')';
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const xi = Math.max(0, Math.min(15, x + dx));
                const yi = Math.max(0, Math.min(31, y + dy));
                const j = (yi * 16 + xi) * 4;
                if (d[j + 3] >= 40) return 'rgb(' + d[j] + ',' + d[j + 1] + ',' + d[j + 2] + ')';
            }
        }
        return '#8b5a2b';
    };
    const rect = (x, y, rw, rh, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, rw, rh); };
    const fillRegion = (x0, y0, rw, rh, sx0, sy0, sw, sh) => {
        for (let y = 0; y < rh; y++) {
            for (let x = 0; x < rw; x++) {
                const sx = sx0 + Math.floor(x * sw / rw);
                const sy = sy0 + Math.floor(y * sh / rh);
                rect(x0 + x, y0 + y, 1, 1, samplePx(sx, sy));
            }
        }
    };
    fillRegion(8, 8, 8, 8, 4, 0, 8, 8);
    fillRegion(8, 0, 8, 8, 4, 0, 8, 2);
    fillRegion(16, 0, 8, 8, 4, 0, 8, 2);
    fillRegion(16, 8, 8, 8, 4, 0, 8, 8);
    fillRegion(24, 8, 8, 8, 4, 0, 8, 8);
    fillRegion(0, 8, 8, 8, 4, 0, 8, 8);
    fillRegion(20, 20, 8, 12, 4, 8, 8, 12);
    fillRegion(32, 20, 8, 12, 4, 8, 8, 12);
    fillRegion(16, 20, 4, 12, 4, 8, 4, 12);
    fillRegion(28, 20, 4, 12, 8, 8, 4, 12);
    fillRegion(20, 16, 8, 4, 4, 8, 8, 4);
    fillRegion(28, 16, 8, 4, 4, 8, 8, 4);
    fillRegion(44, 20, 4, 12, 12, 8, 4, 12);
    fillRegion(52, 20, 4, 12, 12, 8, 4, 12);
    fillRegion(40, 20, 4, 12, 12, 8, 4, 12);
    fillRegion(48, 20, 4, 12, 12, 8, 4, 12);
    fillRegion(44, 16, 4, 4, 12, 8, 4, 4);
    fillRegion(48, 16, 4, 4, 12, 8, 4, 4);
    fillRegion(36, 52, 4, 12, 0, 8, 4, 12);
    fillRegion(44, 52, 4, 12, 0, 8, 4, 12);
    fillRegion(32, 52, 4, 12, 0, 8, 4, 12);
    fillRegion(40, 52, 4, 12, 0, 8, 4, 12);
    fillRegion(36, 48, 4, 4, 0, 8, 4, 4);
    fillRegion(40, 48, 4, 4, 0, 8, 4, 4);
    fillRegion(4, 20, 4, 12, 8, 20, 4, 12);
    fillRegion(12, 20, 4, 12, 8, 20, 4, 12);
    fillRegion(0, 20, 4, 12, 8, 20, 4, 12);
    fillRegion(8, 20, 4, 12, 8, 20, 4, 12);
    fillRegion(4, 16, 4, 4, 8, 20, 4, 4);
    fillRegion(8, 16, 4, 4, 8, 20, 4, 4);
    fillRegion(20, 52, 4, 12, 4, 20, 4, 12);
    fillRegion(28, 52, 4, 12, 4, 20, 4, 12);
    fillRegion(16, 52, 4, 12, 4, 20, 4, 12);
    fillRegion(24, 52, 4, 12, 4, 20, 4, 12);
    fillRegion(20, 48, 4, 4, 4, 20, 4, 4);
    fillRegion(24, 48, 4, 4, 4, 20, 4, 4);
}


/* --- Инструменты --- */
let toolsTrigger = null;
let mapTrigger = null;
function toolNum(el, fallback) {
    const v = el ? parseFloat(String(el.value).replace(',', '.')) : NaN;
    return Number.isFinite(v) ? v : fallback;
}
function toolInt(el, fallback) {
    return Math.round(toolNum(el, fallback));
}
// --- Сид мира: настоящие алгоритмы Minecraft Java Edition ---
// Java long из текста: число как есть, слово → String.hashCode() (так делает игра).
function javaHashCode(text) {
    const s = String(text);
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
    return h;
}
function parseMcSeed(text) {
    const t = String(text == null ? '' : text).trim() || '0';
    if (/^[+-]?\d+$/.test(t)) {
        try {
            const v = BigInt(t);
            if (v >= -(1n << 63n) && v <= (1n << 63n) - 1n) return { text: t, seed: v, word: false };
        } catch (e) {  }
    }
    return { text: t, seed: BigInt(javaHashCode(t)), word: true };
}
// java.util.Random: 48-битный генератор Java. Нужен для слайм-чанков и колец крепостей.
const JAVA_RAND_MASK = (1n << 48n) - 1n;
function JavaRandom(seed) {
    this.state = (BigInt.asUintN(64, seed) ^ 0x5DEECE66Dn) & JAVA_RAND_MASK;
}
JavaRandom.prototype.next = function (bits) {
    this.state = (this.state * 0x5DEECE66Dn + 0xBn) & JAVA_RAND_MASK;
    return Number(this.state >> BigInt(48 - bits));
};
JavaRandom.prototype.nextInt = function (bound) {
    if ((bound & (bound - 1)) === 0) return Number((BigInt(bound) * BigInt(this.next(31))) >> 31n);
    let bits, val;
    do {
        bits = this.next(31);
        val = bits % bound;
    } while (bits - val + (bound - 1) < 0);
    return val;
};
JavaRandom.prototype.nextLong = function () {
    const hi = BigInt(this.next(32) | 0);
    const lo = BigInt(this.next(32) | 0);
    return BigInt.asIntN(64, (hi << 32n) + lo);
};
JavaRandom.prototype.nextDouble = function () {
    const hi = this.next(26);
    const lo = this.next(27);
    return (hi * 134217728 + lo) / 9007199254740992;
};
// Слайм-чанк (Java Edition): формула из WorldgenRandom.seedSlimeChunk.
function mcIsSlimeChunk(seed, cx, cz) {
    const x = cx | 0, z = cz | 0;
    const sum = seed +
        BigInt(Math.imul(Math.imul(x, x), 4987142)) +
        BigInt(Math.imul(x, 5947611)) +
        BigInt(Math.imul(z, z)) * 4392871n +
        BigInt(Math.imul(z, 389711));
    return new JavaRandom(BigInt.asIntN(64, sum) ^ 987234911n).nextInt(10) === 0;
}
// Кольца крепостей (Java 1.19.3+, включая 1.20–26.x): 128 точек, 8 колец.
// Код повторяет ChunkGeneratorStructureState.generateRingPositions:
// distance=32, spread=3, count=128; random.fork() тратит nextLong на каждую точку.
function mcStrongholds(seed) {
    const rnd = new JavaRandom(seed);
    const out = [];
    let angle = rnd.nextDouble() * Math.PI * 2;
    let posInCircle = 0, circle = 0, spread = 3;
    const count = 128, distance = 32;
    for (let i = 0; i < count; i++) {
        const dist = 4 * distance + distance * circle * 6 + (rnd.nextDouble() - 0.5) * (distance * 2.5);
        rnd.nextLong();
        const cx = Math.floor(Math.cos(angle) * dist + 0.5);
        const cz = Math.floor(Math.sin(angle) * dist + 0.5);
        out.push({ n: i + 1, ring: circle + 1, chunkX: cx, chunkZ: cz, x: cx * 16 + 8, z: cz * 16 + 8 });
        angle += (Math.PI * 2) / spread;
        if (++posInCircle === spread) {
            circle++;
            posInCircle = 0;
            spread += Math.floor((2 * spread) / (circle + 1));
            spread = Math.min(spread, count - i);
            angle += rnd.nextDouble() * Math.PI * 2;
        }
    }
    return out;
}

function coordButton(x, z) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'X ' + x + ', Z ' + z;
    b.setAttribute('aria-label', 'Скопировать X ' + x + ', Z ' + z);
    b.addEventListener('click', async () => {
        const text = x + ' ' + z;
        try {
            if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
            else throw new Error('no clip');
            notify('Координаты скопированы: ' + text);
        } catch (e) { notify('Координаты: ' + text); }
    });
    return b;
}

/* --- Карта мира по сиду: движок Cubiomes (WASM), Java Edition 1.21 --- */
const SEEDMAP_VERSION = 28; // Cubiomes MCVersion: 1.21
const SEEDMAP_CANVAS = 512;
const SEEDMAP_ZOOMS = [
    { bpp: 2, label: '1 000×1 000 · близко' },
    { bpp: 8, label: '4 000×4 000 · обычно' },
    { bpp: 32, label: '16 000×16 000 · далеко' },
    { bpp: 128, label: '65 000×65 000 · очень далеко' }
];
const SEEDMAP_TILT_ANGLE = -0.5;
const SEEDMAP_TILT_SQUASH = 0.62;
const SEEDMAP_TYPES = [
    { key: 'village', name: 'Деревня', color: '#ffd54f' },
    { key: 'desert_pyramid', name: 'Пустынный храм', color: '#ffab40' },
    { key: 'jungle_pyramid', name: 'Храм в джунглях', color: '#66bb6a' },
    { key: 'swamp_hut', name: 'Хижина ведьмы', color: '#aed581' },
    { key: 'igloo', name: 'Иглу', color: '#4dd0e1' },
    { key: 'ocean_ruin', name: 'Океанские руины', color: '#26c6da', minor: true },
    { key: 'shipwreck', name: 'Затонувший корабль', color: '#4fc3f7', minor: true },
    { key: 'monument', name: 'Океанский монумент', color: '#42a5f5' },
    { key: 'mansion', name: 'Лесной особняк', color: '#ba68c8' },
    { key: 'pillager_outpost', name: 'Аванпост разбойников', color: '#ef5350' },
    { key: 'ruined_portal', name: 'Руины портала', color: '#ce93d8', minor: true },
    { key: 'ancient_city', name: 'Древний город', color: '#00bfa5' },
    { key: 'trail_ruins', name: 'Тропические руины', color: '#f06292', minor: true },
    { key: 'trial_chambers', name: 'Испытательные камеры', color: '#dce775', minor: true },
    { key: 'stronghold', name: 'Крепость', color: '#c084fc' },
    { key: 'buried_treasure', name: 'Зарытый клад', color: '#ffd740', minor: true },
    { key: 'mineshaft', name: 'Заброшенная шахта', color: '#90a4ae', minor: true },
    { key: 'fortress', name: 'Адская крепость', color: '#ff7043' },
    { key: 'bastion_remnant', name: 'Бастион', color: '#ff8a65' },
    { key: 'end_city', name: 'Город Края', color: '#7e57c2' },
    { key: 'spawn', name: 'Спавн', color: '#ffcc00' }
];
const SEEDMAP_TYPE_INFO = {};
SEEDMAP_TYPES.forEach((t) => { SEEDMAP_TYPE_INFO[t.key] = t; });
const SEEDMAP_BIOME_RU = {
    ocean: 'Океан', deep_ocean: 'Глубокий океан', warm_ocean: 'Тёплый океан', lukewarm_ocean: 'Умеренно тёплый океан',
    cold_ocean: 'Холодный океан', frozen_ocean: 'Замёрзший океан', deep_warm_ocean: 'Глубокий тёплый океан',
    deep_lukewarm_ocean: 'Глубокий умеренно тёплый океан', deep_cold_ocean: 'Глубокий холодный океан', deep_frozen_ocean: 'Глубокий замёрзший океан',
    river: 'Река', frozen_river: 'Замёрзшая река', beach: 'Пляж', snowy_beach: 'Снежный пляж', stony_shore: 'Каменистый берег',
    plains: 'Луга', sunflower_plains: 'Подсолнечные луга', forest: 'Лес', flower_forest: 'Цветочный лес',
    birch_forest: 'Берёзовый лес', old_growth_birch_forest: 'Старый берёзовый лес', dark_forest: 'Тёмный лес',
    taiga: 'Тайга', old_growth_pine_taiga: 'Старая сосновая тайга', old_growth_spruce_taiga: 'Старая еловая тайга',
    snowy_taiga: 'Снежная тайга', snowy_plains: 'Снежные луга', ice_spikes: 'Ледяные иглы',
    swamp: 'Болото', mangrove_swamp: 'Мангровое болото', jungle: 'Джунгли', sparse_jungle: 'Редкие джунгли',
    bamboo_jungle: 'Бамбуковые джунгли', savanna: 'Саванна', savanna_plateau: 'Саванна-плато', windswept_savanna: 'Ветреная саванна',
    desert: 'Пустыня', badlands: 'Бесплодные земли', wooded_badlands: 'Лесистые бесплодные земли', eroded_badlands: 'Размытые бесплодные земли',
    mushroom_fields: 'Грибные поля', mushroom_field_shore: 'Грибной берег',
    windswept_hills: 'Ветреные холмы', windswept_forest: 'Ветреный лес', windswept_gravelly_hills: 'Ветреные гравийные холмы',
    stony_peaks: 'Каменистые вершины', jagged_peaks: 'Острые вершины', frozen_peaks: 'Замёрзшие вершины', snowy_slopes: 'Снежные склоны',
    meadow: 'Луг', grove: 'Роща', cherry_grove: 'Вишнёвая роща', deep_dark: 'Тёмная глубина',
    dripstone_caves: 'Пещеры с капельником', lush_caves: 'Пышные пещеры', pale_garden: 'Бледный сад',
    snowy_mountains: 'Снежные горы', desert_hills: 'Пустынные холмы', wooded_hills: 'Лесистые холмы', taiga_hills: 'Холмы тайги',
    mountain_edge: 'Край гор', jungle_hills: 'Холмы джунглей', birch_forest_hills: 'Холмы берёзового леса',
    snowy_taiga_hills: 'Холмы снежной тайги', giant_tree_taiga: 'Гигантская тайга', giant_tree_taiga_hills: 'Холмы гигантской тайги',
    giant_spruce_taiga: 'Гигантская еловая тайга', giant_spruce_taiga_hills: 'Холмы гигантской еловой тайги',
    seasonal_forest: 'Сезонный лес', rainforest: 'Тропический лес', shrubland: 'Кустарник', desert_lakes: 'Пустынные озёра',
    taiga_mountains: 'Горы тайги', swamp_hills: 'Холмы болота', modified_jungle: 'Изменённые джунгли', modified_jungle_edge: 'Край изменённых джунглей',
    tall_birch_hills: 'Холмы высоких берёз', dark_forest_hills: 'Холмы тёмного леса', snowy_taiga_mountains: 'Горы снежной тайги',
    modified_gravelly_mountains: 'Изменённые гравийные горы', shattered_savanna_plateau: 'Разбитое саванна-плато',
    modified_wooded_badlands_plateau: 'Изменённое лесистое плато', modified_badlands_plateau: 'Изменённое плато', bamboo_jungle_hills: 'Холмы бамбуковых джунглей'
};

const seedMap = {
    worker: null,
    ready: null,
    pending: new Map(),
    metaDone: false,
    reqId: 0,
    token: 0,
    filterSeq: 0,
    seedText: '',
    parsed: null,
    spawn: null,
    cx: 0,
    cz: 0,
    bpp: 8,
    tilt: false,
    colors: {},
    names: {},
    layer: null,
    markers: [],
    strongholds: [],
    enabled: {},
    workerKeys: '',
    info: null
};
SEEDMAP_TYPES.forEach((t) => { seedMap.enabled[t.key] = true; });
let seedScaleFilter = null;
let seedStructFilter = null;

function seedMapStatus(text) {
    if (toolsUi.mapStatus) toolsUi.mapStatus.textContent = text;
}
function seedMapWorker() {
    if (seedMap.ready) return seedMap.ready;
    seedMap.ready = new Promise((resolve, reject) => {
        let worker;
        try {
            worker = new Worker('seedmap/seed-map-worker.js', { type: 'module' });
        } catch (e) { reject(e); return; }
        seedMap.worker = worker;
        const timer = setTimeout(() => {
            if (!seedMap.metaDone) reject(new Error('движок карты не ответил'));
        }, 20000);
        worker.onmessage = (ev) => {
            const msg = ev.data || {};
            if (msg.type === 'meta') {
                clearTimeout(timer);
                seedMap.metaDone = true;
                const colors = {};
                Object.keys(msg.colors || {}).forEach((id) => {
                    const hex = String(msg.colors[id]);
                    colors[id] = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
                });
                seedMap.colors = colors;
                seedMap.names = msg.names || {};
                resolve(worker);
                return;
            }
            const done = seedMap.pending.get(msg.id);
            if (done) {
                seedMap.pending.delete(msg.id);
                done(msg);
            }
        };
        worker.onerror = (ev) => {
            clearTimeout(timer);
            if (!seedMap.metaDone) reject(new Error((ev && ev.message) || 'ошибка движка карты'));
        };
    });
    seedMap.ready.catch(() => { seedMap.ready = null; });
    return seedMap.ready;
}
function seedMapCall(payload) {
    return seedMapWorker().then((worker) => new Promise((resolve, reject) => {
        const id = ++seedMap.reqId;
        seedMap.pending.set(id, (msg) => {
            if (msg.ok) resolve(msg);
            else reject(new Error(msg.error || 'ошибка движка карты'));
        });
        worker.postMessage(Object.assign({ id: id }, payload));
    }));
}
function seedMapFail(err, token) {
    if (token !== seedMap.token) return;
    console.warn('[Minecraft Hub] Карта по сиду:', err);
    seedMapStatus('Карта не построилась: движок не загрузился. Проверь сеть и открой «Инструменты» ещё раз.');
}
function seedMapUpdateOut() {
    if (!toolsUi.seedOut) return;
    const p = seedMap.parsed;
    const out = toolsUi.seedOut;
    out.textContent = '';
    if (!p) return;
    const line = document.createElement('span');
    line.className = 'tool-line';
    line.textContent = (p.word
        ? 'Сид «' + p.text + '» → ' + String(p.seed) + ' (так Java превращает слово в число).'
        : 'Сид ' + String(p.seed) + '.');
    if (seedMap.spawn) {
        line.appendChild(document.createTextNode(' Спавн: '));
        line.appendChild(coordButton(seedMap.spawn.x, seedMap.spawn.z));
        line.appendChild(document.createTextNode(' — игрок появляется здесь.'));
    } else {
        line.appendChild(document.createTextNode(' Ищу точку спавна…'));
    }
    out.appendChild(line);
}
function seedMapWorkerKeys() {
    const far = seedMap.bpp >= 32;
    return SEEDMAP_TYPES
        .filter((t) => t.key !== 'stronghold' && t.key !== 'spawn' && seedMap.enabled[t.key] && (!far || !t.minor))
        .map((t) => t.key);
}
function seedMapBox() {
    const worldWidth = (seedMap.tilt ? 768 : 512) * seedMap.bpp;
    const half = Math.min(worldWidth / 2, 8000);
    return {
        x0: Math.floor(seedMap.cx - half),
        z0: Math.floor(seedMap.cz - half),
        x1: Math.ceil(seedMap.cx + half),
        z1: Math.ceil(seedMap.cz + half)
    };
}
function seedMapRequest(progressive) {
    if (!seedMap.parsed) return;
    const token = seedMap.token;
    const filterSeq = seedMap.filterSeq;
    const seedStr = seedMap.parsed.seed.toString();
    const cellScale = (seedMap.tilt ? 3 : 2) * seedMap.bpp;
    const cellBlocks = Math.max(1, Math.round(cellScale));
    const worldWidth = (seedMap.tilt ? 768 : 512) * seedMap.bpp;
    const left = seedMap.cx - worldWidth / 2;
    const top = seedMap.cz - worldWidth / 2;
    const keys = seedMapWorkerKeys();
    seedMap.workerKeys = keys.join(',');
    // Предзагрузка с запасом: рендерим область в 1.5 раза больше видимой,
    // чтобы при листании не было чёрных краёв.
    const marginFactor = 1.5;
    const extWorldWidth = worldWidth * marginFactor;
    const extLeft = seedMap.cx - extWorldWidth / 2;
    const extTop = seedMap.cz - extWorldWidth / 2;
    if (progressive) {
        const cb2 = cellBlocks * 2;
        const extCells = Math.round(128 * marginFactor);
        const fx = Math.floor(extLeft / cb2);
        const fz = Math.floor(extTop / cb2);
        seedMapCall({
            type: 'render', seed: seedStr, x: fx, z: fz, w: extCells, h: extCells,
            scale: cb2, y: cb2 >= 4 ? 15 : 63, structures: null
        }).then((res) => {
            if (token !== seedMap.token) return;
            seedMapSetLayer(res.cells, extCells, extCells, fx * cb2, fz * cb2, cb2 * extCells, false);
            seedMapStatus('Карта уже видна, уточняю биомы и структуры…');
        }).catch((err) => seedMapFail(err, token));
    }
    const extCellBlocks = cellBlocks;
    const x0 = Math.floor(extLeft / extCellBlocks);
    const z0 = Math.floor(extTop / extCellBlocks);
    const extW = Math.round(256 * marginFactor);
    seedMapStatus('Строим карту…');
    seedMapCall({
        type: 'render', seed: seedStr, x: x0, z: z0, w: extW, h: extW,
        scale: extCellBlocks, y: extCellBlocks >= 4 ? 15 : 63,
        structures: keys, box: seedMapBox()
    }).then((res) => {
        if (token !== seedMap.token) return;
        if (filterSeq === seedMap.filterSeq) seedMap.markers = res.markers || [];
        seedMapSetLayer(res.cells, extW, extW, x0 * extCellBlocks, z0 * extCellBlocks, extCellBlocks * extW, true);
        seedMapUpdateStatusDone();
    }).catch((err) => seedMapFail(err, token));
}
function seedMapMulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function seedMapMakePerlin(seed) {
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    const rnd = seedMapMulberry32(seed);
    for (let i = 255; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1));
        const tmp = p[i]; p[i] = p[j]; p[j] = tmp;
    }
    const perm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    function grad(hash, x, y) {
        const h = hash & 3;
        const u = h < 2 ? x : y;
        const v = h < 2 ? y : x;
        return ((h & 1) ? -u : u) + ((h & 2) ? -2 * v : 2 * v);
    }
    function noise(x, y) {
        const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
        const xf = x - Math.floor(x), yf = y - Math.floor(y);
        const u = fade(xf), v = fade(yf);
        const aa = perm[perm[xi] + yi];
        const ab = perm[perm[xi] + ((yi + 1) & 255)];
        const ba = perm[perm[(xi + 1) & 255] + yi];
        const bb = perm[perm[(xi + 1) & 255] + ((yi + 1) & 255)];
        const x1 = grad(aa, xf, yf);
        const x2 = grad(ba, xf - 1, yf);
        const x3 = grad(ab, xf, yf - 1);
        const x4 = grad(bb, xf - 1, yf - 1);
        const lerp = (a, b, t) => a + t * (b - a);
        return lerp(lerp(x1, x2, u), lerp(x3, x4, u), v);
    }
    return { noise: noise };
}
function seedMapFbm(nf, x, y, oct, lac, gain) {
    let sum = 0, amp = 1, freq = 1, max = 0;
    for (let o = 0; o < oct; o++) {
        sum += amp * nf(x * freq, y * freq);
        max += amp;
        amp *= gain;
        freq *= lac;
    }
    return max ? (sum / max) : 0;
}
function seedMapRidge(nf, x, y, oct) {
    let sum = 0, amp = 1, freq = 1, max = 0;
    for (let o = 0; o < oct; o++) {
        let n = Math.abs(nf(x * freq, y * freq));
        n = 1 - n;
        n = n * n;
        sum += amp * n;
        max += amp;
        amp *= 0.5;
        freq *= 2;
    }
    return max ? (sum / max) : 0;
}

function seedMapSetLayer(cells, w, h, worldLeft, worldTop, worldSize, full) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) return;
    const img = g.createImageData(w, h);
    const data = img.data;
    const colors = seedMap.colors;
    const names = seedMap.names;
    const cellSize = worldSize / w;
    const seedNum = seedMap.parsed && seedMap.parsed.seed ? Number((seedMap.parsed.seed ^ (seedMap.parsed.seed >> 32n)) & 0xffffffffn) : 12345;
    const perlin = seedMapMakePerlin(seedNum);
    const pn = perlin.noise;
    // Высоты по настоящим шумам 1.21 (приближение: continentalness/erosion/peaks) + тип биома.
    const H = new Float32Array(w * h);
    for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
            const idx = j * w + i;
            const id = cells[idx];
            const raw = String(names[id] || '').toLowerCase();
            let base = 64, amp = 12, mountain = false, water = false, valley = false;
            if (raw.includes('ocean') || raw.includes('river') || raw.includes('lake')) { base = 29; amp = 3; water = true; }
            else if (raw.includes('mountain') || raw.includes('peak') || raw.includes('highland') || raw.includes('hills')) { base = 108; amp = 52; mountain = true; }
            else if (raw.includes('plateau') || raw.includes('mesa') || raw.includes('badlands')) { base = 96; amp = 22; }
            else if (raw.includes('valley') || raw.includes('swamp')) { base = 54; amp = 8; valley = true; }
            else if (raw.includes('desert')) { base = 62; amp = 6; }
            else if (raw.includes('forest') || raw.includes('jungle') || raw.includes('taiga')) { base = 67; amp = 10; }
            const wx = worldLeft + (i + 0.5) * cellSize;
            const wz = worldTop + (j + 0.5) * cellSize;
            const nx = wx * 0.0017;
            const nz = wz * 0.0017;
            const cont = seedMapFbm(pn, nx, nz, 4, 2.0, 0.5);
            const eros = seedMapFbm(pn, nx * 4.1 + 1000, nz * 4.1 + 1000, 4, 2.0, 0.5);
            const peakN = seedMapFbm(pn, nx * 7.3 + 2000, nz * 7.3 + 2000, 3, 2.0, 0.5);
            let hh = base;
            hh += cont * (water ? 1.5 : (mountain ? 30 : 13));
            hh -= eros * (mountain ? 20 : 9);
            if (mountain) {
                const ridge = seedMapRidge(pn, nx * 6.2 + 3000, nz * 6.2 + 3000, 3);
                hh += ridge * 38;
            }
            hh += peakN * (mountain ? 14 : 6);
            if (valley) hh -= Math.abs(cont) * 9;
            if (water) hh = 29 + peakN * 2;
            if (hh < 0) hh = 0;
            if (hh > 230) hh = 230;
            H[idx] = hh;
        }
    }
    for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
            const idx = j * w + i;
            const id = cells[idx];
            const rgb = colors[id] || [36, 52, 78];
            const left = H[idx - 1 >= 0 && i > 0 ? idx - 1 : idx];
            const right = i < w - 1 ? H[idx + 1] : H[idx];
            const up = j > 0 ? H[idx - w] : H[idx];
            const down = j < h - 1 ? H[idx + w] : H[idx];
            const gx = (right - left) / 2;
            const gz = (down - up) / 2;
            const sx = gx / 6, sz = gz / 6;
            const lenN = Math.sqrt(sx * sx + sz * sz + 1);
            const dot = (sx + sz + 1) / (lenN * Math.sqrt(3));
            let shade = 0.46 + 0.78 * dot;
            if (shade < 0.34) shade = 0.34;
            if (shade > 1.28) shade = 1.28;
            const hh = H[idx];
            let r = rgb[0], g = rgb[1], b = rgb[2];
            // Камень на крутых склонах.
            const slope = Math.sqrt(gx * gx + gz * gz);
            if (slope > 2.2) {
                const t = Math.min(0.72, (slope - 2.2) / 7.0);
                r = r * (1 - t) + 118 * t;
                g = g * (1 - t) + 116 * t;
                b = b * (1 - t) + 112 * t;
            }
            // Снег на высоких вершинах.
            if (hh > 118) {
                const t = Math.min(0.85, (hh - 118) / 34);
                r = r * (1 - t) + 238 * t;
                g = g * (1 - t) + 242 * t;
                b = b * (1 - t) + 246 * t;
            }
            const o = idx * 4;
            data[o] = Math.round(r * shade);
            data[o + 1] = Math.round(g * shade);
            data[o + 2] = Math.round(b * shade);
            data[o + 3] = 255;
        }
    }
    g.putImageData(img, 0, 0);
    seedMap.layer = { canvas: canvas, cells: cells, w: w, h: h, worldLeft: worldLeft, worldTop: worldTop, worldSize: worldSize, full: full };
    seedMapDraw();
}

function seedMapBiomeAt(bx, bz) {
    const L = seedMap.layer;
    if (!L) return '';
    const i = Math.floor(((bx - L.worldLeft) / L.worldSize) * L.w);
    const j = Math.floor(((bz - L.worldTop) / L.worldSize) * L.h);
    if (i < 0 || j < 0 || i >= L.w || j >= L.h) return '';
    const id = L.cells[j * L.w + i];
    const raw = String(seedMap.names[id] || '').split(':').pop();
    if (!raw) return '';
    return SEEDMAP_BIOME_RU[raw] || raw;
}
function seedMapTiltParams() {
    return {
        cos: Math.cos(SEEDMAP_TILT_ANGLE),
        sin: Math.sin(SEEDMAP_TILT_ANGLE),
        squash: SEEDMAP_TILT_SQUASH
    };
}
function seedMapProject(bx, bz) {
    const px = 256 + (bx - seedMap.cx) / seedMap.bpp;
    const py = 256 + (bz - seedMap.cz) / seedMap.bpp;
    if (!seedMap.tilt) return { x: px, y: py };
    const t = seedMapTiltParams();
    const dx = px - 256, dy = py - 256;
    return {
        x: 256 + t.cos * dx - t.sin * dy,
        y: 256 + t.squash * (t.sin * dx + t.cos * dy)
    };
}
function seedMapBlockAt(px, py) {
    const dx = px - 256, dy = py - 256;
    let u, v;
    if (!seedMap.tilt) {
        u = dx;
        v = dy;
    } else {
        const t = seedMapTiltParams();
        const yy = dy / t.squash;
        u = dx * t.cos + yy * t.sin;
        v = -dx * t.sin + yy * t.cos;
    }
    return { x: seedMap.cx + u * seedMap.bpp, z: seedMap.cz + v * seedMap.bpp };
}
function seedMapLayerTransform() {
    const L = seedMap.layer;
    const k = L.worldSize / L.w / seedMap.bpp;
    const offX = 256 + (L.worldLeft - seedMap.cx) / seedMap.bpp;
    const offZ = 256 + (L.worldTop - seedMap.cz) / seedMap.bpp;
    if (!seedMap.tilt) return [k, 0, 0, k, offX, offZ];
    const t = seedMapTiltParams();
    const rx = offX - 256;
    const rz = offZ - 256;
    return [
        t.cos * k, t.squash * t.sin * k,
        -t.sin * k, t.squash * t.cos * k,
        256 + t.cos * rx - t.sin * rz,
        256 + t.squash * (t.sin * rx + t.cos * rz)
    ];
}
function seedMapAllMarkers() {
    const out = [];
    if (seedMap.enabled.stronghold) {
        seedMap.strongholds.forEach((q) => out.push({ key: 'stronghold', x: q.x, z: q.z, q: q }));
    }
    if (seedMap.enabled.spawn && seedMap.spawn) {
        out.push({ key: 'spawn', x: seedMap.spawn.x, z: seedMap.spawn.z });
    }
    seedMap.markers.forEach((m) => {
        if (seedMap.enabled[m.t]) out.push({ key: m.t, x: m.x, z: m.z });
    });
    return out;
}
function seedMapVisibleMarkers() {
    const S = SEEDMAP_CANVAS;
    return seedMapAllMarkers().filter((m) => {
        const p = seedMapProject(m.x, m.z);
        return p.x >= -12 && p.y >= -12 && p.x <= S + 12 && p.y <= S + 12;
    });
}
function seedMapDrawPin(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r + (r < 4.5 ? 1 : 1.6), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4, 8, 16, 0.72)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = r < 4.5 ? 0.9 : 1.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.stroke();
    if (r >= 4) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.4, r * 0.3), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
    }
}
function seedMapDrawStar(ctx, x, y, r, color) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const ang = (Math.PI / 4) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.36;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.stroke();
}
function seedMapDrawMarkers(ctx) {
    const S = SEEDMAP_CANVAS;
    const list = seedMapAllMarkers();
    const baseR = seedMap.bpp <= 2 ? 8 : seedMap.bpp <= 8 ? 7 : seedMap.bpp <= 32 ? 4 : 3.2;
    const iconSize = Math.max(10, Math.round(baseR * 1.7 + 2));
    const ringR = Math.max(4, 112 / seedMap.bpp);
    const drawn = [];
    list.forEach((m) => {
        const p = seedMapProject(m.x, m.z);
        if (p.x < -24 || p.y < -24 || p.x > S + 24 || p.y > S + 24) return;
        const info = SEEDMAP_TYPE_INFO[m.key];
        if (!info) return;
        // Не рисуем иконки, которые налезают на уже нарисованные.
        if (drawn.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < iconSize * 0.85)) return;
        if (m.key === 'stronghold') {
            ctx.beginPath();
            ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
            ctx.strokeStyle = info.color;
            ctx.globalAlpha = 0.55;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
            seedMapDrawIcon(ctx, m.key, p.x, p.y, iconSize + 2, info.color);
        } else if (m.key === 'spawn') {
            seedMapDrawStar(ctx, p.x, p.y, baseR + 3, info.color);
        } else {
            seedMapDrawIcon(ctx, m.key, p.x, p.y, iconSize, info.color);
        }
        drawn.push(p);
    });
}
function seedMapDrawIcon(ctx, key, x, y, size, color) {
    const s = size / 16;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillStyle = color;
    // фон-кружок для читаемости
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4, 8, 16, 0.78)';
    ctx.fill();
    ctx.fillStyle = color;
    switch (key) {
        case 'village': // домик
            ctx.fillRect(-5, -1, 10, 6);
            ctx.beginPath(); ctx.moveTo(-7, -1); ctx.lineTo(0, -7); ctx.lineTo(7, -1); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-1.5, 1, 3, 4);
            break;
        case 'desert_pyramid': // пирамида
            ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(8, 6); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill();
            break;
        case 'jungle_pyramid': // ступенчатая пирамида
            ctx.fillRect(-7, 2, 14, 4);
            ctx.fillRect(-5, -2, 10, 4);
            ctx.fillRect(-3, -6, 6, 4);
            break;
        case 'swamp_hut': // хижина
            ctx.fillRect(-5, -2, 10, 7);
            ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(0, -7); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-1, 1, 2, 4);
            break;
        case 'igloo': // купол
            ctx.beginPath(); ctx.arc(0, 2, 7, Math.PI, 0); ctx.lineTo(7, 6); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-1.5, 2, 3, 4);
            break;
        case 'ocean_ruin': // колонна
            ctx.fillRect(-2, -7, 4, 14);
            ctx.fillRect(-5, 4, 10, 3);
            ctx.fillRect(-5, -7, 10, 3);
            break;
        case 'shipwreck': // корабль
            ctx.beginPath(); ctx.moveTo(-7, 2); ctx.lineTo(-4, -4); ctx.lineTo(4, -4); ctx.lineTo(7, 2); ctx.lineTo(4, 6); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-1, -4, 2, -3);
            break;
        case 'monument': // монумент (ромб)
            ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(7, 0); ctx.lineTo(0, 8); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
            break;
        case 'mansion': // особняк
            ctx.fillRect(-7, -2, 14, 8);
            ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(0, -8); ctx.lineTo(8, -2); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-2, 1, 4, 5);
            break;
        case 'pillager_outpost': // башня
            ctx.fillRect(-3, -8, 6, 16);
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-1, -6, 2, 12);
            ctx.fillStyle = color; ctx.fillRect(3, -8, 4, 3);
            break;
        case 'ruined_portal': // рамка портала
            ctx.fillRect(-7, -8, 3, 16);
            ctx.fillRect(4, -8, 3, 16);
            ctx.fillRect(-7, -8, 14, 3);
            ctx.fillRect(-7, 5, 14, 3);
            break;
        case 'ancient_city': // древний город (арка)
            ctx.fillRect(-7, -4, 3, 10);
            ctx.fillRect(4, -4, 3, 10);
            ctx.fillRect(-7, -7, 14, 3);
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-4, -4, 8, 10);
            break;
        case 'trail_ruins': // тропические руины
            ctx.fillRect(-6, 0, 12, 6);
            ctx.fillRect(-4, -4, 4, 4);
            ctx.fillRect(1, -6, 4, 6);
            break;
        case 'trial_chambers': // камера испытаний
            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-2, -5, 4, 10);
            ctx.fillRect(-5, -2, 10, 4);
            break;
        case 'stronghold': // крепость (глаз)
            ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, Math.PI * 2); ctx.fill();
            break;
        case 'buried_treasure': // сундук
            ctx.fillRect(-6, -3, 12, 8);
            ctx.fillRect(-6, -6, 12, 3);
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-1, -1, 2, 3);
            break;
        case 'mineshaft': // кирка
            ctx.fillRect(-7, -2, 10, 3);
            ctx.fillRect(-1, -2, 3, 10);
            ctx.fillRect(2, -7, 3, 5);
            break;
        case 'fortress': // адская крепость (мост)
            ctx.fillRect(-8, -2, 16, 4);
            ctx.fillRect(-3, -7, 6, 5);
            ctx.fillRect(-6, 2, 4, 5);
            ctx.fillRect(2, 2, 4, 5);
            break;
        case 'bastion_remnant': // бастион
            ctx.fillRect(-7, -4, 14, 10);
            ctx.fillRect(-3, -8, 6, 4);
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-2, 0, 4, 4);
            break;
        case 'end_city': // город края (корабль)
            ctx.fillRect(-6, -2, 12, 6);
            ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-2, -7); ctx.lineTo(2, -7); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
            ctx.fillStyle = 'rgba(4,8,16,0.9)'; ctx.fillRect(-2, 0, 4, 3);
            break;
        default:
            ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}
function seedMapDraw() {
    const canvas = toolsUi.seedMap;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const S = SEEDMAP_CANVAS;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1a2a40';
    ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let i = 32; i < S; i += 32) {
        ctx.beginPath(); ctx.moveTo(i + 0.5, 0); ctx.lineTo(i + 0.5, S); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i + 0.5); ctx.lineTo(S, i + 0.5); ctx.stroke();
    }
    const L = seedMap.layer;
    if (L) {
        const tr = seedMapLayerTransform();
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.setTransform(tr[0], tr[1], tr[2], tr[3], tr[4], tr[5]);
        ctx.drawImage(L.canvas, 0, 0);
        ctx.restore();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.font = 'bold 15px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(seedMap.parsed ? 'Строю карту…' : 'Введи сид', S / 2, S / 2);
        ctx.textAlign = 'left';
    }
    seedMapDrawMarkers(ctx);
}
function seedMapUpdateStatusDone() {
    if (!seedMap.parsed) return;
    if (!seedMap.layer) return;
    const shown = seedMapVisibleMarkers().filter((m) => m.key !== 'spawn').length;
    const worldWidth = (seedMap.tilt ? 768 : 512) * seedMap.bpp;
    const limited = worldWidth / 2 > 8000;
    let text = 'Карта готова · объектов в кадре: ' + shown + '.';
    if (limited) text += ' Структуры ищутся в радиусе 8 000 блоков от центра карты.';
    if (seedMap.bpp >= 32 && SEEDMAP_TYPES.some((t) => t.minor && seedMap.enabled[t.key])) {
        text += ' На дальнем масштабе мелкие структуры скрыты — приблизь карту.';
    }
    text += ' Нажми на карту — покажу биом и координаты.';
    seedMapStatus(text);
}
function seedMapSyncZoomUi() {
    if (toolsUi.seedScale) toolsUi.seedScale.value = String(seedMap.bpp);
    if (seedScaleFilter) {
        // Динамический зум: показываем фактический размер карты.
        const world = Math.round((seedMap.tilt ? 768 : 512) * seedMap.bpp);
        if (seedScaleFilter.valueEl) seedScaleFilter.valueEl.textContent = world + '×' + world + ' блоков';
        seedScaleFilter.pick.classList.remove('is-changed');
        seedScaleFilter.items.forEach((item) => {
            const on = parseInt(item.dataset.value, 10) === seedMap.bpp;
            item.classList.toggle('is-active', on);
            item.setAttribute('aria-selected', on ? 'true' : 'false');
        });
    }
}
function seedMapSyncStructFilter() {
    if (!seedStructFilter) return;
    let on = 0;
    seedStructFilter.items.forEach((item) => {
        const active = !!seedMap.enabled[item.dataset.key];
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-checked', active ? 'true' : 'false');
        if (active) on++;
    });
    const total = SEEDMAP_TYPES.length;
    seedStructFilter.valueEl.textContent = on === total ? 'Все' : on === 0 ? 'Нет' : on + ' из ' + total;
    seedStructFilter.pick.classList.toggle('is-changed', on !== total);
}
function seedMapOnFilterChange() {
    haptic();
    const keys = seedMapWorkerKeys();
    const keysChanged = keys.join(',') !== seedMap.workerKeys;
    if (!keysChanged) {
        seedMapHideInfo();
        seedMapDraw();
        if (seedMap.layer && seedMap.layer.full) seedMapUpdateStatusDone();
        return;
    }
    const token = seedMap.token;
    const seq = ++seedMap.filterSeq;
    seedMap.workerKeys = keys.join(',');
    seedMapStatus('Обновляю структуры…');
    seedMapCall({ type: 'structures', seed: seedMap.parsed.seed.toString(), structures: keys, box: seedMapBox() })
        .then((res) => {
            if (token !== seedMap.token || seq !== seedMap.filterSeq) return;
            seedMap.markers = res.markers || [];
            seedMapDraw();
            seedMapUpdateStatusDone();
        }).catch((err) => seedMapFail(err, token));
}
function seedMapHideInfo() {
    seedMap.info = null;
    if (toolsUi.mapInfo) toolsUi.mapInfo.hidden = true;
}
function seedMapSetInfo(info) {
    seedMap.info = info;
    if (!toolsUi.mapInfo) return;
    toolsUi.mapInfo.hidden = false;
    toolsUi.mapInfoTitle.textContent = info.title;
    toolsUi.mapInfoSub.textContent = info.sub || '';
    toolsUi.mapInfoCoords.textContent = 'X ' + info.x + ' · Z ' + info.z;
    const type = info.key ? SEEDMAP_TYPE_INFO[info.key] : null;
    toolsUi.mapInfo.style.setProperty('--pin', type ? type.color : 'var(--primary)');
}
function seedMapCopyInfo() {
    if (!seedMap.info) return;
    const text = seedMap.info.x + ' ' + seedMap.info.z;
    const done = () => { notify('Координаты скопированы: ' + text); haptic(); };
    const fallback = () => {
        try {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
            done();
        } catch (e) { notify('Координаты: ' + text); }
    };
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
        fallback();
    }
}
function seedMapHit(px, py, maxDist) {
    const list = seedMapAllMarkers();
    let best = null;
    let bestD = maxDist * maxDist;
    list.forEach((m) => {
        const p = seedMapProject(m.x, m.z);
        const dx = p.x - px, dy = p.y - py;
        const d = dx * dx + dy * dy;
        if (d <= bestD) { bestD = d; best = m; }
    });
    return best;
}
function seedMapTap(px, py) {
    const canvas = toolsUi.seedMap;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const k = SEEDMAP_CANVAS / (rect.width || 1);
    const hit = seedMapHit(px, py, 20 * k);
    const block = seedMapBlockAt(px, py);
    const bx = Math.round(block.x), bz = Math.round(block.z);
    if (hit) {
        const info = SEEDMAP_TYPE_INFO[hit.key];
        let sub = '';
        if (hit.key === 'stronghold') sub = 'Кольцо ' + hit.q.ring + ' · точка кольца; реальная крепость — в круге 112 блоков вокруг';
        else if (hit.key === 'spawn') sub = 'Точка появления игрока';
        else sub = 'Структура Java Edition 1.21';
        const biome = seedMapBiomeAt(hit.x, hit.z);
        if (biome) sub += ' · биом: ' + biome;
        seedMapSetInfo({ key: hit.key, title: info.name, sub: sub, x: hit.x, z: hit.z });
        haptic();
        return;
    }
    const biome = seedMapBiomeAt(bx, bz);
    seedMapSetInfo({ key: null, title: 'Точка на карте', sub: biome ? 'Биом: ' + biome : 'Биом не определён', x: bx, z: bz });
}
function seedMapLayerCoversView() {
    const L = seedMap.layer;
    if (!L) return false;
    const half = (seedMap.tilt ? 768 : 512) * seedMap.bpp / 2;
    const left = seedMap.cx - half, right = seedMap.cx + half;
    const top = seedMap.cz - half, bottom = seedMap.cz + half;
    return L.worldLeft <= left && (L.worldLeft + L.worldSize) >= right &&
           L.worldTop <= top && (L.worldTop + L.worldSize) >= bottom;
}
function seedMapToggleLegend() {
    const el = toolsUi.mapLegend;
    const btn = toolsUi.mapLegendBtn;
    if (!el) return;
    const open = el.hidden;
    el.hidden = !open;
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !el.dataset.filled) {
        seedMapRenderLegend(el);
        el.dataset.filled = '1';
    }
}
function seedMapRenderLegend(el) {
    el.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'tool-map-legend-grid';
    SEEDMAP_TYPES.forEach((t) => {
        const item = document.createElement('div');
        item.className = 'tool-map-legend-item';
        const c = document.createElement('canvas');
        c.width = 24; c.height = 24;
        const ctx = c.getContext('2d');
        if (ctx) seedMapDrawIcon(ctx, t.key, 12, 12, 16, t.color);
        item.appendChild(c);
        const span = document.createElement('span');
        span.textContent = t.name;
        item.appendChild(span);
        wrap.appendChild(item);
    });
    el.appendChild(wrap);
}
function seedMapPanByScreen(dx, dy) {
    const canvas = toolsUi.seedMap;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const k = SEEDMAP_CANVAS / (rect.width || 1);
    const ddx = dx * k, ddy = dy * k;
    let u, v;
    if (!seedMap.tilt) {
        u = ddx;
        v = ddy;
    } else {
        const t = seedMapTiltParams();
        const yy = ddy / t.squash;
        u = ddx * t.cos + yy * t.sin;
        v = -ddx * t.sin + yy * t.cos;
    }
    seedMap.cx -= u * seedMap.bpp;
    seedMap.cz -= v * seedMap.bpp;
    seedMapDraw();
    if (!seedMapLayerCoversView()) seedMapRequest(false);
}
function seedMapClampBpp(bpp) {
    return Math.max(0.5, Math.min(100, bpp));
}
function seedMapZoomTo(bpp, anchor) {
    const ax = anchor ? anchor.x : 256;
    const ay = anchor ? anchor.y : 256;
    const block = seedMapBlockAt(ax, ay);
    const dx = ax - 256, dy = ay - 256;
    seedMap.bpp = seedMapClampBpp(bpp);
    let u, v;
    if (!seedMap.tilt) {
        u = dx;
        v = dy;
    } else {
        const t = seedMapTiltParams();
        const yy = dy / t.squash;
        u = dx * t.cos + yy * t.sin;
        v = -dx * t.sin + yy * t.cos;
    }
    seedMap.cx = block.x - u * seedMap.bpp;
    seedMap.cz = block.z - v * seedMap.bpp;
    seedMapHideInfo();
    seedMapSyncZoomUi();
    seedMapDraw();
    seedMapRequest(true);
    haptic();
}
function seedMapZoomStep(dir, anchor) {
    const factor = dir > 0 ? 0.7 : 1.4;
    const before = seedMap.bpp;
    seedMapZoomTo(seedMap.bpp * factor, anchor);
    if (seedMap.bpp === before) return false;
    seedMapHideInfo();
    seedMapSyncZoomUi();
    seedMapDraw();
    seedMapRequest(true);
    haptic();
    return true;
}
function seedMapSetTilt(tilt) {
    if (seedMap.tilt === tilt) return;
    seedMap.tilt = tilt;
    if (toolsUi.map2d) {
        toolsUi.map2d.classList.toggle('is-active', !tilt);
        toolsUi.map2d.setAttribute('aria-pressed', tilt ? 'false' : 'true');
    }
    if (toolsUi.map3d) {
        toolsUi.map3d.classList.toggle('is-active', tilt);
        toolsUi.map3d.setAttribute('aria-pressed', tilt ? 'true' : 'false');
    }
    seedMapHideInfo();
    seedMapDraw();
    seedMapRequest(true);
    haptic();
}
function seedMapBindCanvas(canvas) {
    if (canvas.dataset.mapBound) return;
    canvas.dataset.mapBound = '1';
    const pointers = new Map();
    let gesture = null;
    const toCanvas = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (clientX - rect.left) * SEEDMAP_CANVAS / (rect.width || 1),
            y: (clientY - rect.top) * SEEDMAP_CANVAS / (rect.height || 1)
        };
    };
    canvas.addEventListener('pointerdown', (e) => {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        pointers.set(e.pointerId, { cx: e.clientX, cy: e.clientY });
        if (pointers.size === 1) {
            gesture = {
                mode: 'tap', startX: e.clientX, startY: e.clientY,
                lastX: e.clientX, lastY: e.clientY,
                moved: false
            };
        } else if (pointers.size === 2) {
            const pts = Array.from(pointers.values());
            const dist = Math.hypot(pts[0].cx - pts[1].cx, pts[0].cy - pts[1].cy) || 1;
            gesture = {
                mode: 'pinch', startDist: dist, ratio0: 1,
                mid: { x: (pts[0].cx + pts[1].cx) / 2, y: (pts[0].cy + pts[1].cy) / 2 },
                moved: true, zooms: 0,
                startBpp: seedMap.bpp
            };
        }
    });
    canvas.addEventListener('pointermove', (e) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, { cx: e.clientX, cy: e.clientY });
        if (!gesture) return;
        if (gesture.mode === 'tap' && pointers.size === 1) {
            if (!gesture.moved) {
                const rect = canvas.getBoundingClientRect();
                const k = SEEDMAP_CANVAS / (rect.width || 1);
                if (Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY) * k > 7) gesture.moved = true;
            }
            if (!gesture.moved) return;
            seedMapPanByScreen(e.clientX - gesture.lastX, e.clientY - gesture.lastY);
            gesture.lastX = e.clientX;
            gesture.lastY = e.clientY;
        } else if (gesture.mode === 'pinch' && pointers.size >= 2) {
            const pts = Array.from(pointers.values()).slice(0, 2);
            const dist = Math.hypot(pts[0].cx - pts[1].cx, pts[0].cy - pts[1].cy) || 1;
            const mid = { x: (pts[0].cx + pts[1].cx) / 2, y: (pts[0].cy + pts[1].cy) / 2 };
            const ddx = mid.x - gesture.mid.x;
            const ddy = mid.y - gesture.mid.y;
            if (ddx || ddy) {
                seedMapPanByScreen(ddx, ddy);
                gesture.mid = mid;
            }
            const ratio = dist / gesture.startDist;
            // Плавный зум: меняем масштаб непрерывно, перерисовку делаем в конце жеста.
            const newBpp = gesture.startBpp / ratio;
            const clamped = seedMapClampBpp(newBpp);
            if (clamped !== seedMap.bpp) {
                // сохраняем центр жеста
                const anchor = toCanvas(mid.x, mid.y);
                const block = seedMapBlockAt(anchor.x, anchor.y);
                const dx = anchor.x - 256, dy = anchor.y - 256;
                let u = dx, v = dy;
                if (seedMap.tilt) {
                    const t = seedMapTiltParams();
                    const yy = dy / t.squash;
                    u = dx * t.cos + yy * t.sin;
                    v = -dx * t.sin + yy * t.cos;
                }
                seedMap.bpp = clamped;
                seedMap.cx = block.x - u * seedMap.bpp;
                seedMap.cz = block.z - v * seedMap.bpp;
                seedMapSyncZoomUi();
                seedMapDraw();
            }
            gesture.mid = mid;
        }
    });
    const finish = (e, canceled) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.delete(e.pointerId);
        try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        if (!gesture) return;
        if (gesture.mode === 'tap') {
            if (pointers.size > 0) return;
            const g = gesture;
            gesture = null;
            if (canceled) return;
            if (!g.moved) {
                const pt = toCanvas(e.clientX, e.clientY);
                seedMapTap(pt.x, pt.y);
                return;
            }
            seedMapHideInfo();
            seedMapRequest(false);
            return;
        }
        if (gesture.mode === 'pinch') {
            if (pointers.size > 0) { gesture.moved = true; return; }
            gesture = null;
            if (canceled) return;
            seedMapHideInfo();
            seedMapRequest(false);
        }
    };
    canvas.addEventListener('pointerup', (e) => finish(e, false));
    canvas.addEventListener('pointercancel', (e) => finish(e, true));
    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const pt = toCanvas(e.clientX, e.clientY);
        seedMapZoomStep(e.deltaY < 0 ? 1 : -1, pt);
    }, { passive: false });
}
function seedMapSetupUi() {
    const sel = $('toolSeedScale');
    const pick = $('toolScalePick');
    const valueEl = $('toolScaleValue');
    const menu = $('toolScaleMenu');
    if (sel && pick && menu) {
        const list = menu.querySelector('.mods-menu-list') || menu;
        seedScaleFilter = { filter: pick.parentElement, sel: sel, pick: pick, valueEl: valueEl, menu: menu, list: list, items: [] };
        Array.from(sel.options).forEach((opt) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'mods-option';
            item.setAttribute('role', 'option');
            item.setAttribute('aria-selected', 'false');
            item.dataset.value = opt.value;
            item.textContent = opt.textContent;
            item.addEventListener('click', () => {
                const bpp = parseInt(opt.value, 10) || 8;
                sel.value = opt.value;
                modsFilterClose(seedScaleFilter);
                if (bpp !== seedMap.bpp) seedMapZoomTo(bpp);
            });
            list.appendChild(item);
            seedScaleFilter.items.push(item);
        });
        pick.addEventListener('click', (e) => {
            e.stopPropagation();
            if (pick.getAttribute('aria-expanded') === 'true') modsFilterClose(seedScaleFilter);
            else modsFilterOpen(seedScaleFilter);
        });
        MODS_FILTERS.push(seedScaleFilter);
        seedMapSyncZoomUi();
    }
    const sPick = $('toolStructPick');
    const sMenu = $('toolStructMenu');
    const sList = $('toolStructList');
    const sValue = $('toolStructValue');
    if (sPick && sMenu && sList) {
        seedStructFilter = { filter: sPick.parentElement, pick: sPick, menu: sMenu, list: sList, valueEl: sValue, items: [] };
        SEEDMAP_TYPES.forEach((t) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'mods-option is-active';
            item.setAttribute('role', 'checkbox');
            item.setAttribute('aria-checked', 'true');
            item.dataset.key = t.key;
            const dot = document.createElement('span');
            dot.className = 'tool-struct-dot';
            dot.style.background = t.color;
            const label = document.createElement('span');
            label.textContent = t.name;
            item.appendChild(dot);
            item.appendChild(label);
            item.addEventListener('click', () => {
                seedMap.enabled[t.key] = !seedMap.enabled[t.key];
                seedMapSyncStructFilter();
                seedMapOnFilterChange();
            });
            sList.appendChild(item);
            seedStructFilter.items.push(item);
        });
        sPick.addEventListener('click', (e) => {
            e.stopPropagation();
            if (sPick.getAttribute('aria-expanded') === 'true') modsFilterClose(seedStructFilter);
            else modsFilterOpen(seedStructFilter);
        });
        MODS_FILTERS.push(seedStructFilter);
        seedMapSyncStructFilter();
    }
    const canvas = toolsUi.seedMap;
    if (canvas) seedMapBindCanvas(canvas);
    const on = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    };
    on('toolMapZoomIn', () => seedMapZoomStep(1));
    on('toolMapZoomOut', () => seedMapZoomStep(-1));
    on('toolMapCenter', () => {
        if (!seedMap.spawn) return;
        seedMap.cx = seedMap.spawn.x;
        seedMap.cz = seedMap.spawn.z;
        seedMapHideInfo();
        seedMapDraw();
        seedMapRequest(true);
        haptic();
    });
    on('toolMap2d', () => seedMapSetTilt(false));
    on('toolMap3d', () => seedMapSetTilt(true));
    on('toolMapInfoClose', () => seedMapHideInfo());
    on('toolMapInfoCopy', () => seedMapCopyInfo());
    on('toolMapLegendBtn', () => seedMapToggleLegend());
}
function openTools() {
    if (!toolsUi.overlay) return;
    toolsTrigger = document.activeElement;
    pushSheet('tools');
    toolsUi.overlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (toolsUi.close) toolsUi.close.focus();
    if (toolsUi.serverAddr && !toolsUi.serverAddr.value) {
        const saved = readStorage('mc_server_addr');
        if (saved) toolsUi.serverAddr.value = saved;
    }
    updateXpCalc();
    updateCoordCalc();
    updateDistCalc();
    updateAreaCalc();
    updateFurnaceCalc();
    updateBrewCalc();
    updateFallCalc();
    updateFoodCalc();
    updateBeaconCalc();
    updateConduitCalc();
    updateDurCalc();
    updatePortalCalc();
    updateElytraCalc();
    updateDayCalc();
    updateEnchCalc();
    updateChunkCalc();
    updateMobCalc();
    updateVillPriceCalc();
    updateRepCalc();
    updateSpawnCalc();
    updateArmorCalc();
    updateRaidCalc();
    updateVillXpCalc();
    updateMineCalc();
    updateXpConvCalc();
    updateFoodTable();
    updatePotionTable();
}
function closeTools() {
    if (!toolsUi.overlay || toolsUi.overlay.hidden) return;
    toolsUi.overlay.hidden = true;
    closeAllModsFilters();
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (toolsTrigger && toolsTrigger.focus) toolsTrigger.focus();
}
function openMap() {
    if (!toolsUi.mapOverlay) return;
    mapTrigger = document.activeElement;
    pushSheet('map');
    toolsUi.mapOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (toolsUi.mapClose) toolsUi.mapClose.focus();
    updateSeedMap();
}
function closeMap() {
    if (!toolsUi.mapOverlay || toolsUi.mapOverlay.hidden) return;
    toolsUi.mapOverlay.hidden = true;
    closeAllModsFilters();
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    if (mapTrigger && mapTrigger.focus) mapTrigger.focus();
}
function updateSeedMap() {
    if (!toolsUi.seedMap) return;
    const seedText = toolsUi.seed && toolsUi.seed.value.trim() ? toolsUi.seed.value.trim() : '0';
    const parsed = parseMcSeed(seedText);
    const token = ++seedMap.token;
    seedMap.seedText = seedText;
    seedMap.parsed = parsed;
    seedMap.spawn = null;
    seedMap.layer = null;
    seedMap.markers = [];
    seedMap.workerKeys = '';
    seedMap.strongholds = mcStrongholds(parsed.seed);
    seedMapHideInfo();
    seedMapUpdateOut();
    seedMapStatus('Загружаю движок карты…');
    seedMapDraw();
    seedMapCall({ type: 'spawn', seed: parsed.seed.toString() }).then((res) => {
        if (token !== seedMap.token) return;
        seedMap.spawn = res.spawn || { x: 0, z: 0 };
        seedMap.cx = seedMap.spawn.x;
        seedMap.cz = seedMap.spawn.z;
        seedMapUpdateOut();
        seedMapRequest(true);
    }).catch((err) => seedMapFail(err, token));
}

function xpForLevel(level) {
    // Формулы Java Edition: опыт с уровня на уровень и суммарный до уровня.
    const l = Math.max(0, Math.floor(level));
    if (l <= 15) return 2 * l + 7;
    if (l <= 30) return 5 * l - 38;
    return 9 * l - 158;
}
function totalXp(level) {
    const l = Math.max(0, Math.floor(level));
    let sum = 0;
    for (let i = 0; i < l; i++) sum += xpForLevel(i);
    return sum;
}
function updateXpCalc() {
    if (!toolsUi.xpOut) return;
    const from = Math.max(0, toolInt(toolsUi.xpFrom, 0));
    const to = Math.max(from + 1, toolInt(toolsUi.xpTo, 30));
    const need = totalXp(to) - totalXp(from);
    const coal = Math.ceil(need / 3);
    const redstone = Math.ceil(need / 5);
    const lapis = Math.ceil(need / 5);
    const quartz = Math.ceil(need / 5);
    const zombie = Math.ceil(need / 5);
    const witherSkeleton = Math.ceil(need / 7);
    toolsUi.xpOut.textContent = 'С уровня ' + from + ' по уровень ' + to + ' нужно ' + need.toLocaleString('ru-RU') +
        ' опыта. Это примерно: ' + coal + ' угля (по 3), ' + redstone + ' редстоуна (по 5), ' +
        lapis + ' лазурита (по 5), ' + quartz + ' кварца (по 5), ' + zombie +
        ' зомби (по 5) или ' + witherSkeleton + ' скелетов-иссушителей (по 7).';
}
function updateCoordCalc() {
    if (!toolsUi.coordOut) return;
    const x = toolNum(toolsUi.coordX, 0);
    const z = toolNum(toolsUi.coordZ, 0);
    toolsUi.coordOut.textContent = 'Обычный мир X ' + x + ', Z ' + z + '  ↔  Незер X ' + Math.round(x / 8) +
        ', Z ' + Math.round(z / 8) + '. Обратно: Незер X ' + x + ', Z ' + z + '  ↔  обычный мир X ' + (x * 8) + ', Z ' + (z * 8) + '.';
}
function formatWalk(sec) {
    if (sec < 60) return Math.round(sec) + ' сек';
    const min = Math.floor(sec / 60);
    const s = Math.round(sec % 60);
    if (min < 60) return min + ' мин ' + s + ' сек';
    const h = Math.floor(min / 60);
    return h + ' ч ' + (min % 60) + ' мин';
}
function updateDistCalc() {
    if (!toolsUi.distOut) return;
    const x1 = toolNum(toolsUi.distX1, 0), z1 = toolNum(toolsUi.distZ1, 0);
    const x2 = toolNum(toolsUi.distX2, 100), z2 = toolNum(toolsUi.distZ2, 0);
    const d = Math.hypot(x2 - x1, z2 - z1);
    toolsUi.distOut.textContent = 'Расстояние: ' + Math.round(d).toLocaleString('ru-RU') + ' блоков. Пешком (4.3 м/с): ' +
        formatWalk(d / 4.3) + '. Бегом (5.6 м/с): ' + formatWalk(d / 5.6) + '. На лодке по воде (8 м/с): ' + formatWalk(d / 8) + '.';
}
function updateAreaCalc() {
    if (!toolsUi.areaOut) return;
    const w = Math.max(1, toolInt(toolsUi.areaW, 20));
    const l = Math.max(1, toolInt(toolsUi.areaL, 20));
    const h = Math.max(1, toolInt(toolsUi.areaH, 1));
    const blocks = w * l * h;
    const stacks = Math.ceil(blocks / 64);
    toolsUi.areaOut.textContent = w + ' × ' + l + ' × высота ' + h + ' = ' + blocks.toLocaleString('ru-RU') +
        ' блоков. Это ' + stacks.toLocaleString('ru-RU') + ' полных стаков по 64.';
}

const FURNACE_BURN_TICKS = { coal: 1600, coalblock: 16000, lava: 20000, stick: 100, plank: 300, log: 300 };
function updateFurnaceCalc() {
    if (!toolsUi.furnaceOut) return;
    const items = Math.max(1, toolInt(toolsUi.furnaceItems, 64));
    const furnaces = Math.max(1, toolInt(toolsUi.furnaceFurnaces, 1));
    const type = toolsUi.furnaceType ? toolsUi.furnaceType.value : 'furnace';
    const ticksPerItem = type === 'furnace' ? 200 : 100;
    const perItemSec = ticksPerItem / 20;
    const fuelKey = toolsUi.furnaceFuel ? toolsUi.furnaceFuel.value : 'coal';
    const burnTicks = FURNACE_BURN_TICKS[fuelKey] || 1600;
    const itemsPerFuel = Math.max(1, Math.floor(burnTicks / ticksPerItem));
    const fuelTotal = Math.ceil(items / itemsPerFuel);
    const timeSec = Math.ceil(items / furnaces) * perItemSec;
    const xpPer = toolNum(toolsUi.furnaceXp, 0.35);
    const xpTotal = items * xpPer;
    const fmtTime = (s) => s < 60 ? Math.round(s) + ' с' : Math.floor(s / 60) + ' мин ' + Math.round(s % 60) + ' с';
    toolsUi.furnaceOut.textContent = 'Время: ' + fmtTime(timeSec) + ' (' + furnaces + ' печ' + (furnaces === 1 ? 'ь' : 'и') + '). Топлива нужно: ' + fuelTotal + ' шт. (1 шт. топлива — ' + itemsPerFuel + ' предметов). Опыт при выемке: ' + xpTotal.toFixed(2) + ' (целая часть выдаётся сразу, дробная — шансом).';
}
function updateBrewCalc() {
    if (!toolsUi.brewOut) return;
    const bottles = Math.max(1, toolInt(toolsUi.brewBottles, 3));
    const stages = Math.max(1, toolInt(toolsUi.brewStages, 1));
    const ops = stages * Math.ceil(bottles / 3);
    const timeSec = ops * 20;
    const blaze = Math.ceil(ops / 20);
    toolsUi.brewOut.textContent = 'Операций варки: ' + ops + ' (по 3 бутылки за операцию). Время: ' + timeSec + ' с (' + (timeSec / 60).toFixed(1) + ' мин). Порошка ифрита: ' + blaze + ' шт. (хватает на ' + (blaze * 20) + ' операций).';
}
function updateFallCalc() {
    if (!toolsUi.fallOut) return;
    const h = toolNum(toolsUi.fallHeight, 0);
    const feather = Math.max(0, Math.min(4, toolInt(toolsUi.fallFeather, 0)));
    const prot = Math.max(0, Math.min(20, toolInt(toolsUi.fallProt, 0)));
    const surface = toolsUi.fallSurface ? toolsUi.fallSurface.value : 'normal';
    if (surface === 'water') { toolsUi.fallOut.textContent = 'В воде урона от падения нет.'; return; }
    let base = Math.max(0, Math.floor(h - 3));
    const epf = feather * 3 + prot;
    const reduction = Math.min(20, epf) / 25;
    let dmg = Math.floor(base * (1 - reduction));
    if (surface === 'hay' || surface === 'honey') dmg = Math.floor(dmg * 0.2);
    const hearts = (dmg / 2).toFixed(1);
    toolsUi.fallOut.textContent = 'Урон: ' + dmg + ' очков (' + hearts + ' сердец). ' + (dmg >= 20 ? 'Смертельно при полном здоровье. ' : '') + 'База ' + base + ' (высота − 3). EPF ' + epf + ' снижает на ' + Math.round(reduction * 100) + '%. Броня урон от падения не снижает.';
}
function updateFoodCalc() {
    if (!toolsUi.foodOut) return;
    const hr = toolNum(toolsUi.foodHunger, 8);
    const sat = toolNum(toolsUi.foodSat, 12.8);
    const curH = toolNum(toolsUi.foodCurHunger, 20);
    const curSat = toolNum(toolsUi.foodCurSat, 5);
    const foodBudget = 4 * (hr + sat);
    const curBudget = 4 * (curH + curSat);
    toolsUi.foodOut.textContent = 'Эта еда даёт ' + foodBudget.toFixed(1) + ' усталости → ' + Math.round(foodBudget / 0.1) + ' м бега. Текущий запас (' + curH + ' голода, ' + curSat + ' насыщения) → ' + Math.round(curBudget / 0.1) + ' м бега. Насыщение не может быть больше голода.';
}
const BEACON_BLOCKS = [81, 130, 155, 164];
const BEACON_RADIUS = [20, 30, 40, 50];
const BEACON_DUR_JAVA = [11, 13, 15, 17];
const BEACON_DUR_BEDROCK = [10, 12, 14, 16];
function updateBeaconCalc() {
    if (!toolsUi.beaconOut) return;
    const lvl = Math.max(1, Math.min(4, toolInt(toolsUi.beaconLevel, 4)));
    const edition = toolsUi.beaconEdition ? toolsUi.beaconEdition.value : 'java';
    const dur = (edition === 'bedrock' ? BEACON_DUR_BEDROCK : BEACON_DUR_JAVA)[lvl - 1];
    toolsUi.beaconOut.textContent = 'Уровень ' + lvl + ': нужно ' + BEACON_BLOCKS[lvl - 1] + ' блоков. Радиус ' + BEACON_RADIUS[lvl - 1] + ' блоков. Длительность эффекта ' + dur + ' с. Вторичные эффекты и II уровень — только на 4-м уровне. Эффект действует в кубоиде: по горизонтали и вниз на ' + BEACON_RADIUS[lvl - 1] + ', вверх — до потолка измерения.';
}
function updateConduitCalc() {
    if (!toolsUi.conduitOut) return;
    const n = Math.max(0, Math.min(42, toolInt(toolsUi.conduitBlocks, 42)));
    if (n < 16) { toolsUi.conduitOut.textContent = 'Нужно минимум 16 блоков призмарина. Полная рамка — 42 блока.'; return; }
    const radius = 16 * Math.floor(n / 7);
    const attack = n >= 42 ? 'Бьёт враждебных в радиусе 8 блоков.' : 'Для атаки нужна полная рамка (42 блока).';
    toolsUi.conduitOut.textContent = 'Радиус эффекта: ' + radius + ' блоков. ' + attack + ' Нужна вода 3×3×3 вокруг проводника.';
}
function updateDurCalc() {
    if (!toolsUi.durOut) return;
    const base = Math.max(1, toolInt(toolsUi.durBase, 1561));
    const u = Math.max(0, Math.min(3, toolInt(toolsUi.durUnbreaking, 0)));
    const type = toolsUi.durType ? toolsUi.durType.value : 'tool';
    if (type === 'tool') {
        const life = base * (u + 1);
        toolsUi.durOut.textContent = 'Средний срок службы: ' + Math.round(life).toLocaleString('ru-RU') + ' использований (базовая ' + base + ', множитель ×' + (u + 1) + ').';
    } else {
        const chance = 0.6 + 0.4 / (u + 1);
        const life = base / chance;
        toolsUi.durOut.textContent = 'Средний срок службы: ' + Math.round(life).toLocaleString('ru-RU') + ' очков урона (шанс износа ' + Math.round(chance * 100) + '% за событие). Броня теряет 1 прочность за каждые 4 единицы урона.';
    }
}
function updatePortalCalc() {
    if (!toolsUi.portalOut) return;
    const x = toolNum(toolsUi.portalX, 0);
    const z = toolNum(toolsUi.portalZ, 0);
    const dir = toolsUi.portalDir ? toolsUi.portalDir.value : 'ow';
    if (dir === 'ow') {
        toolsUi.portalOut.textContent = 'В Незере: X ' + Math.floor(x / 8) + ', Z ' + Math.floor(z / 8) + '. Игра ищет портал в Незере в радиусе 16 блоков (в обычном мире — 128). Если не найдёт — создаст новый.';
    } else {
        toolsUi.portalOut.textContent = 'В обычном мире: X ' + (x * 8) + ', Z ' + (z * 8) + '. Игра ищет портал в обычном мире в радиусе 128 блоков.';
    }
}
function updateElytraCalc() {
    if (!toolsUi.elytraOut) return;
    const u = Math.max(0, Math.min(3, toolInt(toolsUi.elytraUnbreaking, 0)));
    const dur = 432;
    const glideSec = dur * (u + 1);
    const fw = toolsUi.elytraFirework ? parseInt(toolsUi.elytraFirework.value, 10) : 0;
    const boostSec = [0, 1.5, 2, 2.5][fw] || 0;
    const alt = toolNum(toolsUi.elytraAlt, 100);
    const glideDist = Math.round(alt * 10.06);
    const boostDist = Math.round(33.5 * boostSec);
    toolsUi.elytraOut.textContent = 'Время планирования: ' + formatWalk(glideSec) + '. Оценка дистанции: ' + (glideDist + boostDist).toLocaleString('ru-RU') + ' блоков (скольжение ~' + glideDist + ', ускорение ~' + boostDist + '). В Bedrock прочность 433, полёт прекращается при касании воды.';
}
function updateDayCalc() {
    if (!toolsUi.dayOut) return;
    const ticks = Math.max(0, Math.min(23999, toolInt(toolsUi.dayTicks, 1000)));
    const gameSec = (6 * 3600 + ticks * 3.6) % 86400;
    const hh = Math.floor(gameSec / 3600);
    const mm = Math.floor((gameSec % 3600) / 60);
    toolsUi.dayOut.textContent = 'Игровое время: ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + '. Реальное время прошло: ' + (ticks / 20).toFixed(1) + ' с. /time set day = 1000, night = 13000, midnight = 18000.';
}
function updateEnchCalc() {
    if (!toolsUi.enchOut) return;
    const b = Math.max(0, Math.min(15, toolInt(toolsUi.enchShelves, 15)));
    const minBase = 1 + 0 + Math.floor(b / 2) + 0;
    const maxBase = 1 + 7 + Math.floor(b / 2) + b;
    const slots = (base) => ({ top: Math.max(1, Math.floor(base / 3)), mid: Math.floor(2 * base / 3) + 1, bot: Math.max(base, 2 * b) });
    const sMin = slots(minBase), sMax = slots(maxBase);
    toolsUi.enchOut.textContent = 'Полок ' + b + ': базовый уровень от ' + minBase + ' до ' + maxBase + '. Слоты (требуемый уровень): верхний ' + sMin.top + '–' + sMax.top + ', средний ' + sMin.mid + '–' + sMax.mid + ', нижний ' + sMin.bot + '–' + sMax.bot + '. Стоимость: 1/2/3 уровня и 1/2/3 лазурита.';
}
function bedrockSlimeChunk(cx, cz) {
    let seed = ((cx * 0x1f1f1f1f) ^ cz) >>> 0;
    const N = 624, M = 397;
    const mag01 = [0, 0x9908b0df >>> 0];
    const mt = new Array(N);
    mt[0] = seed >>> 0;
    for (let i = 1; i < N; i++) mt[i] = (1812433253 * (mt[i - 1] ^ (mt[i - 1] >>> 30)) + i) >>> 0;
    let mti = N + 1;
    const twist = () => {
        for (let i = 0; i < N; i++) {
            const y = (mt[i] & 0x80000000) | (mt[(i + 1) % N] & 0x7fffffff);
            mt[i] = (mt[(i + M) % N] ^ (y >>> 1)) ^ mag01[y & 1];
        }
        mti = 0;
    };
    if (mti >= N) twist();
    let y = mt[mti++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return (y >>> 0) % 10 === 0;
}
function updateChunkCalc() {
    if (!toolsUi.chunkOut) return;
    const x = toolNum(toolsUi.chunkX, 0);
    const z = toolNum(toolsUi.chunkZ, 0);
    const cx = Math.floor(x / 16);
    const cz = Math.floor(z / 16);
    const rx = Math.floor(cx / 32);
    const rz = Math.floor(cz / 32);
    const lx = ((cx % 16) + 16) % 16;
    const lz = ((cz % 16) + 16) % 16;
    const edition = toolsUi.chunkEdition ? toolsUi.chunkEdition.value : 'java';
    let slime = '';
    if (edition === 'java') {
        const seedText = toolsUi.chunkSeed && toolsUi.chunkSeed.value.trim() ? toolsUi.chunkSeed.value.trim() : '';
        if (seedText) {
            const parsed = parseMcSeed(seedText);
            slime = mcIsSlimeChunk(parsed.seed, cx, cz) ? 'Слайм-чанк: да.' : 'Слайм-чанк: нет.';
        } else slime = 'Введи сид, чтобы проверить слайм-чанк.';
    } else {
        slime = bedrockSlimeChunk(cx, cz) ? 'Слайм-чанк (Bedrock): да.' : 'Слайм-чанк (Bedrock): нет.';
    }
    toolsUi.chunkOut.textContent = 'Чанк: ' + cx + ', ' + cz + '. Локально: ' + lx + ', ' + lz + '. Регион: r.' + rx + '.' + rz + '.mca. ' + slime;
}
function updateMobCalc() {
    if (!toolsUi.mobOut) return;
    const xpPer = Math.max(0, toolInt(toolsUi.mobXp, 5));
    const from = Math.max(0, toolInt(toolsUi.mobFrom, 0));
    const to = Math.max(from + 1, toolInt(toolsUi.mobTo, 30));
    const need = totalXp(to) - totalXp(from);
    if (xpPer <= 0) { toolsUi.mobOut.textContent = 'Опыт за моба должен быть больше 0.'; return; }
    const mobs = Math.ceil(need / xpPer);
    toolsUi.mobOut.textContent = 'Нужно ' + need.toLocaleString('ru-RU') + ' опыта → ' + mobs.toLocaleString('ru-RU') + ' мобов (по ' + xpPer + ' опыта).';
}

const VILL_LEVELS = [0, 10, 70, 150, 250];
const VILL_NAMES = ['Новичок', 'Подмастерье', 'Умелец', 'Эксперт', 'Мастер'];
function updateVillPriceCalc() {
    if (!toolsUi.villOut) return;
    const p = Math.max(1, toolInt(toolsUi.villBase, 10));
    const m = toolNum(toolsUi.villMult, 0.05);
    const d = toolInt(toolsUi.villDemand, 0);
    const r = toolInt(toolsUi.villRep, 0);
    const h = Math.max(0, Math.min(5, toolInt(toolsUi.villHero, 0)));
    const edition = toolsUi.villEdition ? toolsUi.villEdition.value : 'java';
    const base = p * (m * Math.max(0, d) + 1);
    const repTerm = edition === 'bedrock' ? Math.floor(m * Math.max(0, r)) : Math.floor(m * r);
    const heroTerm = h > 0 ? Math.max(1, Math.floor(p * (0.3 + 0.0625 * (h - 1)))) : 0;
    const price = Math.max(1, Math.floor(base) - repTerm - heroTerm);
    toolsUi.villOut.textContent = 'Цена: ' + price + ' (базовая ' + p + '). Скидка от репутации: ' + repTerm + ', от Героя деревни: ' + heroTerm + '. Множитель ' + m + ', спрос ' + d + '.';
}
function updateRepCalc() {
    if (!toolsUi.repOut) return;
    const trades = Math.max(0, toolInt(toolsUi.repTrades, 0));
    const cures = Math.max(0, toolInt(toolsUi.repCures, 0));
    const hits = Math.max(0, toolInt(toolsUi.repHits, 0));
    const tradeRep = trades * 2;
    const cureRep = cures * 125;
    const hitPenalty = hits * 25;
    const total = tradeRep + cureRep - hitPenalty;
    toolsUi.repOut.textContent = 'Репутация: ' + total + ' (сделки +' + tradeRep + ', лечения +' + cureRep + ', удары -' + hitPenalty + '). Одно лечение зомби-жителя даёт 125 (100 навсегда + 25 с затуханием).';
}
function updateSpawnCalc() {
    if (!toolsUi.spawnOut) return;
    const dim = toolsUi.spawnDim ? toolsUi.spawnDim.value : 'overworld';
    const block = Math.max(0, Math.min(15, toolInt(toolsUi.spawnBlock, 0)));
    const sky = Math.max(0, Math.min(15, toolInt(toolsUi.spawnSky, 0)));
    const edition = toolsUi.spawnEdition ? toolsUi.spawnEdition.value : 'java';
    let hostile = false;
    let passive = false;
    let note = '';
    if (dim === 'overworld') {
        hostile = block === 0 && sky <= 7;
        passive = edition === 'bedrock' ? block >= 7 : block >= 9;
        note = 'Враждебные: блок-свет 0 и внутреннее небо ≤ 7 (спавн случайный). Пассивные: блок-свет ≥ ' + (edition === 'bedrock' ? 7 : 9) + '.';
    } else if (dim === 'nether') {
        hostile = block <= 7;
        passive = false;
        note = 'В Незере порог зависит от моба: в Java иссушители/эндермены ≤ 7, остальные ≤ 11; в Bedrock эндермены/скелеты/иссушители ≤ 7, остальные ≤ 11. Спавн также случайный.';
    } else {
        hostile = block === 0;
        passive = false;
        note = 'В Краю враждебные спавнятся при блок-свете 0.';
    }
    toolsUi.spawnOut.textContent = 'Враждебные мобы: ' + (hostile ? 'могут заспавниться' : 'не заспавнятся') + '. Пассивные: ' + (passive ? 'могут' : 'не могут') + '. ' + note;
}
const ARMOR_POINTS = { leather: 7, chain: 12, iron: 15, gold: 11, copper: 11, diamond: 20, netherite: 20 };
const ARMOR_TOUGHNESS = { leather: 0, chain: 0, iron: 0, gold: 0, copper: 0, diamond: 8, netherite: 12 };
function updateArmorCalc() {
    if (!toolsUi.armorOut) return;
    const type = toolsUi.armorType ? toolsUi.armorType.value : 'diamond';
    const dmg = Math.max(0, toolNum(toolsUi.armorDamage, 10));
    const prot = Math.max(0, Math.min(20, toolInt(toolsUi.armorProt, 0)));
    const armor = ARMOR_POINTS[type] || 20;
    const tough = ARMOR_TOUGHNESS[type] || 0;
    const effective = Math.min(20, Math.max(armor / 5, armor - (4 * dmg) / (tough + 8)));
    const afterArmor = dmg * (1 - effective / 25);
    const epfReduction = Math.min(20, prot) / 25;
    const finalDmg = afterArmor * (1 - epfReduction);
    toolsUi.armorOut.textContent = 'Броня срежет ' + effective.toFixed(1) + ' очков защиты (до 80%). Урон после брони: ' + afterArmor.toFixed(2) + ', после Protection: ' + finalDmg.toFixed(2) + ' (' + (finalDmg / 2).toFixed(1) + ' сердец). Только Java Edition (прочность брони в Bedrock считается иначе).';
}
function updateRaidCalc() {
    if (!toolsUi.raidOut) return;
    const diff = toolsUi.raidDiff ? toolsUi.raidDiff.value : 'normal';
    const omen = Math.max(1, Math.min(5, toolInt(toolsUi.raidOmen, 1)));
    const edition = toolsUi.raidEdition ? toolsUi.raidEdition.value : 'java';
    const baseWaves = diff === 'easy' ? 3 : diff === 'hard' ? 7 : 5;
    let waves = baseWaves;
    if (edition === 'java' && omen > 1) waves += 1;
    const extra = edition === 'java' && omen > 1 ? ' (+1 волна за Зловещее знамя II+)' : '';
    toolsUi.raidOut.textContent = 'Волн: ' + waves + extra + '. Java: 3/5/7 по сложности, Bedrock без бонусных волн. Волны идут с интервалом ~15 с после гибели последнего налётчика.';
}
function updateVillXpCalc() {
    if (!toolsUi.villXpOut) return;
    const xp = Math.max(0, toolInt(toolsUi.villXp, 0));
    let level = 0;
    for (let i = 0; i < VILL_LEVELS.length; i++) {
        if (xp >= VILL_LEVELS[i]) level = i; else break;
    }
    const nextLevelXp = level < 4 ? VILL_LEVELS[level + 1] : VILL_LEVELS[4];
    const remaining = Math.max(0, nextLevelXp - xp);
    const toMaster = Math.max(0, VILL_LEVELS[4] - xp);
    toolsUi.villXpOut.textContent = 'Уровень: ' + VILL_NAMES[level] + ' (' + xp + '/' + (level < 4 ? VILL_LEVELS[level + 1] : 250) + '). До следующего уровня: ' + remaining + ' опыта. До Мастера: ' + toMaster + ' опыта (пороги 0/10/70/150/250).';
}
const MINE_HARDNESS = { stone: 1.5, deepslate: 3, obsidian: 50, netherrack: 0.4, dirt: 0.5, wood: 2, iron_ore: 3, diamond_ore: 3 };
const MINE_TOOL_SPEED = { hand: 1, wood: 2, stone: 4, iron: 6, diamond: 8, netherite: 9, gold: 12 };
function updateMineCalc() {
    if (!toolsUi.mineOut) return;
    const hardness = MINE_HARDNESS[toolsUi.mineBlock ? toolsUi.mineBlock.value : 'stone'] || 1.5;
    const toolSpeed = MINE_TOOL_SPEED[toolsUi.mineTool ? toolsUi.mineTool.value : 'iron'] || 6;
    const eff = Math.max(0, Math.min(5, toolInt(toolsUi.mineEff, 0)));
    const haste = Math.max(0, Math.min(2, toolInt(toolsUi.mineHaste, 0)));
    let speed = toolSpeed;
    if (eff > 0) speed += eff * eff + 1;
    if (haste > 0) speed *= 0.2 * haste + 1;
    const canHarvest = toolSpeed > 1;
    const damage = speed / hardness / (canHarvest ? 30 : 100);
    const ticks = damage >= 1 ? 0 : Math.ceil(1 / damage);
    const sec = ticks / 20;
    toolsUi.mineOut.textContent = 'Время добычи: ' + (ticks === 0 ? 'мгновенно' : sec.toFixed(2) + ' с') + ' (скорость ' + speed.toFixed(1) + ', прочность ' + hardness + '). Только Java Edition, без воды и полёта.';
}

function xpForLevelTotal(L) {
    L = Math.max(0, Math.floor(L));
    if (L <= 16) return L * L + 6 * L;
    if (L <= 30) return 2.5 * L * L - 40.5 * L + 360;
    return 4.5 * L * L - 162.5 * L + 2220;
}
function levelForTotalXp(total) {
    total = Math.max(0, total);
    let L = 0;
    while (L < 10000 && xpForLevelTotal(L + 1) <= total) L++;
    return L;
}
function updateXpConvCalc() {
    if (!toolsUi.xpConvOut) return;
    const level = Math.max(0, toolInt(toolsUi.xpConvLevel, 0));
    const addXp = Math.max(0, toolInt(toolsUi.xpConvXp, 0));
    const base = xpForLevelTotal(level);
    const total = base + addXp;
    const newLevel = levelForTotalXp(total);
    const deathLoss = Math.min(100, 7 * newLevel);
    toolsUi.xpConvOut.textContent = 'Уровень ' + level + ' = ' + base.toLocaleString('ru-RU') + ' опыта. С добавленным: ' + total.toLocaleString('ru-RU') + ' → уровень ' + newLevel + '. Потеря при смерти: ' + deathLoss + ' опыта. Цели: 30 = 1 395 XP, 39 = 2 727 XP.';
}

const FOOD_TABLE = [
    ['Подозрительный суп (насыщение)', 13, 21.2], ['Золотая морковь', 6, 14.4], ['Жареная свинина / стейк', 8, 12.8], ['Кроличье рагу', 10, 12.0],
    ['Жареная баранина / жареный лосось / золотое яблоко', 6, 9.6], ['Свекольный суп / жареная курица / грибной суп', 6, 7.2],
    ['Хлеб / печёный картофель / жареная треска / жареный кролик', 5, 6.0], ['Торт (целиком)', 14, 2.8], ['Яблоко / плод хоруса', 4, 2.4],
    ['Сырая говядина / сырая свинина / сырой кролик', 3, 1.8], ['Печенье / светящиеся ягоды / сырая треска / сырой лосось / сладкие ягоды', 2, 0.4]
];
function updateFoodTable() {
    if (!toolsUi.foodTableOut) return;
    const q = (toolsUi.foodTableSearch && toolsUi.foodTableSearch.value || '').trim().toLowerCase();
    const sort = toolsUi.foodTableSort ? toolsUi.foodTableSort.value : 'sat';
    let rows = FOOD_TABLE.filter((r) => !q || r[0].toLowerCase().indexOf(q) !== -1);
    rows.sort((a, b) => sort === 'hunger' ? b[1] - a[1] : sort === 'ratio' ? (b[2]/b[1]) - (a[2]/a[1]) : b[2] - a[2]);
    const lines = rows.map((r) => r[0] + ' — голод ' + r[1] + ', насыщение ' + r[2] + ' (отношение ' + (r[2]/r[1]).toFixed(2) + ')');
    toolsUi.foodTableOut.textContent = lines.join('\n') || 'Ничего не найдено.';
}

const POTION_TABLE = [
    ['Скорость / Сила / Прыгучесть', 180, 480, 90], ['Огнестойкость / Ночное зрение / Невидимость / Подводное дыхание', 180, 480, 0],
    ['Замедление', 90, 240, 20], ['Замедление падения / Слабость', 90, 240, 0], ['Регенерация', 45, 90, 22], ['Отравление', 45, 90, 21],
    ['Черепаший мастер', 20, 40, 20], ['Исцеление / Вред', 0, 0, 0]
];
function updatePotionTable() {
    if (!toolsUi.potionTableOut) return;
    const form = toolsUi.potionTableForm ? toolsUi.potionTableForm.value : 'drink';
    const q = (toolsUi.potionTableSearch && toolsUi.potionTableSearch.value || '').trim().toLowerCase();
    const factor = form === 'lingering' ? 0.25 : form === 'arrow' ? 0.125 : 1;
    let rows = POTION_TABLE.filter((r) => !q || r[0].toLowerCase().indexOf(q) !== -1);
    const lines = rows.map((r) => {
        const base = r[1] > 0 ? Math.round(r[1] * factor) : 0;
        const ext = r[2] > 0 ? Math.round(r[2] * factor) : 0;
        const lvl2 = r[3] > 0 ? Math.round(r[3] * factor) : 0;
        const fmt = (s) => s > 0 ? Math.floor(s/60) + ':' + String(s%60).padStart(2,'0') : 'мгновенно';
        return r[0] + ' — ' + fmt(base) + (ext > 0 ? ' (продл. ' + fmt(ext) + ')' : '') + (lvl2 > 0 ? ' (II: ' + fmt(lvl2) + ')' : '');
    });
    const note = form === 'splash' ? 'В Java взрывное зелье имеет ту же длительность, что и напиток.' : '';
    toolsUi.potionTableOut.textContent = lines.join('\n') + (note ? '\n' + note : '');
}


function openWhatsNew() {
    if (!ui.whatsNewOverlay) return;
    ui.whatsNewList.textContent = '';
    CHANGELOG.slice(0, 4).forEach((text) => {
        const item = document.createElement('li');
        item.textContent = text;
        ui.whatsNewList.appendChild(item);
    });
    pushSheet('whatsnew');
    ui.whatsNewOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    ui.whatsNewClose.focus();
}

function closeWhatsNew() {
    if (!ui.whatsNewOverlay || ui.whatsNewOverlay.hidden) return;
    ui.whatsNewOverlay.hidden = true;
    syncSheetOpen();
    writeStorage(SEEN_KEY, APP_VERSION);
    updateBackButton();
    dropSheet();
}

function maybeShowWhatsNew() {
    // Окно «Что нового» открывается только по кнопке версии, чтобы не блокировать прокрутку при загрузке.
    return;
}

function cacheElements() {
    ui.toast = $('toast');
    ui.snow = $('snow');
    ui.settingsBtn = $('settingsBtn');
    ui.settingsOverlay = $('settingsOverlay');
    ui.settingsClose = $('settingsClose');
    ui.settingsThemeBtn = $('settingsThemeBtn');
    ui.settingsBlurBtn = $('settingsBlurBtn');
    ui.settingsLang = $('settingsLang');
    ui.settingsInstallBtn = $('settingsInstallBtn');
    ui.colorPickerOverlay = $('colorPickerOverlay');
    ui.colorPickerClose = $('colorPickerClose');
    ui.colorPickerPreview = $('colorPickerPreview');
    ui.colorPickerPalette = $('colorPickerPalette');
    ui.colorPickerHex = $('colorPickerHex');
    ui.colorPickerCancel = $('colorPickerCancel');
    ui.colorPickerSet = $('colorPickerSet');
    ui.loginForm = $('loginForm');
    ui.profileCard = $('profileCard');
    ui.nickInput = $('mcNickInput');
    ui.nickname = $('mcNickname');
    ui.modelInfo = $('modelInfo');
    ui.skinStatus = $('skinStatus');
    ui.canvas = $('skinViewer');
    ui.viewerContainer = ui.canvas.parentElement;
    ui.saveBtn = $('saveBtn');
    ui.animationBtn = $('animationBtn');
    ui.nickCheckBtn = $('nickCheckBtn');
    ui.nickCheckStatus = $('nickCheckStatus');
    ui.skinRetry = $('skinRetry');
    ui.profileError = $('profileError');
    ui.profileErrorTitle = $('profileErrorTitle');
    ui.profileErrorText = $('profileErrorText');
    ui.viewerSkeleton = $('viewerSkeleton');
    ui.galleryError = $('galleryError');
    ui.galleryErrorTitle = $('galleryErrorTitle');
    ui.galleryErrorText = $('galleryErrorText');
    ui.galleryRetry = $('galleryRetry');
    ui.avatarBtn = $('avatarBtn');
    ui.avatarOverlay = $('avatarOverlay');
    ui.avatarClose = $('avatarClose');
    ui.avatarCanvas = $('avatarCanvas');
    ui.avatarSub = $('avatarSub');
    ui.avatarSave = $('avatarSave');
    ui.avatarSaveTexture = $('avatarSaveTexture');
    ui.avatarModeFull = $('avatarModeFull');
    ui.avatarModeHead = $('avatarModeHead');
    ui.galleryBtn = $('galleryBtn');
    ui.favBtn = $('favBtn');
    ui.favCount = $('favCount');
    ui.favOverlay = $('favOverlay');
    ui.favClose = $('favClose');
    ui.favSub = $('favSub');
    ui.favTabs = $('favTabs');
    ui.favGrid = $('favGrid');
    ui.favEmpty = $('favEmpty');
    ui.galleryOverlay = $('galleryOverlay');
    ui.galleryClose = $('galleryClose');
    ui.galleryTabs = $('galleryTabs');
    ui.galleryQuery = $('galleryQuery');
    ui.gallerySearchBtn = $('gallerySearchBtn');
    ui.gallerySmartHint = $('gallerySmartHint');
    ui.galleryRecent = $('galleryRecent');
    ui.galleryGrid = $('galleryGrid');
    ui.galleryStatus = $('galleryStatus');
    ui.gallerySub = $('gallerySub');
    ui.galleryMore = $('galleryMore');
    ui.studioBtn = $('studioBtn');
    ui.studioOverlay = $('studioOverlay');
    ui.studioClose = $('studioClose');
    ui.studioSub = $('studioSub');
    ui.studioStage = $('studioStage');
    ui.studioCanvas = $('studioCanvas');
    ui.studioBgs = $('studioBgs');
    ui.studioPoses = $('studioPoses');
    ui.studioSave = $('studioSave');
    ui.studioTexture = $('studioTexture');
    ui.studioShareBtn = $('studioShareBtn');
    ui.workshopBtn = $('workshopBtn');
    ui.workshopAiPrompt = $('workshopAiPrompt');
    ui.workshopAiBtn = $('workshopAiBtn');
    ui.workshopRecolorBtn = $('workshopRecolorBtn');
    ui.workshopAiActionBtn = $('workshopAiActionBtn');
    ui.workshopAiMenu = $('workshopAiMenu');
    ui.workshopAiHint = $('workshopAiHint');
    ui.toolsBtn = $('toolsBtn');
    ui.shortcutsOverlay = $('shortcutsOverlay');
    ui.shortcutsClose = $('shortcutsClose');
    toolsUi.btn = $('toolsBtn'); toolsUi.overlay = $('toolsOverlay'); toolsUi.close = $('toolsClose');
    toolsUi.mapOverlay = $('mapOverlay'); toolsUi.mapClose = $('mapClose'); toolsUi.mapBtn = $('mapBtn');
    toolsUi.seed = $('toolSeed'); toolsUi.seedRandom = $('toolSeedRandom'); toolsUi.seedScale = $('toolSeedScale');
    toolsUi.seedMap = $('toolSeedMap'); toolsUi.seedOut = $('toolSeedOut');
    toolsUi.mapStatus = $('toolMapStatus');
    toolsUi.mapLegendBtn = $('toolMapLegendBtn'); toolsUi.mapLegend = $('toolMapLegend');
    toolsUi.mapInfo = $('toolMapInfo'); toolsUi.mapInfoTitle = $('toolMapInfoTitle'); toolsUi.mapInfoSub = $('toolMapInfoSub');
    toolsUi.mapInfoCoords = $('toolMapInfoCoords'); toolsUi.mapInfoCopy = $('toolMapInfoCopy'); toolsUi.mapInfoClose = $('toolMapInfoClose');
    toolsUi.map2d = $('toolMap2d'); toolsUi.map3d = $('toolMap3d');
    toolsUi.xpFrom = $('toolXpFrom'); toolsUi.xpTo = $('toolXpTo'); toolsUi.xpOut = $('toolXpOut');
    toolsUi.coordX = $('toolCoordX'); toolsUi.coordZ = $('toolCoordZ'); toolsUi.coordOut = $('toolCoordOut');
    toolsUi.distX1 = $('toolDistX1'); toolsUi.distZ1 = $('toolDistZ1'); toolsUi.distX2 = $('toolDistX2'); toolsUi.distZ2 = $('toolDistZ2'); toolsUi.distOut = $('toolDistOut');
    toolsUi.areaW = $('toolAreaW'); toolsUi.areaL = $('toolAreaL'); toolsUi.areaH = $('toolAreaH'); toolsUi.areaOut = $('toolAreaOut');
    toolsUi.furnaceItems = $('toolFurnaceItems'); toolsUi.furnaceFurnaces = $('toolFurnaceFurnaces'); toolsUi.furnaceType = $('toolFurnaceType'); toolsUi.furnaceFuel = $('toolFurnaceFuel'); toolsUi.furnaceXp = $('toolFurnaceXp'); toolsUi.furnaceOut = $('toolFurnaceOut');
    toolsUi.brewBottles = $('toolBrewBottles'); toolsUi.brewStages = $('toolBrewStages'); toolsUi.brewOut = $('toolBrewOut');
    toolsUi.fallHeight = $('toolFallHeight'); toolsUi.fallFeather = $('toolFallFeather'); toolsUi.fallProt = $('toolFallProt'); toolsUi.fallSurface = $('toolFallSurface'); toolsUi.fallOut = $('toolFallOut');
    toolsUi.foodHunger = $('toolFoodHunger'); toolsUi.foodSat = $('toolFoodSat'); toolsUi.foodCurHunger = $('toolFoodCurHunger'); toolsUi.foodCurSat = $('toolFoodCurSat'); toolsUi.foodOut = $('toolFoodOut');
    toolsUi.beaconLevel = $('toolBeaconLevel'); toolsUi.beaconEdition = $('toolBeaconEdition'); toolsUi.beaconOut = $('toolBeaconOut');
    toolsUi.conduitBlocks = $('toolConduitBlocks'); toolsUi.conduitOut = $('toolConduitOut');
    toolsUi.durBase = $('toolDurBase'); toolsUi.durUnbreaking = $('toolDurUnbreaking'); toolsUi.durType = $('toolDurType'); toolsUi.durOut = $('toolDurOut');
    toolsUi.portalX = $('toolPortalX'); toolsUi.portalZ = $('toolPortalZ'); toolsUi.portalDir = $('toolPortalDir'); toolsUi.portalOut = $('toolPortalOut');
    toolsUi.elytraUnbreaking = $('toolElytraUnbreaking'); toolsUi.elytraFirework = $('toolElytraFirework'); toolsUi.elytraAlt = $('toolElytraAlt'); toolsUi.elytraOut = $('toolElytraOut');
    toolsUi.dayTicks = $('toolDayTicks'); toolsUi.dayOut = $('toolDayOut');
    toolsUi.enchShelves = $('toolEnchShelves'); toolsUi.enchOut = $('toolEnchOut');
    toolsUi.chunkX = $('toolChunkX'); toolsUi.chunkZ = $('toolChunkZ'); toolsUi.chunkSeed = $('toolChunkSeed'); toolsUi.chunkEdition = $('toolChunkEdition'); toolsUi.chunkOut = $('toolChunkOut');
    toolsUi.mobXp = $('toolMobXp'); toolsUi.mobFrom = $('toolMobFrom'); toolsUi.mobTo = $('toolMobTo'); toolsUi.mobOut = $('toolMobOut');
    toolsUi.xpConvLevel = $('toolXpConvLevel'); toolsUi.xpConvXp = $('toolXpConvXp'); toolsUi.xpConvOut = $('toolXpConvOut');
    toolsUi.foodTableSort = $('toolFoodSort'); toolsUi.foodTableSearch = $('toolFoodSearch'); toolsUi.foodTableOut = $('toolFoodTableOut');
    toolsUi.potionTableForm = $('toolPotionForm'); toolsUi.potionTableSearch = $('toolPotionSearch'); toolsUi.potionTableOut = $('toolPotionTableOut');
    toolsUi.villBase = $('toolVillBase'); toolsUi.villMult = $('toolVillMult'); toolsUi.villDemand = $('toolVillDemand'); toolsUi.villRep = $('toolVillRep'); toolsUi.villHero = $('toolVillHero'); toolsUi.villEdition = $('toolVillEdition'); toolsUi.villOut = $('toolVillOut');
    toolsUi.repTrades = $('toolRepTrades'); toolsUi.repCures = $('toolRepCures'); toolsUi.repHits = $('toolRepHits'); toolsUi.repOut = $('toolRepOut');
    toolsUi.spawnDim = $('toolSpawnDim'); toolsUi.spawnBlock = $('toolSpawnBlock'); toolsUi.spawnSky = $('toolSpawnSky'); toolsUi.spawnEdition = $('toolSpawnEdition'); toolsUi.spawnOut = $('toolSpawnOut');
    toolsUi.armorType = $('toolArmorType'); toolsUi.armorDamage = $('toolArmorDamage'); toolsUi.armorProt = $('toolArmorProt'); toolsUi.armorOut = $('toolArmorOut');
    toolsUi.raidDiff = $('toolRaidDiff'); toolsUi.raidOmen = $('toolRaidOmen'); toolsUi.raidEdition = $('toolRaidEdition'); toolsUi.raidOut = $('toolRaidOut');
    toolsUi.villXp = $('toolVillXp'); toolsUi.villXpOut = $('toolVillXpOut');
    toolsUi.mineBlock = $('toolMineBlock'); toolsUi.mineTool = $('toolMineTool'); toolsUi.mineEff = $('toolMineEff'); toolsUi.mineHaste = $('toolMineHaste'); toolsUi.mineOut = $('toolMineOut');
    toolsUi.serverAddr = $('toolServerAddr'); toolsUi.serverCheck = $('toolServerCheck'); toolsUi.serverRetry = $('toolServerRetry'); toolsUi.serverOut = $('toolServerOut'); toolsUi.serverAddMine = $('toolServerAddMine');
toolsUi.motdLine1 = $('motdLine1'); toolsUi.motdLine2 = $('motdLine2'); toolsUi.motdColors = $('motdColors'); toolsUi.motdPreview = $('motdPreview'); toolsUi.motdCopy = $('motdCopy'); toolsUi.motdReset = $('motdReset');
toolsUi.serverIconFile = $('serverIconFile'); toolsUi.serverIconSmooth = $('serverIconSmooth'); toolsUi.serverIconCanvas = $('serverIconCanvas'); toolsUi.serverIconDownload = $('serverIconDownload');
toolsUi.serverPropsFile = $('serverPropsFile'); toolsUi.serverPropsText = $('serverPropsText'); toolsUi.serverPropsCheck = $('serverPropsCheck'); toolsUi.serverPropsOut = $('serverPropsOut');
    homeUi.myServersMainBtn = $('myServersMainBtn');
    myServersUi.overlay = $('myServersOverlay'); myServersUi.close = $('myServersClose'); myServersUi.addr = $('myServersAddr'); myServersUi.add = $('myServersAdd'); myServersUi.refresh = $('myServersRefresh'); myServersUi.checkNow = $('myServersCheckNow'); myServersUi.notify = $('myServersNotify'); myServersUi.autoMin = $('myServersAutoMin'); myServersUi.list = $('myServersList');
    ui.workshopOverlay = $('workshopOverlay');
    ui.workshopClose = $('workshopClose');
    ui.workshopSub = $('workshopSub');
    ui.workshopCanvas = $('workshopCanvas');
    ui.workshopCanvas3d = $('workshopCanvas3d');
    ui.workshopStage = $('workshopStage');
    ui.workshopScroll = $('workshopScroll');
    ui.workshopColors = $('workshopColors');
    ui.workshopColor = $('workshopColor');
    ui.workshopColorDot = $('workshopColorDot');
    ui.workshopRecentColors = $('workshopRecentColors');
    ui.workshopHexInput = $('workshopHexInput');
    ui.workshopHexApply = $('workshopHexApply');
    ui.workshopSaveMySkin = $('workshopSaveMySkin');
    ui.workshopMySkinsToggle = $('workshopMySkinsToggle');
    ui.workshopMySkinsGrid = $('workshopMySkinsGrid');
    ui.workshopMySkinsEmpty = $('workshopMySkinsEmpty');
    ui.workshopMove = $('workshopMove');
    ui.workshopBrush = $('workshopBrush');
    ui.workshopEraser = $('workshopEraser');
    ui.workshopFill = $('workshopFill');
    ui.workshopPick = $('workshopPick');
    ui.workshopSelect = $('workshopSelect');
    ui.workshopCopy = $('workshopCopy');
    ui.workshopPaste = $('workshopPaste');
    ui.workshopCut = $('workshopCut');
    ui.workshopClearSel = $('workshopClearSel');
    ui.workshopPreview3d = $('workshopPreview3d');
    ui.workshopUndo = $('workshopUndo');
    ui.workshopRedo = $('workshopRedo');
    ui.workshopPixelOutlineBtn = $('workshopPixelOutlineBtn');
    ui.workshopView3d = $('workshopView3d');
    ui.workshopView2d = $('workshopView2d');
    ui.workshopZoomIn = $('workshopZoomIn');
    ui.workshopZoomOut = $('workshopZoomOut');
    ui.workshopSave = $('workshopSave');
    ui.workshopSaveHd = $('workshopSaveHd');
    ui.workshopMirror = $('workshopMirror');
    ui.workshopImport = $('workshopImport');
    ui.workshopImportInput = $('workshopImportInput');
    ui.workshopPanUp = $('workshopPanUp');
    ui.workshopPanDown = $('workshopPanDown');
    ui.workshopResetCam = $('workshopResetCam');
    ui.copyBtn = $('copyBtn');
    ui.shareBtn = $('shareBtn');
    ui.capeBtn = $('capeBtn');
    ui.changeBtn = $('changeBtn');
    ui.forumBtn = $('forumBtn');
    ui.historyBox = $('historyBox');
    ui.historyList = $('historyList');
    ui.passportBtn = $('passportBtn');
    ui.passportOverlay = $('passportOverlay');
    ui.passportClose = $('passportClose');
    ui.passportAvatar = $('passportAvatar');
    ui.passportTitle = $('passportTitle');
    ui.passportSub = $('passportSub');
    ui.passportBody = $('passportBody');
    ui.passportNote = $('passportNote');
    ui.passportCopyUuid = $('passportCopyUuid');
    ui.passportCapeBtn = $('passportCapeBtn');
    ui.passportShare = $('passportShare');
    ui.whatsNewOverlay = $('whatsNewOverlay');
    ui.whatsNewList = $('whatsNewList');
    ui.whatsNewClose = $('whatsNewClose');
    ui.whatsNewOk = $('whatsNewOk');
    ui.whatsNewVersion = $('whatsNewVersion');
    ui.versionBtn = $('versionBtn');
}

function bindEvents() {
    ui.saveBtn.addEventListener('click', saveNick);
    ui.nickInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveNick();
    });
    ui.nickInput.addEventListener('input', () => {
        nickCheckId++;
        ui.nickCheckStatus.textContent = '';
        ui.nickCheckBtn.disabled = false;
    });
    ui.nickCheckBtn.addEventListener('click', checkNick);
    ui.skinRetry.addEventListener('click', retrySkin);
    if (ui.galleryRetry) {
        ui.galleryRetry.addEventListener('click', () => {
            delete galleryCache[galleryCat];
            hideGalleryError();
            loadGallery(galleryCat);
        });
    }
    if (ui.galleryMore) {
        ui.galleryMore.addEventListener('click', () => {
            if (galleryState.loading) return;
            galleryState.error = false;
            loadMoreGallery();
        });
    }
    ui.avatarBtn.addEventListener('click', openAvatar);
    ui.avatarClose.addEventListener('click', closeAvatar);
    ui.avatarSave.addEventListener('click', saveAvatarImage);
    ui.avatarSaveTexture.addEventListener('click', saveAvatarTexture);
    ui.avatarModeFull.addEventListener('click', () => setAvatarMode('full'));
    ui.avatarModeHead.addEventListener('click', () => setAvatarMode('head'));
    ui.galleryBtn.addEventListener('click', openGallery);
    if (ui.favBtn) ui.favBtn.addEventListener('click', openFavOverlay);
    if (ui.favClose) ui.favClose.addEventListener('click', closeFavOverlay);
    if (ui.favOverlay) ui.favOverlay.addEventListener('click', (e) => { if (e.target === ui.favOverlay) closeFavOverlay(); });
    if (ui.favTabs) {
        ui.favTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-favtype]');
            if (!btn) return;
            favTypeFilter = btn.getAttribute('data-favtype');
            Array.from(ui.favTabs.querySelectorAll('[data-favtype]')).forEach((b) => b.classList.toggle('is-active', b === btn));
            renderFavSheet();
        });
    }
    favUpdateCount();
    ui.galleryClose.addEventListener('click', closeGallery);
    ui.galleryOverlay.addEventListener('click', (e) => {
        if (e.target === ui.galleryOverlay) closeGallery();
    });
    ui.galleryTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.gallery-tab');
        if (tab) { clearGallerySmartSearch(); loadGallery(tab.dataset.cat); }
    });
    if (ui.gallerySearchBtn) ui.gallerySearchBtn.addEventListener('click', runGallerySmartSearch);
    if (ui.galleryQuery) {
        ui.galleryQuery.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runGallerySmartSearch(); } });
        let smartTimer = null;
        ui.galleryQuery.addEventListener('input', () => {
            clearTimeout(smartTimer);
            smartTimer = setTimeout(runGallerySmartSearch, 600);
        });
    }
    ui.studioBtn.addEventListener('click', () => openStudio());
    ui.studioClose.addEventListener('click', closeStudio);
    ui.studioOverlay.addEventListener('click', (e) => {
        if (e.target === ui.studioOverlay) closeStudio();
    });
    ui.studioBgs.addEventListener('click', (e) => {
        const chip = e.target.closest('.studio-chip');
        if (chip) setStudioBackground(chip.dataset.bg);
    });
    ui.studioPoses.addEventListener('click', (e) => {
        const chip = e.target.closest('.studio-chip');
        if (chip) setStudioPose(chip.dataset.pose);
    });
    ui.studioSave.addEventListener('click', saveStudioImage);
    if (ui.studioTexture) ui.studioTexture.addEventListener('click', saveStudioTexture);
    ui.workshopBtn.addEventListener('click', openWorkshop);
    ui.workshopClose.addEventListener('click', closeWorkshop);
    ui.workshopOverlay.addEventListener('click', (e) => {
        if (e.target === ui.workshopOverlay) closeWorkshop();
    });
    const setWorkshopTool = (tool) => {
        workshopTool = tool;
        syncWorkshopTools();
    };
    ui.workshopMove.addEventListener('click', () => setWorkshopTool('move'));
    ui.workshopBrush.addEventListener('click', () => setWorkshopTool('brush'));
    ui.workshopEraser.addEventListener('click', () => setWorkshopTool('eraser'));
    ui.workshopFill.addEventListener('click', () => setWorkshopTool('fill'));
    ui.workshopPick.addEventListener('click', () => setWorkshopTool('pick'));
    if (ui.workshopSelect) ui.workshopSelect.addEventListener('click', () => setWorkshopTool('select'));
    if (ui.workshopCopy) ui.workshopCopy.addEventListener('click', workshopCopySelection);
    if (ui.workshopPaste) ui.workshopPaste.addEventListener('click', workshopPasteSelection);
    if (ui.workshopCut) ui.workshopCut.addEventListener('click', workshopCutSelection);
    if (ui.workshopClearSel) ui.workshopClearSel.addEventListener('click', workshopClearSelection);
    if (ui.workshopPreview3d) ui.workshopPreview3d.addEventListener('click', () => setWorkshopView('3d'));
    ui.workshopUndo.addEventListener('click', workshopUndo);
    ui.workshopRedo.addEventListener('click', workshopRedo);
    if (ui.workshopPixelOutlineBtn) ui.workshopPixelOutlineBtn.addEventListener('click', toggleWorkshopPixelOutline);
    ui.workshopView3d.addEventListener('click', () => setWorkshopView('3d'));
    ui.workshopView2d.addEventListener('click', () => setWorkshopView('2d'));
    ui.workshopZoomIn.addEventListener('click', () => workshopZoom(1));
    if (ui.workshopPanUp) ui.workshopPanUp.addEventListener('click', () => workshopPan(-0.45));
    if (ui.workshopPanDown) ui.workshopPanDown.addEventListener('click', () => workshopPan(0.45));
    if (ui.workshopResetCam) ui.workshopResetCam.addEventListener('click', () => {
        workshopZoom3d = 1;
        workshopPanX = 0;
        workshopPanY = 0;
        if (workshopViewer && workshopViewer.playerWrapper) {
            workshopViewer.playerWrapper.rotation.y = 0;
        }
        applyWorkshop3dZoom();
        haptic();
    });
    ui.workshopZoomOut.addEventListener('click', () => workshopZoom(-1));
    ui.workshopColor.addEventListener('input', () => {
        workshopColor = ui.workshopColor.value;
        pushRecentColor(workshopColor);
        workshopTool = 'brush';
        syncWorkshopColorDot();
        syncWorkshopTools();
    });
    if (ui.workshopHexApply) ui.workshopHexApply.addEventListener('click', applyHexColor);
    if (ui.workshopHexInput) ui.workshopHexInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyHexColor(); } });
    if (ui.workshopSaveMySkin) ui.workshopSaveMySkin.addEventListener('click', saveMySkin);
    if (ui.workshopMySkinsToggle) ui.workshopMySkinsToggle.addEventListener('click', () => {
        if (!ui.workshopMySkinsGrid) return;
        ui.workshopMySkinsGrid.hidden = !ui.workshopMySkinsGrid.hidden;
        renderMySkins();
    });
    ui.workshopSave.addEventListener('click', () => saveWorkshopPng(64));
    if (ui.workshopSaveHd) ui.workshopSaveHd.addEventListener('click', () => saveWorkshopPng(128));
    if (ui.workshopMirror) ui.workshopMirror.addEventListener('click', toggleWorkshopMirror);
    if (ui.workshopImport) ui.workshopImport.addEventListener('click', () => ui.workshopImportInput && ui.workshopImportInput.click());
    document.addEventListener('keydown', (e) => {
        if (!ui.workshopOverlay || ui.workshopOverlay.hidden) return;
        if (!(e.ctrlKey || e.metaKey)) return;
        const key = String(e.key || '').toLowerCase();
        if (key === 'c') { e.preventDefault(); workshopCopySelection(); }
        else if (key === 'v') { e.preventDefault(); workshopPasteSelection(); }
        else if (key === 'x') { e.preventDefault(); workshopCutSelection(); }
    });
    if (ui.workshopImportInput) ui.workshopImportInput.addEventListener('change', importWorkshopSkin);
    if (ui.shortcutsClose) ui.shortcutsClose.addEventListener('click', closeShortcuts);
    if (ui.shortcutsOverlay) ui.shortcutsOverlay.addEventListener('click', (e) => { if (e.target === ui.shortcutsOverlay) closeShortcuts(); });
    document.addEventListener('keydown', (e) => {
        const typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
        if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            focusSearchField();
            return;
        }
        if (e.key === '?' && !typing) {
            e.preventDefault();
            openShortcuts();
            return;
        }
        if (e.key === 'Escape' && ui.colorPickerOverlay && !ui.colorPickerOverlay.hidden) {
            closeColorPicker();
            return;
        }
        if (e.key === 'Escape' && ui.shortcutsOverlay && !ui.shortcutsOverlay.hidden) {
            closeShortcuts();
        }
    });
    if (ui.workshopAiActionBtn) ui.workshopAiActionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (ui.workshopAiMenu) ui.workshopAiMenu.hidden = !ui.workshopAiMenu.hidden;
    });
    if (ui.workshopAiBtn) ui.workshopAiBtn.addEventListener('click', () => {
        if (ui.workshopAiMenu) ui.workshopAiMenu.hidden = true;
        generateWorkshopSkin();
    });
    if (ui.workshopRecolorBtn) ui.workshopRecolorBtn.addEventListener('click', () => {
        if (ui.workshopAiMenu) ui.workshopAiMenu.hidden = true;
        generateWorkshopRecolor();
    });
    if (ui.workshopAiPrompt) ui.workshopAiPrompt.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); generateWorkshopSkin(); }
    });
    document.addEventListener('click', (e) => {
        if (ui.workshopAiMenu && !ui.workshopAiMenu.hidden && !ui.workshopAiMenu.contains(e.target) && e.target !== ui.workshopAiActionBtn) {
            ui.workshopAiMenu.hidden = true;
        }
    });
    if (toolsUi.btn) toolsUi.btn.addEventListener('click', openTools);
    if (toolsUi.close) toolsUi.close.addEventListener('click', closeTools);
    if (toolsUi.overlay) toolsUi.overlay.addEventListener('click', (e) => {
        if (e.target === toolsUi.overlay) closeTools();
    });
    if (toolsUi.mapBtn) toolsUi.mapBtn.addEventListener('click', openMap);
    if (toolsUi.mapClose) toolsUi.mapClose.addEventListener('click', closeMap);
    if (toolsUi.mapOverlay) toolsUi.mapOverlay.addEventListener('click', (e) => {
        if (e.target === toolsUi.mapOverlay) closeMap();
    });
    if (toolsUi.seed) {
        let seedTimer = 0;
        toolsUi.seed.addEventListener('input', () => {
            clearTimeout(seedTimer);
            seedTimer = setTimeout(updateSeedMap, 250);
        });
    }
    if (toolsUi.seedRandom) toolsUi.seedRandom.addEventListener('click', () => {
        toolsUi.seed.value = String(Math.floor(Math.random() * 9000000000) + 1000000);
        updateSeedMap();
    });
    seedMapSetupUi();
    [toolsUi.xpFrom, toolsUi.xpTo].forEach((el) => { if (el) el.addEventListener('input', updateXpCalc); });
    [toolsUi.coordX, toolsUi.coordZ].forEach((el) => { if (el) el.addEventListener('input', updateCoordCalc); });
    [toolsUi.distX1, toolsUi.distZ1, toolsUi.distX2, toolsUi.distZ2].forEach((el) => { if (el) el.addEventListener('input', updateDistCalc); });
    [toolsUi.areaW, toolsUi.areaL, toolsUi.areaH].forEach((el) => { if (el) el.addEventListener('input', updateAreaCalc); });
    [toolsUi.furnaceItems, toolsUi.furnaceFurnaces, toolsUi.furnaceXp].forEach((el) => { if (el) el.addEventListener('input', updateFurnaceCalc); });
    if (toolsUi.furnaceType) toolsUi.furnaceType.addEventListener('change', updateFurnaceCalc);
    if (toolsUi.furnaceFuel) toolsUi.furnaceFuel.addEventListener('change', updateFurnaceCalc);
    [toolsUi.brewBottles, toolsUi.brewStages].forEach((el) => { if (el) el.addEventListener('input', updateBrewCalc); });
    [toolsUi.fallHeight, toolsUi.fallFeather, toolsUi.fallProt].forEach((el) => { if (el) el.addEventListener('input', updateFallCalc); });
    if (toolsUi.fallSurface) toolsUi.fallSurface.addEventListener('change', updateFallCalc);
    [toolsUi.foodHunger, toolsUi.foodSat, toolsUi.foodCurHunger, toolsUi.foodCurSat].forEach((el) => { if (el) el.addEventListener('input', updateFoodCalc); });
    [toolsUi.beaconLevel].forEach((el) => { if (el) el.addEventListener('input', updateBeaconCalc); });
    if (toolsUi.beaconEdition) toolsUi.beaconEdition.addEventListener('change', updateBeaconCalc);
    if (toolsUi.conduitBlocks) toolsUi.conduitBlocks.addEventListener('input', updateConduitCalc);
    [toolsUi.durBase, toolsUi.durUnbreaking].forEach((el) => { if (el) el.addEventListener('input', updateDurCalc); });
    if (toolsUi.durType) toolsUi.durType.addEventListener('change', updateDurCalc);
    [toolsUi.portalX, toolsUi.portalZ].forEach((el) => { if (el) el.addEventListener('input', updatePortalCalc); });
    if (toolsUi.portalDir) toolsUi.portalDir.addEventListener('change', updatePortalCalc);
    [toolsUi.elytraUnbreaking, toolsUi.elytraAlt].forEach((el) => { if (el) el.addEventListener('input', updateElytraCalc); });
    if (toolsUi.elytraFirework) toolsUi.elytraFirework.addEventListener('change', updateElytraCalc);
    if (toolsUi.dayTicks) toolsUi.dayTicks.addEventListener('input', updateDayCalc);
    if (toolsUi.enchShelves) toolsUi.enchShelves.addEventListener('input', updateEnchCalc);
    [toolsUi.chunkX, toolsUi.chunkZ, toolsUi.chunkSeed].forEach((el) => { if (el) el.addEventListener('input', updateChunkCalc); });
    if (toolsUi.chunkEdition) toolsUi.chunkEdition.addEventListener('change', updateChunkCalc);
    [toolsUi.mobXp, toolsUi.mobFrom, toolsUi.mobTo].forEach((el) => { if (el) el.addEventListener('input', updateMobCalc); });
    [toolsUi.villBase, toolsUi.villDemand, toolsUi.villRep, toolsUi.villHero].forEach((el) => { if (el) el.addEventListener('input', updateVillPriceCalc); });
    if (toolsUi.villMult) toolsUi.villMult.addEventListener('change', updateVillPriceCalc);
    if (toolsUi.villEdition) toolsUi.villEdition.addEventListener('change', updateVillPriceCalc);
    [toolsUi.repTrades, toolsUi.repCures, toolsUi.repHits].forEach((el) => { if (el) el.addEventListener('input', updateRepCalc); });
    [toolsUi.spawnBlock, toolsUi.spawnSky].forEach((el) => { if (el) el.addEventListener('input', updateSpawnCalc); });
    if (toolsUi.spawnDim) toolsUi.spawnDim.addEventListener('change', updateSpawnCalc);
    if (toolsUi.spawnEdition) toolsUi.spawnEdition.addEventListener('change', updateSpawnCalc);
    [toolsUi.armorDamage, toolsUi.armorProt].forEach((el) => { if (el) el.addEventListener('input', updateArmorCalc); });
    if (toolsUi.armorType) toolsUi.armorType.addEventListener('change', updateArmorCalc);
    [toolsUi.raidOmen].forEach((el) => { if (el) el.addEventListener('input', updateRaidCalc); });
    if (toolsUi.raidDiff) toolsUi.raidDiff.addEventListener('change', updateRaidCalc);
    if (toolsUi.raidEdition) toolsUi.raidEdition.addEventListener('change', updateRaidCalc);
    if (toolsUi.villXp) toolsUi.villXp.addEventListener('input', updateVillXpCalc);
    [toolsUi.mineEff, toolsUi.mineHaste].forEach((el) => { if (el) el.addEventListener('input', updateMineCalc); });
    if (toolsUi.mineBlock) toolsUi.mineBlock.addEventListener('change', updateMineCalc);
    if (toolsUi.mineTool) toolsUi.mineTool.addEventListener('change', updateMineCalc);
    [toolsUi.xpConvLevel, toolsUi.xpConvXp].forEach((el) => { if (el) el.addEventListener('input', updateXpConvCalc); });
    if (toolsUi.foodTableSort) toolsUi.foodTableSort.addEventListener('change', updateFoodTable);
    if (toolsUi.foodTableSearch) toolsUi.foodTableSearch.addEventListener('input', updateFoodTable);
    if (toolsUi.potionTableForm) toolsUi.potionTableForm.addEventListener('change', updatePotionTable);
    if (toolsUi.potionTableSearch) toolsUi.potionTableSearch.addEventListener('input', updatePotionTable);
    if (toolsUi.serverCheck) toolsUi.serverCheck.addEventListener('click', checkServerStatus);
    if (toolsUi.serverRetry) toolsUi.serverRetry.addEventListener('click', checkServerStatus);
    if (toolsUi.serverAddr) toolsUi.serverAddr.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); checkServerStatus(); } });
    if (homeUi.myServersMainBtn) homeUi.myServersMainBtn.addEventListener('click', openMyServers);
    if (toolsUi.serverAddMine) toolsUi.serverAddMine.addEventListener('click', () => addMyServer(toolsUi.serverAddr && toolsUi.serverAddr.value));
    initMotdTool();
    initServerIconTool();
    initServerPropsTool();
    if (myServersUi.close) myServersUi.close.addEventListener('click', closeMyServers);
    if (myServersUi.overlay) myServersUi.overlay.addEventListener('click', (e) => { if (e.target === myServersUi.overlay) closeMyServers(); });
    if (myServersUi.add) myServersUi.add.addEventListener('click', () => addMyServer(myServersUi.addr && myServersUi.addr.value));
    if (myServersUi.addr) myServersUi.addr.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addMyServer(myServersUi.addr.value); } });
    if (myServersUi.refresh) myServersUi.refresh.addEventListener('click', checkAllMyServers);
    if (myServersUi.checkNow) myServersUi.checkNow.addEventListener('click', checkAllMyServers);
    if (myServersUi.notify) myServersUi.notify.addEventListener('click', requestMyServersNotify);
    if (myServersUi.autoMin) myServersUi.autoMin.addEventListener('change', startMyServersAuto);
    [ui.workshopCanvas, ui.workshopCanvas3d].forEach((canvas) => {
        canvas.addEventListener('pointerdown', workshopPointerDown);
        canvas.addEventListener('pointermove', workshopPointerMove);
        canvas.addEventListener('pointerup', stopWorkshopDrawing);
        canvas.addEventListener('pointercancel', stopWorkshopDrawing);
        canvas.addEventListener('lostpointercapture', stopWorkshopDrawing);
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 1 : -1;
            if (workshopView === '3d') {
                workshopZoom3d = Math.min(4, Math.max(0.5, Math.round((workshopZoom3d + delta * 0.25) * 100) / 100));
                applyWorkshop3dZoom();
            } else {
                workshopScaleStep(delta, true);
            }
        }, { passive: false });
    });
    ui.avatarOverlay.addEventListener('click', (e) => {
        if (e.target === ui.avatarOverlay) closeAvatar();
    });
    ui.changeBtn.addEventListener('click', changeNick);
    ui.copyBtn.addEventListener('click', copyNick);
    ui.shareBtn.addEventListener('click', shareProfile);
    ui.capeBtn.addEventListener('click', cycleGear);
    ui.animationBtn.addEventListener('click', toggleWalking);
    bindDuckTap();
    ui.forumBtn.addEventListener('click', openForum);
    ui.passportBtn.addEventListener('click', openPassport);
if (modsUi.btn) modsUi.btn.addEventListener('click', openMods);
if (modsUi.close) modsUi.close.addEventListener('click', closeMods);
if (document.getElementById('modsOpenPacks')) document.getElementById('modsOpenPacks').addEventListener('click', openModpacks);
if (mpUi.close) mpUi.close.addEventListener('click', closeModpacks);
if (mpUi.createBtn) mpUi.createBtn.addEventListener('click', mpCreatePack);
if (mpUi.backBtn) mpUi.backBtn.addEventListener('click', mpShowList);
if (mpUi.searchBtn) mpUi.searchBtn.addEventListener('click', mpSearchMods);
if (mpUi.searchQuery) mpUi.searchQuery.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); mpSearchMods(); } });
if (mpUi.exportBtn) mpUi.exportBtn.addEventListener('click', mpExport);
if (mpUi.copyBtn) mpUi.copyBtn.addEventListener('click', mpCopyList);
if (mpUi.deleteBtn) mpUi.deleteBtn.addEventListener('click', mpDeletePack);
mpLoad();
if (modsUi.searchBtn) modsUi.searchBtn.addEventListener('click', () => loadMods(true));
if (modsUi.query) modsUi.query.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadMods(true); } });
    [modsUi.category, modsUi.loader, modsUi.version, modsUi.sort].forEach(sel => sel && sel.addEventListener('change', () => {
        try { writeStorage('mc_mod_profile', JSON.stringify({ category: modsUi.category.value, loader: modsUi.loader.value, version: modsUi.version.value, sort: modsUi.sort.value })); } catch (e) {}
        loadMods(true);
    }));
setupModsFilters();
enhanceToolSelects();
if (modsUi.srcModrinth) modsUi.srcModrinth.addEventListener('click', () => modsSetSource('modrinth'));
if (modsUi.srcCurse) modsUi.srcCurse.addEventListener('click', () => modsSetSource('curse'));
if (modsUi.srcInside) modsUi.srcInside.addEventListener('click', () => modsSetSource('inside'));
if (modsUi.more) modsUi.more.addEventListener('click', () => loadMods(false));
if (modsUi.detailClose) modsUi.detailClose.addEventListener('click', closeModDetail);
if (modsUi.detailRetry) modsUi.detailRetry.addEventListener('click', () => modLoadFullDetail());
if (modsUi.detailTranslate) modsUi.detailTranslate.addEventListener('click', () => modTranslateDetail());
if (modsUi.detailOverlay) modsUi.detailOverlay.addEventListener('click', (e) => { if (e.target === modsUi.detailOverlay) closeModDetail(); });
if (modsUi.retry) modsUi.retry.addEventListener('click', () => loadMods(true));
if (modsUi.overlay) modsUi.overlay.addEventListener('click', (e) => { if (e.target === modsUi.overlay) closeMods(); });
if (bedrockUi.btn) bedrockUi.btn.addEventListener('click', openBedrock);
if (bedrockUi.close) bedrockUi.close.addEventListener('click', closeBedrock);
if (bedrockUi.searchBtn) bedrockUi.searchBtn.addEventListener('click', () => loadBedrock(true));
if (bedrockUi.query) bedrockUi.query.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadBedrock(true); } });
if (bedrockUi.sort) bedrockUi.sort.addEventListener('change', () => loadBedrock(true));
if (bedrockUi.more) bedrockUi.more.addEventListener('click', () => loadBedrock(false));
if (bedrockUi.retry) bedrockUi.retry.addEventListener('click', () => loadBedrock(true));
if (bedrockUi.overlay) bedrockUi.overlay.addEventListener('click', (e) => { if (e.target === bedrockUi.overlay) closeBedrock(); });
if (bedrockDetailUi.close) bedrockDetailUi.close.addEventListener('click', closeBedrockDetail);
if (bedrockDetailUi.translate) bedrockDetailUi.translate.addEventListener('click', bedrockTranslateDetail);
if (bedrockDetailUi.retry) bedrockDetailUi.retry.addEventListener('click', () => { if (BEDROCK_DETAIL.repo) loadBedrockReadme(BEDROCK_DETAIL.repo); });
if (bedrockDetailUi.overlay) bedrockDetailUi.overlay.addEventListener('click', (e) => { if (e.target === bedrockDetailUi.overlay) closeBedrockDetail(); });

    ui.passportClose.addEventListener('click', closePassport);
    ui.passportCopyUuid.addEventListener('click', copyPassportUuid);
    ui.passportCapeBtn.addEventListener('click', usePassportCape);
    ui.passportShare.addEventListener('click', sharePassportImage);
    ui.passportOverlay.addEventListener('click', (e) => {
        if (e.target === ui.passportOverlay) closePassport();
    });
    ui.whatsNewClose.addEventListener('click', closeWhatsNew);
    ui.whatsNewOk.addEventListener('click', closeWhatsNew);
    ui.whatsNewOverlay.addEventListener('click', (e) => {
        if (e.target === ui.whatsNewOverlay) closeWhatsNew();
    });
    ui.versionBtn.addEventListener('click', openWhatsNew);
    window.addEventListener('popstate', () => closeTopSheet(true));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeTopSheet();
    });

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            resizeViewer();
            resizeAvatarViewer();
            resizeStudioViewer();
            resizeWorkshopViewer();
        }, 120);
    });
    document.addEventListener('visibilitychange', syncRenderState);

    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(() => resizeViewer()).observe(ui.viewerContainer);
    }

    window.addEventListener('error', (e) => {
        console.error('[Minecraft Hub] JS Error:', e.error || e.message);
    });
}

const bootSplash = document.getElementById('bootSplash');
const bootText = document.getElementById('bootText');
const bootBarFill = document.getElementById('bootBarFill');
const bootSteps = [
    'Загружаем приложение…',
    'Подготавливаем интерфейс…',
    'Загружаем 3D-модель…',
    'Подгружаем текстуры скина…',
    'Почти готово…'
];
let bootStepTimer = 0;
function bootSetStep(step) {
    const i = Math.max(0, Math.min(step, bootSteps.length - 1));
    if (bootText) bootText.textContent = bootSteps[i];
    if (bootBarFill) bootBarFill.style.width = ((i + 1) / bootSteps.length * 100) + '%';
}
function hideBootSplash(step) {
    if (step != null) bootSetStep(step);
    const splash = document.getElementById('bootSplash');
    if (!splash || splash.classList.contains('boot-done')) return;
    clearInterval(bootStepTimer);
    splash.classList.add('boot-done');
    setTimeout(() => { splash.remove(); }, 600);
}
function startBootSplash() {
    if (!bootSplash) return;
    let step = 0;
    bootSetStep(0);
    bootStepTimer = setInterval(() => {
        step = Math.min(step + 1, bootSteps.length - 2);
        bootSetStep(step);
    }, 1800);
}

function enhanceToolCopy() {
    document.querySelectorAll('.tool-out').forEach((out) => {
        if (out.dataset.copyReady) return;
        out.dataset.copyReady = '1';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-copy-btn';
        btn.textContent = 'Копировать';
        btn.addEventListener('click', async () => {
            const text = (out.textContent || '').trim();
            if (!text) return;
            const ok = await copyText(text);
            notify(ok ? 'Скопировано' : 'Не удалось скопировать');
            haptic();
        });
        out.insertAdjacentElement('afterend', btn);
    });
}

function favLoad() {
    try { const raw = readStorage(FAV_KEY); const arr = raw ? JSON.parse(raw) : []; return Array.isArray(arr) ? arr : []; } catch (e) { return []; }
}
function favSave(list) {
    try { writeStorage(FAV_KEY, JSON.stringify(list.slice(0, 100))); } catch (e) {  }
}
function favKey(type, id) { return type + ':' + String(id); }
function favFind(type, id) {
    const list = favLoad();
    for (let i = 0; i < list.length; i++) { if (list[i].type === type && String(list[i].id) === String(id)) return i; }
    return -1;
}
function favIs(type, id) { return favFind(type, id) !== -1; }
function favToggle(obj) {
    const list = favLoad();
    const idx = favFind(obj.type, obj.id);
    if (idx !== -1) { list.splice(idx, 1); favSave(list); return false; }
    list.unshift(obj);
    favSave(list);
    return true;
}
function favRemove(type, id) {
    const list = favLoad().filter((x) => !(x.type === type && String(x.id) === String(id)));
    favSave(list);
}
function favUpdateCount() {
    const n = favLoad().length;
    if (ui.favCount) { ui.favCount.textContent = n; ui.favCount.hidden = n === 0; }
    if (ui.favBtn) { ui.favBtn.classList.toggle('has-fav', n > 0); }
}

function shareItem(type, id, title, url) {
    const shareUrl = 'https://pivo228519.github.io/Minecraft-Hub-For-personal-use-/?' + type + '=' + encodeURIComponent(String(id));
    if (navigator.share) {
        navigator.share({ title: title, text: title + ' — Minecraft Hub', url: shareUrl }).catch(() => copyShare(shareUrl));
    } else {
        copyShare(shareUrl);
    }
}
function copyShare(shareUrl) {
    try { navigator.clipboard.writeText(shareUrl); } catch (e) { try { window.prompt('Скопировать ссылку', shareUrl); } catch (e2) {  } }
    toast('Ссылка скопирована');
}
function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    setTimeout(() => { t.hidden = true; }, 2000);
}

function favStarBtn(type, id, payload) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fav-star' + (favIs(type, id) ? ' is-fav' : '');
    btn.innerHTML = icon('star');
    btn.setAttribute('aria-label', favIs(type, id) ? 'Убрать из избранного' : 'Добавить в избранное');
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nowFav = favToggle(payload);
        btn.classList.toggle('is-fav', nowFav);
        btn.setAttribute('aria-label', nowFav ? 'Убрать из избранного' : 'Добавить в избранное');
        favUpdateCount();
        if (ui.favOverlay && !ui.favOverlay.hidden) renderFavSheet();
        haptic();
    });
    return btn;
}

function openFavOverlay() {
    if (!ui.favOverlay) return;
    favTrigger = document.activeElement;
    ui.favOverlay.hidden = false;
    pushSheet('fav');
    document.body.classList.add('sheet-open');
    updateBackButton();
    if (ui.favClose) ui.favClose.focus();
    renderFavSheet();
    haptic();
}
function closeFavOverlay() {
    if (!ui.favOverlay) return;
    ui.favOverlay.hidden = true;
    syncSheetOpen();
    updateBackButton();
    dropSheet();
    haptic();
    try { if (favTrigger && favTrigger.focus) favTrigger.focus(); } catch (e) {}
}

let favTrigger = null;
let favTypeFilter = 'skin';

function renderFavSheet() {
    if (!ui.favGrid) return;
    ui.favGrid.textContent = '';
    const list = favLoad().filter((x) => x.type === favTypeFilter);
    if (list.length === 0) {
        if (ui.favEmpty) ui.favEmpty.hidden = false;
        return;
    }
    if (ui.favEmpty) ui.favEmpty.hidden = true;
    list.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'mod-card fav-card mod-card-tap';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', item.title || 'Избранное');

        const head = document.createElement('div'); head.className = 'mod-card-head';
        if (item.thumb) {
            const img = document.createElement('img'); img.className = 'mod-icon'; img.src = item.thumb; img.alt = ''; img.loading = 'lazy';
            img.addEventListener('error', () => img.remove());
            head.append(img);
        }
        const titles = document.createElement('div'); titles.className = 'mod-titles';
        const t = document.createElement('div'); t.className = 'mod-title'; t.textContent = item.title || 'Избранное';
        const a = document.createElement('div'); a.className = 'mod-author'; a.textContent = item.meta || '';
        titles.append(t, a); head.append(titles);

        const actions = document.createElement('div'); actions.className = 'mod-actions';
        const del = document.createElement('button');
        del.type = 'button'; del.className = 'small-btn mod-dl';
        del.innerHTML = icon('close') + 'Удалить';
        del.addEventListener('click', (e) => {
            e.stopPropagation();
            favRemove(item.type, item.id);
            favUpdateCount();
            renderFavSheet();
            haptic();
        });
        actions.append(del);

        // open action
        const openBtn = document.createElement('button');
        openBtn.type = 'button'; openBtn.className = 'small-btn mod-page';
        openBtn.innerHTML = 'Открыть ' + icon('external');
        openBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openFavItem(item);
        });
        actions.append(openBtn);

        card.append(head, actions);
        card.addEventListener('click', () => openFavItem(item));
        card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFavItem(item); } });
        ui.favGrid.appendChild(card);
    });
}

function openFavItem(item) {
    if (!item) return;
    if (item.type === 'skin') {
        openStudio({ url: (item.data && item.data.png) || '', label: item.title || 'Скин' });
    } else if (item.type === 'mod') {
        if (item.data) openModDetail(item.data, null);
    } else if (item.type === 'addon') {
        if (item.data) openBedrockDetail(item.data, null);
    }
}


function handleShareParams() {
    try {
        const params = new URLSearchParams(location.search);
        const skin = params.get('skin');
        const mod = params.get('mod');
        const addon = params.get('addon');
        if (skin) {
            setTimeout(() => { ui.nickInput.value = skin; showProfile(skin); }, 500);
        }
        if (mod) {
            setTimeout(() => { openMods(); setTimeout(() => openModBySlug(mod), 800); }, 500);
        }
        if (addon) {
            setTimeout(() => { openBedrock(); setTimeout(() => openBedrockByRepo(addon), 800); }, 500);
        }
    } catch (e) {}
}
function openModBySlug(slug) {
    fetch('https://api.modrinth.com/v2/project/' + encodeURIComponent(slug), { headers: { 'User-Agent': 'MinecraftHub/' + APP_VERSION } })
        .then(r => r.ok ? r.json() : null)
        .then(h => { if (h) openModDetail(h, null); })
        .catch(() => {});
}
function openBedrockByRepo(fullName) {
    fetch('https://api.github.com/repos/' + fullName)
        .then(r => r.ok ? r.json() : null)
        .then(repo => { if (repo && repo.full_name) openBedrockDetail(repo, null); })
        .catch(() => {});
}

function init() {
    startBootSplash();
    cacheElements();
    initTelegram();
    initTheme();
    setLanguageCookie(currentLanguage());
    setTimeout(function(){ setLanguageCookie(currentLanguage()); }, 1000);
    setTimeout(function(){ setLanguageCookie(currentLanguage()); }, 3000);
    updateGearLabel();
    bindEvents();
    enhanceToolCopy();
    document.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button') : null;
        if (btn) haptic('light');
        const backdrop = e.target && e.target.classList && e.target.classList.contains('sheet-backdrop') ? e.target : null;
        if (backdrop) haptic('light');
    }, true);
    initGalleryMore();
    renderHistory();
    ui.versionBtn.textContent = 'v' + APP_VERSION;
    ui.versionBtn.setAttribute('aria-label', 'Что нового в версии ' + APP_VERSION);
    if (ui.whatsNewVersion) ui.whatsNewVersion.textContent = 'Версия ' + APP_VERSION;

    const linkNick = readLinkNick();
    if (linkNick) {
        ui.nickInput.value = linkNick;
        addToHistory(linkNick);
        showProfile(linkNick);
    } else {
        checkProfile();
    }

    handleShareParams();
    restoreCloud(linkNick);
    createSnow();
    startEasterEgg();
    maybeShowWhatsNew();
    setTimeout(() => prefetchGalleryPage('popular', 1), 1500);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

})();
