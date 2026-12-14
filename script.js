
(() => {
'use strict';

// 3D-библиотека лежит в отдельном файле и грузится только когда нужна.
const SKIN_CDNS = [
    'skinview3d.js?v=' + ((document.querySelector('meta[name="app-version"]') || {}).content || '9.24'),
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
Object.assign(GALLERY_SMART_DICT, {"бабушка": "grandmother grandma old woman", "бабуля": "grandmother grandma", "дедушка": "grandfather grandpa old man", "дед": "grandfather old man", "старик": "old man elderly", "старушка": "old woman grandmother", "старый мужчина": "old elderly man", "старая женщина": "old elderly woman", "пожилой мужчина": "elderly old man", "пожилая женщина": "elderly old woman", "молодой парень": "young man boy", "молодая девушка": "young woman girl", "юноша": "young man boy", "девушка молодая": "young girl", "маленький мальчик": "small little boy", "маленькая девочка": "small little girl", "мини человечек": "mini small man", "огромный мужик": "huge giant big man", "гигант настоящий": "real giant huge man", "большой мужик": "big large man", "толстый мужик": "fat chubby man", "толстый парень": "fat chubby boy", "полный мужчина": "chubby fat man", "полная женщина": "chubby fat woman", "худой парень": "thin skinny slim boy", "худой мужик": "thin skinny man", "стройный парень": "slim thin boy", "стройная девушка": "slim thin girl woman", "худая девушка": "thin skinny woman girl", "низкий мужик": "short small man", "высокий мужик": "tall man", "высокий парень": "tall boy man", "высокая девушка": "tall woman girl", "красавица": "beautiful beauty woman", "красавец": "handsome beautiful man", "симпатичный парень": "handsome cute nice looking boy", "симпатичная девушка": "pretty cute beautiful girl", "страшный мужик": "scary man monster", "страшная девушка": "scary horror woman", "жуткий мужик": "creepy scary horror man", "милый парень": "cute handsome boy", "милый мальчик": "cute boy little", "милая девочка": "cute pretty girl little", "лысый парень": "bald boy man", "лысая девушка": "bald woman girl", "бородатый мужик": "bearded man beard", "бородатый парень": "bearded boy man", "мужчина с бородой": "man with beard bearded", "парень с бородой": "boy with beard bearded", "мужчина без бороды": "man clean shaven no beard", "с усами мужик": "mustache man", "мужчина с усами": "man mustache", "борода и усы": "beard and mustache man", "блондинка с длинными волосами": "blonde long hair woman", "блондин с длинными волосами": "blonde long hair man", "девушка с короткими волосами": "girl short hair", "парень с короткой стрижкой": "boy short haircut", "мужчина с короткой стрижкой": "man short haircut", "с короткой стрижкой": "short hair haircut", "с длинными волосами": "long hair", "длинные темные волосы": "long dark hair", "длинные светлые волосы": "long blonde light hair", "светлые волосы": "light blonde hair", "темные волосы": "dark hair", "черные волосы": "black hair", "кудрявый парень": "curly hair boy", "кудрявая девушка": "curly hair girl woman", "кучерявый парень": "curly hair boy", "прямые волосы": "straight hair", "волосы в хвостик": "ponytail hair", "девушка с хвостиком": "girl ponytail hair", "два хвостика": "twin tails ponytail anime", "косички девушка": "girl braids pigtails hair", "волосы косой": "braid hair", "волосы пучком": "bun hair bun hairstyle woman", "прическа": "hairstyle hair", "стрижка": "haircut hairstyle", "ирокез парень": "mohawk punk hair boy", "ирокез девушка": "mohawk punk hair girl", "голубые глаза": "blue eyes", "зеленые глаза": "green eyes", "карие глаза": "brown eyes", "серые глаза": "gray eyes", "разные глаза": "heterochromia eyes different", "один глаз": "one eye cyclops pirate patch", "шрам на лице": "face scar scarred", "шрам": "scar scarred face", "родинка": "mole beauty mark", "веснушки": "freckles freckled face", "тату на лице": "face tattoo tattooed", "татуировка": "tattoo tattooed body", "татуированный мужик": "tattooed man tattoo body", "татуированная девушка": "tattooed woman girl tattoos", "пирсинг": "piercing pierced ear nose", "серьги серьга": "earrings earring pierced", "кольцо в носу": "nose ring piercing nostril", "круглые очки": "round glasses nerd", "солнцезащитные очки": "sunglasses dark glasses cool shades", "черные очки": "black sunglasses shades dark", "клоун настоящий": "real clown circus makeup red nose", "шут настоящий": "real jester medieval clown hat bells", "арлекин": "harlequin jester diamond clown costume", "мим": "mime artist clown black white face silent", "жонглер": "juggler circus performer balls pins clown", "акробат": "acrobat circus performer gymnast aerial", "гимнаст мужчина": "male gymnast athlete circus rings", "гимнастка": "gymnast girl leotard athlete ribbon hoop rings floor exercise olympic young woman", "танцор мужчина": "male dancer ballet performer", "танцовщица": "dancer woman ballet performer", "балерина": "ballerina ballet dancer tutu woman", "музыкант настоящий": "real musician playing instrument", "гитарист настоящий": "real guitarist guitar musician rock", "мужчина с гитарой": "man with guitar guitarist", "девушка с гитарой": "girl with guitar guitarist woman", "пианист настоящий": "real pianist piano musician grand piano", "скрипач настоящий": "real violinist violin musician bow", "скрипачка": "violinist woman violin musician", "певец настоящий": "real singer microphone vocalist performer stage", "певица настоящая": "real singer woman microphone vocalist", "рэпер настоящий": "real rapper hip hop microphone gold chain", "диджей настоящий": "real dj headphones turntable music party", "рокер настоящий": "real rocker leather guitar rock musician", "металлист настоящий": "real metalhead rocker black leather music concert", "художник настоящий": "real artist painter beret palette brush", "живописец": "painter artist canvas brush easel", "скульптор настоящий": "real sculptor chisel stone statue workshop", "фотограф настоящий": "real photographer camera lens studio paparazzi", "писатель настоящий": "real writer author typewriter books pen", "поэт": "poet writer verse rhyme laurel book", "актер настоящий": "real actor theatre stage costume mask", "актриса настоящая": "real actress theatre stage woman costume", "модель настоящая": "real fashion model runway magazine woman", "манекенщица": "fashion model woman runway dress", "дизайнер настоящий": "real designer fashion sketch studio clothes", "архитектор настоящий": "real architect blueprint building helmet drawing", "учитель начальных классов": "elementary school teacher kids classroom", "учительница начальных классов": "elementary school teacher woman kids", "воспитатель детского сада": "kindergarten teacher educator man kids", "воспитательница детского сада": "kindergarten teacher woman kids nursery", "няня": "nanny babysitter woman children home", "гувернантка": "governess nanny tutor woman victorian", "наставник": "mentor teacher tutor guide master", "тренер настоящий": "real coach trainer whistle tracksuit gym", "инструктор": "instructor coach trainer teacher gym military", "спортивный судья": "sports referee judge whistle umpire", "судья": "judge court robe gavel lawyer justice", "врач хирург": "surgeon doctor surgery scalpel operating room", "хирург": "surgeon doctor operating mask scalpel", "терапевт": "therapist doctor physician clinic stethoscope", "стоматолог": "dentist doctor teeth drill clinic chair", "дантист": "dentist teeth dental clinic", "офтальмолог": "eye doctor ophthalmologist glasses clinic", "ветеринар": "veterinarian animal doctor clinic dog cat", "фармацевт": "pharmacist apothecary pills shop white coat", "аптекарь": "pharmacist apothecary old shop mortar herbs", "медбрат": "male nurse medic hospital scrubs man", "фельдшер": "medic paramedic nurse ambulance rural", "санитар": "orderly medic hospital stretcher man", "психиатр": "psychiatrist doctor mind couch brain", "психолог": "psychologist therapist couch talk mind", "логопед": "speech therapist teacher children clinic tongue", "полицейская женщина": "policewoman police officer woman uniform cap badge", "полицейская": "policewoman woman police uniform", "гаишник": "traffic police officer road uniform cap inspector", "инспектор полиции": "police inspector officer badge detective", "детектив настоящий": "real detective investigator coat hat magnifier noir", "сыщик": "detective investigator private eye coat hat", "следователь": "investigator detective police case files coat", "охранник настоящий": "real security guard uniform cap earpiece", "ночной сторож": "night watchman security guard flashlight building", "телохранитель настоящий": "real bodyguard suit sunglasses earpiece muscular", "тюремный охранник": "prison guard warden officer uniform bars", "пожарный": "firefighter fireman helmet axe truck rescue flames uniform", "спасатель": "rescuer lifeguard savior emergency orange uniform", "спасатель на пляже": "lifeguard beach rescuer whistle red swim", "спасатель мчс": "emergency rescuer firefighter orange helmet", "водолаз": "diver scuba diver underwater helmet tank sea", "дайвер настоящий": "real scuba diver tank fins mask underwater ocean", "подводник": "submarine sailor navy diver underwater boat", "солдат срочник": "conscript soldier army boy uniform helmet rifle", "спецназовец": "special forces soldier swat helmet mask rifle black", "десантник": "paratrooper airborne soldier beret rifle jump", "морпех": "marine soldier navy corps uniform rifle beach landing", "моряк военный": "navy sailor military uniform cap ship", "офицер настоящий": "real officer military uniform medals sword cap", "генерал настоящий": "real general military uniform medals stars cap", "майор": "major officer military uniform epaulettes", "капрал": "corporal soldier officer stripes army uniform", "сержант": "sergeant soldier officer army stripes uniform", "адмирал": "admiral navy general uniform gold cap ship fleet", "командир настоящий": "real commander leader officer map headquarters", "боец специальный": "special soldier fighter fighter operator swat", "штурмовик": "assault soldier stormtrooper rifle helmet attack", "снайпер настоящий": "real sniper soldier camouflage scope rifle ghillie", "пулеметчик": "machine gunner soldier m240 helmet ammo belt", "минометчик": "mortar soldier gunner tube team", "сапер": "sapper engineer soldier bomb detector minefield", "минер": "sapper miner soldier explosives engineer combat", "пилот истребителя": "fighter pilot jet helmet suit aircraft cockpit", "летчик настоящий": "real pilot aviator cap goggles jacket plane", "стюардесса": "flight attendant stewardess woman air hostess uniform cabin crew", "стюард мужчина": "male flight attendant steward cabin crew uniform", "бортпроводник": "flight attendant steward cabin uniform plane", "дирижер оркестра": "orchestra conductor baton tuxedo music hall", "капитан корабля": "ship captain sailor white cap uniform bridge sea", "шкипер": "skipper sailor captain boat yacht sea cap", "лоцман": "harbor pilot sailor port ship guide", "рыбак настоящий": "real fisherman fisher boat net rod sea lake", "моряк настоящий": "real sailor sea navy boat ocean waves", "пират настоящий": "real pirate sailor ship treasure eyepatch parrot", "корсар": "corsair pirate privateer ship letter marque sailor", "флибустьер": "buccaneer pirate caribbean ship golde", "строитель дома": "house builder construction worker helmet vest bricks", "каменщик": "mason bricklayer builder stone wall trowel", "плотник": "carpenter builder woodworker hammer wood planks", "столяр": "carpenter joiner woodworker workshop tools furniture", "сантехник": "plumber wrench pipes bathroom mechanic overalls", "электрик настоящий": "real electrician wires helmet tools sparking panel", "монтер": "installer mechanic electrician pole wires lineman", "маляр строитель": "house painter decorator builder roller wall ladder", "штукатур": "plasterer builder trowel wall cement hard hat", "кровельщик": "roofer builder roof tiles hammer harness", "прораб": "construction foreman boss builder helmet blueprint site", "арматурщик": "rebar worker builder construction steel rods helmet", "сварщик настоящий": "real welder mask sparks welding torch metal", "токарь": "turner lathe machinist metal workshop blue overalls", "фрезеровщик": "miller machinist metal milling machine workshop", "слесарь": "locksmith mechanic metalworker bench vise tools overalls", "автомеханик": "auto mechanic car mechanic garage lift tools uniform", "кузнец настоящий": "real blacksmith forge hammer anvil apron sparks horse shoe", "ювелир": "jewelier goldsmith gems ring tiny tools loupe shop", "часовщик": "watchmaker clockmaker repairman gears magnifier shop", "портной": "tailor seamstress sewing needle scissors suit atelier", "швея": "seamstress tailor woman sewing machine needle thread shop", "закройщик": "cutter tailor sewing pattern scissors fabric atelier", "парикмахер": "hairdresser barber stylist hair scissors salon chair mirror man", "барбер": "barber hairdresser beard trim straight razor salon man", "визажист": "makeup artist stylist beauty brushes salon woman man", "косметолог": "cosmetologist beauty specialist woman salon skin clinic", "водитель настоящий": "real driver chauffeur steering wheel car taxi bus", "шофер": "chauffeur truck driver cab wheel uniform cap", "дальнобойщик": "truck driver long haul semi truck highway cab", "таксист": "taxi driver checker cab city wheel meter", "курьер": "courier delivery man backpack bike box food package", "почтальон": "postman mailman bag letters uniform satchel bicycle", "развозчик еды": "food delivery courier bike backpack scooter man", "грузчик": "mover loader porter cargo boxes warehouse dolly man", "носильщик": "porter carrier loader luggage station hotel man", "продавец настоящий": "real salesman seller shop counter apron smile", "продавщица": "saleswoman seller woman shop counter apron", "кассир": "cashier register shop supermarket scanner woman man", "кассирша": "female cashier woman register supermarket", "консультант магазина": "shop consultant sales assistant name tag store", "менеджер по продажам": "sales manager suit laptop office", "торговец": "merchant trader salesman market stall coins goods", "купец": "rich merchant trader fur coat old russia shop", "лавочник": "shopkeeper merchant trader small shop counter old", "владелец магазина": "shop owner store keeper merchant keys suit apron", "бухгалтер": "accountant calculator ledger office glasses woman man suit", "экономист": "economist accountant charts office suit graphs", "финансист": "financier banker economist suit money stocks office", "женщина банкир": "woman banker financier suit office vault money", "клерк офисный": "office clerk employee desk paper suit", "секретарь настоящий": "real secretary office desk phone headset suit woman man", "секретарша": "female secretary woman office desk phone skirt suit", "офисный работник": "office worker clerk employee suit desk computer tie", "чиновник": "government official bureaucrat clerk suit papers stamp office", "мэр города": "city mayor official suit chain speech podium town hall", "депутат": "deputy politician official suit parliament speech", "политик настоящий": "real politician suit podium speech flag campaign", "президент настоящий": "real president leader suit oval office flag podium speech", "премьер министр": "prime minister politician leader suit parliament podium", "губернатор": "governor politician leader region suit office seal", "министр": "minister politician cabinet suit office flag seal", "сенатор": "senator politician suit capitol chamber speech", "конгрессмен": "congressman politician suit capitol office flag", "дипломат": "diplomat ambassador politician suit passport embassy briefcase", "посол": "ambassador diplomat suit embassy flag palace", "король настоящий": "real king royal crown throne cape monarch palace", "королева настоящая": "real queen royal crown dress throne monarch woman", "принц настоящий": "real prince royal crown suit palace son king", "принцесса настоящая": "real princess royal crown dress palace tiara woman", "султан": "sultan king oriental turban palace harem rich gold", "шейх": "sheikh arab king rich turban desert palace oil", "фараон": "pharaoh egyptian king god crown pyramid tomb gold", "император": "emperor king ruler empire crown throne cape palace", "цезарь": "caesar emperor roman laurel toga king rome statue", "царь": "tsar king russian emperor crown fur throne kremlin", "царица": "tsarina queen empress crown dress palace russian", "боярин": "boyar noble russian aristocrat fur beard old", "помещик": "landowner noble aristocrat estate manor serfs", "дворянин": "nobleman aristocrat noble uniform sword estate", "аристократ": "aristocrat noble gentleman suit monocle manor", "барон": "baron noble aristocrat estate monocle suit title", "граф": "count earl noble aristocrat cape castle title", "графиня": "countess noble woman aristocrat dress castle tiara", "маркиз": "marquis noble aristocrat suit estate title france", "герцог": "duke noble aristocrat prince castle estate uniform", "герцогиня": "duchess noble woman aristocrat dress tiara castle", "лорд": "lord noble aristocrat manor suit top hat cane", "леди": "lady noble woman aristocrat dress hat manor tea", "крестьянин": "peasant farmer villager straw hat plows fields", "крестьянка": "peasant woman farmer villager headscarf dress field", "деревенский мужик": "village peasant man farmer straw hat beard country", "деревенская девушка": "village country girl woman headscarf dress farm", "фермер женщина": "woman farmer overalls straw hat field tractor", "доярка": "milkmaid farm woman cow pail dress village", "пастух": "shepherd herdsman staff sheep hills flute crook", "скотовод": "rancher cattle farmer herd prairie horse hat", "конюх": "stableman horse groom stable hay brush horse", "конюший": "horse groom stableman livery stable master horses", "пчеловод": "beekeeper farmer honey hive veil bees suit", "садовник": "gardener flowers hedge shears hat apron garden", "огородник": "gardener farmer vegetables beds hoe plot dacha", "садовод": "gardener farmer orchard trees fruit pruning", "виноградарь": "vineyard grower farmer grapes vines harvest sun hat", "рыболов": "fisherman angler fisher rod lake river boat bucket", "охотник настоящий": "real hunter forest rifle camouflage deer tracking", "лесник": "forester ranger forest man cabin badge rifle trees", "егерь": "gamekeeper hunter ranger forest reserves badge rifle", "браконьер": "poacher illegal hunter forest traps night rifle hidden", "шахтер": "miner coal miner underground helmet lamp pickaxe tunnel dark", "нефтяник": "oil worker oilman derrick platform helmet overalls black gold", "газовик": "gas worker oilman pipeline helmet overalls flame", "геолог": "geologist miner explorer hammer rocks backpack mountain backpack", "археолог": "archaeologist explorer scientist dig brush bones ruins", "палеонтолог": "paleontologist scientist dinosaur fossil bones museum dig", "антрополог": "anthropologist scientist human evolution skull field", "историк": "historian scientist history archives books glasses professor", "философ": "philosopher thinker scholar beard book temple thought", "социолог": "sociologist scientist society survey people graphs", "политолог": "politologist scientist politics analyst tv studio suit", "лингвист": "linguist language scientist dictionary words alphabet", "филолог": "philologist language scholar classics books text ancient", "переводчик настоящий": "real translator interpreter headphones booth languages book mic", "дипломат переводчик": "diplomat translator interpreter suit languages embassy", "программист настоящий": "real programmer coder developer computer hoodie glasses dark room code", "разработчик": "software developer programmer coder laptop server office", "веб разработчик": "web developer programmer coder website laptop braces", "хакер настоящий": "real hacker coder cyber hoodie mask dark terminal green code", "киберпреступник": "cyber criminal hacker villain dark hoodie mask computer crime", "сисадмин": "sysadmin system administrator it server rack cables glasses", "администратор сети": "network administrator sysadmin it server switches cables office", "тестировщик": "qa tester programmer bugs laptop checklist glasses office", "геймдизайнер": "game designer developer gamer controller sketch levels studio", "аниматор": "animator artist cartoon frames studio tablet drawing", "иллюстратор": "illustrator artist drawer sketch watercolor portfolio brushes", "карикатурист": "cartoonist caricature artist funny big head sketches paper", "комиксист": "comic artist illustrator manga panels ink studio drawing", "спортсмен настоящий": "real sportsman athlete stadium medal jersey strong fit", "футболист настоящий": "real football soccer player athlete jersey ball stadium cleats", "хоккеист": "hockey player athlete helmet stick puck ice rink uniform pads", "баскетболист": "basketball player athlete tall jersey hoop ball court shoes", "волейболист": "volleyball player athlete net ball jump team court", "теннисист": "tennis player athlete racket white outfit court ball cap", "боксер настоящий": "real boxer fighter athlete gloves shorts ring bruises guard", "борец настоящий": "real wrestler fighter athlete singlet mat grappling muscular", "дзюдоист": "judoka judo fighter athlete gi belt tatami throw", "каратист": "karate fighter martial artist gi belt kata dojo stance", "кикбоксер": "kickboxer fighter martial gloves shin shorts ring kick", "тайбоксер": "muay thai boxer fighter shorts wraps ring elbows knees", "боец мма": "mma fighter cage octagon gloves shorts tattoos athlete", "мма боец": "mma cage fighter octagon martial artist", "фехтовальщик": "fencer sword fighter athlete mask white foil piste", "лучник настоящий": "real archer bowman athlete bow quiver target forest medieval", "стрелок настоящий": "real shooter marksman gunman rifle pistol range glasses ear protection", "марафонец": "marathon runner athlete endurance medal road race bib shoes", "бегун настоящий": "real runner athlete sprinter track shoes singlet race", "спринтер": "sprinter runner athlete track sprint start blocks fast shoes", "прыгун в высоту": "high jumper athlete bar mat runway jump shoes", "тяжелоатлет": "weightlifter strong athlete powerlifter barbell platform chalk belt", "штангист": "weightlifter barbell strong athlete olympic lift platform", "пауэрлифтер": "powerlifter strong weightlifter squat deadlift bench belt knee wraps", "стронгмен": "strongman powerlifter muscular strong atlas stone truck pull giant athlete", "жимовик": "bench press powerlifter strong lifter gym barbell muscular", "культурист": "bodybuilder muscular fitness athlete tank top gym posing oil", "фитнес тренер": "fitness trainer coach gym whistle towel muscles stopwatch woman man", "инструктор фитнеса": "fitness instructor trainer coach gym group class leggings woman", "йог": "yoga instructor guru monk spiritual lotus mat beard mala", "йога девушка": "yoga girl woman leggings top stretch mat pose studio serene balance", "йогиня": "yoga woman instructor guru lotus spiritual feminine", "монах буддист": "buddhist monk shaved orange robe temples prayer beads serene", "лама тибетский": "tibetan lama monk maroon robe prayer wheel mountain temple", "священник настоящий": "real priest pastor minister church black cassock collar cross bible", "пастор настоящий": "real pastor priest church suit bible pulpit gospel cross", "епископ": "bishop priest church mitre staff robe cathedral cross", "кардинал": "cardinal bishop catholic red robe hat vatican ring pope", "папа римский": "pope catholic bishop white robe zucchetto vatican cross ring", "мулла": "mullah imam muslim priest turban mosque beard prayer robe", "имам": "imam muslim mosque priest beard turban prayer call", "раввин": "rabbi jewish priest beard kippah torah synagogue", "монах настоящий": "real monk priest robe hood monastery chanting candle", "монахиня": "nun sister woman monk veil habit cross convent rosary", "святая женщина": "saint holy woman virgin halo church dress icon veil", "святой мужчина": "saint holy man halo beard church icon robe", "шаман настоящий": "real shaman tribal witch doctor feathers drum ritual rattle jungle", "жрец": "priest shaman tribal altar mask ritual fire temple", "жрица": "priestess shaman woman altar veil ritual temple fire", "колдун настоящий": "real warlock witch wizard dark magic robe staff cauldron spell", "ведьмак настоящий": "real witcher monster hunter sword leather potions coin medallion fantasy", "экзорцист": "exorcist priest demon hunter cross bible holy water ritual horror", "охотник за призраками": "ghost hunter paranormal hunter emf device night haunted house", "парапсихолог": "parapsychologist ghost hunter occult crystal ball seance book", "медиум": "medium psychic occult spiritualist crystal ball table seance candles", "пираты настоящие": "real pirates crew ship deck treasure rum parrots cutlasses", "пират капитана": "pirate captain tricorn coat eyepatch beard ship wheel treasure map", "пиратка": "pirate girl woman captain tricorn corset bandana cutlass ship", "пират с повязкой на глазу": "pirate eye patch captain tricorn beard ship", "пират с попугаем": "pirate captain parrot shoulder tricorn ship treasure rum", "капитан пират настоящий": "real pirate captain ship wheel tricorn beard eyepatch treasure island", "рыцарь настоящий": "real knight armor medieval sword shield helmet plume horse castle banner", "рыцарь тамплиер": "templar knight crusader white surcoat red cross sword shield helmet", "крестоносец": "crusader knight templar armor cross shield sword holy land", "рыцарь без головы": "headless knight ghost armor holding head cape dark legend", "темный рыцарь настоящий": "real dark knight black armor cape sword ominous castle", "светлый рыцарь": "light shining knight white gold armor sword shield holy hero", "рыцарь в черных доспехах": "knight black armor dark plate sword shield visor", "рыцарь в белых доспехах": "knight white armor shining plate sword shield plume bright", "рыцарь в золотых доспехах": "knight golden gold armor shiny plate sword shield king royal", "рыцарь в серебряных доспехах": "knight silver armor shining plate sword shield visor bright", "рыцарь с мечом": "knight sword longsword raised armor shield medieval warrior", "рыцарь со щитом": "knight shield heater crest armor sword medieval guard", "рыцарь на коне": "mounted knight horse barding lance armor cavalry charge banner", "всадник настоящий": "real horseman rider horse cavalry saddle reins forest road", "всадница": "horsewoman woman rider horse saddle dress western english riding helmet", "кавалерист": "cavalry horseman knight soldier horse saber uniform charge", "гусар": "hussar cavalry soldier horse uniform shako saber mustache 19th century", "драгун": "dragoon cavalry soldier horse helmet cuirass saber rifle", "улан": "uhlan cavalry lancer soldier horse czapka lance pennant polish", "копейщик": "spearman lancer pikeman soldier pike formation medieval infantry", "лучник средневековый": "medieval archer bowman longbow yew quiver tunic forest war", "арбалетчик": "crossbowman archer soldier medieval crossbow bolt pavise wall", "рыцарь смерти": "death knight undead armor dark glowing eyes sword cursed", "рыцарь апокалипсиса": "apocalypse knight death horseman black horse scythe end times", "четыре всадника апокалипсиса": "four horsemen apocalypse white red black pale horses riders end world", "гладиатор настоящий": "real gladiator roman fighter arena sword net helmet armor muscles sand", "римский легионер": "roman legionary soldier centurion lorica helmet red tunic pilum shield", "центурион": "centurion roman soldier officer crest helmet vine staff legion", "легионер римский": "roman legionary infantry helmet shield pilum red cloak", "спартанец настоящий": "real spartan warrior greek soldier spear shield red cloak helmet crest muscles", "воин спартанец": "spartan warrior soldier spear shield helmet muscle", "греческий воин": "greek warrior soldier hoplite spear shield corinthian helmet bronze", "римский воин": "roman warrior soldier legionary helmet shield sword red tunic", "викинг настоящий": "real viking norse warrior helmet axe beard fur shield longship snow", "викинг с топором": "viking warrior axe beard fur cloak shield norse berserker", "норманн": "norman viking norse warrior helmet sword shield normandy conqueror", "саксонец": "saxon warrior viking english spear shield seax early medieval", "кельт": "celtic warrior druid tribe torc woad paint sword forest britain", "друид настоящий": "real druid celtic wizard oak mistletoe robe staff beard stone circle", "гном воин": "dwarf warrior gnome fighter beard axe hammer mine mountain fantasy tough", "эльф воин": "elf warrior archer fantasy pointed ears bow sword cloak forest graceful", "эльф лучник": "elf archer bowman ranger pointed ears bow quiver green cloak lorien", "эльфийка": "elf woman archer princess fantasy pointed ears dress bow ethereal", "орк настоящий": "real orc monster warrior green tusks armor axe brute wasteland", "орк воин": "orc warrior monster fighter axe armor tusk green skin war band", "полурок": "half orc warrior monster brute tusks green human muscles fantasy", "тролль настоящий": "real troll monster giant cave stone skin club long arms nose", "огр": "ogre giant monster brute belly club fairy tale seven league boots", "гоблин настоящий": "real goblin monster thief small green ears dagger junk cave trickster", "хобгоблин": "hobgoblin goblin monster warrior larger red skin ears fantasy", "кобольд": "kobold goblin small reptile monster mine dog like fantasy weak", "карлик": "dwarf dwarf gnome small fantasy beard axe mine treasure smith", "карлица": "dwarf woman small fantasy beard no beard braids mine", "великан": "giant huge ogre troll monster beanstalk giant club mountain man enormous", "циклоп": "cyclops one eye giant monster odysseus cave sheep shepherd", "минотавр": "minotaur bull man monster labyrinth axe horns maze king minos", "кентавр": "centaur horse man archer bow wisdom chiron forest myth greek", "фавн": "faun satyr goat man flute forest pan myth hooves horns", "сатир": "satyr faun goat man wine forest pan myth flute horns", "сирена": "siren mermaid sea woman monster song sailor rocks greek myth", "русалка настоящая": "real mermaid sea woman tail siren ocean mystery scales singing", "тритон": "triton merman sea man mythical trident fish tail poseidon son", "морской царь": "sea king poseidon ocean god trident coral crown beard waves", "посейдон": "poseidon sea god ocean king trident beard waves hippocampus olympus", "зевс настоящий": "real zeus sky god thunder king olympus beard lightning eagle throne clouds", "гермес": "hermes messenger god wings helmet caduceus sandals olympus speedy", "аполлон": "apollo sun god lyre bow laurel olympus young handsome music prophecy", "арес": "ares war god battle spear shield helmet olympus brutal red", "афина": "athena wisdom goddess war olive owl helmet spear aegis olympus woman", "артемида": "artemis moon goddess hunt bow deer crescent olympus huntress woman", "афродита": "aphrodite love goddess beauty seashell pearl olympus elegant woman", "гефест": "hephaestus fire god forge smith hammer anvil olympus lame beard", "дионис": "dionysus wine god party grapes ivy thyrsus olympus theatre drunk happy", "один настоящий": "real odin norse god one eye ravens spear gungnir cloak valhalla wisdom", "тор настоящий": "real thor norse god thunder hammer mjolnir lightning red beard goats chariot", "локи настоящий": "real loki norse god trickster mischief green gold horned helmet scepter shapeshifter", "фрейя": "freyja norse goddess love beauty falcon cloak cats necklace woman gold", "валькирия": "valkyrie norse woman warrior wings spear helmet battlefield chooser slain", "хель": "hel norse goddess death undead underworld half skeleton queen helheim", "аид": "hades underworld god death darkness cerberus helm invisibility olympus black", "персефона": "persephone underworld goddess spring queen hades pomegranate flowers woman", "исида": "isis egyptian goddess magic queen throne horns sun disk wings woman", "ра бог": "ra egyptian sun god falcon head sun disk boat sky", "анубis": "anubis egyptian jackal god death underworld black dog head scales", "анубis настоящий": "real anubis egyptian jackal god death black scales feather heart", "собек": "sobek egyptian crocodile god nile sun disk feathers river", "бастет": "bastet egyptian cat goddess woman cat head sistrum perfume home", "секхмет": "sekhmet egyptian lioness goddess war sun disk red desert plague", "осирис": "osiris egyptian god underworld death resurrection green skin crook flail mummy", "алиса в стране чудес": "alice wonderland girl blue dress white apron blonde hair rabbit hole tea party", "чеширский кот": "cheshire cat grin wonderland stripes floating smile alice", "безумный шляпник": "mad hatter wonderland tea party top hat crazy hair teapot alice", "королева червей": "queen of hearts wonderland red dress crown roses flamingo croquet tyrant", "белый кролик": "white rabbit wonderland waistcoat watch late alice hole ears", "шерлок холмс": "sherlock holmes detective victorian deerstalker magnifier pipe coat 221b holmes", "доктор ватсон": "doctor watson holmes companion detective victorian bowler mustache coat", "инспектор лестрейд": "inspector lestrade detective police victorian bowler coat scotland yard", "профессор мориарти": "professor moriarty criminal genius villain detective nemesis suit tall forehead", "дракула": "dracula vampire count dark cape castle transylvania fangs slick hair aristocrat", "граф дракула": "count dracula vampire aristocrat cape medallion castle night bat", "вампир настоящий": "real vampire undead dark cape fangs castle night gothic aristocrat pale", "вампирша": "vampire woman dark gothic beauty fangs red lips corset night", "оборотень настоящий": "real werewolf wolf man monster full moon fangs claws torn clothes forest", "вервольф": "werewolf lycanthrope wolf monster transforming moon village fear", "зомби настоящий": "real zombie undead apocalypse horror torn clothes pale eyes groaning graveyard", "зомби девушка": "zombie girl undead horror woman torn dress pale apocalypse", "зомби мужчина": "zombie man undead horror torn shirt pale apocalypse graveyard", "мумия фараона": "pharaoh mummy egyptian undead bandages tomb curse gold mask", "скелет настоящий": "real skeleton undead bones horror skull ribs walking graveyard Halloween", "скелет воин": "skeleton warrior undead sword armor bones army graveyard fantasy", "призрак настоящий": "real ghost phantom spirit haunted white sheet chains castle night floating", "призрак девушка": "ghost girl phantom spirit woman white dress long hair well horror floating", "дух настоящий": "real spirit ghost phantom soul translucent energy afterlife", "демон настоящий": "real demon devil hell dark horns wings fire pitchfork evil", "демоница": "demon woman devil succubus dark horns wings tail gothic beauty evil", "дьявол настоящий": "real devil satan demon hell horns pitchfork red black fire throne", "сатанист": "satanist occult dark ritual robe candles pentagram goat skull", "сатанист женщина": "satanist woman occult dark ritual robe candles pentagram", "ведьма настоящая": "real witch dark magic pointed hat cauldron broom potion cottage forest", "ведьма с метлой": "witch broom flying halloween pointed hat black cat moon night sky", "ведьма в шляпе": "witch hat halloween dark robe broom cauldron spell book", "колдунья настоящая": "real sorceress witch dark magic woman robe staff potion cottage", "мертвец": "dead man corpse undead zombie pale graveyard risen night horror", "вурдалак": "ghoul vampire undead monster corpse eater graveyard russian folklore", "банши": "banshee ghost woman scream death irish wailing white dress comb", "полтергейст": "poltergeist ghost spirit haunted house moving objects noise horror", "супергерой настоящий": "real superhero hero costume cape mask marvel dc powers city flying pose", "супергероиня": "superheroine hero woman costume cape mask marvel dc powers city pose", "человек паук настоящий": "real spiderman spider man superhero marvel red blue suit mask web swinging city", "спайдермен": "spiderman spider man superhero marvel red blue web suit mask pose", "человек паук": "spiderman spider marvel hero web red mask suit queens friendly neighborhood", "бэтмен настоящий": "real batman dark knight superhero dc cape cowl batmobile gotham utility belt", "темный рыцарь": "dark knight batman superhero dc black cape cowl gotham justice vigilante", "джокер настоящий": "real joker villain clown batman dc green hair purple suit white makeup grin playing cards", "железный человек настоящий": "real iron man superhero robot armor marvel red gold arc reactor helmet suit flying", "халк настоящий": "real hulk green monster superhero marvel muscular torn purple pants rage gamma", "капитан америка": "captain america superhero marvel shield star suit world war soldier serum pose", "тор супергерой": "thor superhero marvel god hammer lightning cape blonde beard asgard", "черная пантера": "black panther superhero marvel wakanda suit vibranium necklace mask claws king", "доктор странж": "doctor strange superhero marvel wizard cape eye of agamotto sorcerer sanctum", "человек муравей": "ant man superhero marvel shrinking suit helmet ants quantum realm size", "звездный лорд": "star lord guardian galaxy marvel space mask jacket blasters quill hero", "гамора": "gamora green woman guardian galaxy marvel warrior sword thanos daughter", "ракета енот": "rocket raccoon guardian galaxy marvel animal gun backpack weapon trash panda", "грут": "groot tree guardian galaxy marvel plant i am groot baby groot vines", "танос": "thanos villain marvel purple mad titan infinity gauntlet stones golden armor chin", "локи супергерой": "loki villain marvel trickster horns cape green gold scepter avenger brother", "соколиный глаз": "hawkeye archer superhero marvel bow arrows purple suit avenger gadget quiver", "черная вдова": "black widow superhero woman marvel spy suit red hair hourglass avenger short staff", "алая ведьма": "scarlet witch woman superhero marvel magic red chaos crown wanda maximoff", "вижен": "vision superhero marvel android red mind stone yellow cape synthezoid", "женщина оса": "wasp superhero woman marvel wings insect suit shrinking hope van dyne hero", "кошка женщина": "catwoman dc superheroine villain cat suit whip gotham cat ears mask leather", "харли квинн": "harley quinn dc villain clown pink blue pigtails bat baseball diamond joker girlfriend chaos", "яд плющ": "poison ivy dc villain woman plant green nature leaves reddish hair eco terrorist gotham", "мистер фриз": "mr freeze dc villain ice cold suit helmet dome gotham cryo gun norah wife", "двуликий": "two face dc villain half scarred suit coin harvey dent gotham prosecutor fallen", "пингвин злодей": "penguin dc villain short tuxedo umbrella monocle bird gotham mobster cobblepot", "загадочник": "riddler dc villain green question marks suit bowler domino mask riddles nygma", "бейн настоящий": "real bane dc villain muscular mask venom tubes batman enemy luchador wrestler", "супермен настоящий": "real superman dc superhero blue suit red cape s shield flight krypton metropolis justice league", "чудо женщина": "wonder woman dc superheroine amazon lasso tiara gold bracelets island diana prince", "аквамен настоящий": "real aquaman dc superhero sea king trident beard tattoos ocean atlantis scale armor", "флэш настоящий": "real flash dc superhero red suit lightning speed blur yellow emblem central city", "зеленый фонарь": "green lantern dc superhero ring green power lantern corps suit willpower flight", "зеленая фонарь женщина": "green lantern woman dc superhero ring green suit flight power will", "киборг настоящий": "real cyborg dc superhero robot justice league metal face red eye victor stone", "шазам настоящий": "real shazam dc superhero lightning lightning bolt captain marvel white cape kid adult wizard", "человек атом": "atom dc superhero shrinking suit red blue belt size quantum hero ray palmer", "девочка супергерой": "superhero girl kid hero costume cape mask child powers pose cute", "мальчик супергерой": "superhero boy kid hero costume cape mask child powers pose", "суперзлодей": "supervillain villain evil superhero costume enemy dark lair powers", "злодей настоящий": "real villain evil enemy dark costume lair scheme menace", "злодейка": "villainess evil woman dark costume lair femme fatale villain", "антигерой": "antihero dark hero vigilante morally gray costume anti villain hero brooding", "линчеватель": "vigilante antihero dark street justice mask hood weapons city night", "каратель настоящий": "real punisher marvel antihero skull shirt gun military vigilante frank castle", "сорвиголова": "daredevil marvel superhero blind red suit horns billy clubs hells kitchen lawyer", "люк кейдж": "luke cage marvel superhero black hoodie unbreakable skin harlem hero bulletproof", "железный кулак": "iron fist marvel superhero martial arts green dragon tattoo glowing fist kun lun orphan", "джессика джонс": "jessica jones marvel superhero woman detective purple jacket trauma drinking investigator", "аниме персонаж": "anime character manga japanese art style cartoon big eyes colorful hair", "аниме парень": "anime boy cute handsome big eyes colorful hair school uniform shy cool protagonist", "аниме мальчик": "anime boy young cute little protagonist school", "анимешный парень": "anime boy aesthetic cute handsome soft style pastel", "анимешная девушка": "anime girl cute aesthetic beautiful big eyes pastel hair", "аниме тя": "anime girl waifu cute", "тянка": "anime girl waifu cute beautiful", "тян": "anime girl cute waifu suffix", "чан": "anime boy cute suffix young", "кун": "anime boy young cute suffix", "сенпай": "anime senpai boy school older handsome", "семпай": "anime senpai school boy", "школьница аниме": "anime schoolgirl uniform skirt sailor fuku japanese girl backpack cute", "школьник аниме": "anime schoolboy uniform gakuran japanese boy backpack student", "студентка аниме": "anime college student girl casual campus bag notebook cute", "студент аниме": "anime college student boy casual campus laptop bag", "горничная аниме": "anime maid girl costume cafe frills apron headband cute", "мейд": "maid anime girl costume apron cafe headband frills", "кошка девочка аниме": "anime cat girl neko ears tail cute maid school", "неко": "neko cat girl anime ears tail paw", "неко девушка": "neko cat girl anime ears tail cute", "лисья девочка": "fox girl kitsune anime ears tail shrine miko", "кицунэ": "kitsune fox girl anime spirit nine tails shrine", "волк девочка аниме": "anime wolf girl ears tail fang cute wild", "зайка девочка": "bunny girl anime ears cute rabbit costume playboy", "крольчиха аниме": "bunny girl rabbit ears anime costume cute", "медсестра аниме": "anime nurse girl uniform white cap doctor hospital cute sexy", "учительница аниме": "anime teacher woman school glasses suit skirt ruler mature", "учитель аниме": "anime teacher man school suit glasses handsome strict", "волшебница аниме": "anime magical girl witch wand sparkles pink dress transformation", "магическая девочка": "magical girl anime wand ribbon frills transformation sparkles cute battle", "ведьма аниме": "anime witch girl magic hat broom cauldron cute dark", "вампирша аниме": "anime vampire girl dark gothic fangs red eyes dress night cute", "демонесса аниме": "anime demon girl horns wings tail dark magic cute evil", "ангел аниме": "anime angel girl wings halo white dress cute heaven feather", "эльфийка аниме": "anime elf girl pointed ears fantasy dress bow forest beautiful", "русалка аниме": "anime mermaid girl sea tail shell bikini fins underwater cute", "пиратка аниме": "anime pirate girl captain hat tricorn sea adventure saber treasure cute", "рыцарь девушка аниме": "anime knight girl armor sword woman warrior dress armor cute brave", "ниндзя девушка аниме": "anime ninja girl kunoichi mask kunai headband village konoha stealth", "самурай аниме": "anime samurai warrior katana kimono ronin bushido japanese sword duel", "самурай девушка": "samurai girl anime katana kimono warrior woman japanese", "гейша аниме": "anime geisha girl kimono japanese traditional fan makeup white face bun hairpin", "учитель шиноби": "shinobi teacher ninja sensei konoha academy asuma kakashi", "наруто": "naruto anime ninja orange whiskers blonde spiky hair blue eyes rasengan konoha jinchuriki", "саске": "sasuke anime ninja dark hair sharingan revenge konoha uchiha rival", "сакура": "sakura anime girl pink hair green eyes ninja konoha medic forehead protector", "какаши": "kakashi anime ninja mask silver hair jonin sharingan book icha icha sensei konoha", "хината": "hinata anime girl shy dark blue hair byakugan hyuga gentle love naruto", "луфи": "luffy anime pirate captain straw hat rubber scar grin monkey d one piece adventure", "зоро": "zoro anime pirate swordsman green hair three swords scar eye bounty hunter one piece", "нами": "nami anime pirate girl orange hair navigator cartographer one piece weather staff tangerine", "санджи": "sanji anime pirate blond cook suit black leg style rolling kicks one piece gentleman", "чоппер": "chopper anime reindeer doctor pirate cute pink hat blue nose one piece mascot", "робин": "robin anime pirate girl black hair archaeologist sunglasses one piece flowers devil fruit", "фрэнки": "franky anime pirate cyborg blue hair pompadour big arms shipwright one piece cola", "брук": "brook anime skeleton pirate musician afro soul king violin one piece undead", "джинбей": "jinbe anime whale shark pirate fishman blue sumo former warlord one piece helmsman", "шанкс": "shanks anime pirate red hair captain emperor straw hat one piece scar grin yonko", "кайдо": "kaido anime dragon emperor pirate beast muscular tattoos horns club one piece wano", "гохан": "gohan anime saiyan boy glasses student smart son goku dragon ball scholar fighter", "гоку": "goku anime saiyan orange gi super saiyan spiky hair son goku dragon ball kamehameha", "вегета": "vegeta anime saiyan prince spiky hair blue suit pride dragon ball galick gun royal", "булма": "bulma anime girl blue hair genius capsule corp dragon ball scientist inventor top", "пикколо": "piccolo anime green namekian turban cape pointy ears dragon ball wise mentor", "фриза": "frieza anime villain white purple alien evil emperor race four tail dragon ball tyrant", "селл": "cell anime villain green insect perfect form bio android dragon ball arrogant spots", "мадзин буу": "majin buu anime pink monster villain fat cute innocent kid buu dragon ball candy magic", "тренер покемонов": "pokemon trainer anime cap pikachu backpack pokeballs adventure ash ketchum outfit", "пикачу": "pikachu pokemon yellow electric mouse red cheeks cute lightning tail ash partner", "чармандер": "charmander pokemon fire lizard orange flame tail cute starter charmander", "сквиртл": "squirtle pokemon blue turtle water shell sunglasses cute starter squirtle squad", "бульбазавр": "bulbasaur pokemon green bulb dinosaur starter vine whip cute bulbasaur seed", "покемон": "pokemon monster pocket creatures nintendo anime game colorful elemental types battle capture", "экипировка тренера покемонов": "pokemon trainer outfit cap backpack pokeballs belt ash cosplay adventure", "девушка с фиолетовыми волосами аниме": "anime girl purple hair violet twin tails cute aesthetic", "девушка с розовыми волосами аниме": "anime girl pink hair sakura cute pastel aesthetic long", "девушка с синими волосами аниме": "anime girl blue hair cyan twin tails cute aesthetic water", "девушка с зелеными волосами аниме": "anime girl green hair emerald cute aesthetic nature", "девушка с красными волосами аниме": "anime girl red hair crimson fiery cute energetic aesthetic", "девушка с белыми волосами аниме": "anime girl white hair silver albino cute ethereal aesthetic", "девушка с черными волосами аниме": "anime girl black hair dark long cute gothic kuudere aesthetic", "парень с розовыми волосами аниме": "anime boy pink hair cute soft aesthetic protagonist", "парень с белыми волосами аниме": "anime boy white hair silver cool ikemen handsome aesthetic", "парень с черными волосами аниме": "anime boy black hair dark emo ikemen handsome kuudere", "парень с красными волосами аниме": "anime boy red hair fiery tsundere energetic handsome", "эмо парень": "emo boy dark fringe black hair piercings skinny jeans band tee sad aesthetic scene", "эмо девушка": "emo girl dark hair side fringe piercings black skinny jeans band tee", "гот девушка": "goth girl dark black dress victorian lace choker boots makeup cemetery aesthetic", "гот парень": "goth boy dark black victorian coat eyeliner boots cemetery aesthetic", "панк девушка": "punk girl mohawk leather piercings chains boots safety pins attitude", "панк парень": "punk boy mohawk leather jacket piercings chains boots bass guitar attitude", "рокер девушка": "rocker girl leather guitar dark music bandana boots concert", "металлистка": "metalhead girl rock dark leather band tee long hair concert guitar attitude", "байкер настоящий": "real biker motorcycle rider leather jacket helmet beard harley road tattoo", "байкерша": "biker girl woman leather motorcycle helmet jacket boots road curvy", "байкер с бородой": "bearded biker motorcycle leather beard helmet harley road gang", "хиппи настоящий": "real hippie 70s flower peace colorful tie dye long hair van festival free love", "хиппи девушка": "hippie girl flower peace bohemian dress headband fringe 70s free", "растаман": "rasta dreadlocks reggae jamaica green gold red lion bob marley chill", "раста девушка": "rasta girl dreadlocks reggae colorful dress jamaica beach chill", "дреды парень": "boy dreadlocks rasta hair long twists beach reggae", "дреды девушка": "girl dreadlocks rasta hair long colorful beads beach", "бритый парень": "shaved head buzz cut bald boy skinhead army clean", "бритый мужчина": "shaved bald man buzz cut military clean head", "лысый с бородой": "bald bearded man beard shiny head tough", "лысый мужчина настоящий": "real bald man shiny head suit casual tough older young", "лысый дед": "bald old man grandfather wrinkles glasses retired grumpy cute", "лысый тренер": "bald coach trainer muscular whistle gym mean", "бритая девушка": "girl shaved head buzz cut sides punk edgy woman", "девушка в платье настоящая": "real girl in dress elegant dress heels woman party fashion beauty", "женщина в платье": "woman in dress elegant evening gown heels lady fashion pose", "девушка в вечернем платье": "girl evening gown dress elegant party long dress heels glamour woman", "женщина в вечернем платье": "woman evening dress long gown elegant heels glamour red carpet", "невеста настоящая": "real bride wedding dress veil bouquet flowers aisle happy woman", "жених настоящий": "real groom wedding suit bowtie boutonniere aisle happy man", "девушка в костюме деловом": "girl business suit blazer pants woman office boss heels briefcase", "женщина в костюме деловом": "woman business suit blazer skirt office lady boss heels", "мужчина в костюме настоящем": "real man in suit businessman elegant navy tie polished shoes confident", "парень в костюме настоящем": "real boy in suit young man elegant wedding prom slim tie", "мальчик в костюме": "little boy suit gentleman wedding bowtie cute small formal", "девочка в платье детском": "little girl dress cute princess birthday party frills bow shoes smiling", "мальчик в рубашке школьной": "boy shirt school uniform smart tie backpack notebook", "девушка в рубашке белой": "girl white shirt school office uniform bowtie skirt student cute", "женщина в блузке": "woman blouse elegant office silk top skirt lady professional", "мужчина в рубашке": "man in shirt office casual smart sleeves rolled tie open collar", "мужчина в майке": "man tank top t shirt muscular athletic gym sporty arms", "парень в майке": "boy t shirt tank top sporty casual summer youth", "девушка в майке": "girl t shirt top casual summer cute crop tank", "женщина в майке": "woman t shirt tank top casual summer lady sporty", "спортсмен в майке": "athlete tank top jersey sport muscular gym race", "футболист в форме": "football soccer player kit jersey uniform cleats ball stadium action", "хоккеист в форме": "hockey player protective uniform helmet pads stick ice skates rink", "баскетболист в майке": "basketball player jersey tank top tall athlete shorts court shoes hoop", "бейсболист": "baseball player cap uniform bat glove diamond athlete stadium", "теннисист в белом": "tennis player white outfit cap racket court athlete wimbledon", "лыжник настоящий": "real skier winter sport goggles ski suit snow mountains poles lift", "сноубордист": "snowboarder winter sport jacket snowboard goggles snow park tricks", "фигуристка": "figure skater girl ice dress woman athlete spins jumps blades rink sparkles", "фигурист мужчина": "figure skater man ice athlete suit spins jumps blades rink", "боксер в ринге": "boxer in ring gloves shorts guard fighter bruised sweat arena crowd", "реслинг боец": "wrestling fighter wrestler muscular ring superhero costume tights boots showman", "реслинг девушка": "wrestling woman fighter ring diva costume boots strong athlete show", "культурист настоящий": "real bodybuilder muscular fitness tank top gym posing sweat oil veins", "фитнес девушка": "fitness girl gym sporty leggings woman athletic dumbbells mirror selfie", "пилатес девушка": "pilates fitness woman gym leggings reformer stretch instructor elegant", "полицейский в форме": "police officer uniform cap badge duty belt radio city patrol car", "полицейская в форме": "policewoman uniform cap badge duty belt radio woman officer patrol", "военный в форме": "soldier military uniform camouflage army parade medals boots rifle beret", "солдат в камуфляже": "soldier camouflage uniform army boots helmet rifle field", "офицер в парадной форме": "officer ceremonial dress uniform military medals epaulettes sword white gloves parade", "моряк в форме": "sailor navy uniform white cap collar flap ship sea", "матрос настоящий": "real sailor navy stripes uniform cap tattoo anchor sea ship", "адмирал в форме": "admiral navy uniform medals gold cap epaulettes fleet commander ship bridge", "пилот в форме": "pilot airline uniform cap jacket wings sunglasses captain cockpit", "стюардесса в форме": "stewardess flight attendant uniform scarf cabin tray airplane woman airline", "стюардесса настоящая": "real flight attendant stewardess uniform cabin airplane smile professional woman", "врач в халате": "doctor white coat physician stethoscope surgeon clinic hospital", "врач в медицинском халате": "doctor lab coat medical white stethoscope badge clinic", "медсестра в форме": "nurse medical uniform scrubs cap hospital woman caring stethoscope", "медсестра настоящая": "real nurse hospital scrubs uniform woman night shift care vaccine", "химик в халате": "chemist lab coat scientist flasks chemicals lab safety glasses test tubes", "лаборант": "lab technician scientist coat glasses microscope samples laboratory", "учитель в костюме": "teacher man suit glasses school chalkboard pointer classroom stern kind", "учительница в костюме": "teacher woman suit school glasses chalkboard pointer classroom smile", "профессор в костюме": "professor university suit man glasses beard library lecture ancient books wisdom", "ученый в халате": "scientist lab coat crazy hair glasses equations blackboard eureka invention", "повар в колпаке": "chef cook tall white hat uniform apron kitchen spoon mustache professional", "повар настоящий": "real chef cook kitchen hat apron knife pan flames restaurant professional plating", "кондитер женщина": "pastry chef woman baker confectioner cake decorating piping bag apron sweet shop", "пекарь настоящий": "real baker bread oven apron flour hat rolling pin bakery morning", "мясник настоящий": "real butcher apron meat cleaver counter butcher shop beef pork hanging carcasses", "фермер в комбинезоне": "farmer overalls denim straw hat pitchfork field barn tractor sun man woman", "тракторист настоящий": "real tractor driver farmer field plow overalls cap dust harvest", "комбайнер": "combine harvester driver farmer wheat field machine cab hat harvest season", "ковбой пастух": "cowboy shepherd hat ranch cattle lasso horse west prairie sunset dust", "ковбой настоящий": "real cowboy western hat boots lasso horse ranch cattle chaps spurs sunset", "ковбойша": "cowgirl western woman hat boots horse ranch plaid shirt lasso freckles", "индеец настоящий": "real native american indian tribe feather headdress chief bow beadwork plains", "вождь племени": "tribal chief native american feather war bonnet pipe council tribe elder", "индеанка": "native american indian woman tribal dress moccasins long black hair beads feather", "африканец настоящий": "real african man tribal africa dark skin colorful cloth savanna village smile", "африканка": "african woman tribal africa colorful headwrap dress ankara village beauty", "мулатка": "mixed race mulatto woman curly hair light brown skin beauty caribbean", "метис": "mixed race mestizo man indigenous european latin skin dark hair", "азиатка": "asian woman chinese japanese korean girl east asia beauty traditional modern mix", "азиат настоящий": "real asian man chinese japanese korean east asia martial arts student businessman", "японец": "japanese man asian samurai businessman student kimono tokyo", "японка": "japanese woman kimono geisha schoolgirl modern asian girl tokyo cute", "китаец": "chinese man asian kung fu traditional changshan tai chi master china", "китаянка": "chinese woman asian qipao cheongsam red dress lantern china girl beauty", "кореец": "korean man asian kpop idol handsome dyed hair seoul fashion", "кореянка": "korean woman asian girl kpop idol dyed hair seoul cute fashion makeup", "индианка": "indian woman bindi jewelry henna bollywood asia india traditional beauty", "индиец": "indian man hindu turban kurta beard india bollywood traditional", "араб настоящий": "real arab man middle east keffiyeh thobe desert beard oil rich dubai", "арабка": "arab woman middle east hijab abaya desert dubai covered beauty eyes", "персианка": "persian woman iran oriental veil long dark hair tehran beauty ancient", "турчанка": "turkish woman oriental ottoman belly dance costumeistanbul veil beauty gold jewelry", "европейка": "european woman blonde caucasian paris london beauty fashion dress", "европеец": "european man caucasian blond suit gentleman polite paris london", "американка": "american woman girl usa flag jeans cowboy cheerleader hollywood blonde", "американец": "american man usa cowboy jeans baseball cap hollywood muscle flag", "англичанка": "english woman british lady tea hat umbrella london rain elegant shy", "англичанин": "english man british gentleman bowler hat suit monocle london tea mustache", "француженка": "french woman paris beret red lipstick chic striped top baguette elegant", "француз": "french man paris beret mustache artist scarf coffee painter romantic", "итальянка": "italian woman mediterranean beauty pasta dark hair olive skin sicily fashion passion", "итальянец": "italian man mediterranean chef mafia suit dark hair pasta rome passion", "испанка": "spanish woman flamenco dress red rose dark hair castanets dance passion madrid", "испанец": "spanish man flamenco bullfighter matador suit sword arena passion macho", "немка": "german woman blonde lederhosen oktoberfest beer dirndl braids munich traditional", "немец": "german man lederhosen oktoberfest beer stein lederhosen suspenders alpine hat", "русская девушка": "russian girl slavic woman blonde blue eyes kokoshnik traditional sarafan beauty snow village firebird", "русский парень": "russian boy slavic man tracksuit squat ushanka winter handsome", "русский мужик": "russian man slavic beard ushanka vodka balalaika village strong bear", "славянин": "slavic man russian warrior pagan beard amulet forest tribe old", "казак": "cossack russian warrior papakha hat mustache saber whip steppe don kuban", "казачка": "cossack woman russian traditional dress headscarf skirt apron village brave", "украинка": "ukrainian woman slavic embroidered vyshyvanka wreath wheat kyiv beauty traditional", "белоруска": "belarusian woman slavic traditional embroidered dress wreath village beauty", "полячка": "polish woman slavic european krakow folk costume beauty", "чешка": "czech woman slavic european prague blonde traditional costume", "словачка": "slovak woman european slavic traditional costume tatras folk", "сербка": "serbian woman balkans slavic beauty traditional costume belgrade", "хорватка": "croatian woman balkans european adriatic coast beauty folk costume", "болгарка": "bulgarian woman balkans slavic rose valley traditional embroidery beauty", "кот настоящий": "real cat animal kitten whiskers fur tail ears domestic", "котик миленький": "cute kitten cat baby fluffy big eyes tiny paw sweet", "кошечка милая": "cute kitty cat girl costume ears tail bow pink sweet", "кошка настоящая": "real cat woman costume ears tail feline pet animal", "рыжий кот": "ginger orange cat kitten garfield lazy stripes cute", "черный кот": "black cat halloween witch bad luck green eyes alley night", "белый кот": "white cat cute fluffy persian blue eyes snow clean", "серый кот": "gray grey cat kitten british shorthair blue eyes cute", "полосатый кот": "striped tabby cat tiger stripes kitten home cute", "домашний кот": "house cat pet domestic sofa window sunbathing lazy cute", "кот в костюме": "cat in suit costume funny animal businessman tie serious", "кот ученый": "scientist cat glasses professor library book paw smart nerdy cute", "кот хакер": "hacker cat glasses computer hoodie dark room matrix cute nerdy", "кот ниндзя": "ninja cat warrior mask katana japanese stealth rooftop cute animal", "кот самурай": "samurai cat katana warrior japanese armor cute animal honor", "кот пират": "pirate cat captain hat eyepatch parrot ship treasure cute animal", "кот рыцарь": "knight cat armor sword cute warrior shield helmet tiny noble", "кот маг": "wizard cat magic hat robe spell book wand sparkles cute animal", "кот волшебник": "wizard cat mage hat wand magic potion beard whiskers cute", "кот ведьмы": "witch cat black familiar hat broom cauldron spell halloween cute evil", "кот демон": "demon cat black evil glowing red eyes horns wings hell cute scary", "кот ангел": "angel cat white wings halo heaven clouds cute innocent sweet pet", "кот супергерой": "superhero cat mask cape costume marvel cute hero city flying", "кот космонавт": "astronaut cat space helmet suit nasa rocket stars cute animal space station", "кот с гитарой": "cat guitar musician rock star sunglasses stage cute animal concert", "кот геймер": "gamer cat headphones headset gaming controller rgb setup cute animal streamer", "кот повар": "chef cat cook hat kitchen funny apron spoon fish taste cute animal", "кот доктор": "doctor cat medical white coat stethoscope clinic cute animal healing", "кот полицейский": "police cat officer uniform cap badge sunglasses cute animal law order tough", "кот пожарный": "firefighter cat helmet uniform axe rescue truck cute animal brave dalmatian friend", "кот строитель": "builder cat construction helmet vest hammer bricks site cute animal worker", "кот фермер": "farmer cat straw hat overalls pitchfork barn mouse chase harvest cute animal", "кот ковбой": "cowboy cat western hat boots lasso horse ranch sunset cute animal", "кот бармен": "bartender cat vest bowtie bar bottle cocktail mustache whiskers cute animal", "кот бодибилдер": "bodybuilder cat muscular gym tank top dumbbells strong kitty flexing cute", "кот накачанный": "muscular cat strong bodybuilder gym weights tank top flex kitty", "собака настоящая": "real dog puppy pet animal loyal best friend wagging tail park fetch ball", "щенок милый": "cute puppy dog baby small floppy ears big eyes playful harmless", "пес взрослый": "adult dog male pet loyal guard family walk park ball stick", "овчарка немецкая": "german shepherd dog police guard intelligence loyal black tan ears powerful", "лабрадор": "labrador retriever dog golden labrador puppy friendly swim fetch family child", "корги": "corgi dog puppy cute welsh corgi orange white short legs big ears queen elizabeth herd", "хаски": "husky dog siberian blue eyes sled snow wolf like beautiful thick fur howling", "лайка": "laika dog husky russian sled spitz ears curled tail snow loyal durable", "бульдог": "bulldog dog english wrinkled cute stubborn brave short muzzle droopy jowls mascot", "мопс": "pug dog cute small wrinkled black mask curly tail snoring lap dog charming", "пудель": "poodle dog curly fancy grooming show intelligence toy standard pet salon cute", "такса": "dachshund sausage dog long body short legs wiener cute burrow brave badger", "шпиц немецкий": "pomeranian spitz dog fluffy cute small orange teddy smile fox face pet toy", "чихуахуа": "chihuahua tiny dog apple head big ears shivering cute pocket purse taco bell dog", "ротвейлер": "rottweiler dog big guard black tan powerful loyal protective family scary doberman alternative", "доберман": "dobermann dog black guard sleek ears docked athletic intimidating loyal police doberman pinscher", "питбуль": "pitbull dog muscular strong american pit bull terrier loyal sweet smile powerful family pet nanny", "стаффордширский терьер": "staffordshire bull terrier staffy dog muscular smiling strong loyal family cute", "немецкий дог": "great dane dog giant tall gentle scooby doo spotted harlequin greyhound legs home horse size", "сенбернар": "saint bernard dog big rescue mountain alpine barrel brandy avalanche baby friendly gentle giant", "далматинец": "dalmatian dog spotted white black firehouse disney 101 puppies dalmatian coach polka dot energetic", "корги настоящий": "real welsh corgi pembroke dog short legs orange white herding cattle cute ears smile queen", "собака полицейский": "police dog k9 german shepherd officer bite training loyal brave law enforcement canine unit", "собака спасатель": "rescue dog lifeguard savior puppy beach boy dog vest whistle watch tower baywatch canine", "собака повар": "chef dog cook hat kitchen funny tongue apron bone taste cute animal restaurant", "собака ниндзя": "ninja dog warrior mask japanese stealth rooftop paw katana cute animal martial", "собака супергерой": "superhero dog cape mask costume krypto superman pet flying city cute hero animal", "собака космонавт": "astronaut dog space suit helmet rocket nasa laika first space dog cute animal orbit", "собака байкер": "biker dog goggles leather jacket motorcycle sidecar road trip wind ears floppy cool animal", "волк настоящий": "real wolf animal gray wild pack howling moon forest predator apex loyal alpha", "волчонок": "wolf pup baby wolf cute fluffy small forest mother howl adorable wild", "волк оборотень": "werewolf wolf man monster night full moon transformation furry claws village horror legend", "волк аниме": "anime wolf boy girl ears tail ikemen beastman furry cute wild fang", "волчица": "she wolf female wolf alpha pack mother wild forest loyal fierce beauty", "белый волк": "white wolf arctic animal snow winter direwolf albino ghost pack north howling", "черный волк": "black wolf dark animal night direwolf shadow pack lone forest mystery", "серый волк": "gray wolf wild forest animal grey coat pack hunting deer winter howl", "одинокий волк": "lone wolf solitary wild hero silent badass forest mountain howling moon independent", "волк воин": "wolf warrior beast fighter tribal fur armor axe berserker moon clan fang totem wild fantasy", "волк шаман": "wolf shaman spirit tribal totem feathers drum vision forest guardian animal spirit guide", "лиса настоящая": "real fox animal orange wild forest vixen clever sly bushy tail", "лисенок": "fox cub baby fox cute orange forest paws big ears adorable", "лисица": "vixen female fox animal mother den forest sly beautiful tail", "рыжая лиса": "red fox orange animal forest autumn clever hunt chicken", "белая лиса": "white arctic fox snow animal winter coat cute albino tundra", "лиса аниме": "anime fox girl kitsune ears tail shrine miko cute cosplay fantasy", "медведь настоящий": "real bear animal brown grizzly wild forest predator honey salmon strong", "медвежонок": "bear cub baby bear cute brown forest mother paws honey adorable", "белый медведь": "polar bear white arctic animal snow ice hunt seal climate north pole giant", "бурый медведь": "brown bear grizzly wild forest animal kamchatka alaska strong claws", "медведь гризли": "grizzly bear brown wild animal strong claws salmon river alaska predator", "панда настоящая": "real giant panda bear animal bamboo china black white cute endangered zoo", "панда милая": "cute panda bamboo animal baby rolling black ears white fur zoo joy", "красная панда": "red panda animal cute firefox lesser panda himalaya tree bamboo reddish cat bear", "коала": "koala bear animal australia eucalyptus tree grey cute marsupial joey pouch", "кенгуру": "kangaroo animal australia pouch marsupial hopping joey outback red desert", "утконос": "platypus animal australia beaver duck bill venom egg laying mammal river brown", "ехидна": "echidna animal australia spiky anteater egg laying monotreme short beak quills", "слон настоящий": "real elephant animal africa india trunk tusks big ears matriarch herd savanna intelligence", "слониха": "female elephant matriarch mother herd trunk tusks africa india baby calf", "носорог настоящий": "real rhinoceros rhino animal africa savanna horn protected endangered grey thick skin", "бегемот": "hippopotamus hippo animal water river africa big mouth teeth yawning territorial danger", "жираф": "giraffe animal africa long neck savanna spots acacia tongue purple height wildlife safari", "зебра": "zebra animal africa stripes horse savanna herd black white mare foal wildlife safari", "лев настоящий": "real lion animal africa mane king savanna roar pride hunt safari predator apex", "львица": "lioness female lion animal savanna pride hunt mother cubs lion king predator queen", "тигр настоящий": "real tiger animal jungle stripes orange bengal siberian amur predator solitary apex solitary", "тигрица": "tigress female tiger mother cubs jungle stripes predator beautiful fierce", "белый тигр": "white tiger bengal animal rare snow white coat blue eyes zoo majestic predator", "тигр аниме": "anime tiger boy girl ears stripes beastman cute fierce furry stripes tail", "леопард": "leopard animal jungle spotted big cat rosette tree africa asia solitary predator night", "ягуар": "jaguar animal jungle spotted amazon big cat rosette muscular swim strongest bite panthera", "пума": "puma cougar mountain lion animal america solitary tan scream night predator prey deer", "рысь": "lynx animal wild cat ear tufts forest canada siberia bobcat spotted solitary lynx rufus", "гепард": "cheetah animal fast savanna spotted africa black tear marks fastest land predator sprint", "лошадь настоящая": "real horse animal mare stallion graze mane tail pasture farm race strong noble", "конь": "stallion male horse animal strong black white chestnut neigh ranch war cavalry", "кобыла": "mare female horse animal mother foal pasture mane long gentle", "пони": "pony small horse cute miniature shetland kids ride farm mane fluffy", "пони девочка": "pony girl my little pony colorful mane rainbow cartoon friendship is magic pinkie pie cosplay", "единорог": "unicorn horse horn magic rainbow fantasy white glitter wings no horn pure stardust", "пегас": "pegasus winged horse flying fantasy white wings greek myth hero bellerophon clouds", "кентавр настоящий": "real centaur horse man archer warrior myth greek chiron noble forest bow", "мустанг": "mustang wild horse america west stallion free prairie running mane desert herd", "жеребец": "stallion breeding male horse strong powerful arab thoroughbred black beauty", "мерин": "gelding horse castrated animal calm ride gelding gelding horse farm work", "ослик": "donkey small ass animal cute long ears bray burden farm grey stubborn burro", "мул": "mule animal hybrid horse donkey work pack strong ears long stubborn mountain trail", "верблюд": "camel animal desert hump transport nomad sand thorn lips caravan sahara bactrian dromedary", "лама": "llama animal andes wool mountain cute pack spit herd peru soft fur smiling", "альпака": "alpaca animal fluffy wool cute pet andes fleece cria baby soft herd pastel", "овца": "sheep animal wool farm lamb bleat flock grazing pasture shear woolly white black face", "баран": "ram male sheep animal horns curled wool alpha flock fighting mountain bighorn", "ягненок": "lamb baby sheep cute spring farm woolly white mother mae bleat adorable", "коза": "goat animal farm horns beard climbing rocks milk cheese kid nanny stubborn", "козел": "billy goat male goat animal beard horns rut mountain ibex disguise devil smell", "козленок": "kid goat baby cute jumping farm mother milk spring adorable tiny horns", "корова": "cow animal farm milk moo dairy pasture holstein black white jersey farmer calf", "бык": "bull male cow animal horns strong ranch rodeo matador tauro beef steak stud", "теленок": "calf baby cow cute farm mother moo spring brown white bottle fed adorable veal", "свинья": "pig animal farm pink pork oink mud pen sow boar bacon ham curious intelligence", "свинья настоящая": "real pig animal farm pink mud wallow snout curly tail intelligent sow", "поросенок": "piglet baby pig cute pink farm litter mother teat spring adorable oink three little pigs", "кабан": "wild boar hog animal forest tusks dark coarse hair charges dangerous europe asia sow boar", "кабан настоящий": "real wild boar forest tusks animal autumn hunting danger destroyed fields rooting", "олень": "deer animal forest antlers stag doe fawn spotted bambi spring meadow timid graceful", "лань": "fallow deer doe female deer animal spotted forest antlers palmated male park european", "косуля": "roe deer small animal forest europe fawn roe doe winter coat", "лось": "moose elk animal north forest antlers palmate big nose dewlap canada alaska sweden giant", "изюбрь": "red deer elk animal forest antlers rut roar altai siberia maral cervus elaphus noble", "северный олень": "reindeer caribou north snow santa sleigh antlers both sexes tundra sled rudolph red nose christmas", "олень санты": "santa reindeer rudolph red nose christmas sleigh flying north pole magic jingle bells presents", "благородный олень": "red deer stag noble antlers forest king rut autumn roaring highlands scotland", "антилопа": "antelope animal savanna africa horns fast graceful gazelle wildebeest springbok jumping pronk", "газель": "gazelle antelope animal savanna africa light brown white belly horns swift thomson grant gazelle herd", "буйвол": "african buffalo animal savanna horns curved herd dangerous cape buffalo syncerus river", "бизон": "american bison buffalo animal prairie hump beard herd yellowstone national park winter snow woolly", "як": "yak animal himalaya mountain wool horns long hair plateau tibet pack milk butter dung fuel", "зубр": "european bison wisent animal forest protected poland belovezhskaya pushcha king europe reintroduced", "тур древний": "aurochs ancient bull animal extinct horns giant europe asia ancestor cattle cave painting aurochs primigenius", "курица": "chicken bird animal farm hen cluck eggs pecking corn feathers red comb free range backyard", "петух": "rooster male chicken farm cock crow morning red comb wattle sunrise hen king yard", "цыпленок": "chick baby chicken cute yellow fluffy peeping spring farm hatch egg adorable", "утка": "duck bird animal farm mallard quack pond feathers drake hen ducklings following mother water", "утенок": "duckling baby duck cute yellow fluffy swimming pond follow mother spring adorable ugly duckling", "гусь": "goose bird animal farm white honk guard dog attitude neck feathers migrate canada snow goose", "индейка": "turkey bird animal farm tom turkey gobble feathers fan thanksgiving wild bronze national bird usa", "индюк": "tom turkey male bird gobble fan tail beard wattle thanksgiving farm bronze wild", "страус": "ostrich bird animal africa long neck big eggs flightless ratite savanna speed eggs safari", "эму": "emu bird australia flightless ratite shaggy brown 7 feet farm oil feathers second largest bird", "киви птица": "kiwi bird new zealand flightless small nocturnal brown kiwi fruit name national icon sniff ground", "пингвин": "penguin bird antarctica ice black white cute waddle tuxedo flightless southern ocean colonies", "пингвин настоящий": "real emperor penguin antarctic tall orange chick parents ice storm climate colonies south pole", "пингвин император": "emperor penguin antarctic tallest orange ear patches chick winter breeding emperor penguins dive krill", "пингвиненок": "baby penguin chick emperor grey fluffy cute antarctic ice parent adorable story march penguins", "сова": "owl bird animal night wisdom brown big eyes silent flight barn tytonidae nocturnal hunter hoot", "сова настоящая": "real owl nocturnal bird forest silent wings talons prey mouse witch wisdom minerva", "сыч": "little owl bird small night cute wisdom athene noctua daytime burrow olive grove greek goddess", "филин": "eagle owl horned owl big bird night predator orange eyes ear tufts forest bubo bubo largest owl europe", "ворон": "raven crow black bird goth wisdom nevermore poe large beak intelligence trickster corvus north tower london", "ворона": "crow bird black intelligent city tool use corvus brachyrhynchos carrion crow urban clever", "сорока": "magpie bird black white thief shiny corvidae long tail europe asia collect sparkly objects nest dome", "голубь": "pigeon bird city gray street homing carrier rock dove cooing crumbs plaza tame gray iridescent neck", "голубка белая": "white dove bird peace love wedding olive branch release ceremony pure innocence spirit holy ghost", "синица большая": "great tit bird small garden yellow black cap sunflower seeds feeder acrobat branch song europe blue tit coal marsh willow tit types", "снегирь": "bullfinch bird red breast winter russian park rowan berries ash grey black cap Eurasian snowy branch cute", "соловей": "nightingale songbird brown singing forest night surprisingly loud luscious luscinia throat spring", "жаворонок": "skylark lark bird morning song field vertical hover meadow brown streaked joy spring poetry shelley", "ласточка": "swallow bird summer fork tail nest barn swift migration swallowtail aerial insect catcher blue black throat red", "стриж": "swift bird fast black scythe wings screaming summer cities europe apus apus never land feeds flies sleep", "аист белый": "white stork bird long legs red beak nest chimneys wetlands delivers babies folklore krakow migration africa", "цапля серая": "grey heron bird long neck marsh stork like spear fish pond grey blue wings statue still patient fisher", "журавль японский": "red crowned crane bird elegant long legs neck marsh japanese sacred dance couple love wetland endangered white black red cap", "фламинго": "flamingo bird pink long legs neck zoo tropical lagoon filter shrimp carotenoid standing one leg ballet caribbean greater chilean lesser roseate spoonbill false", "лебедь настоящий": "real mute swan white lake elegant graceful love pair lifelong neck heart shape aggressive guard nest cygnets grey ugly duckling swan lake ballet", "лебедь черный": "black swan australia bird rare black feathers red bill graceful lake unique beauty enigma philosophy uncertainty", "утка кряква": "mallard wild duck drake green head chestnut breast grey body curly tail river pond dabbling duck most common", "пеликан": "pelican bird large beak pouch sea coast grey white brown breeding colonies scoop fish scoop pelican ocean saint francis christmas poem concise beak holds more than belly can", "павлин индийский": "indian peafowl peacock male bird colorful iridescent tail train courtship display eyespots india national bird lek speedwell peahen drab choose mate fan up", "фазан охотничий": "common pheasant game bird male colorful long tail copper green ring neck farm forest hunt shoot autumn covey", "куропатка серая": "grey partridge game bird small brown barred covey farmland europe perdix hunter autumn stubble", "перепел японский": "japanese quail coturnix japonica bird game small farm eggs speckled migratory asia singing male crow", "тетерев": "black grouse game bird lekking courtship black male lyre tail white wing bars dawn bog forest europe tetrao tetrix", "глухарь": "western capercaillie largest grouse bird forest lekking display black cock pine woods scandinavia pyranees endangered local", "рябчик": "hazel grouse small forest bird bonasa bonasia mottled camouflage europe asia taiga hazel thickets drumming wing whirr", "дрофа": "great bustard steppe bird heaviest flying bird male display puffball grassland europe asia endangered bustard otis tarda", "тукан": "toco toucan tropical rainforest amazon colorful huge orange bill black white throat fruit bird zoo latin america canopy", "попугай настоящий": "real parrot bird tropical talking macaw conure cockatoo intelligence mimic colorful beak zygodactyl feet pet rainbow lorikeet some species endangered rainforest amazon", "попугай ара": "scarlet blue gold macaw ara macao ararauna largest parrot tropical rainforest bolivia peru colorful tail long beak cracking nuts shoulder pirate", "какаду молуккский": "moluccan salmon crested cockatoo white pink crest australia sulfur wing screeching intelligence pet clown", "волнистый попугайчик": "budgerigar budgie parakeet small australian parrot colorful pet cage mimic blue green yellow wave feathers chirping kids first pet beginner", "неразлучник": "lovebird agapornis small african parrot pair bond peach faced rosy cheeked inseparable monogamous cute nest material skirt feathers", "канарейка певчая": "domestic canary serinus canaria songbird yellow singing pet cage roller harzer gloster roller singing contest domesticated finch centuries bred color song", "воробей домовый": "house sparrow passer domesticus small brown cheek city everywhere human commensal chirp dust bath crumbs europe asia introduced americas australia pestcontrol insects seed winter sparrow snow cheating", "воробьиха": "female house sparrow hen drab brown streaked cheek grey belly incubating nest hole eaves cheerful mother feeding insects chicks spring", "ласточка деревенская": "barn swallow hirundo rustica swallow aerial blue black rusty red throat forked tail streamer mud nest barn eaves migration africa europe summer swallow dive insects", "свиристель": "bohemian waxwing bombycilla garrulus crested silky bird winter rowan berries nomadic flock silky plumage cedar waxwing japanese relatives wandering", "щегол": "european goldfinch carduelis colorful red face black white wings yellow wingbar thistle seeds garden acrobatic song finch europe", "зяблик": "chaffinch fringilla coelebs commonest finch song rain pink blue grey male female brown garden woodland europe spring singing", "пеночка весничка": "willow warbler phylloscopus trochilus small olive leaf song descend scale scandinavia europe africa migration longest tiny warbler woodland birch", "овсянка тростниковая": "reed bunting emberiza schoeniclus yellow black male marsh reedbed song stritch wet wetlands europe asia migration", "трясогузка белая": "white wagtail motacilla alba black white long tail bobbing paving river bank roofs urban europe folklore laundry maid", "зимородок": "common kingfisher alcedo atthis river bird brilliant blue orange dagger bill plunge dive fish stream pond flash jewel europe asia", "удод": "eurasian hoopoe upupa epops crested orange black white wings fanning crest probing ground insects hoop hoop song migratory europe africa asia exotic", "козодой": "european nightjar caprimulgus europaeus nocturnal mottled camouflage ground nest heath dusk churring wing clapping goatsucker folklore sucking goats milk myth", "кукушка обыкновенная": "common cuckoo cuculus canorus grey barred bird spring call cuckoo clock brood parasite reeds warbler eggs society", "иволга": "eurasian golden oriole oriolus oriolus golden yellow black wings male elusive canopy song fluty summer europe africa shy treetop", "скворец": "european starling sturnus vulgaris iridescent black speckled murmuration flock shifting shapes city winter roost noisy mimic musical", "грач": "rook corvus frugilegus black crow colony rookery tall trees cawing farmland latin corvus frugilegus broken bill granivore communal intelligence tool", "галка": "western jackdaw corvus monedula small crow grey hood blue eyes clever city church tower clifftop colonies corvidae social thief shiny jackdaw anecdote", "ворон настоящий": "real common raven corvus corax largest passerine songbird black wedge tail croak intelligence play aerial acrobatics myth odin hugin munin tower ravens london legend", "ворона настоящая": "real carrion crow hooded crow corvus corone cornix black grey intelligence city country tool learning funeral gathering mourning known", "сова полярная": "snowy owl bubo scandiacus white arctic bird day hunting lemmings snowy tundra harry potter hedwigs species female barred male pure white endangered", "неясыть серая": "tawny owl strix aluco brown forest hoot tuwit too woo territorial night ears no tufts twic twit movie", "бородатая неясыть": "great grey owl strix nebulosa largest owl facial disc concentric rings huge yellow eyes northern forests canada taiga prey voles phantom", "сплюшка": "eurasian scops owl otus scops small horned owl nocturnal olives groves mediterranean islands plaintive whistling poo song migrates africa", "сычик мохноногий": "boreal owl aegolius funereus small northern forest owl tiny big head yellow eyes nocturnal taiga holes old woodpecker maplesowls sound like water drops squeaking", "сычик воробьиный": "pygmy owl glaucidium passerinum smallest european owl diurnal hunting songbirds feather balls mobbing forest taiga tiny fierce", "рыба настоящая": "real fish animal water sea river lake scales fins gills aquatic freshwater saltwater", "золотая рыбка": "goldfish orange pet aquarium bowl cute fantail telescope ryukin fancy goldfish comet shubunkin pond", "аквариумная рыбка": "aquarium fish pet tropical colorful tank community guppy tetra angelfish betta neon platy molly swordtail danio rasbora cory kuhli loach", "гуппи": "guppy fish small tropical aquarium colorful tail male fancy guppy endler livebearer beginner ten gallon tank", "неон рыба": "neon tetra fish small blue red glow aquarium school cardinal tetra green neon black neon xray glowlight pencilfish", "скалярия": "angelfish freshwater tropical tall triangle fins striped silver black veil koi marbled pterophyllum tank", "дискус рыба": "discus fish aquarium amazon colorful round flat peaceful warm water symbiosis symphysodon red turquoise blue pigeon blood snakeskin mirror discus delicate", "бойцовая рыбка": "betta splendens siamese fighting fish male colorful long fins aggression nest bubbles solitary aquarium heater halfmoon crowntail plakat veil", "сом на дне": "corydoras catfish bottom dweller spotted bronze panda albino schooling sand sifting whiskers aquarium peaceful", "сом крапчатый": "spotted corydoras corydoras paleatus catfish bottom aquarium bronze green metallic pattern school sand", "сом прилипала": "common pleco hypostomus plecostomus algae eater suckermouth armored catfish nocturnal spotty will grow huge tank", "щука рыба": "northern pike esox lucius fish predator river lake jaws teeth green duckbill northern muskie smaller cousin ambush weeds", "окунь рыба": "european perch perca fluviatilis fish striped spiny dorsal red fins river lake perch zander relative walleye yellow perch american", "судак рыба": "zander sander lucioperca predator fish river lake pike perch walleye european glassy eyes nocturnal deep water angling prized table", "лещ рыба": "common bream abramis brama deep flat silver fish river lake bottom feeder shoals carp family coarse angling", "плотва рыба": "roach rutilus rutilus small common cyprinid river lake red fins silver coarse fish bait roach dace chub ide relatives", "карась рыба": "crucian carp carassius carassius golden deep fish pond lake tench bream crucian crucian carp winter hardy survive oxygen low", "сазан рыба": "common carp wild carp cyprinus carpio river lake big scales beard barbels muddy bottom ancestor koi mirror leather scaly bosnian", "карп рыба": "carp fish pond scales mirror carp koi common carp grass silver bighead crucian german mirror carp farming angling dough boilie", "кои карп": "koi carp nishikigoi japanese pond colorful orange white red kohaku yamabuki tancho sanke showa asa mutsuba living jewel chinese carp bred centuries emperor", "форель рыба": "brown trout rainbow trout brook trout cutthroat steelhead sea trout salmonid river mountain stream spotted speckled pink stripe fly fishing hatchery wild", "горбуша настоящая": "real pink salmon oncorhynchus gorbuscha pacific salmon hump male spawning river smallest pacific salmon canned pink alaska russian far east", "кета рыба": "chum salmon keta oncorhynchus keta dog salmon spawning arctic pacific river big teeth male kype silver bright dog teeth poor table canned lower value", "нерка рыба": "sockeye salmon red salmon oncorhynchus nerka pacific spawning crimson body green head lake rearing anadromous bristol bay sockeye rich red flesh highly prized", "сиг рыба": "whitefish coregonus lavaretus cisco tullibee vendace lake herring salmon family deep cold lakes europe north america silvery oily", "хариус рыба": "european arctic grayling thymallus salmonid river fly fishing sail dorsal fin colorful spots mountain streams grayling grayling grayling", "налим рыба": "burbot freshwater cod lota lota nocturnal bottom river lake mottled eel like single chin barbel winter spawn burbot liver poor mans lobster ling cod relatives only freshwater member cod family", "сом обыкновенный": "wels catfish silurus glanis giant river predator europe asia whiskers no scales nocturnal bottom europe largest freshwater fish record 100kg danube", "сом канальный": "channel catfish ictalurus punctatus american river whiskers fork tail blue catfish flathead relatives north america angling farm southern fried catastrophic", "пиранья": "piranha piranhas amazon teeth sharp school aggressive red belly piranha serrasalmus nattereri movie exaggeration scavenger pirana piranhas south america river", "акула настоящая": "real shark fish ocean predator sea cartilage skeleton five gill slits pectoral fins heterocercal tail apex jaws replaceable teeth 30000 species 500", "акула белая": "great white shark charcharias carcharodon carcharias ocean predator big teeth seal ambush breach movie jaws great white 6m australia south africa california apex", "акула тигровая": "tiger shark galeocerdo cuvier striped predator ocean garbage stomach night bait berley tiger shark black tip lemon shark bull shark trio dangerous", "акула китовая": "whale shark rhincodon typus giant spotted filter plankton krill harmless whale shark 18m largest fish spots checkerboard mouth huge migration", "акула молот": "hammerhead shark sphyrna hammer shaped head electro receptors 360 vision scalloped great hammerhead smooth bonnethead ocean predator schooling dawn", "акула девочка": "shark girl mermaid anime ears fin teeth hoodie chomp cute dangerous anime girl shark hoodie", "акула мальчик": "shark boy anime hoodie ears fin teeth blue hair summer beach cute dangerous anime boy", "скат рыба": "stingray ray fish flat diamond body tail sting venom barb tropical sandy bottom stingray eagle mobula cow nose southern atlantic pacific reef cownose", "манта скат": "manta ray giant devil ray mobula birostris alfredi ocean plankton filter cephalic fins horned devil fish harmless graceful wingspan 7m", "морской конек": "seahorse hippocampus fish ocean cute curled tail coral seagrass camouflage male pregnancy pouch syngnathidae seadragon relatives pygmy dwarf lined kuda", "морской дракон тряпичник": "weedy seadragon leafy seadragon phyllopteryx phycodurus fish ocean camouflage kelp australia seadragon elaborate leaf appendages no relation dragon chinese seahorse relative", "фугу рыба повар": "pufferfish blowfish fugu toxic tetrodotoxin japanese delicacy licensed chef puffer balloon spiky porcupinefish boxfish filefish trunkfish", "рыба клоун": "clownfish amphiprion ocellaris nemo orange white anemone reef symbiosis clownfish clown anemonefish tomato cinnamon maroon saddleback perculla tomato", "рыба хирург": "blue tang surgeonfish regal tang palette surgeonfish dory pixar finding nemo royal blue tang zebrasoma palette acanthurus ocean reef aquarium", "рыба ангел морская": "emperor angelfish queen angelfish french grey angelfish marine angelfish reef colorful striped blue yellow juvenile transform aquarium saltwater pomacanthidae", "рыба наполеон": "humphead wrasse napoleon cheilinus undulatus giant reef green lips thick lips endangered labelise maori wrasse great barrier reef pacific indian ocean largest wrasse", "рыба попугай": "parrotfish reef colorful beak teeth coral grazing sand poop beach sand created parrotfish stoplight rainbow queen parrotfish scrapes algae", "рыба игла": "needlefish garfish long thin beak jaw teeth surface ocean river gar pike relatives montezuma belonidae hemiramphidae halfbeaks flying halfbeak", "рыба меч": "swordfish xiphias gladius billfish ocean sword nose marlin spearfish sailfish tuna predator fast migratory sword bill impale prey", "парусник рыба": "sailfish istiophorus atlantic pacific billfish sail fin speed fastest fish ocean marlin spearfish sailfish dorsal sail blue marlin white striped black", "тунец": "bluefin tuna southern northern pacific albacore yellowfin bigeye skipjack bonito mackerel tuna pelagic ocean tuna ranch sushi sashimi overfished", "макрель рыба": "atlantic chub spanish king mackerel scomber scombrus schooling oily fish ocean silver green stripes smoked canned queen carangid jack mackerel horse mackerel scad difficult distinction", "сельдь рыба": "atlantic herring clupea harengus schooling baitfish forage sea ocean silver herring marinated pickled smoked kipper rollmops whitebait sprat relatives", "шпроты рыба": "sprats baltic sprat sprattus sprattus small herring canned smoked rigas šprotes latvian breakfast toast sprats in oil tin", "килька рыба": "kilka sprat caspian kilka anchovy relatives black sea baltic smelt small clupeid canned tomato sauce fish", "хамса рыба": "european anchovy engraulis encrasicolus black sea azov anchovy tiny schooling silver caught seine salted mansal khamsa tax farming anchovies pizza caesar", "тюлька рыба": "caspian tyulka clupeonella caspia azov astr• small herring sprat black sea caspian freshwater brackish zooplankton fishery cans", "сардина рыба": "sardine pilchard sardinella sardina pilchardus mediterranean schooling canned oil sardines portugal morocco omega fatty bruschetta", "анчоус рыба": "anchovy engraulis encrasicolus mediterranean tiny silver schooling pizza caesar salad salty umami paste worcestershire sauce fermented anchovies", "ставрида рыба": "atlantic horse mackerel scad jack trachurus trachurus black sea horse mackerel carangid schooling fish smoked fried", "скумбрия рыба": "atlantic mackerel scomber scombrus fatty oily fish sea smoked spanish mackerel king cero southern kingfish", "лосось настоящий": "real atlantic salmon salmo salar king of fish anadromous ocean river leaping waterfalls pink flesh omega3 spawning gravel redds parr smolt grilse kelt", "дунайский лосось": "huchen hucho hucho danube salmon taimen cousin giant predator river danube balkans endangered biggest salmonid europe longitudinal taimen siberia", "таймень рыба": "taimen siberian giant trout hucho taimen mongolia russia river predator largest salmonid 100kg fly fishing lenok relationship endangered", "ленок рыба": "lenok trout taimen cousin small salmonid siberia mongolia rivers amur brass olenok sharp snout rock trout grayling trout like", "кумжа рыба": "brown trout sea trout salmo trutta anadromous lake river fish speckled parr marks resident migratory fario lacustris trutta forms trout unlimited", "ручьевая форель": "brook trout salvelinus fontinalis char american eastern brook char speckled trout coaster sea run brook trout introduced europe not true trout char", "радужная форель": "rainbow trout steelhead oncorhynchus mykiss fish farm pink stripe lateral line spotted head tail rainbow colors hatchery stream lake california native kamchatka mykiss mikizha", "палия рыба": "arctic char salvelinus alpinus golts char salmonid arctic lake sea anadromous dwarf deepwater lake trout dolly varden bull trout relatives northernmost freshwater fish", "омул рыба": "baikal omul coregonus migratorius endemic lake baikal whitefish sig coregonus autumn migratorius bauntovsky endemic whitefish smoked delicacy protected", "голомянка рыба": "baikal oilfish golomyanka comiss golomyanka transparent viviparous deep lake baikal endemic no scales grease oil sculpin relatives abyss", "бычок рыба": "goby fish bullhead bottom pikeperch round goby neogobius melanostomus invasive great lakes black sea caspian elongate ponto caspius gobies sand goby monkey parade", "ерш рыба": "european ruffe gymnocephalus cernua small perch spiny river lake bottom invasive great lakes north america eurystomus perch family", "подкаменщик рыба": "sculpin bullhead cottus gobio freshwater bottom fish river stone camouflage mottled big head spines european bullhead cottus perifretum relatives", "треска рыба": "atlantic cod gadus morhua sea fish white flesh liver oil cod liver oil vikings stockfish salt cod bacalhau pilpil gadiform cold north atlantic spawning aggregations overfished", "пикша рыба": "haddock melanogrammus aeglefinus cod family atlantic sea black lateral line thumbprint stain haddock smoked finnan haddie scotland north sea", "хек рыба": "european hake merluccius merluccius sea white fish mediterranean atlantic codling relatives soft flesh pilpil sauce", "минтай рыба": "alaska pollock gadus chalcogrammus pacific white fish surimi crab sticks pollock roe tarako alaska billion fishery bering sea", "путассу рыба": "blue whiting micromesistius poutassou small gadoid atlantic fish meal oil surimi pollock cousin north east atlantic", "сайда рыба": "coley saithe pollock pollachius virens cod family dark olive sea fish scotland coley smoked coalfish lythe", "зубатка рыба": "atlantic wolffish anarhichas lupus sea catfish teeth crushing shellfish lobsters crabs northern atlantic stef anarhichas ocean pout relative ugly teeth", "палтус рыба": "atlantic halibut hippoglossus hippoglossus flatfish ocean giant both eyes right side flat camouflage sand halibut pacific greenland turbot flounder", "камбала рыба": "european flounder platichthys flesus flatfish sea estuary both eyes one side camouflage bottom brackish baltic", "морской язык": "dover sole solea solea flatfish delicate sea solea sole white table fish channel sole lemon sole petrale english", "химера рыба": "chimaera ratfish ghost shark deep sea rabbit fish pointy snout venom spine egg case marine spirits hydrolagus hydrolagus mirabilis plough nose chimaera elephant fish callorhinchus", "угорь рыба": "european eel anguilla anguilla catadromous river to sargasso spawning leptocephalus larva glass eel elver yellow silver eel freshwater migration mystery aristotle had no parents", "электрический угорь": "electric eel electrophorus electricus amazon knifefish shock 860 volts electroplate organs organs pira electric eel actually knifefish south america flooded forest", "мурена рыба": "moray eel reef predator teeth sea ocean gymnothorax green moray blue ribbon eel long snout hiding crevices colorful tropical", "конгер угорь": "conger eel sea giant ocean european conger conger conger atlantic mediterranean nocturnal hide rocks lobsters crabs", "рыба лунная": "ocean sunfish mola mola giant bony fish weird shape rudder tail fin no tail round disc plankton jellyfish ocean sunfish common mola ramseyi hoodwinker bumphead mole", "рыба капля": "blobfish psychrolutes marcidus deep sea ugly pink gelatinous pressure less dense flesh australian sea bottom sponge crab fishery slope", "рыба летучая": "flying fish exocoetidae ocean tropical gliding wings pectoral fins escape tuna sailfish exhilarating glides hundreds metres four winged flying fish cheilopogon hirundo", "динозавр настоящий": "real dinosaur extinct fossil prehistoric mesozoic triassic jurassic cretaceous birds surviving dinosaurs avian theropods non avian extinct asteroid 66 million years", "динозавр": "dinosaur dino rex jurassic park extinct prehistoric reptile mesozoic giant small birds alive kids book fossil museum", "тираннозавр": "tyrannosaurus rex t rex tyrannosaurus rex dinosaur predator jurassic park cretaceous huge skull teeth tiny arms king tyrant lizard sue specimen hollywood monster", "тирекс": "t rex tyrannosaurus rex dinosaur sharp teeth jurassic park predator bipedal cretaceous montana hell creek rover rexie", "трицератопс": "triceratops dinosaur horns frill herbivore cretaceous beaked face three horned face ceratopsian protoceratops cousin big frill epicicado", "стегозавр": "stegosaurus dinosaur plates spikes herbivore jurassic stegosaur stegosaurus stenops ungulatus double brain myth small brain two rows plates thyreophora", "брахиозавр": "brachiosaurus sauropod long neck giant herbivore jurassic giraffatitan tanzania africa front legs taller giraffe like brachiosauridae arms long", "диплодок": "diplodocus sauropod long tail neck herbivore jurassic diplodocus carnegii whip tail longensis hailstorm size carnegie spine diagrams children favourite", "аллозавр": "allosaurus theropod dinosaur jurassic predator allosaurus fragilis north america europe portugal africa lion size apex jurassic park allosaurus jimmadseni", "велociраптор": "velociraptor dinosaur pack jurassic clever mongolia late cretaceous gobi mongoliensis mongoliensis utahraptor deinonychus feathered size turkey dromaeosaurid", "велоцираптор": "velociraptor raptor dinosaur pack clever mongolia feathered turkey size jurassic park deinonychus utahraptor conspired scientists fictional scale up", "раптор динозавр": "raptor velociraptor dinosaur pack jurassic clever dromaeosaur feathered sickle claw hunting swift mongolia utahraptor biggest", "спинозавр": "spinosaurus dinosaur sail spines river predator cretaceous africa largest theropod semiaquatic fish eater new tail fin paddling spinosaurus aegyptiacus", "анкylosaurus": "ankylosaurus armored dinosaur club tail herbivore cretaceous bony plates ankylosaur polacanthus eaton south dakota montana wyoming tail weapon", "анкилозавр": "ankylosaurus armored dinosaur tail club herbivore cretaceous ankylosauria tank bony osteoderms low wide flat head beak teeth plants", "пахицефалозавр": "pachycephalosaurus dome head dinosaur ram thick skull frontal bone bonehead cretaceous montana wyoming pachycephalosaur domed heads butting hypotheses", "протоцератопс": "protoceratops dinosaur small frill mongolia cretaceous dinosaur first discovered eggs nest desert gobi andrew proto ceratopsian early horned dinosaur beaked parrot", "паразауролоф": "parasaurolophus crest dinosaur hadrosaur duck bill cretaceous north america tubular crest trombone call walkeri cyrtocristatus tubicen species length 10m", "майазавра": "maiasaura duck bill dinosaur mother herbivore cretaceous montana maiasaura peeblesorum good mother lizard nest colony eggs juveniles caring hadrosaur", "гигантский ленивец": "giant ground sloth megatherium prehistoric sloth extinct pleistocene south america ground sloth size elephant claws fearless darwin fossils patagonia", "мамонт шерстистый": "woolly mammoth mammuthus primigenius elephant extinct ice age tusk trunk shaggy hair siberia alaska yukon thawing tusks ivory hunters museum hunting humans", "мамонт": "mammoth woolly elephant extinct ice age tusk curved trunk shaggy hair siberia yukon alaska tundra mammoth steppe grazers woolly rhino cave lions prey humans", "мастодонт": "mastodon mammmut americanum elephant extinct tusk cone teeth pointed mammut americanum mastodons woodlands north america browsing branches compared mammoth grazers ice age", "саблезубый тигр": "saber tooth tiger smilodon extinct cat fangs ice age smilodon fatalis populator gracilis big cats americas la brea tar pits dagger canines", "смилодон": "smilodon saber tooth cat extinct predator ice age smilodon mortally singular machairodontinae dirk tooth strong forelegs grappling prey", "гигантский медведь": "giant short faced bear arctodus simus extinct north america largest carnivore terrestrial pleistocene bear monster 1 tonne jm short face bear bulldog bear", "додо": "dodo bird extinct mauritius flightless ratite colonial pigeon relative sailors hunting invasive rats pigs monkeys dodo rhaphus cucullatus only known from illustrations Dutch", "моа птица": "moa giant bird extinct new zealand flightless ratite dinornis euryapteryx nine species tallest 3.6 meter hunted maori egg largest", "эпиорнис": "elephant bird madagascar extinct giant egg aepyornis maximus largest bird ever flightless ratite 3 meter 500kg eggs volume 150 chicken eggs humans hunted", "птерозавр": "pterosaur flying reptile wings pterodactyl jurassic cretaceous pteranodon quetzalcoatlus azhdarchid membrane finger elongated fourth digit soaring", "птеродактиль": "pterodactyl pterodactylus antiquus flying dinosaur wings crest jurassic germany first pterosaur discovered fossil pterodactyle ptéro", "плезиозавр": "plesiosaur marine reptile long neck jurassic sea elasmosaurus plesiosaurus dolichodeirus ichthyosaur cousin plesiosaur order sauropterygians four flippers viviparous", "ихтиозавр": "ichthyosaur dolphin fish lizard reptile jurassic sea triassic temnodontosaurus ophthalmosaurus ichthyosaurus giant eyes ichthyosaurs dolphin shaped live birth", "мозазавр": "mosasaurus marine reptile giant sea predator cretaceous dolichosaurus mosasaurus hoffmannii meuse river netherlands lizard snakes mosasaur teeth double hinge jaw", "архелон": "archelon sea turtle giant cretaceous ocean protostega leatherback like largest turtle ever 4.6 meter flipper wings north America inland sea protostegid", "трилобит": "trilobite extinct arthropod ocean fossil cambrian ordovician devonian permian trilobite segmented exoskeleton horseshoe crab cousin marine", "мегалодон": "megalodon giant shark extinct ocean predator prehistoric jaws teeth", "черепаха настоящая": "real turtle reptile shell dominos keratin scutes tetrapod carapace plastron tortoise fresh sea land", "черепаха сухопутная": "land tortoise turtle shell desert gopher testudo sulcata hermannis horsfieldii pet slow vegetarian lifespan century florida gopherus", "черепаха морская": "sea turtle ocean shell green loggerhead hawksbill leatherback olive ridley kemp ridley flatback migration hundreds eggs beach hatchlings endangered", "черепаха зеленая морская": "green sea turtle chelonia mydas ocean herbivore seagrass ascension island biggest green turtle nesting female tears", "черепаха каретта настоящая": "real loggerhead sea turtle caretta caretta ocean huge head powerful jaws crushing conch crabs florida georgia mediterranean japan nesting sunrise", "черепаха бисса": "hawksbill sea turtle ere tmochelys imbricata tortoiseshell pattern imbricated scutes pointed beak sponge eater reef caribbean endangered", "черепаха кожистая": "leatherback sea turtle dermochelys coriacea giant ocean black spotted leathery shell deepest diver cold tolerant ridges leatherback largest turtle 2m tonnes tuna jellyfish", "черепашка ниндзя": "ninja turtle teen mutant ninja turtles michelangelo leonardo donatello raphael cowabunga pizza sewer april oneil splinter master shredder foot clan heroes half shell", "микеланджело черепашка": "michelangelo ninja turtle orange mask nunchaku party dude cowabunga pizza skateboard youngest trickster turtle", "донателло черепашка": "donatello ninja turtle purple mask bo staff inventor genius tech turtle gadget glasses", "рафаэль черепашка": "raphael ninja turtle red mask sai angry hothead turtle brother twin michelangelo rescue", "леонардо черепашка": "leonardo ninja turtle blue mask katana twin swords leader disciplined oldest turtle tmnt", "шреддер черепашки": "shredder villain ninja turtles metal helmet blades foot clan oroku saki cape japanese warlord master", "ящерица настоящая": "real lizard reptile gecko skink monitor iguana chameleon tegu anole gila beaded water dragon basilisk anole squamata cold blooded tetrapod loss legs snakes evolved", "геккон обычный": "common gecko wall house gecko sticky toes nocturnal chirping tropical insects hemidactylus turcicus mediterranean house gecko tokay leopard crested gargoyle day geckos phelsuma", "геккон леопардовый": "leopard gecko eublepharis macularius spotted pet lizard eyelids smile camouflage desert afghanistan pakistan india beginner pet mealworms superworms calcium vitamin dusting warm hide humid", "хамелеон": "chameleon lizard color change mexico madagascar africa yemen veiled panther jacksons eye turret independently tongue ballistic zebra chamaeleonidae zygodactylous feet prehensile tail casque", "игуана": "green iguana iguana iguana tropical pet lizard spines dewlap crest herbivore invasive florida escapees large tail whip dewlap orange breeding male states", "варан": "monitor lizard varanus salvator asian water monitor nilus savannah timor emerald tree monitor lace goanna australia perentie largest lizard species komodo dragon varanus komodoensis", "комодский варан": "komodo dragon varanus komodoensis giant lizard indonesia venom serrated teeth carrion forked tongue dragons island rinca flores dragons dragons venom anticoagulant septic bacteria myth", "ядозуб мексиканский": "gila monster heloderma suspectum beaded lizard venom desert southwest arizona mexico fat tail lives stored fat color orange black pink beads venom glands lower jaw", "тегу ящерица": "argentine black white tegu salvator merianae pet lizard large intelligent tame omnivore south america savanna tegus tegu lizard argentine blue red gold albino morphs", "сцинк": "skink lizard smooth scales blue tongue australia indonesia five lined skink shiny cylindrical body skinks scincidae 1500 species burrowing leaf litter forest desert", "агама бородатая": "bearded dragon pogona vitticeps central bearded dragon australia pet lizard beard spikes pancake basking uvb calcium diet insects veggies beard puffing territorial display", "сцинк синеязыкий": "blue tongue skink tiliqua scincoides australia indonesia pet lizard blue tongue defense hiss skinks scincoides gigas merauke halmahera northern eastern western species", "геккон хохлатый": "crested gecko rhacodactylus ciliatus eyelash gecko new caledonia pet crest fringe eyes gargoyle mossy gargoyle rhaphidophora", "геккон летающий": "flying gecko gecko uli flat tail frilled gecko parachuting southeast asia southern flat tail uroplatus fimbriatus mossy leaf tail madagascar camouflage frilly skin expands glide tree to tree", "василиск шлемоносный": "plumed basilisk basiliscus plumifrons jesus christ lizard crest running water costa rica panama green basilisk male crest casque sail back feet fringes hydrophobicity", "ящерица без ног это не змея": "legless lizard not snake slow worm anguis fragilis glass lizard ophisaurus sheltopusik eyelids ear holes brittle tail detach scheltopusik glass snake", "змея настоящая": "real snake reptile order serpentes legless squamate predators constriction venom infrared pits forked tongue smell Jacobsons organ shed skin limbless evolution burrowing lizards pythons boas colubrids elapids vipers", "змея ядовитая": "venomous snake poisonous reptile fangs venom glands elapid viperid rear fang colubrid coral cobra krait mamba puff adder gaboon bushmaster rattlesnake cottonmouth copperhead monocled indian spitting", "змея неядовитая": "nonvenomous harmless snake constrictor python boa rat snake kingsnake garter corn milk bull pine gopher indigo racers mom constriction suffocation prey mice rats rabbits deer", "питон тигровый настоящий": "real burmese python python bivittatus asia constrictor large invasive florida everglades albino tiger reticulated dark blotches heat pits seeker labial pits", "питон сетчатый": "reticulated python malayopython reticulatus longest snake asia pattern netlike golden brown black reticulated python 10m wild record constrictor nonvenomous southeast asian forests streams", "питон королевский": "ball python royal python python regius west africa pet morph albino pied banana killer clown coral glow butter pastel spider enchi fire lesser mojave morphs pattern reduced", "питон бирманский": "burmese python python bivittatus burma myanmar south east asia huge constrictor invasive florida everglades burmese python removal program state python bowl hunters", "питон ромбический африканский": "african rock python python sebae giant constrictor africa savanna grassland aggressive strong swimmer central african rock python southern python natalensis pattern dark blotches golden", "удав настоящий": "real boa constrictor red tail boa snake south central america constrictor jungle thermal pits labial sensory pits camouflage prey birds mammals green bright boa emerald rainbow boa tree", "удав радужный": "rainbow boa epicrates cenchria iridescent scales rainbow sheen south america amazon basin boa constrictor rainbow boa brazilian colombian argentine fire belly morphs pet", "анаконда зеленая": "green anaconda eunectes murinus giant snake amazon water swamp world heaviest snake constrictor green anaconda south america wetlands yellow spots black blotches", "анаконда желтая": "yellow anaconda eunectes notaeus smaller paraguay yellow black spots argentina pet trade hot temper", "королевская кобра": "king cobra ophiophagus hannah venomous snake hood asia longest venom snake 5.5m king cobra eats other snakes ophiophagus snake eater立起 hood spectacle pattern olive brown Rajasthan Kerala rainforest critically", "кобра настоящая": "real cobra snake hood venom defensive hood flaring hiss indian spectacled egyptian cape forest spitting mozambique black necked rinkhals zebra cobra elapidae proteroglyphic short fangs fixed", "кобра очковая": "indian cobra naja naja spectacle hood mark venom neurotoxic asia india srilanka pakistan nepal bhutan bangladesh mythology nagas dance charmers baskets music", "египетская кобра": "egyptian cobra naja haje venom snake hood north africa middle east egypt cleopatra asp shield cobra uraeus pharaoh crown symbol large", "черная мамба": "black mamba dendroaspis polylepis deadly venom africa snake fastest snake 20km coffin lid mamba aggressive defensive not black color mouth black southern eastern africa savanna rocky hills neuro cardiotoxins", "зеленая мамба": "green mambas western eastern jamesoni angusticeps tree snake africa venom arboreal green black mamba dendroaspis angusticeps eastern green eastern green mamba tense green smooth scales shy", "гадюка обыкновенная": "common adder vipera berus venom snake zigzag marking adders europe asia britain only venomous snake uk heathland moorland grassland adder bite symptoms avoid stepping basking logs", "гадюка степная": "steppe viper vipera renardi asia europe steppes kazakhstan ukraine russia doesn't like daboia renardi small venomous zigzag", "гадюка кавказская": "caucasian pit viper caucasian viper vipera kaznakovi georgia orange pink black markings endangered endemic caucasus mountains forests kaznakov viper georgia turkey russia", "гадюка закавказская армения": "armenian viper vipera raddei montane turkey armenia iran raddei viper three subspecies kurdistanica albikani raddei caucasus mountains", "гадюка никольского": "nikolsky viper vipera nikolskii forest steppe ukraine russia black adder subspecies berus segregated species considered subspecies polymorphic color melanistic", "гремучая змея настоящая": "real rattlesnake venom pit viper rattle segments keratin warns shake tail crotalus crotalus horridus timber diamondback western eastern mojave sidewinder canebrake specific pit organs thermal", "гремучник техасский": "western diamondback rattlesnake crotalus atrox desert southwest texas mexico gray brown diamond pattern venom hemotoxic bites jean largest rattlesnake texas habitat", "ромбический гремучник восточный": "eastern diamondback rattlesnake crotalus adamanteus largest rattlesnake florida georgia carolinas patterned diamonds yellow bordered dark brown pine flatwoods longleaf", "тигровый гремучник": "tiger rattlesnake crotalus tigris venom desert arizona sonoran mexico small diamond blue grey morph potent neurotoxic rocky slopes palo verde", "полосатый гремучник": "western rattlesnake crotalus oreganus prairie northern pacific southern pacific midget faded speckled banded rock western rattlesnake complex oregonicus helleri cerberus concolor lutosus viridis", "мокасиновая змея водяная": "cottonmouth water moccasin agkistrodon piscivorus venom pit viper swamp southeastern united states cottonmouth mouth white shows threat swim head above water defensive biting southeastern swamps lakes rivers", "медноголовый щитомордник": "southern copperhead agkistrodon contortrix copperhead pit viper hourglass bands coppery brown pinkish tan forest leaf litter rocky hills prey rodents mild reports", "коралловый аспид": "coral snake venom red yellow black bands rhyme red touches yellow killer fellow micrurus fulvius eastern coral snake elapids small shy neurotoxin fixed front fangs secretive leaf litter", "крайта ленточный": "banded krait bungarus fasciatus venom snake yellow black bands asia large elapid krait krait kraits deadly neurotoxic nocturnal snakes eggs frogs", "крайта синий": "blue krait bungarus candidus malayan krait white blue bands venom southeast asia nocturnal elapid deadly neurotoxin malayan blue krait habitat rice", "гремучая змея австралийская": "australian rattlesnake death adder acanthophis antarcticus venom elapid ambush vipers north south east australia death adders snake mimic vipers triangular head curl tail lure", "тайпан внутренний": "inland taipan oxyuranus microlepidotus most venomous land snake australia remote desert inland taipan fierce snake western queensland south australia central australia blacksoil clay cracks birds mice rats venom murine 50x ld50 mouse", "тайпан прибрежный": "coastal taipan oxyuranus scutellaris venom australia papua new guinea olive brown snake coastal taipan cape york cane fields marshes dangerous neurotoxic bites fatalities", "бумсленг африканский": "boomslang dispholidus typus venom africa tree snake rear fanged green yellow black tree savanna bird chameleon feeder back teeth grooved venom slow acting egg shaped head big eyes", "маисовый полоз": "corn snake pantherophis guttatus red rat snake pet morph amel albino snow ghost blood motley tessera corn snakes beginner friendly feed frozen mice lifespan 23 years", "узорчатый полоз": "russian rat snake elaphe schrenckii amurian rat snake asia russia china korea japan pet active climber orange black striped amur ratsnake yellow black pattern", "амурский полоз": "amur rat snake elaphe schrenckii schrenckii russia far east khabarovsk primorsky jungle rat snake arboreal active forager", "молочная змея гондурасская": "honduran milk snake lampropeltis triangulum hondurensis red black white yellow bands mimic coral snake kingsnake family pet morphs tangerine albino hypo", "королевская змея калифорнийская": "california kingsnake lampropeltis californiae black white bands desert coastal snake eater immune rattlesnake venom constricts other snakes desert mountain valley morphs albino banana striped aberrant", "молочная змея": "milk snake lampropeltis triangulum red black yellow coral mimic kingsnake milk myth cows sucking udders folklore", "сарматский полоз": "zamenis sauromates sarmatian rat snake also elaphe sauromates europe asia steppe balkans italy sicily greece bulgaria romania ukraine", "леопардовый полоз": "zamenis situla leopard snake rat snake europe mediterranean italy balkans greece turkey small blotched red orange leopard spots harmless rat snake protected", "ящеричная змея": "montpellier snake malpolon monspessulanus rear venom mediterranean lizard snake accelerating speed diet lizards birds rear grooved fangs mild menace", "кошачья змея бойга": "boiga cat snake venom night tree asia australia boiga irregularis brown tree snake invasive guam bright eyes vertical pupils arboreal mildly venomous rear fanged hooked teeth", "морская змея пеламида": "yellow bellied sea snake pelamis plumis pelamis platura hydrophis platurus venom ocean pacific indian yellow belly black back pelagic sea snake drifts currents", "кольчатый крайт": "banded krait bungarus fasciatus large venom asia yellow black triangular body cross section sluggish daytime deadly neurotoxic kraits eggs rats snakes frogs", "ленточная крайта": "many banded krait bungarus multicinctus china taiwan vietnam hong kong venom neurotoxic elapid blue black white narrow bands freshwater ponds rice fields krait", "шумящая гадюка": "puff adder bitis arietans venom africa thick snake responsible most bites africa savanna puff adder camouflage leaf litter thick body hiss puff slow moving sit ambush prey", "габонская гадюка": "gaboon viper bitis gabonica venom giant pattern africa forest leaf litter hardest camouflag geometric colorful purple brown pink longest fangs 5cm ambush prey antelope duiker porcupine", "носорогая гадюка": "rhinoceros viper bitis nasicornis horn africa rainforest beetle snake gaboon cousin rhino viper colorful blue purple pink red horn nose scales central west africa rivers swamps forest", "песочная эфа": "saw scaled viper carpet viper echis carinatus venom saw head rubbing coils sidewinding desert india middle east africa echis venom hemotoxic responsible most deaths snakebite kerala", "чешуйчатая эфа": "echis carinatus saw scaled viper species india pakistan sri lanka bangladesh nepal saw scaling hissing warning venom blood", "гюрза настоящая": "real levantine viper macrovipera lebetina largest true viper middle east caucasus central asia greece cyprus turkey israel iran afghanistan pakistan india blunt nosed viper venomous temper defensive bite", "кавказская гадюка настоящая": "real caucasus viper vipera kaznakovi georgian viper asia minor ottoman viper orange yellow black endemic western caucasus georgia turkey russia abkhazia endangered forest", "степная гадюка настоящая": "real steppe viper vipera renardi eastern steppe viper asia steppes ukraine kazakhstan russia mongolia china zigzag dark small venom", "гадюка никольского настоящая": "real nikolsky adder vipera nikolskii ukraine russia forest steppe black shiny adder subspecies berus segregation north donets donorsk habitat steppe", "гадюка латасти": "lataste viper vipera latastei iberian peninsula morocco algeria tunisia small lastastes eyes horn supraocular scale Iberian", "гадюка аспис": "asp viper vipera aspis europe venom subalpine meadows forests southern europe italy france spain germany sicily sardinia corsica balkan aspis aspis hugyi montecristo subspecies upturned snout", "гадюка шведская": "swedish adder vipera berus berus common adder scandinavia northern europe", "щитомордник палласа": "pallas pit viper halys pit viper agkistrodon halys gloydius halys asiatic pit viper central asia steppes kazakhstan mongolia russia china vipers pit organs heat sensing", "щитомордник обыкновенный": "halys pit viper gloydius halys asiatic pit viper russia far east japan korea china mongolia ovoviviparous pit viper", "щитомордник уссурийский": "ussuri pit viper gloydius ussuriensis far east russia korea china japan oviparous pit viper", "щитомордник гималайский": "himalayan pit viper gloydius himalayanus thermophis ovoviviparous mountain streams himalayas india pakistan tibet china", "щитомордник многоцветный": "manybuster multicolor pit viper gloydius variegatus jr check", "щитомордник средний": "middle pit viper gloydius intermedius russian far east", "щитомордник саккалинский": "sakhalin pit viper gloydius island russia", "щитомордник каменный": "stone pit viper protobothrops name in russian rock pitviper deirolepis syn:", "кошачьеглазая змея": "cat eyed snake leptodeira annulata banded cat eyed snake central south america nocturnal rear fanged mildly venomous tree frogs lizards", "цепкохвостый ботропс": "eyelash viper bothriechis schlegelii pit viper central america eyelashes supraocular scales arboreal yellow gold morph venom hemotoxins", "фер де ланс": "terciopelo fer de lance bothrops asper lancehead viper central south america america most dangerous snake most bites latin america pit viper lance head shape", "бушмейстер настоящий": "real bushmaster lachesis muta pit viper giant venom south america central america largest pit viper hollow fangs nocturnal forest egg laying only new world pit vipers lay eggs", "каскавелла": "cascabel crotalus durissus rattlesnake south america tropical rattlesnake crotamine neurotoxic neurotoxic venom subspecies cascavella terrificusruber", "техасский гремучник настоящий": "real western diamondback rattlesnake crotalus atrox texas arizona new mexico oklahoma california mexico desert brush rocky venom hemotoxic texas rattlesnake denning winter dens", "ромбический гремучник настоящий": "real eastern diamondback rattlesnake crotalus adamanteus florida georgia south carolina north carolina alabama mississippi louisiana large diamond yellow borders brown gray black pine savannas wiregrass longleaf", "тигровый гремучник настоящий": "real tiger rattlesnake crotalus tigris sonoran desert arizona mexico small blue gray potent venom neurotoxic rocky canyons palo verde saguaro", "полосатый гремучник западный": "real western rattlesnake crotalus oreganus western north america california oregon nevada arizona utah idaho montana washington bc prairie pacific northern southern subspecies helleri oreganus viridis", "морская змея кольчатая": "ringed sea snake hydrophis cyanocinctus venom persian gulf indian pacific marine elapid sea snakes viviparous at sea paddle tail annulated", "пеламида двуцветная": "yellow bellied sea snake pelamis platura most widespread snake pacific indian oceans calm surface drift leaf litter logs toxic venom yellow belly black back sea snake watches surface", "крайта настоящий": "real krait bungarus snakes elapid_fixed fangs venom neurotoxic nocturnal kraits indiscriminate snakes frogs eggs clinical paralysis india killer snake", "кобра моноклевая": "monocled cobra naja kaouthia spitting hood venom southeast asia thailand cambodia vietnam myanmar malaysia indonesia monocle mark spectacles", "кобра индокитайская": "indochinese spitting cobra naja siamensis venom hood thailand laos cambodia vietnam spits venom eyes defensive spitting", "кобра среднеазиатская": "central asian cobra naja oxiana venom hood central asia turkmenistan uzbekistan tajikistan afghanistan pakistan india hindu kush kopet dag spectacle absent", "кобра королевская настоящая": "real king cobra ophiophagus hannah longest venomous snake world 5.5m elapid asia india se asia southern china rainforest eats snakes spectacled olive hood neurotoxic", "гадюка болотная": "swamp viper agkistrodon cottonmouth", "гадюка песечная": "sandy desert horned viper cerastes cerastes sahara middle east horned desert viper sidewinder sand bury eyes horns venom hemotoxic", "гадюка рогатая": "horned desert viper cerastes cerastes saharan horned viper levantine gasperettii arabian horned viper saudi israel jordan egypt libya algeria morocco", "гадюка австралийская": "australian death adder acanthophis antarcticus elapid not viper ambush leaf litter thick body curl tail lure death adders fatal bites", "гадюка африканская": "african burrowing asp atractaspis venom snake burrowing asp stiletto snake burrowing aspids elapids atractaspis microlepidotus south africa", "гадюка американская": "american copperhead cottonmouth pit vipers agkistrodon ancestral pit vipers crotalinae rattlesnakes bushmaster", "жаба настоящая": "real toad amphibian warty bufonidae toads hop parotoid glands bufo bufo common toad europe asia africa americas true toads toxins spawn strings", "жаба ага настоящая": "real cane toad rhinella marina giant poisonous invasive australia parotoid glands bufotenine skin toxins pets predators cane toad challenge australia national pest", "лягушка настоящая": "real frog amphibian anura jump swim webbed feet smooth moist skin eggs jellyspawn tadpoles polliwogs metamorphosis true frogs ranidae", "лягушка зеленая": "green frog pond lake pelophylax agile water frog common green frog rana esculenta hybrid pool marsh edible frog europe green back", "лягушка древесная": "american green tree frog hyla cinerea treefrog southeast us green white belly sticky toe pads arboreal window glass frogs", "квакша настоящая": "real tree frog hylidae arboreal sticky disc toes smooth skin chorus peepers spring ponds pacific chorus frog pseudacris regilla", "древолаз ядовитый": "poison dart frog dendrobatidae colorful toxic rainforest central south america alkaloid toxins golden poison frog strawberry blue jeans dyeing dart poison historically", "лягушка ядовитая красная": "strawberry poison dart frog oophaga pumilio red blue jeans morphs central america costa rica panama bastmentos colorful morphs", "лягушка клоун": "clown tree frog dendropsophus leucophyllatus amazon rainforest white clown pattern", "лягушка помидор": "tomato frog dyscophus antongilli madagascar rainforest red orange round sticky skin females bigger tomato frog pets", "лягушка стеклянная": "glass frog centrolenidae translucent belly organs visible rainforest central south america nocturnal males guard eggs", "лягушка рогатая": "pacman frog ceratophrys ornate horned frog south america round mouth huge eats rodents birds horned frog packman pet voracious sit wait upturned mouth", "лягушка бык американская": "american bullfrog lithobates catesbeianus largest north american frog invasive pond lake bullfrog male booming call tympanum eardrum appetites", "лягушка озерная": "marsh frog pelophylax ridibundus lake frog europe asia green ridged dorsolateral folds large noisy croak wetlands", "лягушка прудовая": "pool frog pelophylax lessonae small green water frog europe ponds pools hybrid edible marsh lake", "лягушка травяная": "common frog rana temporaria brown grass frog europe spawn jelly pools spring gardens reddish brown black spots", "лягушка остромордая": "agile frog rana dalmatina sharpsnouted long legs leaping woodland europe spring spawn brown", "лягушка сибирская": "siberian wood frog rana amurensis brown frog siberia korea china japan spring tundra taiga wood frog lithobates sylvaticus north america freeze survive", "лягушка дальневосточная": "far eastern brown frog rana dybowskii lake far east russia korea china japan brown frog spring ponds amur", "чесночница обыкновенная": "common spadefoot toad pelobates fuscus garlic smell burrowing amphibian europe asia nocturnal digging hind feet spade", "жерлянка настоящая": "real fire belly toad bombina bombina europäische amphibian red belly bright warning aposematism pond europe toxins skin unken reflex arch back", "жерлянка краснобрюхая": "red bellied toad bombina bombina toad red orange belly black straps pond europe", "тритон гребенчатый": "great crested newt triturus cristatus orange belly amphibian pond europe", "тритон обыкновенный": "smooth newt lissotriton vulgaris small amphibian orange spotted belly pond europe", "тритон альпийский": "alpine newt ichthyosaura alpestris blue back orange belly amphibian mountain europe", "саламандра пятнистая": "fire salamander salamandra salamandra black yellow spots amphibian forest europe toxic skin", "саламандра гигантская": "giant salamander japanese hellbender andrias japonicus river endangered endemic japan china", "аксолотль розовый": "axolotl ambystoma mexicanum pink salamander gills mexico cute pet neoteny regenerative", "протей европейский": "olm proteus anguinus cave salamander blind slovenia karst neotenic white pink", "жерлянка желтобрюхая": "yellow bellied toad bombina variegata mountain yellow belly amphibian europe stream ponds", "бабочка": "butterfly insect colorful wings pollinator lepidoptera", "мотылек": "moth night butterfly dusty nocturnal attracted light lepidoptera camouflage", "бабочка монарх": "monarch butterfly dana us plexippus orange black migration north america milkweed", "бабочка махаон": "swallowtail butterfly papilio machaon yellow black spotted europe asia", "бабочка аполлон": "apollo butterfly parnassius apollo white red spots mountain alpine meadows europe asia", "голубянка бабочка": "blue butterfly lycaenidae small meadow common blue holly blue orange tip green hairstreak", "адмирал бабочка": "red admiral butterfly vanessa atalanta black red white migratory garden buddleia europe north america", "траурница бабочка": "mourning cloak butterfly nymphalis antiopa dark purple yellow edge willow elm", "павлиний глаз бабочка": "peacock butterfly aglais io eyespot wings europe garden", "крапивница бабочка": "small tortoiseshell butterfly aglais urticae orange black nettle europe asia garden", "лимонница бабочка": "brimstone butterfly gonopteryx rhamni pale yellow males lime green females buckthorn europe", "бражник бабочка": "hawkmoth hummingbird moth large hovering nectar sphinx moths sphingidae death head privet hummingbird clearwing", "бражник мертвая голова": "death head hawkmoth acherontia atropos skull marking potato tomato family beehive", "совка бабочка": "underwing moth noctuid brown camouflage nocturnal catocala", "медведица бабочка": "tiger moth arctiinae red black spotted warning aposematic garden tiger cream spot", "шелкопряд бабочка": "silkmoth butterfly bombyx mori domestic silk moth mulberry white", "шелкопряд": "silkworm moth bombyx mori domestic silk production caterpillar mulberry bombyx", "моль одежда": "clothes moth webbing case carrying tineola bisselliella pest wardrobe wool carpets carpets", "пчела": "honey bee apis mellifera insect yellow black hive honey pollination sting colony", "шмель": "bumblebee fluffy bee large buzzing bombus terrestris garden pollination", "оса": "wasp insect yellow black stripe sting nest social бумажные осы hornets yellowjackets", "шершень": "hornet large wasp sting nest wood vespa crabro european", "муравей": "ant insect small colony formicidae queen worker soldier pheromone trail", "муравей рыжий лесной": "red wood ant formica rufa forest mound colonies pine cones acidic environmental", "муравей черный садовый": "black garden ant lasius niger common house garden europe colonies aphid farming", "термиты": "termites white ants colony wood destroyers isoptera dampwood drywood formosan subterranean kings queens", "кузнечик": "grasshopper green insect chirp meadow insect orthoptera striation song", "саранча": "locust grasshopper swarm plague migratory locust desert locust crop devastation orthoptera acrididae", "сверчок": "cricket black chirp night house field cricket gryllus campestris song wing stridulation lucky", "сверчок полевой": "field cricket gryllus campestris black chirp meadow burrow europe song", "цикада": "cicada insect loud buzz tree summer hemiptera magicicada brood periodical", "тля": "aphid small green pest plant sap homoptera sternorrhyncha ladybird food honeydew ants farming", "клоп постельный": "bed bug cimex lectularius blood parasite mattress bites nocturnal insecticide resistant", "клоп щитник": "shield bug stink bug pentatomidae green brown tree shield bug", "клоп вонючий": "brown marmorated stink bug halyomorpha halys invasive shield-shaped pest", "божья коровка": "ladybug ladybird beetle coccinellidae red black spots seven spot aphid predator cute round", "жук": "beetle insect coleoptera elytra hardened wings", "майский жук": "may beetle cockchafer melolontha melolontha brown wings june bug grub roots trees", "жук скарабей": "scarab beetle scarabaeidae dung ball rolling sacred egyptian scarab", "жук носорог": "rhinoceros beetle horn giant insect dynastinae atlas hercules goliath lungs dynastes hercules titan beetle", "жук олень": "stag beetle lucanidae mandibles horn-like jaws male lucanus cervus europe protected sap deadwood", "жужелица жук": "ground beetle carabidae black predator garden slugs snails nocturnal wingless many species shiny", "колорадский жук": "colorado potato beetle leptinotarsus decemlineata striped pest potato nightshade insecticide resistance", "долгоносик жук": "weevil beetle snout pest curculionidae acorn nut grain rice vine weevil", "жук могильщик": "burying beetle sexton beetle nicrophorus carrion bury smell corpse silphidae", "жук навозник": "dung beetle scarab ball rollers recycling nutrients savanna livestock", "светлячок": "firefly lightning bug glow lampyridae bioluminescence mating flash night beetle luciferin", "комар": "mosquito culicidae biting female blood nectar pollination chirping cue annulus", "комар обычный": "common mosquito culex pipiens northern house mosquito blood virus west nile st loui encephalitis", "москит": "sandfly phlebotomus tiny biting leishmaniasis mediterranean asia", "мошка": "blackfly simuliidae gnat small biting rivers roaring brook streams blood", "мокрец": "biting midge ceratopogonidae no-see-um tiny culicoides bluetongue livestock disease", "слепень": "horsefly deerfly tabanus large biting cattle tabanidae painful", "овод": "botfly gadfly nose cattle nasal bots warble flies hypoderma cattle grub", "муха": "house fly insect buzz disease musca domestica compound eyes sponging mouthparts garbage", "муха цеце": "tsetse fly glossina blood sleeping sickness trypanosomiasis africa savanna biting", "муха мясная": "blowfly green bottle bluebottle carrion eggs maggots calliphoridae forensic entomology decomposition", "муха журчалка": "hoverfly syrphidae mimics wasp bee pollen pollinator hovering stationary drone fly", "таракан": "cockroach insect kitchen pest blaberidae blattodea nocturnal scavenger allergen", "таракан рыжий": "german cockroach blattella germanica brown stripe house pest indoor warm apartments kitchens resistance", "таракан черный": "oriental cockroach blatta orientalis black large slow sewer drain cold tolerant water bug", "таракан мадагаскарский": "madagascar hissing cockroach gromphadorhina portentosa large pet hiss defence Madagascar rainforest detritus leaf litter", "таракан американский": "american cockroach periplaneta americana large reddish brown sewer ship cockroach worldwide tropical sewers basements", "богомол": "mantis praying mantis insect green predator forelegs folded ambush camouflage mantis religiosa hierodula", "богомол обыкновенный": "european mantis mantis religiosa green brown folded raptorial legs triangle head eyes", "палочник": "stick insect phasmid camouflage twig leaf insects phasmida australia walking sticks", "кузнечик зеленый настоящий": "real green katydid bush cricket tettigoniidae meadow stridulation leaf-like wings", "усач жук": "longhorn beetle cerambycidae antennae long wood borer rosalia alpine asian longhorned citrus trunk pests house longhorn", "паук": "spider arachnid eight legs silk web venom chelicera pedipalp", "паук крестовик": "cross orbweaver spider araneus diadematus garden european abdomen white cross spots web garden orb", "паук птицеед голиаф": "goliath birdeater tarantula theraphosa blondi giant hairy south america rainforest burrow urticating hairs lifespan decades fangs 4 inch", "тарантул настоящий": "real tarantula hairy spider venom new world urticating hairs pet trade grammostola rosea chilean rose brachy pelma smithi mexican redknee arizona", "паук скакунчик": "jumping spider salticidae small cute big anterior eyes vision hunting day jumping garden phidippus regius regal jumping", "паук домашний": "house spider common funnel web sheet web corner cobweb tegenaria domestica barn funnel weaver agelenopsis", "паук кругопряд": "orb weaver spider garden cross spiders araneidae orb web wheel spokes sticky spiral nocturnal wrap prey", "паук волк": "wolf spider lycosidae hunting ground no web eye shine carries egg sac spiderlings back hairy", "паук банановая вдова": "brazilian wandering spider phoneutria fera banana spider venom brazil south america aggressive defensive wandering ground litter neurotoxic", "паук красноспинный": "redback spider australia latrodectus hasselti venom widow female red stripe underside male small urban houses woodpiles toilets dangerous", "черная вдова настоящий": "real black widow latrodectus mactans western southern northern venom neurotoxin hourglass red marking abdomen female eats male myth mostly not", "каракурт степной": "steppe black widow latrodectus tredecimguttatus mediterranean central asia female 13 red spots underside venomous rural steppes black widow karakurt", "скорпион": "scorpion arachnid desert tail sting claw pedipalp venom nocturnal predator", "скорпион императорский": "emperor scorpion pandinus imperator african forest scorpion giant black pet communal burrows rainforest west africa", "скорпион желтый израильский": "yellow scorpion leiurus quinquestriatus deathstalker venom potent desert middle east north africa thick tail small claws", "скорпион черный африканский": "androctonus crassicauda arab fat tail scorpion black thick tail venomous old world scorpions boidae leiurus serratus", "клещ": "tick arachnid blood parasite borrelia lyme ixodidae hard ticks soft ticks argasidae", "клещ собачий": "american dog tick dermacentor variabilis brown dog tick rhipicephalus sanguineus rocky mountain spotted fever ehrlichiosis brown dog tick kennels homes", "клещ энцефалитный таежный": "taiga tick ixodes persulcatus tick borne encephalitis siberia tick virus spring summer forest bites", "клещ чесоточный": "scabies mite sarcoptes scabiei itch burrows skin humans dogs mange microscopic", "клещ демодекс": "demodex mite follicle face skin microscopic usually harmless rosacea demodicosis dogs demodectic mange demodex canis", "клещ пылевой": "house dust mite dermatophagoides pteronyssinus farinae allergy asthma beds carpets microscopic feeds skin flakes", "многоножка": "centipede millipede many legs myriapoda diplopoda chilopoda", "сколопендра": "centipede scolopendra venom bite rainforest large many legs fast predator lithobius scutigera house centipede venomous", "кивсяк": "millipede diplopoda detritivore many legs soil millipedes defensive secretions cylindrical", "сороконожка домашняя": "house centipede scutigera coleoptrata fast legs indoors hunting insects bathrooms basements venom mild", "червь дождевой": "earthworm lumbricus terrestris compost soil aeration annelid segments castings fishing bait", "пиявка": "leech hirudinida blood sucker freshwater hirudo amazonian medicinal therapy hirudin anticoagulant", "пиявка медицинская": "medicinal leech hirudo medicinalis therapy anticoagulant hirudin surgery reattach fingers venous congestion marsh threatened", "слизень": "slug gastropod mollusk no shell slime garden arion limax leopard spanish slug invasive pellets", "улитка садовая": "garden snail corn u grove snail cepaea nemoralis helix aspersa corn u", "улитка виноградная": "roman snail helix pomatia edible garden europe largest terrestrial snail protected cooking escargot", "ахатина улитка гигантская": "giant african snail achatina fulica largest land snail invasive Hawaii caribbean mucus pet hermaphrodite lays eggs", "моллюск": "mollusc mollusk clam oyster mussel snail squid octopus phylum mollusca radula mantel shell", "мидия морская": "mussel shell seafood black blue mussel mytilus edulis tidal rocks byssus threads edible steamed aquaculture omega", "устрица": "oyster shell seafood pearl crassostrea virginica pacific mugil ostrea edulis flat oyster aquaculture mignonette lemon", "гребешок моллюск": "scallop pecten shell seafood fan swimming bivalve eyes mantle hinges scallops bay sea scallops adductor muscle", "кальмар": "squid squid loligo oceanic squid cephalopod tentacles suckers beak ink defense squid calamari game", "кальмар гигантский": "giant squid architeuthis dux deep sea kraken eye largest trophies squid teuthowhen colossal squid mesonychoteuthis hamiltoni antarctic hook beak largest invertebrate nostrils", "осьминог": "octopus cephalopod eight arms suckers intelligence camouflage ink colour change octopus vulgaris common blue ring bimaculoides day octopus", "осьминог настоящий": "real octopus sea arms suckers chromatophores intelligence problem solving escape artist beak parrot like", "каракатица": "cuttlefish sepia cephalopod colour changing tentacles internal cuttlebone sepia officinalis common cuttlefish mesmerising waves skin displays", "наутилус": "nautilus chambered nautilus spiral shell cephalopod living fossil nautilus pompilius pacific reefs no suction tentacles chambered gas buoyancy eyes pinhole", "морская звезда": "starfish sea star asteroid echinoderm ocean beach five arms regeneration crown of thorns cushion sunflower sea stars tube feet madreporite", "морской еж": "sea urchin echinoid ocean spines black purple red varieties long spine collector urchin flower urchin coralline algae grazing kelp forests urchin barrens", "голотурия": "sea cucumber holothurian echinoderm ocean bottom deposit feeder tube feet spiky sea apple pineapple sea cucumber", "морская анемона": "sea anemone actiniaria coral polyp tentacles sting nematocysts reef clownfish symbiosis anemone hermit crab", "коралл": "coral reef polyp cnidarian ocean calcium skeleton tropical marine diversity bleaching climate staghorn brain table mushroom soft gorgonian sea fan whip", "медуза": "jellyfish cnidarian bell tentacles sting lith jellyfish scyphozoa moon jelly box jelly hydrozoa Portuguese man o war not true jellyfish", "медуза настоящая": "real moon jellyfish aurelia aurita scyphozoan umbrella bell radial gonads translucent plankton worldwide stings mild scyphozoans true jellyfish", "медуза коробчатая": "box jellyfish cubozoa chironex fleckeri sea wasp australia venom deadly cube shaped bell four tentacle clusters irukandji carukia barnesi syndrome queensland marine stingers", "португальский кораблик": "portuguese man o war physalia physalis siphonophore blue bottle float gas sail venom tentacles meters atlantic pacific indian warm seas bluebottle", "сифонофора глубоководная": "siphonophore colony deep sea giant siphonophore pelagic chain zooids marvellous maria pect apolemia longest animal apolemia kolbii", "полип коралловый": "coral polyp tiny cnidarian anemone like calcite skeleton reef building zooxanthellae photosynthetic mesenteries biological", "губка морская": "sea sponge porifera filter feeder ocean reef bath sponge spongin skeleton tubular barrel vase tube sponge glass sponge hexactinellida demospongiae calcareous yellow encrusting boring sponge", "морская губка": "marine sponge bath sponge hippospongia comosa commercial harvested porous sponge diving"});
const GALLERY_SMART_PHRASES = [
    ['накачанного мужика','muscular man'],['накачанный мужик','muscular man'],['сильного мужчину','strong man'],['сильный мужчина','strong man'],
    ['сильного парня','strong boy'],['сильный парень','strong boy'],['мужик качок','muscular man'],['качок мужик','muscular man'],
    ['аниме девушка','anime girl'],['аниме-девушка','anime girl'],['девушка аниме','anime girl'],['милая девушка','cute girl'],['красивая девушка','beautiful girl'],
    ['рыцарь в доспехах','armored knight'],['средневековый рыцарь','medieval knight'],['рыцарь средневековый','medieval knight'],
    ['пирата капитана','pirate captain'],['капитан пират','pirate captain'],['морской капитан','sea captain sailor'],
    ['полицейского','police officer'],['полицейский офицер','police officer'],['врача мужчину','doctor man'],['мужчину врача','doctor man'],
    ['учителя мужчину','male teacher man'],['учитель мужчина','male teacher man'],['учительницу','female teacher woman'],
    ['охотника на монстров','monster hunter'],['ведьмак настоящий','witcher monster hunter'],
    ['человека паука','spiderman spider man superhero'],['супергероя','superhero'],['железного человека','iron man superhero robot'],
    ['девушку в платье','girl in dress'],['девушка в платье','girl in dress'],['парня в костюме','boy in suit man in suit'],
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
    // Сначала фразировки из большого словаря: самые длинные ключи первыми, чтобы «кот ниндзя» не разбился на «кот» + «ниндзя».
    if (!window.__galleryPhraseKeys) {
        window.__galleryPhraseKeys = Object.keys(GALLERY_SMART_DICT)
            .filter((k) => k.indexOf(' ') > 0)
            .sort((a, b) => b.length - a.length);
    }
    const phraseKeys = window.__galleryPhraseKeys;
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
function galleryItemMatches(item) {
    // Грубая проверка уже у себя: оставляем только скины, где слова запроса есть
    // в имени или тегах. Так случайные популярные скины не проходят в выдачу.
    const words = window.__gallerySearchWords || [];
    if (!words.length) return true;
    const name = String(item.name || '').toLowerCase();
    const tags = Array.isArray(item.tags) ? item.tags.join(' ').toLowerCase() : '';
    const hay = name + ' ' + tags;
    return words.some((w) => hay.indexOf(w) >= 0 || w.indexOf(hay.trim().split(/\s+/)[0] || ' ') >= 0 && w.length >= 3);
}
function gallerySortByMatch(items) {
    const words = window.__gallerySearchWords || [];
    if (!words.length) return items;
    const score = (item) => {
        const name = String(item.name || '').toLowerCase();
        const tags = Array.isArray(item.tags) ? item.tags.join(' ').toLowerCase() : '';
        const hay = name + ' ' + tags;
        let sc = 0;
        words.forEach((w) => {
            if (name.indexOf(w) >= 0) sc += 3;
            else if (tags.indexOf(w) >= 0) sc += 1;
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
        const fresh = takeGalleryPage(data);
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
            const words = window.__gallerySearchWords || [];
            const hay = String(item.name || '').toLowerCase() + ' ' + (Array.isArray(item.tags) ? item.tags.join(' ') : '').toLowerCase();
            if (words.some((w) => hay.indexOf(w) >= 0)) {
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
