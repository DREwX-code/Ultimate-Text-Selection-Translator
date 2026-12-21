import { applyDeclarations, setStyledHtml } from '../dom-styles.js';
import { positionMenu } from '../viewport.js';
import Fuse from 'fuse.js';
import { escapeHtml } from '../utils.js';

// Browser CLDR names let every picker understand language names across locales,
// independent of the current UI language. No search terms leave the browser.
import { googleTranslateLanguages } from './model.js';

const normalizeLanguageSearch = value => String(value || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const languageAliasCache = new Map();
let languageDisplayNames;
function getLanguageAliases(code) {
    if (languageAliasCache.has(code)) return languageAliasCache.get(code);
    if (!Object.prototype.hasOwnProperty.call(googleTranslateLanguages, code)) return [];
    if (!languageDisplayNames) {
        languageDisplayNames = [];
        if (typeof Intl.DisplayNames === 'function') {
            for (const locale of Object.keys(googleTranslateLanguages)) {
                try {
                    if (Intl.DisplayNames.supportedLocalesOf([locale]).length) languageDisplayNames.push(new Intl.DisplayNames([locale], { type: 'language', fallback: 'none' }));
                } catch { /* Locale unavailable in this browser. */ }
            }
        }
    }
    const names = new Set([googleTranslateLanguages[code]]);
    for (const displayNames of languageDisplayNames) {
        try { const name = displayNames.of(code); if (name) names.add(name); } catch { /* Ignore unsupported language codes. */ }
    }
    const aliases = [...new Set(Array.from(names, normalizeLanguageSearch))];
    languageAliasCache.set(code, aliases);
    return aliases;
}

// Build the cross-language index in small batches while the picker is idle.
let indexReady = false;
let indexing;
function warmLanguageAliases(view) {
    if (indexing) return indexing;
    const codes = Object.keys(googleTranslateLanguages);
    const schedule = callback => view.requestIdleCallback
        ? view.requestIdleCallback(callback, { timeout: 100 })
        : view.setTimeout(callback, 10);
    indexing = new Promise(resolve => {
        function batch() {
            for (let i = 0; i < 6 && codes.length; i++) getLanguageAliases(codes.pop());
            if (codes.length) schedule(batch);
            else {
                indexReady = true;
                resolve();
            }
        }
        schedule(batch);
    });
    return indexing;
}

function fuzzyLanguageMatches(options, query) {
    // At a 0.3 error threshold, a match must share at least one adjacent pair.
    const pairs = new Set();
    for (let i = 1; i < query.length; i++) pairs.add(query.slice(i - 1, i + 1));
    function sharesPair(name) {
        for (let i = 1; i < name.length; i++) {
            if (pairs.has(name.slice(i - 1, i + 1))) return true;
        }
        return false;
    }
    const candidates = options.map(option => ({
        option, names: [normalizeLanguageSearch(option.name), ...getLanguageAliases(option.code)].filter(sharesPair)
    })).filter(item => item.names.length);
    const fuzzy = new Fuse(candidates, {
        keys: ['names'], threshold: 0.3, ignoreLocation: true, minMatchCharLength: 3
    });
    return fuzzy.search(query).map(result => result.item.option);
}

function matchLanguageNames(options, query, cachedOnly) {
    const direct = [], aliases = [];
    for (const option of options) {
        if (normalizeLanguageSearch(option.name).includes(query) || option.code.toLowerCase().includes(query)) direct.push(option);
        else {
            const names = cachedOnly ? languageAliasCache.get(option.code) : getLanguageAliases(option.code);
            if (names?.some(name => name.includes(query))) aliases.push(option);
        }
    }
    return [...direct, ...aliases];
}

export function filterLanguageOptions(options, search, { allowFuzzy = true, cachedOnly = false } = {}) {
    const query = normalizeLanguageSearch(search).trim();
    if (!query) return options;
    if (query.length <= 3) {
        const matchingCode = options.filter(option => option.code.toLowerCase() === query);
        if (matchingCode.length) return matchingCode;
    }
    const matches = matchLanguageNames(options, query, cachedOnly);
    if (matches.length || cachedOnly || !allowFuzzy || query.length < 4) return matches;
    return fuzzyLanguageMatches(options, query);
}

export function createLanguagePanels({
    windowRef,
    documentRef,
    root,
    fullscreenSourceLangSelect,
    fullscreenTargetLangSelect,
    fullscreenSourceLangCurrent,
    fullscreenTargetLangCurrent,
    fullscreenSourceLangSearch,
    fullscreenTargetLangSearch,
    fullscreenSourceLangGrid,
    fullscreenTargetLangGrid,
    fullscreenSourceLangPanel,
    fullscreenTargetLangPanel,
    fullscreenSourceLangTrigger,
    fullscreenTargetLangTrigger,
    getDefaultTargetLanguage,
    getLanguageLabel,
    getNavigatorPlaceholder,
    getPanelThemeStyles,
    applyLanguageGridSelection,
    updateLanguageGridCurrentLabel,
    onFullscreenLanguageSelection,
    eventPathContains,
    createChangeEvent
}) {
    const inlineLanguagePanels = [];

    function applyLanguagePanelContainerTheme(panelEl, searchEl) {
        if (!panelEl) return;
        const style = getPanelThemeStyles();
        panelEl.style.background = style.panelBg;
        panelEl.style.border = `1px solid ${style.panelBorder}`;
        panelEl.style.boxShadow = style.panelShadow;

        if (searchEl) {
            searchEl.style.background = style.searchBg;
            searchEl.style.border = `1px solid ${style.searchBorder}`;
            searchEl.style.color = style.searchColor;
        }
    }

    function hideLanguagePanels() {
        if (fullscreenSourceLangPanel) fullscreenSourceLangPanel.style.display = 'none';
        if (fullscreenTargetLangPanel) fullscreenTargetLangPanel.style.display = 'none';
    }

    function getLanguageGridCurrentValue(selectEl) {
        const firstUsableOption = Array.from(selectEl.options || []).find(opt => !opt.disabled && opt.value);
        if (selectEl.value) return selectEl.value;
        if (selectEl.querySelector('option[value="auto"]')) return 'auto';
        return firstUsableOption ? firstUsableOption.value : getDefaultTargetLanguage();
    }

    function getLanguageGridOptions(selectEl) {
        return Array.from(selectEl.options)
            .filter(option => !option.disabled && option.value)
            .map(option => ({ code: option.value, name: option.textContent || getLanguageLabel(option.value) }));
    }

    function buildLanguageGridButton(option, current, style) {
        const active = option.code === current;
        return `<button data-code="${escapeHtml(option.code)}" style="
                padding:6px 8px;
                text-align:left;
                border-radius:8px;
                border:1px solid ${active ? style.buttonActiveBorder : style.buttonBorder};
                background:${active ? style.buttonActiveBg : style.buttonBg};
                color:${active && style.buttonActiveColor ? style.buttonActiveColor : style.buttonColor};
                font-weight:${active ? (style.buttonActiveWeight || 600) : (style.buttonWeight || 500)};
                box-shadow:${active ? (style.buttonActiveShadow || 'none') : 'none'};
                cursor:pointer;
                font-size:12px;
                transition:background 0.15s ease, border 0.15s ease;
            ">${escapeHtml(option.name)}</button>`;
    }

    const grids = new WeakMap();

    function filterGrid(gridEl, searchEl) {
        const grid = grids.get(gridEl);
        if (!grid) return;
        windowRef.clearTimeout(grid.timer);
        const query = searchEl?.value || '';
        const matches = filterLanguageOptions(grid.options, query, { allowFuzzy: false, cachedOnly: !indexReady });
        const show = entries => {
            gridEl.replaceChildren(...entries.map(option => grid.buttons.get(option.code)));
            gridEl.scrollTop = 0;
        };
        show(matches);
        if (indexReady && !matches.length && normalizeLanguageSearch(query).trim().length >= 4) {
            grid.timer = windowRef.setTimeout(() => show(filterLanguageOptions(grid.options, query)), 120);
        }
    }

    function bindGrid(gridEl, searchEl, selectEl, currentLabelEl, panelEl) {
        searchEl?.addEventListener('focus', () => {
            if (indexReady) return;
            warmLanguageAliases(windowRef).then(() => {
                if (searchEl.value && panelEl.style.display !== 'none') filterGrid(gridEl, searchEl);
            });
        });
        searchEl?.addEventListener('input', () => filterGrid(gridEl, searchEl));
        gridEl.addEventListener('click', event => {
            const code = event.target.closest('button[data-code]')?.dataset.code;
            if (!code || !grids.get(gridEl).buttons.has(code)) return;
            if (selectEl === fullscreenTargetLangSelect || selectEl === fullscreenSourceLangSelect) {
                applyLanguageGridSelection(code, selectEl);
                updateLanguageGridCurrentLabel(currentLabelEl, code);
                panelEl.style.display = 'none';
                onFullscreenLanguageSelection();
            } else {
                selectEl.value = code;
                selectEl.dispatchEvent(createChangeEvent());
                hideInlinePanels();
            }
        });
    }

    function renderLanguageGrid(gridEl, searchEl, selectEl, currentLabelEl, panelEl) {
        if (!gridEl || !selectEl) return;
        const previous = grids.get(gridEl);
        if (previous) windowRef.clearTimeout(previous.timer);
        else bindGrid(gridEl, searchEl, selectEl, currentLabelEl, panelEl);
        const style = getPanelThemeStyles();
        applyLanguagePanelContainerTheme(panelEl, searchEl);
        const current = getLanguageGridCurrentValue(selectEl);
        const options = getLanguageGridOptions(selectEl);
        setStyledHtml(gridEl, options.map(option => buildLanguageGridButton(option, current, style)).join(''));
        const buttons = new Map(Array.from(gridEl.children, button => [button.dataset.code, button]));
        grids.set(gridEl, { options, buttons });
        if (searchEl?.value) filterGrid(gridEl, searchEl);
        updateLanguageGridCurrentLabel(currentLabelEl, current);
    }

    function renderInlineLanguageGridForTheme(panel, selectEl) {
        if (!panel || !selectEl) return;
        const searchEl = panel.querySelector('.inlineLangSearch');
        const gridEl = panel.querySelector('.inlineLangGrid');
        if (!gridEl) return;
        const shouldRender = panel.style.display === 'block' || gridEl.childElementCount > 0;
        if (!shouldRender) return;
        renderLanguageGrid(gridEl, searchEl, selectEl, null, panel);
    }

    function refreshLanguagePanelsTheme({ afterContainers, afterFullscreen } = {}) {
        applyLanguagePanelContainerTheme(fullscreenSourceLangPanel, fullscreenSourceLangSearch);
        applyLanguagePanelContainerTheme(fullscreenTargetLangPanel, fullscreenTargetLangSearch);
        if (afterContainers) afterContainers();
        if (fullscreenSourceLangGrid && fullscreenSourceLangSelect
            && (fullscreenSourceLangPanel.style.display === 'block' || fullscreenSourceLangGrid.childElementCount > 0)) {
            renderLanguageGrid(fullscreenSourceLangGrid, fullscreenSourceLangSearch, fullscreenSourceLangSelect, fullscreenSourceLangCurrent, fullscreenSourceLangPanel);
        }
        if (fullscreenTargetLangGrid && fullscreenTargetLangSelect
            && (fullscreenTargetLangPanel.style.display === 'block' || fullscreenTargetLangGrid.childElementCount > 0)) {
            renderLanguageGrid(fullscreenTargetLangGrid, fullscreenTargetLangSearch, fullscreenTargetLangSelect, fullscreenTargetLangCurrent, fullscreenTargetLangPanel);
        }
        if (afterFullscreen) afterFullscreen();
        inlineLanguagePanels.forEach(({ panel }) => {
            const searchEl = panel.querySelector('.inlineLangSearch');
            applyLanguagePanelContainerTheme(panel, searchEl);
        });
        inlineLanguagePanels.forEach(({ panel, selectEl }) => {
            renderInlineLanguageGridForTheme(panel, selectEl);
        });
    }

    function refreshInlineLanguagePlaceholders() {
        inlineLanguagePanels.forEach(({ panel, syncLabel }) => {
            syncLabel();
            const searchEl = panel.querySelector('.inlineLangSearch');
            if (searchEl) searchEl.placeholder = getNavigatorPlaceholder();
        });
    }

    function togglePanel(panelEl) {
        if (!panelEl) return;
        const isOpen = panelEl.style.display === 'block';
        hideLanguagePanels();
        panelEl.style.display = isOpen ? 'none' : 'block';
    }

    function positionFullscreenMenu(panel, trigger) {
        if (!panel || panel.style.display !== 'block') return;
        const overlay = root.querySelector('#fullscreenOverlay');
        if (panel.parentElement !== overlay) overlay.appendChild(panel);
        positionMenu(panel, trigger, windowRef);
        const rect = overlay.getBoundingClientRect();
        panel.style.left = `${parseFloat(panel.style.left) - windowRef.scrollX - rect.left}px`;
        panel.style.top = `${parseFloat(panel.style.top) - windowRef.scrollY - rect.top}px`;
        panel.style.right = 'auto';
    }

    function bindFullscreenPanelTriggers() {
        if (fullscreenSourceLangTrigger) fullscreenSourceLangTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePanel(fullscreenSourceLangPanel);
            renderLanguageGrid(fullscreenSourceLangGrid, fullscreenSourceLangSearch, fullscreenSourceLangSelect, fullscreenSourceLangCurrent, fullscreenSourceLangPanel);
            positionFullscreenMenu(fullscreenSourceLangPanel, fullscreenSourceLangTrigger);
        });

        if (fullscreenTargetLangTrigger) fullscreenTargetLangTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            togglePanel(fullscreenTargetLangPanel);
            renderLanguageGrid(fullscreenTargetLangGrid, fullscreenTargetLangSearch, fullscreenTargetLangSelect, fullscreenTargetLangCurrent, fullscreenTargetLangPanel);
            positionFullscreenMenu(fullscreenTargetLangPanel, fullscreenTargetLangTrigger);
        });
    }

    function closeLanguagePanelsFromOutside(event, { beforeInline } = {}) {
        if (fullscreenSourceLangPanel && !eventPathContains(event, fullscreenSourceLangPanel) && fullscreenSourceLangTrigger && !eventPathContains(event, fullscreenSourceLangTrigger)) {
            fullscreenSourceLangPanel.style.display = 'none';
        }
        if (fullscreenTargetLangPanel && !eventPathContains(event, fullscreenTargetLangPanel) && fullscreenTargetLangTrigger && !eventPathContains(event, fullscreenTargetLangTrigger)) {
            fullscreenTargetLangPanel.style.display = 'none';
        }
        if (beforeInline) beforeInline();
        inlineLanguagePanels.forEach(({ panel, selectEl, trigger }) => {
            if (!eventPathContains(event, panel) && !eventPathContains(event, selectEl) && !eventPathContains(event, trigger)) {
                panel.style.display = 'none';
                trigger?.setAttribute('aria-expanded', 'false');
            }
        });
    }

    function hideInlinePanels(except) {
        inlineLanguagePanels.forEach(p => {
            if (p.panel === except) return;
            p.panel.style.display = 'none';
            p.trigger?.setAttribute('aria-expanded', 'false');
        });
    }

    function positionInlinePanel(panel, selectEl) {
        if (!panel || panel.style.display !== 'block' || !selectEl) return;
        positionMenu(panel, selectEl, windowRef);
    }

    function updateInlinePanelsPosition() {
        positionFullscreenMenu(fullscreenSourceLangPanel, fullscreenSourceLangTrigger);
        positionFullscreenMenu(fullscreenTargetLangPanel, fullscreenTargetLangTrigger);
        inlineLanguagePanels.forEach(({ panel, trigger }) => {
            positionInlinePanel(panel, trigger);
        });
    }

    function buildInlinePanel(selectEl, placeholder = getNavigatorPlaceholder()) {
        const panel = documentRef.createElement('div');
        applyDeclarations(panel, `
            all: initial;
            display:none;
            position: absolute;
            width: 280px;
            max-height: 260px;
            background: rgba(30,30,47,0.98);
            border: 1px solid rgba(255,255,255,0.12);
            box-shadow: 0 10px 24px rgba(0,0,0,0.35);
            border-radius: 10px;
            padding: 8px;
            z-index: 2147483646;
        `);
        setStyledHtml(panel, `
            <input class="inlineLangSearch" placeholder="${escapeHtml(placeholder)}" style="width:100%; max-width:100%; box-sizing:border-box; padding:8px 10px; border-radius:8px; border:1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.08); color:#fff; font-size:13px; outline:none;" />
            <div class="inlineLangGrid" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:6px; max-height:190px; overflow-y:auto; padding-top:8px;"></div>
        `);
        panel.classList.add('utst-inline-lang-panel');
        const searchEl = panel.querySelector('.inlineLangSearch');
        applyLanguagePanelContainerTheme(panel, searchEl);
        panel.classList.add("utst-scroll");
        root.appendChild(panel);
        inlineLanguagePanels.push({ panel, selectEl });
        return panel;
    }

    function attachInlineLanguagePanel(selectEl, getLabel = () => '') {
        if (!selectEl) return;
        const panel = buildInlinePanel(selectEl);
        // A real button receives taps; the native select remains the value/label model.
        // Never intercept pointerdown: the browser must be free to start scrolling.
        const picker = documentRef.createElement('div');
        picker.className = 'utst-language-picker';
        const trigger = documentRef.createElement('button');
        trigger.id = `${selectEl.id}Trigger`;
        trigger.type = 'button';
        trigger.className = 'utst-language-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        panel.id = `${selectEl.id}Menu`;
        trigger.setAttribute('aria-controls', panel.id);
        const syncLabel = () => {
            const value = selectEl.selectedOptions[0]?.textContent || getNavigatorPlaceholder();
            trigger.setAttribute('aria-label', [getLabel(), value].filter(Boolean).join(', '));
            trigger.setAttribute('aria-expanded', String(panel.style.display === 'block'));
        };
        for (const label of [...(selectEl.labels || [])]) label.htmlFor = trigger.id;
        selectEl.before(picker);
        picker.append(selectEl, trigger);
        selectEl.tabIndex = -1;
        selectEl.setAttribute('aria-hidden', 'true');
        Object.assign(inlineLanguagePanels.find(entry => entry.panel === panel), { trigger, syncLabel });
        syncLabel();
        selectEl.addEventListener('change', syncLabel);
        trigger.addEventListener('focus', syncLabel);
        const searchEl = panel.querySelector('.inlineLangSearch');
        const gridEl = panel.querySelector('.inlineLangGrid');

        const openInlinePanel = (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = panel.style.display === 'block';
            hideInlinePanels(panel);
            if (isOpen) {
                panel.style.display = 'none';
                return;
            }
            renderLanguageGrid(gridEl, searchEl, selectEl, null, panel);
            panel.style.display = 'block';
            positionInlinePanel(panel, trigger);
            syncLabel();
        };
        let start = null;
        let moved = false;
        trigger.addEventListener('pointerdown', event => { start = { x: event.clientX, y: event.clientY }; moved = false; });
        trigger.addEventListener('pointermove', event => {
            if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) moved = true;
        }, { passive: true });
        trigger.addEventListener('pointercancel', () => { moved = true; start = null; });
        trigger.addEventListener('click', event => {
            if (moved && event.detail !== 0) { event.preventDefault(); return; }
            openInlinePanel(event);
            syncLabel();
        });
    }

    function isClickInInlineLanguagePanel(event) {
        return inlineLanguagePanels.some(({ panel, selectEl, trigger }) =>
            eventPathContains(event, panel) || eventPathContains(event, selectEl) || eventPathContains(event, trigger)
        );
    }

    function isClickInFullscreenLanguagePanel(event) {
        return [fullscreenSourceLangPanel, fullscreenTargetLangPanel, fullscreenSourceLangTrigger, fullscreenTargetLangTrigger]
            .some(el => el && eventPathContains(event, el));
    }

    return {
        attachInlineLanguagePanel,
        bindFullscreenPanelTriggers,
        closeLanguagePanelsFromOutside,
        hideInlinePanels,
        hideLanguagePanels,
        isClickInFullscreenLanguagePanel,
        isClickInInlineLanguagePanel,
        refreshInlineLanguagePlaceholders,
        refreshLanguagePanelsTheme,
        renderLanguageGrid,
        updateInlinePanelsPosition
    };
}
