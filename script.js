
(() => {
'use strict';

// 3D-библиотека лежит в отдельном файле и грузится только когда нужна.
const SKIN_CDNS = [
    'skinview3d.js?v=' + ((document.querySelector('meta[name="app-version"]') || {}).content || '9.25'),
    'https://cdn.jsdelivr.net/npm/skinview3d@3.2.0/bundles/skinview3d.bundle.js',
    'https://unpkg.com/skinview3d@3.2.0/bundles/skinview3d.bundle.js'
];
const DEFAULT_SKIN = 'https://mc-heads.net/skin/Steve';
const FORUM_URL = 'https://minecraft-inside.ru/forum/';
const skinUrl = (nick) => 'https://mc-heads.net/skin/' + encodeURIComponent(nick);

const THEMES = ['standard', 'dark'];
const THEME_NAMES = { standard: 'стандартная', dark: 'тёмная' };
const THEME_KEY = 'mc_theme';
const BLUR_KEY = 'mc_blur';
const NICK_KEY = 'mc_nickname';
const HISTORY_KEY = 'mc_history';
const HISTORY_MAX = 6;
const GEAR_ORDER = ['none', 'cape', 'elytra'];
const GEAR_LABELS = {
    none: icon('cape') + 'Надеть плащ',
    cape: icon('wings') + 'Сменить на элитры',
    elytra: icon('ban') + 'Снять плащ'
};

const APP_VERSION = window.__appVersion || (document.querySelector('meta[name="app-version"]') || {}).content || '8.0';
const SEEN_KEY = 'mc_seen_version';
const CLOUD_KEYS = [NICK_KEY, HISTORY_KEY, THEME_KEY, BLUR_KEY];
const SKIN_CACHE_KEY = 'mc_skin_cache';
const PASSPORT_CACHE_KEY = 'mc_passport_cache';
const PASSPORT_CACHE_MAX = 10;
const CHANGELOG = [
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

const modsUi = {
    btn: $('modsBtn'), overlay: $('modsOverlay'), close: $('modsClose'),
    query: $('modsQuery'), searchBtn: $('modsSearchBtn'),
    category: $('modsCategory'), loader: $('modsLoader'), version: $('modsVersion'), sort: $('modsSort'),
    srcModrinth: $('modsSrcModrinth'), srcCurse: $('modsSrcCurse'), srcInside: $('modsSrcInside'),
    list: $('modsList'), more: $('modsMore'), status: $('modsStatus'),
    error: $('modsError'), errorTitle: $('modsErrorTitle'), errorText: $('modsErrorText'), retry: $('modsRetry'),
    detailOverlay: $('modDetailOverlay'), detailClose: $('modDetailClose'), detailRetry: $('modDetailRetry'),
    detailTitle: $('modDetailTitle'), detailAuthor: $('modDetailAuthor'), detailIcon: $('modDetailIcon'),
    detailStatus: $('modDetailStatus'), detailShort: $('modDetailShort'), detailDownload: $('modDetailDownload'),
    detailPage: $('modDetailPage'), detailMeta: $('modDetailMeta'), detailTags: $('modDetailTags'),
    detailBody: $('modDetailBody'), detailTranslate: $('modDetailTranslate'),
    detailError: $('modDetailError'), detailErrorTitle: $('modDetailErrorTitle'), detailErrorText: $('modDetailErrorText')
};
const MOD_DETAIL = { hit: null, full: null, translated: null, showRu: false, trigger: null };
const MODS = { source: 'modrinth', query: '', offset: 0, total: 0, loading: false, fetched: false, seen: new Set() };
let modsTrigger = null;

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
    body: $('bedrockDetailBody'), download: $('bedrockDetailDownload'), page: $('bedrockDetailPage'),
    translate: $('bedrockDetailTranslate'), error: $('bedrockDetailError')
};
const BEDROCK_DETAIL = { repo: null, trigger: null, text: '', translated: '', showRu: false };
const GITHUB_API = 'https://api.github.com';
const BEDROCK_PAGE = 10;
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
    { full_name: 'ForestOfLight/Construct', name: 'Construct', description: 'A Minecraft Bedrock addon to ease the survival building process.', stargazers_count: 49, pushed_at: '2026-12-11T18:52:26Z', html_url: 'https://github.com/ForestOfLight/Construct', topics: ['mcpack', 'minecraft', 'minecraft-bedrock'], owner: { login: 'ForestOfLight', avatar_url: 'https://avatars.githubusercontent.com/u/77603428?v=4' } }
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

function notify(message) {
    if (!ui.toast) return;
    ui.toast.textContent = message;
    ui.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 2500);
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
    const p = tg.themeParams;
    const root = document.documentElement.style;
    if (p.bg_color) root.setProperty('--bg', p.bg_color);
    if (p.text_color) root.setProperty('--text', p.text_color);
    if (p.button_color) root.setProperty('--primary', p.button_color);
    if (p.secondary_bg_color) {
        root.setProperty('--glass', toRgba(p.secondary_bg_color, 0.72));
        root.setProperty('--input', toRgba(p.secondary_bg_color, 0.9));
    }
    if (p.hint_color) root.setProperty('--border', toRgba(p.hint_color, 0.3));
    document.body.dataset.tgScheme = 'dark';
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
    let color = theme === 'dark' ? '#020409' : '#0f0c29';
    if (theme !== 'dark' && tg.themeParams && tg.themeParams.bg_color) color = tg.themeParams.bg_color;
    try { if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor(color); } catch (e) {  }
    try { if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor(color); } catch (e) {  }
}

function applyTheme(theme) {
    if (theme === 'light') theme = 'standard';
    themeIndex = Math.max(0, THEMES.indexOf(theme));
    if (theme === 'standard') {
        document.body.removeAttribute('data-theme');
        applyTelegramTheme();
    } else {
        clearTelegramTheme();
        document.body.dataset.theme = theme;
    }
    writeStorage(THEME_KEY, theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#020409' : '#0f0c29';
    syncTelegramChrome(theme);
}

function applyBlur(on) {
    document.body.classList.toggle('no-blur', !on);
    if (ui.blurBtn) ui.blurBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
    writeStorage(BLUR_KEY, on ? 'on' : 'off');
}

function blurIsOnByDefault() {
    const cores = navigator.hardwareConcurrency || 8;
    const memory = navigator.deviceMemory || 8;
    return !(cores <= 4 || memory <= 4);
}

function initTheme() {
    const saved = readStorage(THEME_KEY);
    applyTheme(THEMES.includes(saved) ? saved : 'standard');
    const savedBlur = readStorage(BLUR_KEY);
    applyBlur(savedBlur ? savedBlur !== 'off' : blurIsOnByDefault());
    if (ui.blurBtn) {
        ui.blurBtn.addEventListener('click', () => {
            const off = document.body.classList.contains('no-blur');
            applyBlur(off);
            notify(off ? ' Размытие включено' : ' Размытие выключено: интерфейс без размытия');
            haptic();
        });
    }
    ui.themeBtn.addEventListener('click', () => {
        themeIndex = (themeIndex + 1) % THEMES.length;
        const next = THEMES[themeIndex];
        applyTheme(next);
        notify('Тема: ' + THEME_NAMES[next]);
        haptic();
    });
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
        if (!document.body.dataset.theme) syncTelegramChrome('standard');
    });
    syncTelegramChrome(document.body.dataset.theme === 'dark' ? 'dark' : 'standard');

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
            (bedrockUi.overlay && !bedrockUi.overlay.hidden);
        if (open) tg.BackButton.show();
        else tg.BackButton.hide();
    } catch (e) {  }
}

function openSheetKind() {
    if (bedrockDetailUi.overlay && !bedrockDetailUi.overlay.hidden) return 'bedrockdetail';
    if (modsUi.detailOverlay && !modsUi.detailOverlay.hidden) return 'moddetail';
    if (bedrockUi.overlay && !bedrockUi.overlay.hidden) return 'bedrock';
    if (modsUi.overlay && !modsUi.overlay.hidden) return 'mods';
    if (ui.workshopOverlay && !ui.workshopOverlay.hidden) return 'workshop';
    if (ui.studioOverlay && !ui.studioOverlay.hidden) return 'studio';
    if (ui.galleryOverlay && !ui.galleryOverlay.hidden) return 'gallery';
    if (ui.whatsNewOverlay && !ui.whatsNewOverlay.hidden) return 'whatsnew';
    if (ui.avatarOverlay && !ui.avatarOverlay.hidden) return 'avatar';
    if (ui.passportOverlay && !ui.passportOverlay.hidden) return 'passport';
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
    const kind = openSheetKind();
    if (!kind) return false;
    if (fromPop) closingFromPop = true;
    try {
        if (kind === 'workshop') closeWorkshop();
        else if (kind === 'studio') closeStudio();
        else if (kind === 'gallery') closeGallery();
        else if (kind === 'whatsnew') closeWhatsNew();
        else if (kind === 'avatar') closeAvatar();
        else if (kind === 'passport') closePassport();
        else if (kind === 'mods') closeMods();
        else if (kind === 'moddetail') closeModDetail();
        else if (kind === 'bedrockdetail') closeBedrockDetail();
        else if (kind === 'bedrock') closeBedrock();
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
        const ctx = canvas.getContext('2d');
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
    const ctx = canvas.getContext('2d');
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
    const listH = modsFilterHeight(filter);
    const sheet = filter.pick.closest('.passport-sheet');
    let up = false;
    if (sheet) {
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
    actions.append(dl, page);
    card.append(head, d, tags, meta, actions);
    return card;
}
function saveDownload(url, fileName) {
    if (inTelegram && tg && typeof tg.downloadFile === 'function') {
        notify('Файл скачивается');
        haptic('medium');
        tg.downloadFile({ url: url, file_name: fileName }, (ok) => {
            if (ok) notify('Файл сохранён в загрузках Telegram');
            else notify('Скачивание отменено');
        });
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
    const words = typed ? typed + ' bedrock' : 'minecraft bedrock addon';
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
    actions.append(dl, page);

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
    const ctx = canvas.getContext('2d');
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
        const ctx = canvas.getContext('2d');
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
    const ctx = canvas.getContext('2d');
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
            const ctx = canvas.getContext('2d');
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
    const ctx = canvas.getContext('2d');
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
let workshopColor = '#00e5ff';
let workshopUndoStack = [];
let workshopRedoStack = [];
let workshopDrawing = false;
let workshopZoom3d = 1;
let workshopGridTemplate = null;
let workshopPanY = 0;
let workshopPinch = null;
let workshopGesture = null;
const workshopPointers = new Map();

function anySheetOpen() {
    return [ui.passportOverlay, ui.avatarOverlay, ui.whatsNewOverlay, ui.galleryOverlay, ui.studioOverlay, ui.workshopOverlay, modsUi.overlay, modsUi.detailOverlay, bedrockUi.overlay]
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
const GALLERY_SMART_DICT = {
    'учитель':'teacher','учительница':'teacher','преподаватель':'teacher','школа':'school',
    'накачанный':'muscular','накачанного':'muscular','накаченная':'muscular','мужик':'man','мужчина':'man','человек':'man','парень':'boy guy',
    'сильный':'strong','сильного':'strong',' moc':'','силач':'strong muscle','качок':'muscular','бодибилдер':'muscular bodybuilder','атлет':'athlete muscular',
    'врач':'doctor','доктор':'doctor','медсестра':'nurse doctor','полицейский':'police officer','коп':'police','пожарный':'firefighter','солдат':'soldier','военный':'soldier military',
    'пират':'pirate','пиратка':'pirate','рыцарь':'knight','воин':'warrior','викинг':'viking warrior','ниндзя':'ninja','самурай':'samurai','ковбой':'cowboy','гангстер':'gangster mafia','мафиозник':'mafia gangster',
    'повар':'chef cook','пова show':'chef','поварница':'chef cook','пекарь':'baker chef','официант':'waiter',
    'строитель':'builder construction','фермер':'farmer','охотник':'hunter','учёный':'scientist','ученый':'scientist','профессор':'professor scientist','инженер':'engineer','пилот':'pilot','моряк':'sailor','капитан':'captain','космонавт':'astronaut','астронавт':'astronaut',
    'девушка':'girl','девочка':'girl','женщина':'woman girl','дама':'lady woman','принцесса':'princess','королева':'queen princess','ведьма':'witch','колдунья':'witch wizard','волшебница':'witch wizard girl',
    'аниме':'anime','манга':'anime manga','когтей':'','кот':'cat','кошка':'cat girl','собака':'dog','волк':'wolf','дракон':'dragon','змей':'dragon snake','монстр':'monster','зомби':'zombie','скелет':'skeleton','призрак':'ghost phantom','демон':'demon','ангел':'angel','бог':'god','дьявол':'demon devil',
    'красивый':'handsome beautiful','красивая':'beautiful pretty','милый':'cute','милая':'cute pretty','страшный':'scary horror','злой':'evil dark','добрый':'good kind','крутой':'cool awesome','темный':'dark','тёмный':'dark','светлый':'light white','белый':'white','чёрный':'black','черный':'black','красный':'red','синий':'blue','зелёный':'green','зеленый':'green','розовый':'pink','фиолетовый':'purple','золотой':'golden gold','серебряный':'silver',
    'стимпанк':'steampunk','киберпанк':'cyberpunk','неон':'neon cyberpunk','космос':'space cosmic galaxy','космический':'space cosmic','средневековый':'medieval','рыцарский':'knight medieval','деревенский':'village farmer','городской':'city urban','пижама':'pajamas','костюм':'suit costume','смокинг':'suit tuxedo','платье':'dress','майка':'t-shirt tank top','рубашка':'shirt','куртка':'jacket coat','шапка':'hat cap','корона':'crown','маска':'mask','очки':'glasses sunglasses','борода':'beard','усатый':'mustache beard','лысый':'bald','длинные волосы':'long hair','блондин':'blonde','блондинка':'blonde blonde hair','брюнет':'dark hair brunette','брюнетка':'dark hair brunette','рыжий':'red hair ginger','рыжая':'red hair ginger',
    'скин':'skin','катание':'','скины':'skins','хочу':'','найди':'','покажи':'','дай':'','мне':'','нужен':'','нужна':'','нужно':'','такой':'',
    'superhero':'superhero','супергерой':'superhero','герой':'hero','злодей':'villain evil hero','шпион':'spy agent secret','агент':'agent spy','вор':'thief robber','преступник':'criminal thief villain','бандит':'bandit criminal robber',
    'зомби-апокалипсис':'zombie apocalypse','апокалипсис':'apocalypse','выживальщик':'survivor apocalypse',
    'хакер':'hacker','программист':'programmer hacker coder','геймер':'gamer','ютубер':'youtuber gamer','стример':'streamer gamer',
    'футболист':'football soccer player','спортсмен':'sportsman athlete football','боксёр':'boxer fighter','боксер':'boxer fighter','борец':'wrestler fighter',
    'маг':'wizard mage magic','волшебник':'wizard magic','колдун':'wizard warlock','шаман':'shaman wizard','друид':'druid nature wizard',
    'эльф':'elf','гном':'dwarf gnome','орк':'orc','тролль':'troll orc','гоблин':'goblin','фея':'fairy angel','русалка':'mermaid','вампир':'vampire','оборотень':'werewolf','ведьмак':'witcher monster hunter','охотник на монстров':'monster hunter',
    'пришелец':'alien','инопланетянин':'alien','робот':'robot cyborg','андроид':'android robot','киборг':'cyborg robot android',
    'животное':'animal','птица':'bird','медведь':'bear','тигр':'tiger','лев':'lion',' панда':'panda','лиса':'fox','заяц':'rabbit bunny','кролик':'rabbit bunny','лягушка':'frog','черепаха':'turtle','акула':'shark','динозавр':'dinosaur dino',
    'бизнесмен':'businessman suit','директор':'boss director businessman','менеджер':'manager businessman','юрист':'lawyer suit','судья':'judge lawyer','банкир':'banker businessman suit',
    'монах':'monk priest','священник':'priest monk','пастор':'pastor priest','рыцарь-крестоносец':'crusader knight templar',
    'индеец':'native american indian tribe','африканский':'african tribal','племя':'tribe tribal warrior','вуду':'voodoo tribal','шаман племени':'tribal shaman warrior',
    'гейша':'geisha kimono japanese','кимоно':'kimono japanese','япония':'japanese japan ninja samurai','китай':'chinese china kung fu','ниндзя настоящий':'ninja warrior',
    'стэн':'steve','стив':'steve','алекс':'alex','alex':'alex','крипер':'creeper','эндермен':'enderman','зомби из майнкрафта':'zombie creeper minecraft','скелет из майнкрафта':'skeleton minecraft',
    'майнкрафт':'minecraft','minecraft':'minecraft','roblox':'roblox','fortnite':'fortnite','among us':'among us crewmate','агис':''
};
Object.assign(GALLERY_SMART_DICT, {"бабушка": "grandmother grandma old woman", "бабуля": "grandmother grandma", "дедушка": "grandfather grandpa old man", "дед": "grandfather old man", "старик": "old man elderly", "старушка": "old woman grandmother", "старый мужчина": "old elderly man", "старая женщина": "old elderly woman", "пожилой мужчина": "elderly old man", "пожилая женщина": "elderly old woman", "молодой парень": "young man boy", "молодая девушка": "young woman girl", "юноша": "young man boy", "девушка молодая": "young girl", "маленький мальчик": "small little boy", "маленькая девочка": "small little girl", "мини человечек": "mini small man", "огромный мужик": "huge giant big man", "гигант настоящий": "giant huge man", "большой мужик": "big large man", "толстый мужик": "fat chubby man", "толстый парень": "fat chubby boy", "полный мужчина": "chubby fat man", "полная женщина": "chubby fat woman", "худой парень": "thin skinny slim boy", "худой мужик": "thin skinny man", "стройный парень": "slim thin boy", "стройная девушка": "slim thin girl woman", "худая девушка": "thin skinny woman girl", "низкий мужик": "short small man", "высокий мужик": "tall man", "высокий парень": "tall boy man", "высокая девушка": "tall woman girl", "красавица": "beautiful beauty woman", "красавец": "handsome beautiful man", "симпатичный парень": "handsome cute nice looking", "симпатичная девушка": "pretty cute beautiful girl", "страшный мужик": "scary man monster", "страшная девушка": "scary horror woman", "жуткий мужик": "creepy scary horror man", "милый парень": "cute handsome boy", "милый мальчик": "cute boy little", "милая девочка": "cute pretty girl little", "лысый парень": "bald boy man", "лысая девушка": "bald woman girl", "бородатый мужик": "bearded man beard", "бородатый парень": "bearded boy man", "мужчина с бородой": "man with beard bearded", "парень с бородой": "boy with beard bearded", "мужчина без бороды": "man clean shaven no", "с усами мужик": "mustache man", "мужчина с усами": "man mustache", "борода и усы": "beard and mustache man", "блондинка с длинными волосами": "blonde long hair woman", "блондин с длинными волосами": "blonde long hair man", "девушка с короткими волосами": "girl short hair", "парень с короткой стрижкой": "boy short haircut", "мужчина с короткой стрижкой": "man short haircut", "с короткой стрижкой": "short hair haircut", "с длинными волосами": "long hair", "длинные темные волосы": "long dark hair", "длинные светлые волосы": "long blonde light hair", "светлые волосы": "light blonde hair", "темные волосы": "dark hair", "черные волосы": "black hair", "кудрявый парень": "curly hair boy", "кудрявая девушка": "curly hair girl woman", "кучерявый парень": "curly hair boy", "прямые волосы": "straight hair", "волосы в хвостик": "ponytail hair", "девушка с хвостиком": "girl ponytail hair", "два хвостика": "twin tails ponytail anime", "косички девушка": "girl braids pigtails hair", "волосы косой": "braid hair", "волосы пучком": "bun hair bun hairstyle", "прическа": "hairstyle hair", "стрижка": "haircut hairstyle", "ирокез парень": "mohawk punk hair boy", "ирокез девушка": "mohawk punk hair girl", "голубые глаза": "blue eyes", "зеленые глаза": "green eyes", "карие глаза": "brown eyes", "серые глаза": "gray eyes", "разные глаза": "heterochromia eyes different", "один глаз": "one eye cyclops pirate", "шрам на лице": "face scar scarred", "шрам": "scar scarred face", "родинка": "mole beauty mark", "веснушки": "freckles freckled face", "тату на лице": "face tattoo tattooed", "татуировка": "tattoo tattooed body", "татуированный мужик": "tattooed man tattoo body", "татуированная девушка": "tattooed woman girl tattoos", "пирсинг": "piercing pierced ear nose", "серьги серьга": "earrings earring pierced", "кольцо в носу": "nose ring piercing nostril", "круглые очки": "round glasses nerd", "солнцезащитные очки": "sunglasses dark glasses cool", "черные очки": "black sunglasses shades dark", "клоун настоящий": "clown circus makeup red", "шут настоящий": "jester medieval clown hat", "арлекин": "harlequin jester diamond clown", "мим": "mime artist clown black", "жонглер": "juggler circus performer balls", "акробат": "acrobat circus performer gymnast", "гимнаст мужчина": "male gymnast athlete circus", "гимнастка": "gymnast girl leotard athlete", "танцор мужчина": "male dancer ballet performer", "танцовщица": "dancer woman ballet performer", "балерина": "ballerina ballet dancer tutu", "музыкант настоящий": "musician playing instrument", "гитарист настоящий": "guitarist guitar musician rock", "мужчина с гитарой": "man with guitar guitarist", "девушка с гитарой": "girl with guitar guitarist", "пианист настоящий": "pianist piano musician grand", "скрипач настоящий": "violinist violin musician bow", "скрипачка": "violinist woman violin musician", "певец настоящий": "singer microphone vocalist performer", "певица настоящая": "singer woman microphone vocalist", "рэпер настоящий": "rapper hip hop microphone", "диджей настоящий": "dj headphones turntable music", "рокер настоящий": "rocker leather guitar rock", "металлист настоящий": "metalhead rocker black leather", "художник настоящий": "artist painter beret palette", "живописец": "painter artist canvas brush", "скульптор настоящий": "sculptor chisel stone statue", "фотограф настоящий": "photographer camera lens studio", "писатель настоящий": "writer author typewriter books", "поэт": "poet writer verse rhyme", "актер настоящий": "actor theatre stage costume", "актриса настоящая": "actress theatre stage woman", "модель настоящая": "fashion model runway magazine", "манекенщица": "fashion model woman runway", "дизайнер настоящий": "designer fashion sketch studio", "архитектор настоящий": "architect blueprint building helmet", "учитель начальных классов": "elementary school teacher kids", "учительница начальных классов": "elementary school teacher woman", "воспитатель детского сада": "kindergarten teacher educator man", "воспитательница детского сада": "kindergarten teacher woman kids", "няня": "nanny babysitter woman children", "гувернантка": "governess nanny tutor woman", "наставник": "mentor teacher tutor guide", "тренер настоящий": "coach trainer whistle tracksuit", "инструктор": "instructor coach trainer teacher", "спортивный судья": "sports referee judge whistle", "судья": "judge court robe gavel", "врач хирург": "surgeon doctor surgery scalpel", "хирург": "surgeon doctor operating mask", "терапевт": "therapist doctor physician clinic", "стоматолог": "dentist doctor teeth drill", "дантист": "dentist teeth dental clinic", "офтальмолог": "eye doctor ophthalmologist glasses", "ветеринар": "veterinarian animal doctor clinic", "фармацевт": "pharmacist apothecary pills shop", "аптекарь": "pharmacist apothecary old shop", "медбрат": "male nurse medic hospital", "фельдшер": "medic paramedic nurse ambulance", "санитар": "orderly medic hospital stretcher", "психиатр": "psychiatrist doctor mind couch", "психолог": "psychologist therapist couch talk", "логопед": "speech therapist teacher children", "полицейская женщина": "policewoman police officer woman", "полицейская": "policewoman woman police uniform", "гаишник": "traffic police officer road", "инспектор полиции": "police inspector officer badge", "детектив настоящий": "detective investigator coat hat", "сыщик": "detective investigator private eye", "следователь": "investigator detective police case", "охранник настоящий": "security guard uniform cap", "ночной сторож": "night watchman security guard", "телохранитель настоящий": "bodyguard suit sunglasses earpiece", "тюремный охранник": "prison guard warden officer", "пожарный": "firefighter fireman helmet axe", "спасатель": "rescuer lifeguard savior emergency", "спасатель на пляже": "lifeguard beach rescuer whistle", "спасатель мчс": "emergency rescuer firefighter orange", "водолаз": "diver scuba diver underwater", "дайвер настоящий": "scuba diver tank fins", "подводник": "submarine sailor navy diver", "солдат срочник": "conscript soldier army boy", "спецназовец": "special forces soldier swat", "десантник": "paratrooper airborne soldier beret", "морпех": "marine soldier navy corps", "моряк военный": "navy sailor military uniform", "офицер настоящий": "officer military uniform medals", "генерал настоящий": "general military uniform medals", "майор": "major officer military uniform", "капрал": "corporal soldier officer stripes", "сержант": "sergeant soldier officer army", "адмирал": "admiral navy general uniform", "командир настоящий": "commander leader officer map", "боец специальный": "special soldier fighter fighter", "штурмовик": "assault soldier stormtrooper rifle", "снайпер настоящий": "sniper soldier camouflage scope", "пулеметчик": "machine gunner soldier m240", "минометчик": "mortar soldier gunner tube", "сапер": "sapper engineer soldier bomb", "минер": "sapper miner soldier explosives", "пилот истребителя": "fighter pilot jet helmet", "летчик настоящий": "pilot aviator cap goggles", "стюардесса": "flight attendant stewardess woman", "стюард мужчина": "male flight attendant steward", "бортпроводник": "flight attendant steward cabin", "дирижер оркестра": "orchestra conductor baton tuxedo", "капитан корабля": "ship captain sailor white", "шкипер": "skipper sailor captain boat", "лоцман": "harbor pilot sailor port", "рыбак настоящий": "fisherman fisher boat net", "моряк настоящий": "sailor sea navy boat", "пират настоящий": "pirate sailor ship treasure", "корсар": "corsair pirate privateer ship", "флибустьер": "buccaneer pirate caribbean ship", "строитель дома": "house builder construction worker", "каменщик": "mason bricklayer builder stone", "плотник": "carpenter builder woodworker hammer", "столяр": "carpenter joiner woodworker workshop", "сантехник": "plumber wrench pipes bathroom", "электрик настоящий": "electrician wires helmet tools", "монтер": "installer mechanic electrician pole", "маляр строитель": "house painter decorator builder", "штукатур": "plasterer builder trowel wall", "кровельщик": "roofer builder roof tiles", "прораб": "construction foreman boss builder", "арматурщик": "rebar worker builder construction", "сварщик настоящий": "welder mask sparks welding", "токарь": "turner lathe machinist metal", "фрезеровщик": "miller machinist metal milling", "слесарь": "locksmith mechanic metalworker bench", "автомеханик": "auto mechanic car mechanic", "кузнец настоящий": "blacksmith forge hammer anvil", "ювелир": "jewelier goldsmith gems ring", "часовщик": "watchmaker clockmaker repairman gears", "портной": "tailor seamstress sewing needle", "швея": "seamstress tailor woman sewing", "закройщик": "cutter tailor sewing pattern", "парикмахер": "hairdresser barber stylist hair", "барбер": "barber hairdresser beard trim", "визажист": "makeup artist stylist beauty", "косметолог": "cosmetologist beauty specialist woman", "водитель настоящий": "driver chauffeur steering wheel", "шофер": "chauffeur truck driver cab", "дальнобойщик": "truck driver long haul", "таксист": "taxi driver checker cab", "курьер": "courier delivery man backpack", "почтальон": "postman mailman bag letters", "развозчик еды": "food delivery courier bike", "грузчик": "mover loader porter cargo", "носильщик": "porter carrier loader luggage", "продавец настоящий": "salesman seller shop counter", "продавщица": "saleswoman seller woman shop", "кассир": "cashier register shop supermarket", "кассирша": "female cashier woman register", "консультант магазина": "shop consultant sales assistant", "менеджер по продажам": "sales manager suit laptop", "торговец": "merchant trader salesman market", "купец": "rich merchant trader fur", "лавочник": "shopkeeper merchant trader small", "владелец магазина": "shop owner store keeper", "бухгалтер": "accountant calculator ledger office", "экономист": "economist accountant charts office", "финансист": "financier banker economist suit", "женщина банкир": "woman banker financier suit", "клерк офисный": "office clerk employee desk", "секретарь настоящий": "secretary office desk phone", "секретарша": "female secretary woman office", "офисный работник": "office worker clerk employee", "чиновник": "government official bureaucrat clerk", "мэр города": "city mayor official suit", "депутат": "deputy politician official suit", "политик настоящий": "politician suit podium speech", "президент настоящий": "president leader suit oval", "премьер министр": "prime minister politician leader", "губернатор": "governor politician leader region", "министр": "minister politician cabinet suit", "сенатор": "senator politician suit capitol", "конгрессмен": "congressman politician suit capitol", "дипломат": "diplomat ambassador politician suit", "посол": "ambassador diplomat suit embassy", "король настоящий": "king royal crown throne", "королева настоящая": "queen royal crown dress", "принц настоящий": "prince royal crown suit", "принцесса настоящая": "princess royal crown dress", "султан": "sultan king oriental turban", "шейх": "sheikh arab king rich", "фараон": "pharaoh egyptian king god", "император": "emperor king ruler empire", "цезарь": "caesar emperor roman laurel", "царь": "tsar king russian emperor", "царица": "tsarina queen empress crown", "боярин": "boyar noble russian aristocrat", "помещик": "landowner noble aristocrat estate", "дворянин": "nobleman aristocrat noble uniform", "аристократ": "aristocrat noble gentleman suit", "барон": "baron noble aristocrat estate", "граф": "count earl noble aristocrat", "графиня": "countess noble woman aristocrat", "маркиз": "marquis noble aristocrat suit", "герцог": "duke noble aristocrat prince", "герцогиня": "duchess noble woman aristocrat", "лорд": "lord noble aristocrat manor", "леди": "lady noble woman aristocrat", "крестьянин": "peasant farmer villager straw", "крестьянка": "peasant woman farmer villager", "деревенский мужик": "village peasant man farmer", "деревенская девушка": "village country girl woman", "фермер женщина": "woman farmer overalls straw", "доярка": "milkmaid farm woman cow", "пастух": "shepherd herdsman staff sheep", "скотовод": "rancher cattle farmer herd", "конюх": "stableman horse groom stable", "конюший": "horse groom stableman livery", "пчеловод": "beekeeper farmer honey hive", "садовник": "gardener flowers hedge shears", "огородник": "gardener farmer vegetables beds", "садовод": "gardener farmer orchard trees", "виноградарь": "vineyard grower farmer grapes", "рыболов": "fisherman angler fisher rod", "охотник настоящий": "hunter forest rifle camouflage", "лесник": "forester ranger forest man", "егерь": "gamekeeper hunter ranger forest", "браконьер": "poacher illegal hunter forest", "шахтер": "miner coal miner underground", "нефтяник": "oil worker oilman derrick", "газовик": "gas worker oilman pipeline", "геолог": "geologist miner explorer hammer", "археолог": "archaeologist explorer scientist dig", "палеонтолог": "paleontologist scientist dinosaur fossil", "антрополог": "anthropologist scientist human evolution", "историк": "historian scientist history archives", "философ": "philosopher thinker scholar beard", "социолог": "sociologist scientist society survey", "политолог": "politologist scientist politics analyst", "лингвист": "linguist language scientist dictionary", "филолог": "philologist language scholar classics", "переводчик настоящий": "translator interpreter headphones booth", "дипломат переводчик": "diplomat translator interpreter suit", "программист настоящий": "programmer coder developer computer", "разработчик": "software developer programmer coder", "веб разработчик": "web developer programmer coder", "хакер настоящий": "hacker coder cyber hoodie", "киберпреступник": "cyber criminal hacker villain", "сисадмин": "sysadmin system administrator it", "администратор сети": "network administrator sysadmin it", "тестировщик": "qa tester programmer bugs", "геймдизайнер": "game designer developer gamer", "аниматор": "animator artist cartoon frames", "иллюстратор": "illustrator artist drawer sketch", "карикатурист": "cartoonist caricature artist funny", "комиксист": "comic artist illustrator manga", "спортсмен настоящий": "sportsman athlete stadium medal", "футболист настоящий": "football soccer player athlete", "хоккеист": "hockey player athlete helmet", "баскетболист": "basketball player athlete tall", "волейболист": "volleyball player athlete net", "теннисист": "tennis player athlete racket", "боксер настоящий": "boxer fighter athlete gloves", "борец настоящий": "wrestler fighter athlete singlet", "дзюдоист": "judoka judo fighter athlete", "каратист": "karate fighter martial artist", "кикбоксер": "kickboxer fighter martial gloves", "тайбоксер": "muay thai boxer fighter", "боец мма": "mma fighter cage octagon", "мма боец": "mma cage fighter octagon", "фехтовальщик": "fencer sword fighter athlete", "лучник настоящий": "archer bowman athlete bow", "стрелок настоящий": "shooter marksman gunman rifle", "марафонец": "marathon runner athlete endurance", "бегун настоящий": "runner athlete sprinter track", "спринтер": "sprinter runner athlete track", "прыгун в высоту": "high jumper athlete bar", "тяжелоатлет": "weightlifter strong athlete powerlifter", "штангист": "weightlifter barbell strong athlete", "пауэрлифтер": "powerlifter strong weightlifter squat", "стронгмен": "strongman powerlifter muscular strong", "жимовик": "bench press powerlifter strong", "культурист": "bodybuilder muscular fitness athlete", "фитнес тренер": "fitness trainer coach gym", "инструктор фитнеса": "fitness instructor trainer coach", "йог": "yoga instructor guru monk", "йога девушка": "yoga girl woman leggings", "йогиня": "yoga woman instructor guru", "монах буддист": "buddhist monk shaved orange", "лама тибетский": "tibetan lama monk maroon", "священник настоящий": "priest pastor minister church", "пастор настоящий": "pastor priest church suit", "епископ": "bishop priest church mitre", "кардинал": "cardinal bishop catholic red", "папа римский": "pope catholic bishop white", "мулла": "mullah imam muslim priest", "имам": "imam muslim mosque priest", "раввин": "rabbi jewish priest beard", "монах настоящий": "monk priest robe hood", "монахиня": "nun sister woman monk", "святая женщина": "saint holy woman virgin", "святой мужчина": "saint holy man halo", "шаман настоящий": "shaman tribal witch doctor", "жрец": "priest shaman tribal altar", "жрица": "priestess shaman woman altar", "колдун настоящий": "warlock witch wizard dark", "ведьмак настоящий": "witcher monster hunter sword", "экзорцист": "exorcist priest demon hunter", "охотник за призраками": "ghost hunter paranormal hunter", "парапсихолог": "parapsychologist ghost hunter occult", "медиум": "medium psychic occult spiritualist", "пираты настоящие": "pirates crew ship deck", "пират капитана": "pirate captain tricorn coat", "пиратка": "pirate girl", "пират с повязкой на глазу": "pirate eye patch captain", "пират с попугаем": "pirate captain parrot shoulder", "капитан пират настоящий": "pirate captain ship wheel", "рыцарь настоящий": "knight armor medieval sword", "рыцарь тамплиер": "templar knight crusader white", "крестоносец": "crusader knight templar armor", "рыцарь без головы": "headless knight ghost armor", "темный рыцарь настоящий": "dark knight black armor", "светлый рыцарь": "light shining knight white", "рыцарь в черных доспехах": "knight black armor dark", "рыцарь в белых доспехах": "knight white armor shining", "рыцарь в золотых доспехах": "knight golden gold armor", "рыцарь в серебряных доспехах": "knight silver armor shining", "рыцарь с мечом": "knight sword longsword raised", "рыцарь со щитом": "knight shield heater crest", "рыцарь на коне": "mounted knight horse barding", "всадник настоящий": "horseman rider horse cavalry", "всадница": "horsewoman woman rider horse", "кавалерист": "cavalry horseman knight soldier", "гусар": "hussar cavalry soldier horse", "драгун": "dragoon cavalry soldier horse", "улан": "uhlan cavalry lancer soldier", "копейщик": "spearman lancer pikeman soldier", "лучник средневековый": "medieval archer bowman longbow", "арбалетчик": "crossbowman archer soldier medieval", "рыцарь смерти": "death knight undead armor", "рыцарь апокалипсиса": "apocalypse knight death horseman", "четыре всадника апокалипсиса": "four horsemen apocalypse white", "гладиатор настоящий": "gladiator roman fighter arena", "римский легионер": "roman legionary soldier centurion", "центурион": "centurion roman soldier officer", "легионер римский": "roman legionary infantry helmet", "спартанец настоящий": "spartan warrior greek soldier", "воин спартанец": "spartan warrior soldier spear", "греческий воин": "greek warrior soldier hoplite", "римский воин": "roman warrior soldier legionary", "викинг настоящий": "viking norse warrior helmet", "викинг с топором": "viking warrior axe beard", "норманн": "norman viking norse warrior", "саксонец": "saxon warrior viking english", "кельт": "celtic warrior druid tribe", "друид настоящий": "druid celtic wizard oak", "гном воин": "dwarf warrior gnome fighter", "эльф воин": "elf warrior archer fantasy", "эльф лучник": "elf archer bowman ranger", "эльфийка": "elf woman archer princess", "орк настоящий": "orc monster warrior green", "орк воин": "orc warrior monster fighter", "полурок": "half orc warrior monster", "тролль настоящий": "troll monster giant cave", "огр": "ogre giant monster brute", "гоблин настоящий": "goblin monster thief small", "хобгоблин": "hobgoblin goblin monster warrior", "кобольд": "kobold goblin small reptile", "карлик": "dwarf dwarf gnome small", "карлица": "dwarf woman small fantasy", "великан": "giant huge ogre troll", "циклоп": "cyclops one eye giant", "минотавр": "minotaur bull man monster", "кентавр": "centaur horse man archer", "фавн": "faun satyr goat man", "сатир": "satyr faun goat man", "сирена": "siren mermaid sea woman", "русалка настоящая": "mermaid sea woman tail", "тритон": "triton merman sea man", "морской царь": "sea king poseidon ocean", "посейдон": "poseidon sea god ocean", "зевс настоящий": "zeus sky god thunder", "гермес": "hermes messenger god wings", "аполлон": "apollo sun god lyre", "арес": "ares war god battle", "афина": "athena wisdom goddess war", "артемида": "artemis moon goddess hunt", "афродита": "aphrodite love goddess beauty", "гефест": "hephaestus fire god forge", "дионис": "dionysus wine god party", "один настоящий": "odin norse god one", "тор настоящий": "thor norse god thunder", "локи настоящий": "loki norse god trickster", "фрейя": "freyja norse goddess love", "валькирия": "valkyrie norse woman warrior", "хель": "hel norse goddess death", "аид": "hades underworld god death", "персефона": "persephone underworld goddess spring", "исида": "isis egyptian goddess magic", "ра бог": "ra egyptian sun god", "анубis": "anubis egyptian jackal god", "анубis настоящий": "anubis egyptian jackal god", "собек": "sobek egyptian crocodile god", "бастет": "bastet egyptian cat goddess", "секхмет": "sekhmet egyptian lioness goddess", "осирис": "osiris egyptian god underworld", "алиса в стране чудес": "alice wonderland girl blue", "чеширский кот": "cheshire cat grin wonderland", "безумный шляпник": "mad hatter wonderland tea", "королева червей": "queen of hearts wonderland", "белый кролик": "white rabbit wonderland waistcoat", "шерлок холмс": "sherlock holmes detective victorian", "доктор ватсон": "doctor watson holmes companion", "инспектор лестрейд": "inspector lestrade detective police", "профессор мориарти": "professor moriarty criminal genius", "дракула": "dracula vampire count dark", "граф дракула": "count dracula vampire aristocrat", "вампир настоящий": "vampire undead dark cape", "вампирша": "vampire woman dark gothic", "оборотень настоящий": "werewolf wolf man monster", "вервольф": "werewolf lycanthrope wolf monster", "зомби настоящий": "zombie undead apocalypse horror", "зомби девушка": "zombie girl undead horror", "зомби мужчина": "zombie man undead horror", "мумия фараона": "pharaoh mummy egyptian undead", "скелет настоящий": "skeleton undead bones horror", "скелет воин": "skeleton warrior undead sword", "призрак настоящий": "ghost phantom spirit haunted", "призрак девушка": "ghost girl phantom spirit", "дух настоящий": "spirit ghost phantom soul", "демон настоящий": "demon devil hell dark", "демоница": "demon woman devil succubus", "дьявол настоящий": "devil satan demon hell", "сатанист": "satanist occult dark ritual", "сатанист женщина": "satanist woman occult dark", "ведьма настоящая": "witch dark magic pointed", "ведьма с метлой": "witch broom flying halloween", "ведьма в шляпе": "witch hat halloween dark", "колдунья настоящая": "sorceress witch dark magic", "мертвец": "dead man corpse undead", "вурдалак": "ghoul vampire undead monster", "банши": "banshee ghost woman scream", "полтергейст": "poltergeist ghost spirit haunted", "супергерой настоящий": "superhero hero costume cape", "супергероиня": "superheroine hero woman costume", "человек паук настоящий": "spiderman", "спайдермен": "spiderman", "человек паук": "spiderman", "бэтмен настоящий": "batman dark knight superhero", "темный рыцарь": "dark knight batman superhero", "джокер настоящий": "joker villain clown batman", "железный человек настоящий": "iron man superhero robot", "халк настоящий": "hulk green monster superhero", "капитан америка": "captain america superhero marvel", "тор супергерой": "thor superhero marvel god", "черная пантера": "black panther superhero marvel", "доктор странж": "doctor strange superhero marvel", "человек муравей": "ant man superhero marvel", "звездный лорд": "star lord guardian galaxy", "гамора": "gamora green woman guardian", "ракета енот": "rocket raccoon guardian galaxy", "грут": "groot tree guardian galaxy", "танос": "thanos villain marvel purple", "локи супергерой": "loki villain marvel trickster", "соколиный глаз": "hawkeye archer superhero marvel", "черная вдова": "black widow superhero woman", "алая ведьма": "scarlet witch woman superhero", "вижен": "vision superhero marvel android", "женщина оса": "wasp superhero woman marvel", "кошка женщина": "catwoman dc superheroine villain", "харли квинн": "harley quinn dc villain", "яд плющ": "poison ivy dc villain", "мистер фриз": "mr freeze dc villain", "двуликий": "two face dc villain", "пингвин злодей": "penguin dc villain short", "загадочник": "riddler dc villain green", "бейн настоящий": "bane dc villain muscular", "супермен настоящий": "superman dc superhero blue", "чудо женщина": "wonder woman dc superheroine", "аквамен настоящий": "aquaman dc superhero sea", "флэш настоящий": "flash dc superhero red", "зеленый фонарь": "green lantern dc superhero", "зеленая фонарь женщина": "green lantern woman dc", "киборг настоящий": "cyborg dc superhero robot", "шазам настоящий": "shazam dc superhero lightning", "человек атом": "atom dc superhero shrinking", "девочка супергерой": "superhero girl kid hero", "мальчик супергерой": "superhero boy kid hero", "суперзлодей": "supervillain villain evil superhero", "злодей настоящий": "villain evil enemy dark", "злодейка": "villainess evil woman dark", "антигерой": "antihero dark hero vigilante", "линчеватель": "vigilante antihero dark street", "каратель настоящий": "punisher marvel antihero skull", "сорвиголова": "daredevil marvel superhero blind", "люк кейдж": "luke cage marvel superhero", "железный кулак": "iron fist marvel superhero", "джессика джонс": "jessica jones marvel superhero", "аниме персонаж": "anime character manga japanese", "аниме парень": "anime boy cute handsome", "аниме мальчик": "anime boy young cute", "анимешный парень": "anime boy aesthetic cute", "анимешная девушка": "anime girl cute aesthetic", "аниме тя": "anime girl waifu cute", "тянка": "anime girl waifu cute", "тян": "anime girl cute waifu", "чан": "anime boy cute suffix", "кун": "anime boy young cute", "сенпай": "anime senpai boy school", "семпай": "anime senpai school boy", "школьница аниме": "anime schoolgirl uniform skirt", "школьник аниме": "anime schoolboy uniform gakuran", "студентка аниме": "anime college student girl", "студент аниме": "anime college student boy", "горничная аниме": "anime maid girl costume", "мейд": "maid anime girl costume", "кошка девочка аниме": "anime cat girl neko", "неко": "neko cat girl anime", "неко девушка": "neko cat girl anime", "лисья девочка": "fox girl kitsune anime", "кицунэ": "kitsune fox girl anime", "волк девочка аниме": "anime wolf girl ears", "зайка девочка": "bunny girl anime ears", "крольчиха аниме": "bunny girl rabbit ears", "медсестра аниме": "anime nurse girl uniform", "учительница аниме": "anime teacher woman school", "учитель аниме": "anime teacher man school", "волшебница аниме": "anime magical girl witch", "магическая девочка": "magical girl anime wand", "ведьма аниме": "anime witch girl magic", "вампирша аниме": "anime vampire girl dark", "демонесса аниме": "anime demon girl horns", "ангел аниме": "anime angel girl wings", "эльфийка аниме": "anime elf girl pointed", "русалка аниме": "anime mermaid girl sea", "пиратка аниме": "pirate girl anime", "рыцарь девушка аниме": "anime knight girl armor", "ниндзя девушка аниме": "anime ninja girl kunoichi", "самурай аниме": "anime samurai warrior katana", "самурай девушка": "samurai girl anime katana", "гейша аниме": "anime geisha girl kimono", "учитель шиноби": "shinobi teacher ninja sensei", "наруто": "naruto anime ninja orange", "саске": "sasuke anime ninja dark", "сакура": "sakura anime girl pink", "какаши": "kakashi anime ninja mask", "хината": "hinata anime girl shy", "луфи": "luffy anime pirate captain", "зоро": "zoro anime pirate swordsman", "нами": "nami anime pirate girl", "санджи": "sanji anime pirate blond", "чоппер": "chopper anime reindeer doctor", "робин": "robin anime pirate girl", "фрэнки": "franky anime pirate cyborg", "брук": "brook anime skeleton pirate", "джинбей": "jinbe anime whale shark", "шанкс": "shanks anime pirate red", "кайдо": "kaido anime dragon emperor", "гохан": "gohan anime saiyan boy", "гоку": "goku anime saiyan orange", "вегета": "vegeta anime saiyan prince", "булма": "bulma anime girl blue", "пикколо": "piccolo anime green namekian", "фриза": "frieza anime villain white", "селл": "cell anime villain green", "мадзин буу": "majin buu anime pink", "тренер покемонов": "pokemon trainer anime cap", "пикачу": "pikachu pokemon yellow electric", "чармандер": "charmander pokemon fire lizard", "сквиртл": "squirtle pokemon blue turtle", "бульбазавр": "bulbasaur pokemon green bulb", "покемон": "pokemon monster pocket creatures", "экипировка тренера покемонов": "pokemon trainer outfit cap", "девушка с фиолетовыми волосами аниме": "anime girl purple hair", "девушка с розовыми волосами аниме": "anime girl pink hair", "девушка с синими волосами аниме": "anime girl blue hair", "девушка с зелеными волосами аниме": "anime girl green hair", "девушка с красными волосами аниме": "anime girl red hair", "девушка с белыми волосами аниме": "anime girl white hair", "девушка с черными волосами аниме": "anime girl black hair", "парень с розовыми волосами аниме": "anime boy pink hair", "парень с белыми волосами аниме": "anime boy white hair", "парень с черными волосами аниме": "anime boy black hair", "парень с красными волосами аниме": "anime boy red hair", "эмо парень": "emo boy dark fringe", "эмо девушка": "emo girl dark hair", "гот девушка": "goth girl dark black", "гот парень": "goth boy dark black", "панк девушка": "punk girl mohawk leather", "панк парень": "punk boy mohawk leather", "рокер девушка": "rocker girl leather guitar", "металлистка": "metalhead girl rock dark", "байкер настоящий": "biker motorcycle rider leather", "байкерша": "biker girl woman leather", "байкер с бородой": "bearded biker motorcycle leather", "хиппи настоящий": "hippie 70s flower peace", "хиппи девушка": "hippie girl flower peace", "растаман": "rasta dreadlocks reggae jamaica", "раста девушка": "rasta girl dreadlocks reggae", "дреды парень": "boy dreadlocks rasta hair", "дреды девушка": "girl dreadlocks rasta hair", "бритый парень": "shaved head buzz cut", "бритый мужчина": "shaved bald man buzz", "лысый с бородой": "bald bearded man beard", "лысый мужчина настоящий": "bald man shiny head", "лысый дед": "bald old man grandfather", "лысый тренер": "bald coach trainer muscular", "бритая девушка": "girl shaved head buzz", "девушка в платье настоящая": "girl dress", "женщина в платье": "woman in dress elegant", "девушка в вечернем платье": "girl evening gown dress", "женщина в вечернем платье": "woman evening dress long", "невеста настоящая": "bride wedding dress veil", "жених настоящий": "groom wedding suit bowtie", "девушка в костюме деловом": "girl business suit blazer", "женщина в костюме деловом": "woman business suit blazer", "мужчина в костюме настоящем": "man in suit businessman", "парень в костюме настоящем": "boy in suit young", "мальчик в костюме": "little boy suit gentleman", "девочка в платье детском": "little girl dress cute", "мальчик в рубашке школьной": "boy shirt school uniform", "девушка в рубашке белой": "girl white shirt school", "женщина в блузке": "woman blouse elegant office", "мужчина в рубашке": "man in shirt office", "мужчина в майке": "man tank top t", "парень в майке": "boy t shirt tank", "девушка в майке": "girl t shirt top", "женщина в майке": "woman t shirt tank", "спортсмен в майке": "athlete tank top jersey", "футболист в форме": "football soccer player kit", "хоккеист в форме": "hockey player protective uniform", "баскетболист в майке": "basketball player jersey tank", "бейсболист": "baseball player cap uniform", "теннисист в белом": "tennis player white outfit", "лыжник настоящий": "skier winter sport goggles", "сноубордист": "snowboarder winter sport jacket", "фигуристка": "figure skater girl ice", "фигурист мужчина": "figure skater man ice", "боксер в ринге": "boxer in ring gloves", "реслинг боец": "wrestling fighter wrestler muscular", "реслинг девушка": "wrestling woman fighter ring", "культурист настоящий": "bodybuilder muscular fitness tank", "фитнес девушка": "fitness girl gym sporty", "пилатес девушка": "pilates fitness woman gym", "полицейский в форме": "police officer", "полицейская в форме": "policewoman uniform cap badge", "военный в форме": "soldier military uniform camouflage", "солдат в камуфляже": "soldier camouflage uniform army", "офицер в парадной форме": "officer ceremonial dress uniform", "моряк в форме": "sailor navy uniform white", "матрос настоящий": "sailor navy stripes uniform", "адмирал в форме": "admiral navy uniform medals", "пилот в форме": "pilot airline uniform cap", "стюардесса в форме": "stewardess flight attendant uniform", "стюардесса настоящая": "flight attendant stewardess uniform", "врач в халате": "doctor white coat physician", "врач в медицинском халате": "doctor lab coat medical", "медсестра в форме": "nurse medical uniform scrubs", "медсестра настоящая": "nurse hospital scrubs uniform", "химик в халате": "chemist lab coat scientist", "лаборант": "lab technician scientist coat", "учитель в костюме": "teacher man suit glasses", "учительница в костюме": "teacher woman suit", "профессор в костюме": "professor university suit man", "ученый в халате": "scientist lab coat crazy", "повар в колпаке": "chef cook tall white", "повар настоящий": "chef cook kitchen hat", "кондитер женщина": "pastry chef woman baker", "пекарь настоящий": "baker bread oven apron", "мясник настоящий": "butcher apron meat cleaver", "фермер в комбинезоне": "farmer overalls denim straw", "тракторист настоящий": "tractor driver farmer field", "комбайнер": "combine harvester driver farmer", "ковбой пастух": "cowboy shepherd hat ranch", "ковбой настоящий": "cowboy western hat boots", "ковбойша": "cowgirl western woman hat", "индеец настоящий": "native american indian tribe", "вождь племени": "tribal chief native american", "индеанка": "native american indian woman", "африканец настоящий": "african man tribal africa", "африканка": "african woman tribal africa", "мулатка": "mixed race mulatto woman", "метис": "mixed race mestizo man", "азиатка": "asian woman chinese japanese", "азиат настоящий": "asian man chinese japanese", "японец": "japanese man asian samurai", "японка": "japanese woman kimono geisha", "китаец": "chinese man asian kung", "китаянка": "chinese woman asian qipao", "кореец": "korean man asian kpop", "кореянка": "korean woman asian girl", "индианка": "indian woman bindi jewelry", "индиец": "indian man hindu turban", "араб настоящий": "arab man middle east", "арабка": "arab woman middle east", "персианка": "persian woman iran oriental", "турчанка": "turkish woman oriental ottoman", "европейка": "european woman blonde caucasian", "европеец": "european man caucasian blond", "американка": "american woman girl usa", "американец": "american man usa cowboy", "англичанка": "english woman british lady", "англичанин": "english man british gentleman", "француженка": "french woman paris beret", "француз": "french man paris beret", "итальянка": "italian woman mediterranean beauty", "итальянец": "italian man mediterranean chef", "испанка": "spanish woman flamenco dress", "испанец": "spanish man flamenco bullfighter", "немка": "german woman blonde lederhosen", "немец": "german man lederhosen oktoberfest", "русская девушка": "russian girl slavic woman", "русский парень": "russian boy slavic man", "русский мужик": "russian man slavic beard", "славянин": "slavic man russian warrior", "казак": "cossack russian warrior papakha", "казачка": "cossack woman russian traditional", "украинка": "ukrainian woman slavic embroidered", "белоруска": "belarusian woman slavic traditional", "полячка": "polish woman slavic european", "чешка": "czech woman slavic european", "словачка": "slovak woman european slavic", "сербка": "serbian woman balkans slavic", "хорватка": "croatian woman balkans european", "болгарка": "bulgarian woman balkans slavic", "кот настоящий": "cat animal kitten whiskers", "котик миленький": "cute kitten cat baby", "кошечка милая": "cute kitty cat girl", "кошка настоящая": "cat woman costume ears", "рыжий кот": "ginger orange cat kitten", "черный кот": "black cat halloween witch", "белый кот": "white cat cute fluffy", "серый кот": "gray grey cat kitten", "полосатый кот": "striped tabby cat tiger", "домашний кот": "house cat pet domestic", "кот в костюме": "cat in suit costume", "кот ученый": "scientist cat glasses professor", "кот хакер": "hacker cat glasses computer", "кот ниндзя": "ninja cat", "кот самурай": "samurai cat katana warrior", "кот пират": "pirate cat captain hat", "кот рыцарь": "knight cat armor sword", "кот маг": "wizard cat magic hat", "кот волшебник": "wizard cat mage hat", "кот ведьмы": "witch cat black familiar", "кот демон": "demon cat black evil", "кот ангел": "angel cat white wings", "кот супергерой": "superhero cat mask cape", "кот космонавт": "astronaut cat space helmet", "кот с гитарой": "cat guitar musician rock", "кот геймер": "gamer cat headphones headset", "кот повар": "chef cat cook hat", "кот доктор": "doctor cat medical white", "кот полицейский": "police cat officer uniform", "кот пожарный": "firefighter cat helmet uniform", "кот строитель": "builder cat construction helmet", "кот фермер": "farmer cat straw hat", "кот ковбой": "cowboy cat western hat", "кот бармен": "bartender cat vest bowtie", "кот бодибилдер": "bodybuilder cat muscular gym", "кот накачанный": "muscular cat strong bodybuilder", "собака настоящая": "dog puppy pet animal", "щенок милый": "cute puppy dog baby", "пес взрослый": "adult dog male pet", "овчарка немецкая": "german shepherd dog police", "лабрадор": "labrador retriever dog golden", "корги": "corgi dog puppy cute", "хаски": "husky dog siberian blue", "лайка": "laika dog husky russian", "бульдог": "bulldog dog english wrinkled", "мопс": "pug dog cute small", "пудель": "poodle dog curly fancy", "такса": "dachshund sausage dog long", "шпиц немецкий": "pomeranian spitz dog fluffy", "чихуахуа": "chihuahua tiny dog apple", "ротвейлер": "rottweiler dog big guard", "доберман": "dobermann dog black guard", "питбуль": "pitbull dog muscular strong", "стаффордширский терьер": "staffordshire bull terrier staffy", "немецкий дог": "great dane dog giant", "сенбернар": "saint bernard dog big", "далматинец": "dalmatian dog spotted white", "корги настоящий": "welsh corgi pembroke dog", "собака полицейский": "police dog k9 german", "собака спасатель": "rescue dog lifeguard savior", "собака повар": "chef dog cook hat", "собака ниндзя": "ninja dog warrior mask", "собака супергерой": "superhero dog cape mask", "собака космонавт": "astronaut dog space suit", "собака байкер": "biker dog goggles leather", "волк настоящий": "wolf animal gray wild", "волчонок": "wolf pup baby wolf", "волк оборотень": "werewolf wolf man monster", "волк аниме": "anime wolf boy girl", "волчица": "she wolf female wolf", "белый волк": "white wolf arctic animal", "черный волк": "black wolf dark animal", "серый волк": "gray wolf wild forest", "одинокий волк": "lone wolf solitary wild", "волк воин": "wolf warrior", "волк шаман": "wolf shaman spirit tribal", "лиса настоящая": "fox animal orange wild", "лисенок": "fox cub baby fox", "лисица": "vixen female fox animal", "рыжая лиса": "red fox orange animal", "белая лиса": "white arctic fox snow", "лиса аниме": "anime fox girl kitsune", "медведь настоящий": "bear animal brown grizzly", "медвежонок": "bear cub baby bear", "белый медведь": "polar bear white arctic", "бурый медведь": "brown bear grizzly wild", "медведь гризли": "grizzly bear brown wild", "панда настоящая": "giant panda bear animal", "панда милая": "cute panda bamboo animal", "красная панда": "red panda animal cute", "коала": "koala bear animal australia", "кенгуру": "kangaroo animal australia pouch", "утконос": "platypus animal australia beaver", "ехидна": "echidna animal australia spiky", "слон настоящий": "elephant animal africa india", "слониха": "female elephant matriarch mother", "носорог настоящий": "rhinoceros rhino animal africa", "бегемот": "hippopotamus hippo animal water", "жираф": "giraffe animal africa long", "зебра": "zebra animal africa stripes", "лев настоящий": "lion animal africa mane", "львица": "lioness female lion animal", "тигр настоящий": "tiger animal jungle stripes", "тигрица": "tigress female tiger mother", "белый тигр": "white tiger bengal animal", "тигр аниме": "anime tiger boy girl", "леопард": "leopard animal jungle spotted", "ягуар": "jaguar animal jungle spotted", "пума": "puma cougar mountain lion", "рысь": "lynx animal wild cat", "гепард": "cheetah animal fast savanna", "лошадь настоящая": "horse", "конь": "stallion male horse animal", "кобыла": "mare female horse animal", "пони": "pony small horse cute", "пони девочка": "pony girl my little", "единорог": "unicorn horse horn magic", "пегас": "pegasus winged horse flying", "кентавр настоящий": "centaur horse man archer", "мустанг": "mustang wild horse america", "жеребец": "stallion breeding male horse", "мерин": "gelding horse castrated animal", "ослик": "donkey small ass animal", "мул": "mule animal hybrid horse", "верблюд": "camel animal desert hump", "лама": "llama animal andes wool", "альпака": "alpaca animal fluffy wool", "овца": "sheep animal wool farm", "баран": "ram male sheep animal", "ягненок": "lamb baby sheep cute", "коза": "goat animal farm horns", "козел": "billy goat male goat", "козленок": "kid goat baby cute", "корова": "cow animal farm milk", "бык": "bull male cow animal", "теленок": "calf baby cow cute", "свинья": "pig animal farm pink", "свинья настоящая": "pig animal farm pink", "поросенок": "piglet baby pig cute", "кабан": "wild boar hog animal", "кабан настоящий": "wild boar forest tusks", "олень": "deer animal forest antlers", "лань": "fallow deer doe female", "косуля": "roe deer small animal", "лось": "moose elk animal north", "изюбрь": "red deer elk animal", "северный олень": "reindeer caribou north snow", "олень санты": "santa reindeer rudolph red", "благородный олень": "red deer stag noble", "антилопа": "antelope animal savanna africa", "газель": "gazelle antelope animal savanna", "буйвол": "african buffalo animal savanna", "бизон": "american bison buffalo animal", "як": "yak animal himalaya mountain", "зубр": "european bison wisent animal", "тур древний": "aurochs ancient bull animal", "курица": "chicken bird animal farm", "петух": "rooster male chicken farm", "цыпленок": "chick baby chicken cute", "утка": "duck bird animal farm", "утенок": "duckling baby duck cute", "гусь": "goose bird animal farm", "индейка": "turkey bird animal farm", "индюк": "tom turkey male bird", "страус": "ostrich bird animal africa", "эму": "emu bird australia flightless", "киви птица": "kiwi bird new zealand", "пингвин": "penguin bird antarctica ice", "пингвин настоящий": "emperor penguin antarctic tall", "пингвин император": "emperor penguin antarctic tallest", "пингвиненок": "baby penguin chick emperor", "сова": "owl bird animal night", "сова настоящая": "owl nocturnal bird forest", "сыч": "little owl bird small", "филин": "eagle owl horned owl", "ворон": "raven crow black bird", "ворона": "crow bird black intelligent", "сорока": "magpie bird black white", "голубь": "pigeon bird city gray", "голубка белая": "white dove bird peace", "синица большая": "great tit bird small", "снегирь": "bullfinch bird red breast", "соловей": "nightingale songbird brown singing", "жаворонок": "skylark lark bird morning", "ласточка": "swallow bird summer fork", "стриж": "swift bird fast black", "аист белый": "white stork bird long", "цапля серая": "grey heron bird long", "журавль японский": "red crowned crane bird", "фламинго": "flamingo bird pink long", "лебедь настоящий": "mute swan white lake", "лебедь черный": "black swan australia bird", "утка кряква": "mallard wild duck drake", "пеликан": "pelican bird large beak", "павлин индийский": "indian peafowl peacock male", "фазан охотничий": "common pheasant game bird", "куропатка серая": "grey partridge game bird", "перепел японский": "japanese quail coturnix japonica", "тетерев": "black grouse game bird", "глухарь": "western capercaillie largest grouse", "рябчик": "hazel grouse small forest", "дрофа": "great bustard steppe bird", "тукан": "toco toucan tropical rainforest", "попугай настоящий": "parrot bird tropical talking", "попугай ара": "scarlet blue gold macaw", "какаду молуккский": "moluccan salmon crested cockatoo", "волнистый попугайчик": "budgerigar budgie parakeet small", "неразлучник": "lovebird agapornis small african", "канарейка певчая": "domestic canary serinus canaria", "воробей домовый": "house sparrow passer domesticus", "воробьиха": "female house sparrow hen", "ласточка деревенская": "barn swallow hirundo rustica", "свиристель": "bohemian waxwing bombycilla garrulus", "щегол": "european goldfinch carduelis colorful", "зяблик": "chaffinch fringilla coelebs commonest", "пеночка весничка": "willow warbler phylloscopus trochilus", "овсянка тростниковая": "reed bunting emberiza schoeniclus", "трясогузка белая": "white wagtail motacilla alba", "зимородок": "common kingfisher alcedo atthis", "удод": "eurasian hoopoe upupa epops", "козодой": "european nightjar caprimulgus europaeus", "кукушка обыкновенная": "common cuckoo cuculus canorus", "иволга": "eurasian golden oriole oriolus", "скворец": "european starling sturnus vulgaris", "грач": "rook corvus frugilegus black", "галка": "western jackdaw corvus monedula", "ворон настоящий": "common raven corvus corax", "ворона настоящая": "carrion crow hooded crow", "сова полярная": "snowy owl bubo scandiacus", "неясыть серая": "tawny owl strix aluco", "бородатая неясыть": "great grey owl strix", "сплюшка": "eurasian scops owl otus", "сычик мохноногий": "boreal owl aegolius funereus", "сычик воробьиный": "pygmy owl glaucidium passerinum", "рыба настоящая": "fish animal water sea", "золотая рыбка": "goldfish orange pet aquarium", "аквариумная рыбка": "aquarium fish pet tropical", "гуппи": "guppy fish small tropical", "неон рыба": "neon tetra fish small", "скалярия": "angelfish freshwater tropical tall", "дискус рыба": "discus fish aquarium amazon", "бойцовая рыбка": "betta splendens siamese fighting", "сом на дне": "corydoras catfish bottom dweller", "сом крапчатый": "spotted corydoras corydoras paleatus", "сом прилипала": "common pleco hypostomus plecostomus", "щука рыба": "northern pike esox lucius", "окунь рыба": "european perch perca fluviatilis", "судак рыба": "zander sander lucioperca predator", "лещ рыба": "common bream abramis brama", "плотва рыба": "roach rutilus rutilus small", "карась рыба": "crucian carp carassius carassius", "сазан рыба": "common carp wild carp", "карп рыба": "carp fish pond scales", "кои карп": "koi carp nishikigoi japanese", "форель рыба": "brown trout rainbow trout", "горбуша настоящая": "pink salmon oncorhynchus gorbuscha", "кета рыба": "chum salmon keta oncorhynchus", "нерка рыба": "sockeye salmon red salmon", "сиг рыба": "whitefish coregonus lavaretus cisco", "хариус рыба": "european arctic grayling thymallus", "налим рыба": "burbot freshwater cod lota", "сом обыкновенный": "wels catfish silurus glanis", "сом канальный": "channel catfish ictalurus punctatus", "пиранья": "piranha piranhas amazon teeth", "акула настоящая": "shark fish ocean predator", "акула белая": "great white shark charcharias", "акула тигровая": "tiger shark galeocerdo cuvier", "акула китовая": "whale shark rhincodon typus", "акула молот": "hammerhead shark sphyrna hammer", "акула девочка": "shark girl mermaid anime", "акула мальчик": "shark boy anime hoodie", "скат рыба": "stingray ray fish flat", "манта скат": "manta ray giant devil", "морской конек": "seahorse hippocampus fish ocean", "морской дракон тряпичник": "weedy seadragon leafy seadragon", "фугу рыба повар": "pufferfish blowfish fugu toxic", "рыба клоун": "clownfish amphiprion ocellaris nemo", "рыба хирург": "blue tang surgeonfish regal", "рыба ангел морская": "emperor angelfish queen angelfish", "рыба наполеон": "humphead wrasse napoleon cheilinus", "рыба попугай": "parrotfish reef colorful beak", "рыба игла": "needlefish garfish long thin", "рыба меч": "swordfish xiphias gladius billfish", "парусник рыба": "sailfish istiophorus atlantic pacific", "тунец": "bluefin tuna southern northern", "макрель рыба": "atlantic chub spanish king", "сельдь рыба": "atlantic herring clupea harengus", "шпроты рыба": "sprats baltic sprat sprattus", "килька рыба": "kilka sprat caspian kilka", "хамса рыба": "european anchovy engraulis encrasicolus", "тюлька рыба": "caspian tyulka clupeonella caspia", "сардина рыба": "sardine pilchard sardinella sardina", "анчоус рыба": "anchovy engraulis encrasicolus mediterranean", "ставрида рыба": "atlantic horse mackerel scad", "скумбрия рыба": "atlantic mackerel scomber scombrus", "лосось настоящий": "atlantic salmon salmo salar", "дунайский лосось": "huchen hucho hucho danube", "таймень рыба": "taimen siberian giant trout", "ленок рыба": "lenok trout taimen cousin", "кумжа рыба": "brown trout sea trout", "ручьевая форель": "brook trout salvelinus fontinalis", "радужная форель": "rainbow trout steelhead oncorhynchus", "палия рыба": "arctic char salvelinus alpinus", "омул рыба": "baikal omul coregonus migratorius", "голомянка рыба": "baikal oilfish golomyanka comiss", "бычок рыба": "goby fish bullhead bottom", "ерш рыба": "european ruffe gymnocephalus cernua", "подкаменщик рыба": "sculpin bullhead cottus gobio", "треска рыба": "atlantic cod gadus morhua", "пикша рыба": "haddock melanogrammus aeglefinus cod", "хек рыба": "european hake merluccius merluccius", "минтай рыба": "alaska pollock gadus chalcogrammus", "путассу рыба": "blue whiting micromesistius poutassou", "сайда рыба": "coley saithe pollock pollachius", "зубатка рыба": "atlantic wolffish anarhichas lupus", "палтус рыба": "atlantic halibut hippoglossus hippoglossus", "камбала рыба": "european flounder platichthys flesus", "морской язык": "dover sole solea solea", "химера рыба": "chimaera ratfish ghost shark", "угорь рыба": "european eel anguilla anguilla", "электрический угорь": "electric eel electrophorus electricus", "мурена рыба": "moray eel reef predator", "конгер угорь": "conger eel sea giant", "рыба лунная": "ocean sunfish mola mola", "рыба капля": "blobfish psychrolutes marcidus deep", "рыба летучая": "flying fish exocoetidae ocean", "динозавр настоящий": "dinosaur extinct fossil prehistoric", "динозавр": "dinosaur dino rex jurassic", "тираннозавр": "tyrannosaurus rex t rex", "тирекс": "t rex tyrannosaurus rex", "трицератопс": "triceratops dinosaur horns frill", "стегозавр": "stegosaurus dinosaur plates spikes", "брахиозавр": "brachiosaurus sauropod long neck", "диплодок": "diplodocus sauropod long tail", "аллозавр": "allosaurus theropod dinosaur jurassic", "велociраптор": "velociraptor dinosaur pack jurassic", "велоцираптор": "velociraptor raptor dinosaur pack", "раптор динозавр": "raptor velociraptor dinosaur pack", "спинозавр": "spinosaurus dinosaur sail spines", "анкylosaurus": "ankylosaurus armored dinosaur club", "анкилозавр": "ankylosaurus armored dinosaur tail", "пахицефалозавр": "pachycephalosaurus dome head dinosaur", "протоцератопс": "protoceratops dinosaur small frill", "паразауролоф": "parasaurolophus crest dinosaur hadrosaur", "майазавра": "maiasaura duck bill dinosaur", "гигантский ленивец": "giant ground sloth megatherium", "мамонт шерстистый": "woolly mammoth mammuthus primigenius", "мамонт": "mammoth woolly elephant extinct", "мастодонт": "mastodon mammmut americanum elephant", "саблезубый тигр": "saber tooth tiger smilodon", "смилодон": "smilodon saber tooth cat", "гигантский медведь": "giant short faced bear", "додо": "dodo bird extinct mauritius", "моа птица": "moa giant bird extinct", "эпиорнис": "elephant bird madagascar extinct", "птерозавр": "pterosaur flying reptile wings", "птеродактиль": "pterodactyl pterodactylus antiquus flying", "плезиозавр": "plesiosaur marine reptile long", "ихтиозавр": "ichthyosaur dolphin fish lizard", "мозазавр": "mosasaurus marine reptile giant", "архелон": "archelon sea turtle giant", "трилобит": "trilobite extinct arthropod ocean", "мегалодон": "megalodon giant shark extinct", "черепаха настоящая": "turtle reptile shell dominos", "черепаха сухопутная": "land tortoise turtle shell", "черепаха морская": "sea turtle ocean shell", "черепаха зеленая морская": "green sea turtle chelonia", "черепаха каретта настоящая": "loggerhead sea turtle caretta", "черепаха бисса": "hawksbill sea turtle ere", "черепаха кожистая": "leatherback sea turtle dermochelys", "черепашка ниндзя": "ninja turtle teen mutant", "микеланджело черепашка": "michelangelo ninja turtle orange", "донателло черепашка": "donatello ninja turtle purple", "рафаэль черепашка": "raphael ninja turtle red", "леонардо черепашка": "leonardo ninja turtle blue", "шреддер черепашки": "shredder villain ninja turtles", "ящерица настоящая": "lizard reptile gecko skink", "геккон обычный": "common gecko wall house", "геккон леопардовый": "leopard gecko eublepharis macularius", "хамелеон": "chameleon lizard color change", "игуана": "green iguana iguana iguana", "варан": "monitor lizard varanus salvator", "комодский варан": "komodo dragon varanus komodoensis", "ядозуб мексиканский": "gila monster heloderma suspectum", "тегу ящерица": "argentine black white tegu", "сцинк": "skink lizard smooth scales", "агама бородатая": "bearded dragon pogona vitticeps", "сцинк синеязыкий": "blue tongue skink tiliqua", "геккон хохлатый": "crested gecko rhacodactylus ciliatus", "геккон летающий": "flying gecko gecko uli", "василиск шлемоносный": "plumed basilisk basiliscus plumifrons", "ящерица без ног это не змея": "legless lizard not snake", "змея настоящая": "snake reptile order serpentes", "змея ядовитая": "venomous snake poisonous reptile", "змея неядовитая": "nonvenomous harmless snake constrictor", "питон тигровый настоящий": "burmese python python bivittatus", "питон сетчатый": "reticulated python malayopython reticulatus", "питон королевский": "ball python royal python", "питон бирманский": "burmese python python bivittatus", "питон ромбический африканский": "african rock python python", "удав настоящий": "boa constrictor red tail", "удав радужный": "rainbow boa epicrates cenchria", "анаконда зеленая": "green anaconda eunectes murinus", "анаконда желтая": "yellow anaconda eunectes notaeus", "королевская кобра": "king cobra ophiophagus hannah", "кобра настоящая": "cobra snake hood venom", "кобра очковая": "indian cobra naja naja", "египетская кобра": "egyptian cobra naja haje", "черная мамба": "black mamba dendroaspis polylepis", "зеленая мамба": "green mambas western eastern", "гадюка обыкновенная": "common adder vipera berus", "гадюка степная": "steppe viper vipera renardi", "гадюка кавказская": "caucasian pit viper caucasian", "гадюка закавказская армения": "armenian viper vipera raddei", "гадюка никольского": "nikolsky viper vipera nikolskii", "гремучая змея настоящая": "rattlesnake venom pit viper", "гремучник техасский": "western diamondback rattlesnake crotalus", "ромбический гремучник восточный": "eastern diamondback rattlesnake crotalus", "тигровый гремучник": "tiger rattlesnake crotalus tigris", "полосатый гремучник": "western rattlesnake crotalus oreganus", "мокасиновая змея водяная": "cottonmouth water moccasin agkistrodon", "медноголовый щитомордник": "southern copperhead agkistrodon contortrix", "коралловый аспид": "coral snake venom red", "крайта ленточный": "banded krait bungarus fasciatus", "крайта синий": "blue krait bungarus candidus", "гремучая змея австралийская": "australian rattlesnake death adder", "тайпан внутренний": "inland taipan oxyuranus microlepidotus", "тайпан прибрежный": "coastal taipan oxyuranus scutellaris", "бумсленг африканский": "boomslang dispholidus typus venom", "маисовый полоз": "corn snake pantherophis guttatus", "узорчатый полоз": "russian rat snake elaphe", "амурский полоз": "amur rat snake elaphe", "молочная змея гондурасская": "honduran milk snake lampropeltis", "королевская змея калифорнийская": "california kingsnake lampropeltis californiae", "молочная змея": "milk snake lampropeltis triangulum", "сарматский полоз": "zamenis sauromates sarmatian rat", "леопардовый полоз": "zamenis situla leopard snake", "ящеричная змея": "montpellier snake malpolon monspessulanus", "кошачья змея бойга": "boiga cat snake venom", "морская змея пеламида": "yellow bellied sea snake", "кольчатый крайт": "banded krait bungarus fasciatus", "ленточная крайта": "many banded krait bungarus", "шумящая гадюка": "puff adder bitis arietans", "габонская гадюка": "gaboon viper bitis gabonica", "носорогая гадюка": "rhinoceros viper bitis nasicornis", "песочная эфа": "saw scaled viper carpet", "чешуйчатая эфа": "echis carinatus saw scaled", "гюрза настоящая": "levantine viper macrovipera lebetina", "кавказская гадюка настоящая": "caucasus viper vipera kaznakovi", "степная гадюка настоящая": "steppe viper vipera renardi", "гадюка никольского настоящая": "nikolsky adder vipera nikolskii", "гадюка латасти": "lataste viper vipera latastei", "гадюка аспис": "asp viper vipera aspis", "гадюка шведская": "swedish adder vipera berus", "щитомордник палласа": "pallas pit viper halys", "щитомордник обыкновенный": "halys pit viper gloydius", "щитомордник уссурийский": "ussuri pit viper gloydius", "щитомордник гималайский": "himalayan pit viper gloydius", "щитомордник многоцветный": "manybuster multicolor pit viper", "щитомордник средний": "middle pit viper gloydius", "щитомордник саккалинский": "sakhalin pit viper gloydius", "щитомордник каменный": "stone pit viper protobothrops", "кошачьеглазая змея": "cat eyed snake leptodeira", "цепкохвостый ботропс": "eyelash viper bothriechis schlegelii", "фер де ланс": "terciopelo fer de lance", "бушмейстер настоящий": "bushmaster lachesis muta pit", "каскавелла": "cascabel crotalus durissus rattlesnake", "техасский гремучник настоящий": "western diamondback rattlesnake crotalus", "ромбический гремучник настоящий": "eastern diamondback rattlesnake crotalus", "тигровый гремучник настоящий": "tiger rattlesnake crotalus tigris", "полосатый гремучник западный": "western rattlesnake crotalus oreganus", "морская змея кольчатая": "ringed sea snake hydrophis", "пеламида двуцветная": "yellow bellied sea snake", "крайта настоящий": "krait bungarus snakes elapid_fixed", "кобра моноклевая": "monocled cobra naja kaouthia", "кобра индокитайская": "indochinese spitting cobra naja", "кобра среднеазиатская": "central asian cobra naja", "кобра королевская настоящая": "king cobra ophiophagus hannah", "гадюка болотная": "swamp viper agkistrodon cottonmouth", "гадюка песечная": "sandy desert horned viper", "гадюка рогатая": "horned desert viper cerastes", "гадюка австралийская": "australian death adder acanthophis", "гадюка африканская": "african burrowing asp atractaspis", "гадюка американская": "american copperhead cottonmouth pit", "жаба настоящая": "toad amphibian warty bufonidae", "жаба ага настоящая": "cane toad rhinella marina", "лягушка настоящая": "frog amphibian anura jump", "лягушка зеленая": "green frog pond lake", "лягушка древесная": "american green tree frog", "квакша настоящая": "tree frog hylidae arboreal", "древолаз ядовитый": "poison dart frog dendrobatidae", "лягушка ядовитая красная": "strawberry poison dart frog", "лягушка клоун": "clown tree frog dendropsophus", "лягушка помидор": "tomato frog dyscophus antongilli", "лягушка стеклянная": "glass frog centrolenidae translucent", "лягушка рогатая": "pacman frog ceratophrys ornate", "лягушка бык американская": "american bullfrog lithobates catesbeianus", "лягушка озерная": "marsh frog pelophylax ridibundus", "лягушка прудовая": "pool frog pelophylax lessonae", "лягушка травяная": "common frog rana temporaria", "лягушка остромордая": "agile frog rana dalmatina", "лягушка сибирская": "siberian wood frog rana", "лягушка дальневосточная": "far eastern brown frog", "чесночница обыкновенная": "common spadefoot toad pelobates", "жерлянка настоящая": "fire belly toad bombina", "жерлянка краснобрюхая": "red bellied toad bombina", "тритон гребенчатый": "great crested newt triturus", "тритон обыкновенный": "smooth newt lissotriton vulgaris", "тритон альпийский": "alpine newt ichthyosaura alpestris", "саламандра пятнистая": "fire salamander salamandra salamandra", "саламандра гигантская": "giant salamander japanese hellbender", "аксолотль розовый": "axolotl ambystoma mexicanum pink", "протей европейский": "olm proteus anguinus cave", "жерлянка желтобрюхая": "yellow bellied toad bombina", "бабочка": "butterfly insect colorful wings", "мотылек": "moth night butterfly dusty", "бабочка монарх": "monarch butterfly dana us", "бабочка махаон": "swallowtail butterfly papilio machaon", "бабочка аполлон": "apollo butterfly parnassius apollo", "голубянка бабочка": "blue butterfly lycaenidae small", "адмирал бабочка": "red admiral butterfly vanessa", "траурница бабочка": "mourning cloak butterfly nymphalis", "павлиний глаз бабочка": "peacock butterfly aglais io", "крапивница бабочка": "small tortoiseshell butterfly aglais", "лимонница бабочка": "brimstone butterfly gonopteryx rhamni", "бражник бабочка": "hawkmoth hummingbird moth large", "бражник мертвая голова": "death head hawkmoth acherontia", "совка бабочка": "underwing moth noctuid brown", "медведица бабочка": "tiger moth arctiinae red", "шелкопряд бабочка": "silkmoth butterfly bombyx mori", "шелкопряд": "silkworm moth bombyx mori", "моль одежда": "clothes moth webbing case", "пчела": "honey bee apis mellifera", "шмель": "bumblebee fluffy bee large", "оса": "wasp insect yellow black", "шершень": "hornet large wasp sting", "муравей": "ant insect small colony", "муравей рыжий лесной": "red wood ant formica", "муравей черный садовый": "black garden ant lasius", "термиты": "termites white ants colony", "кузнечик": "grasshopper green insect chirp", "саранча": "locust grasshopper swarm plague", "сверчок": "cricket black chirp night", "сверчок полевой": "field cricket gryllus campestris", "цикада": "cicada insect loud buzz", "тля": "aphid small green pest", "клоп постельный": "bed bug cimex lectularius", "клоп щитник": "shield bug stink bug", "клоп вонючий": "brown marmorated stink bug", "божья коровка": "ladybug ladybird beetle coccinellidae", "жук": "beetle insect coleoptera elytra", "майский жук": "may beetle cockchafer melolontha", "жук скарабей": "scarab beetle scarabaeidae dung", "жук носорог": "rhinoceros beetle horn giant", "жук олень": "stag beetle lucanidae mandibles", "жужелица жук": "ground beetle carabidae black", "колорадский жук": "colorado potato beetle leptinotarsus", "долгоносик жук": "weevil beetle snout pest", "жук могильщик": "burying beetle sexton beetle", "жук навозник": "dung beetle scarab ball", "светлячок": "firefly lightning bug glow", "комар": "mosquito culicidae biting female", "комар обычный": "common mosquito culex pipiens", "москит": "sandfly phlebotomus tiny biting", "мошка": "blackfly simuliidae gnat small", "мокрец": "biting midge ceratopogonidae no-see-um", "слепень": "horsefly deerfly tabanus large", "овод": "botfly gadfly nose cattle", "муха": "house fly insect buzz", "муха цеце": "tsetse fly glossina blood", "муха мясная": "blowfly green bottle bluebottle", "муха журчалка": "hoverfly syrphidae mimics wasp", "таракан": "cockroach insect kitchen pest", "таракан рыжий": "german cockroach blattella germanica", "таракан черный": "oriental cockroach blatta orientalis", "таракан мадагаскарский": "madagascar hissing cockroach gromphadorhina", "таракан американский": "american cockroach periplaneta americana", "богомол": "mantis praying mantis insect", "богомол обыкновенный": "european mantis mantis religiosa", "палочник": "stick insect phasmid camouflage", "кузнечик зеленый настоящий": "green katydid bush cricket", "усач жук": "longhorn beetle cerambycidae antennae", "паук": "spider arachnid eight legs", "паук крестовик": "cross orbweaver spider araneus", "паук птицеед голиаф": "goliath birdeater tarantula theraphosa", "тарантул настоящий": "tarantula hairy spider venom", "паук скакунчик": "jumping spider salticidae small", "паук домашний": "house spider common funnel", "паук кругопряд": "orb weaver spider garden", "паук волк": "wolf spider lycosidae hunting", "паук банановая вдова": "brazilian wandering spider phoneutria", "паук красноспинный": "redback spider australia latrodectus", "черная вдова настоящий": "black widow latrodectus mactans", "каракурт степной": "steppe black widow latrodectus", "скорпион": "scorpion arachnid desert tail", "скорпион императорский": "emperor scorpion pandinus imperator", "скорпион желтый израильский": "yellow scorpion leiurus quinquestriatus", "скорпион черный африканский": "androctonus crassicauda arab fat", "клещ": "tick arachnid blood parasite", "клещ собачий": "american dog tick dermacentor", "клещ энцефалитный таежный": "taiga tick ixodes persulcatus", "клещ чесоточный": "scabies mite sarcoptes scabiei", "клещ демодекс": "demodex mite follicle face", "клещ пылевой": "house dust mite dermatophagoides", "многоножка": "centipede millipede many legs", "сколопендра": "centipede scolopendra venom bite", "кивсяк": "millipede diplopoda detritivore many", "сороконожка домашняя": "house centipede scutigera coleoptrata", "червь дождевой": "earthworm lumbricus terrestris compost", "пиявка": "leech hirudinida blood sucker", "пиявка медицинская": "medicinal leech hirudo medicinalis", "слизень": "slug gastropod mollusk no", "улитка садовая": "garden snail corn u", "улитка виноградная": "roman snail helix pomatia", "ахатина улитка гигантская": "giant african snail achatina", "моллюск": "mollusc mollusk clam oyster", "мидия морская": "mussel shell seafood black", "устрица": "oyster shell seafood pearl", "гребешок моллюск": "scallop pecten shell seafood", "кальмар": "squid squid loligo oceanic", "кальмар гигантский": "giant squid architeuthis dux", "осьминог": "octopus cephalopod eight arms", "осьминог настоящий": "octopus sea arms suckers", "каракатица": "cuttlefish sepia cephalopod colour", "наутилус": "nautilus chambered nautilus spiral", "морская звезда": "starfish sea star asteroid", "морской еж": "sea urchin echinoid ocean", "голотурия": "sea cucumber holothurian echinoderm", "морская анемона": "sea anemone actiniaria coral", "коралл": "coral reef polyp cnidarian", "медуза": "jellyfish cnidarian bell tentacles", "медуза настоящая": "moon jellyfish aurelia aurita", "медуза коробчатая": "box jellyfish cubozoa chironex", "португальский кораблик": "portuguese man o war", "сифонофора глубоководная": "siphonophore colony deep sea", "полип коралловый": "coral polyp tiny cnidarian", "губка морская": "sea sponge porifera filter", "морская губка": "marine sponge bath sponge", "собака породы корги": "corgi dog", "врач мужчина": "doctor man", "красивая девушка": "beautiful girl"});
const GALLERY_SMART_PHRASES = [
    ['накачанного мужика','muscular man'],['накачанный мужик','muscular man'],['сильного мужчину','strong man'],['сильный мужчина','strong man'],
    ['сильного парня','strong boy'],['сильный парень','strong boy'],['мужик качок','muscular man'],['качок мужик','muscular man'],
    ['аниме девушка','anime girl'],['аниме-девушка','anime girl'],['девушка аниме','anime girl'],['милая девушка','cute girl'],['красивая девушка','beautiful girl'],
    ['рыцарь в доспехах','armored knight'],['средневековый рыцарь','medieval knight'],['рыцарь средневековый','medieval knight'],
    ['пирата капитана','pirate captain'],['капитан пират','pirate captain'],['морской капитан','sea captain sailor'],
    ['полицейского','police officer'],['полицейский офицер','police officer'],['врача мужчину','doctor man'],['мужчину врача','doctor man'],
    ['учителя мужчину','male teacher man'],['учитель мужчина','male teacher man'],['учительницу','female teacher woman'],
    ['охотника на монстров','monster hunter'],['ведьмак настоящий','witcher monster hunter'],
    ['человека паука','spiderman'],['супергероя','superhero'],['железного человека','iron man superhero robot'],
    ['девушку в платье','girl dress'],['девушка в платье','girl dress'],['парня в костюме','boy in suit man in suit'],
    ['мужчину в костюме','man in suit'],['девушку с длинными волосами','girl long hair'],['парня с бородой','bearded man boy beard'],
    ['лысого мужчину','bald man'],['лысый мужик','bald man'],['мужчину с бородой','bearded man'],['бородатого мужика','bearded man'],
    ['зомби апокалипсис','zombie apocalypse survivor'],['выжившего после апокалипсиса','apocalypse survivor']
];
function gallerySmartNormalize(text) {
    return String(text || '').toLowerCase().replace(/ё/g, 'е').replace(/[«»"']/g, ' ').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function gallerySmartQuery(raw) {
    let text = gallerySmartNormalize(raw);
    if (!text) return '';
    GALLERY_SMART_PHRASES.forEach(([from, to]) => { text = text.split(from).join(' ' + to + ' '); });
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
            if (GALLERY_SMART_DICT.hasOwnProperty(cand)) { matched = cand; break; }
        }
        if (matched) {
            pushVal(GALLERY_SMART_DICT[matched]);
            i += matched.split(' ').length;
            continue;
        }
        const w = words[i];
        if (GALLERY_SMART_DICT.hasOwnProperty(w)) {
            pushVal(GALLERY_SMART_DICT[w]);
        } else {
            // Склонения: грубо отрезаем русские окончания, пробуем корень в словаре ещё раз.
            const stem = w.replace(/(ого|его|ому|ему|ым|ом|ах|ях|ую|юю|ая|яя|ое|ые|ий|ой|ать|ить|ешь|ет|ут|ют|а|я|у|ю|е|и|о|ы)$/,'');
            if (stem && stem !== w && GALLERY_SMART_DICT[stem]) pushVal(GALLERY_SMART_DICT[stem]);
            else if (/[a-z]/.test(w)) pushVal(w);
            else if (/^\d+$/.test(w)) pushVal(w);
            // незнакомое русское слово без перевода пропускаем: каталог его всё равно не найдёт
        }
        i++;
    }
    let query = out.join(' ').replace(/\s+/g, ' ').trim();
    if (!query) return '';
    return query;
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

function galleryUrl(cat, page) {
    const smart = gallerySmartQuery(gallerySmartSearchText());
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
function gallerySearchWords() {
    const q = gallerySmartQuery(gallerySmartSearchText());
    return q ? q.toLowerCase().split(/\s+/).filter(Boolean) : [];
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
function runGallerySmartSearch() {
    const raw = gallerySmartSearchText();
    if (!raw) {
        gallerySetSmartHint('Пиши как угодно: учитель, сильный мужчина, пират, аниме девушка. Найдём похожие скины в каталоге.');
        loadGallery(galleryCat === 'smart' ? 'popular' : galleryCat);
        return;
    }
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
                    const ctx = canvas.getContext('2d');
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
            const ctx = canvas.getContext('2d');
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
            const ctx = canvas.getContext('2d');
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
        const ctx = canvas.getContext('2d');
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

async function openWorkshop() {
    if (!ui.workshopOverlay) return;
    workshopTrigger = document.activeElement;
    pushSheet('workshop');
    ui.workshopOverlay.hidden = false;
    document.body.classList.add('sheet-open');
    updateBackButton();
    ui.workshopClose.focus();
    renderWorkshopColors();
    syncWorkshopTools();
    const sheet = ui.workshopOverlay.querySelector('.passport-sheet');
    const boxWidth = (sheet && sheet.clientWidth ? sheet.clientWidth : 380) - 40;
    workshopScale = WORKSHOP_SCALES.filter((scale) => 64 * scale <= boxWidth).pop() || 4;
    setWorkshopView(workshopView);
    const viewerOk = ensureWorkshopViewer();
    if (viewerOk) { applyWorkshop3dZoom(); resumeViewerIfVisible(workshopViewer); resizeWorkshopViewer(); }
    const nick = ui.nickname.textContent.trim();
    if (!workshopTex || workshopNick !== nick) await loadWorkshopTexture();
    else drawWorkshop();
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
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 512, 512);
    ctx.drawImage(workshopTex, 0, 0, 512, 512);
    const template = workshopGridTemplateCanvas();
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
    workshopViewer.controls.enableRotate = workshopView === '3d' && workshopTool === 'move';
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
    const blobUrl = await skinBlobUrl(skinUrl(nick || 'Steve'));
    if (blobUrl) image = await loadImageSafe(blobUrl, 8000);
    if (blobUrl.indexOf('blob:') === 0) URL.revokeObjectURL(blobUrl);

    if (image) {
        const fixed = legacySkinTo64x64(image) || image;
        ctx.clearRect(0, 0, 64, 64);
        ctx.drawImage(fixed, 0, 0, 64, 64);
    } else {
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(0, 0, 64, 64);
    }

    workshopTex = canvas;
    workshopNick = nick;
    workshopUndoStack = [];
    workshopRedoStack = [];
    drawWorkshop();
    syncWorkshopModel();
    renderWorkshopColors();
    if (!ui.workshopOverlay.hidden) {
        ui.workshopSub.textContent = nick ? nick + ' · рисуй пиксели' : 'Рисуй пиксели';
    }
}

function drawWorkshop() {
    if (!workshopTex || !ui.workshopCanvas) return;
    const canvas = ui.workshopCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scale = workshopScale;
    canvas.width = 64 * scale;
    canvas.height = 64 * scale;
    canvas.style.width = canvas.width + 'px';
    canvas.style.height = canvas.height + 'px';
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(workshopTex, 0, 0, canvas.width, canvas.height);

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
        ['pick', ui.workshopPick]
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

function workshopSnapshot() {
    if (!workshopTex) return;
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    workshopUndoStack.push(ctx.getImageData(0, 0, 64, 64));
    if (workshopUndoStack.length > 25) workshopUndoStack.shift();
    workshopRedoStack = [];
}

function workshopApplyState(state) {
    if (!workshopTex || !state) return;
    const ctx = workshopTex.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(state, 0, 0);
    if (workshopView === '2d') drawWorkshop();
    syncWorkshopModel();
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
    if (workshopView === '2d') drawWorkshop();
    syncWorkshopModel();
}

function workshopPaintEvent(event, first) {
    if (!first && (workshopTool === 'fill' || workshopTool === 'pick')) return;
    const point = workshopTexelAt(event);
    if (!point) return;
    workshopPaintTexel(point);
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
        if (Math.abs(dcy) > 4) workshopPan(dcy > 0 ? 0.08 : -0.08);
    } else if (workshopView === '2d' && ui.workshopScroll) {
        ui.workshopScroll.scrollLeft += dcx;
        ui.workshopScroll.scrollTop += dcy;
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
    if (ratio <= 0.65 || ratio >= 1.45) return;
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
    if (workshopView === '3d' && workshopTool === 'move' && !workshopPointers.size) return;
    event.preventDefault();
    const target = event.currentTarget;
    if (target && target.setPointerCapture) {
        try { target.setPointerCapture(event.pointerId); } catch (e) {  }
    }
    workshopPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (workshopPointers.size >= 2) {
        workshopPinch = { dist: workshopPinchDist(), step: 0 };
        workshopGesture = null;
        workshopDrawing = false;
        workshopSyncGesture();
        return;
    }
    workshopDrawing = true;
    workshopSnapshot();
    syncWorkshopTools();
    workshopPaintEvent(event, true);
}

function workshopPointerMove(event) {
    if (workshopPointers.has(event.pointerId)) {
        workshopPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (workshopPinch && workshopPointers.size >= 2) {
        event.preventDefault();
        workshopApplyPinch();
        workshopSyncGesture();
        return;
    }
    if (!workshopDrawing) return;
    event.preventDefault();
    workshopPaintEvent(event, false);
}

function stopWorkshopDrawing(event) {
    if (event && event.pointerId !== undefined) workshopPointers.delete(event.pointerId);
    if (workshopPointers.size < 2) { workshopPinch = null; workshopGesture = null; }
    if (workshopPointers.size === 0) workshopDrawing = false;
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
    const wrapper = workshopViewer.playerWrapper;
    if (wrapper && wrapper.position && typeof wrapper.position.y === 'number') {
        // Сдвигаем саму модель: камера смотрит в центр, так видны голова и ноги при приближении.
        // Луч выбора пикселя считается по матрицам мира, поэтому рисование не ломается.
        wrapper.position.y = workshopPanY;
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

async function saveWorkshopPng() {
    if (!workshopTex) return;
    const btn = ui.workshopSave;
    btn.disabled = true;
    const oldHtml = btn.innerHTML;
    btn.textContent = '⏳ Готовим файл...';
    try {
        // Чистый холст 64x64 без сетки: готовая развёртка для игры.
        const clean = document.createElement('canvas');
        clean.width = 64;
        clean.height = 64;
        const cctx = clean.getContext('2d');
        if (!cctx) throw new Error('ctx');
        cctx.imageSmoothingEnabled = false;
        cctx.drawImage(workshopTex, 0, 0, 64, 64);
        const blob = await new Promise((resolve) => clean.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('blob');
        const safe = String(workshopNick || 'skin').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'skin';
        const fileName = safe + '-skin-64x64.png';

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

        // 2) Telegram отклонил прямую загрузку - окно «Поделиться» телефона.
        if (typeof File === 'function' && navigator.canShare) {
            const file = new File([blob], fileName, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({ files: [file], title: 'Скин ' + safe, text: 'Развёртка скина 64x64 из Minecraft Hub' });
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
    if (readStorage(SEEN_KEY) === APP_VERSION) return;
    setTimeout(openWhatsNew, 700);
}

function cacheElements() {
    ui.toast = $('toast');
    ui.snow = $('snow');
    ui.themeBtn = $('themeBtn');
    ui.blurBtn = $('blurBtn');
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
    ui.workshopBtn = $('workshopBtn');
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
    ui.workshopMove = $('workshopMove');
    ui.workshopBrush = $('workshopBrush');
    ui.workshopEraser = $('workshopEraser');
    ui.workshopFill = $('workshopFill');
    ui.workshopPick = $('workshopPick');
    ui.workshopUndo = $('workshopUndo');
    ui.workshopRedo = $('workshopRedo');
    ui.workshopView3d = $('workshopView3d');
    ui.workshopView2d = $('workshopView2d');
    ui.workshopZoomIn = $('workshopZoomIn');
    ui.workshopZoomOut = $('workshopZoomOut');
    ui.workshopSave = $('workshopSave');
    ui.workshopPanUp = $('workshopPanUp');
    ui.workshopPanDown = $('workshopPanDown');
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
    ui.workshopUndo.addEventListener('click', workshopUndo);
    ui.workshopRedo.addEventListener('click', workshopRedo);
    ui.workshopView3d.addEventListener('click', () => setWorkshopView('3d'));
    ui.workshopView2d.addEventListener('click', () => setWorkshopView('2d'));
    ui.workshopZoomIn.addEventListener('click', () => workshopZoom(1));
    if (ui.workshopPanUp) ui.workshopPanUp.addEventListener('click', () => workshopPan(-0.45));
    if (ui.workshopPanDown) ui.workshopPanDown.addEventListener('click', () => workshopPan(0.45));
    ui.workshopZoomOut.addEventListener('click', () => workshopZoom(-1));
    ui.workshopColor.addEventListener('input', () => {
        workshopColor = ui.workshopColor.value;
        workshopTool = 'brush';
        syncWorkshopColorDot();
        syncWorkshopTools();
    });
    ui.workshopSave.addEventListener('click', saveWorkshopPng);
    [ui.workshopCanvas, ui.workshopCanvas3d].forEach((canvas) => {
        canvas.addEventListener('pointerdown', workshopPointerDown);
        canvas.addEventListener('pointermove', workshopPointerMove);
        canvas.addEventListener('pointerup', stopWorkshopDrawing);
        canvas.addEventListener('pointercancel', stopWorkshopDrawing);
    });
    ui.avatarOverlay.addEventListener('click', (e) => {
        if (e.target === ui.avatarOverlay) closeAvatar();
    });
    ui.changeBtn.addEventListener('click', changeNick);
    ui.copyBtn.addEventListener('click', copyNick);
    ui.shareBtn.addEventListener('click', shareProfile);
    ui.capeBtn.addEventListener('click', cycleGear);
    ui.animationBtn.addEventListener('click', toggleWalking);
    ui.forumBtn.addEventListener('click', openForum);
    ui.passportBtn.addEventListener('click', openPassport);
if (modsUi.btn) modsUi.btn.addEventListener('click', openMods);
if (modsUi.close) modsUi.close.addEventListener('click', closeMods);
if (modsUi.searchBtn) modsUi.searchBtn.addEventListener('click', () => loadMods(true));
if (modsUi.query) modsUi.query.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadMods(true); } });
[modsUi.category, modsUi.loader, modsUi.version, modsUi.sort].forEach(sel => sel && sel.addEventListener('change', () => loadMods(true)));
setupModsFilters();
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

function init() {
    startBootSplash();
    cacheElements();
    initTheme();
    initTelegram();
    updateGearLabel();
    bindEvents();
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
