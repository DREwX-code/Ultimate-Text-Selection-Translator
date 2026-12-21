import { keys } from './privacy.js';
import { userscriptApi } from './userscript-api.js';
import { normalizeInitialToolLanguage } from './utils.js';

const TOOL_LANGUAGE_KEY = 'defaultToolLang';
const DEFAULT_TARGET_LANGUAGE_KEY = 'defaultTranslateLang';
export const BUBBLE_ENABLED_KEY = 'selectionBubbleEnabled';
const BUBBLE_BLACKLIST_KEY = 'selectionBubbleBlacklist';
const PANEL_THEME_KEY = 'panelTheme';
export const SHORTCUT_KEY = 'selectionShortcut';
const SIDE_PANEL_WIDTH_KEY = 'sidePanelWidth';
const POPUP_EXPANDED_KEY = 'popupExpandedByDefault';
const DICTIONARY_POPUP_KEY = 'dictionaryShowPopup';
const DICTIONARY_PANEL_KEY = 'dictionaryShowPanel';
export const DICTIONARY_LANGUAGE_KEY = 'dictionaryLanguage';
export const DICTIONARY_HIGHLIGHT_KEY = 'dictionaryWordHighlight';
export const DICTIONARY_SIDE_KEY = 'dictionaryPopupSide';
export const DICTIONARY_SIDE_ALWAYS_OPEN_KEY = 'dictionarySideAlwaysOpen';

const DEFAULT_TOOL_LANGUAGE = 'browser';
const DEFAULT_PANEL_THEME = 'blue';
const DEFAULT_SELECTION_BUBBLE_ENABLED = true;
const DEFAULT_SIDE_PANEL_WIDTH = 440;
const DEFAULT_SHORTCUT = Object.freeze({
    ctrl: true,
    alt: true,
    shift: true,
    meta: false,
    key: 'l',
    code: 'KeyL',
    displayKey: 'L'
});

export function normalizeToolLanguagePreference(preference, supportedLanguages) {
    return normalizeInitialToolLanguage(preference, supportedLanguages);
}

export function loadToolLanguagePreference(supportedLanguages) {
    const storedPreference = userscriptApi.getValue(TOOL_LANGUAGE_KEY, DEFAULT_TOOL_LANGUAGE);
    const normalizedPreference = normalizeToolLanguagePreference(storedPreference, supportedLanguages);
    if (normalizedPreference !== storedPreference) {
        userscriptApi.setValue(TOOL_LANGUAGE_KEY, normalizedPreference);
    }
    return normalizedPreference;
}

export function saveToolLanguagePreference(preference) {
    userscriptApi.setValue(TOOL_LANGUAGE_KEY, preference);
}

export function loadSelectionBubbleEnabled() {
    return userscriptApi.getValue(BUBBLE_ENABLED_KEY, DEFAULT_SELECTION_BUBBLE_ENABLED) !== false;
}

export function saveSelectionBubbleEnabled(enabled) {
    userscriptApi.setValue(BUBBLE_ENABLED_KEY, enabled);
}

export function loadPopupExpanded() {
    return userscriptApi.getValue(POPUP_EXPANDED_KEY, false) === true;
}

export function savePopupExpanded(expanded) {
    userscriptApi.setValue(POPUP_EXPANDED_KEY, !!expanded);
}

export function loadDictionaryVisible(surface) {
    return userscriptApi.getValue(surface === 'panel' ? DICTIONARY_PANEL_KEY : DICTIONARY_POPUP_KEY, true) !== false;
}

export function saveDictionaryVisible(surface, visible) {
    userscriptApi.setValue(surface === 'panel' ? DICTIONARY_PANEL_KEY : DICTIONARY_POPUP_KEY, !!visible);
}

export function loadDictionaryLanguage() {
    const value = userscriptApi.getValue(DICTIONARY_LANGUAGE_KEY, 'auto');
    return typeof value === 'string' && value ? value : 'auto';
}

export function saveDictionaryLanguage(language) {
    userscriptApi.setValue(DICTIONARY_LANGUAGE_KEY, language || 'auto');
}

export function resolveDictionaryLanguage(interfaceLanguage) {
    const language = loadDictionaryLanguage();
    if (language !== 'auto') return language;
    return ({ 'fr-CA': 'fr', 'pt-BR': 'pt', 'es-419': 'es', nb: 'no', fil: 'tl' })[interfaceLanguage] || interfaceLanguage;
}

export function loadDictionaryHighlight() {
    return userscriptApi.getValue(DICTIONARY_HIGHLIGHT_KEY, true) !== false;
}

export function saveDictionaryHighlight(enabled) {
    userscriptApi.setValue(DICTIONARY_HIGHLIGHT_KEY, !!enabled);
}

export function loadDictionarySide() {
    const mobile = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse), (max-width: 640px)').matches;
    return userscriptApi.getValue(DICTIONARY_SIDE_KEY, !mobile) === true;
}

export function saveDictionarySide(enabled) {
    userscriptApi.setValue(DICTIONARY_SIDE_KEY, !!enabled);
}

export function loadDictionarySideAlwaysOpen() {
    return userscriptApi.getValue(DICTIONARY_SIDE_ALWAYS_OPEN_KEY, false) === true;
}

export function saveDictionarySideAlwaysOpen(enabled) {
    userscriptApi.setValue(DICTIONARY_SIDE_ALWAYS_OPEN_KEY, !!enabled);
}

export function normalizePanelTheme(value) {
    return value === 'dark' || value === 'light' ? value : DEFAULT_PANEL_THEME;
}

export function loadPanelTheme() {
    return normalizePanelTheme(userscriptApi.getValue(PANEL_THEME_KEY, DEFAULT_PANEL_THEME));
}

export function savePanelTheme(theme) {
    userscriptApi.setValue(PANEL_THEME_KEY, theme);
}

function normalizeSidePanelWidth(value) {
    const width = Number(value);
    if (!Number.isFinite(width)) return DEFAULT_SIDE_PANEL_WIDTH;
    return Math.round(Math.min(760, Math.max(340, width)));
}

export function loadSidePanelWidth() {
    const stored = userscriptApi.getValue(SIDE_PANEL_WIDTH_KEY, DEFAULT_SIDE_PANEL_WIDTH);
    const normalized = normalizeSidePanelWidth(stored);
    if (normalized !== stored) userscriptApi.setValue(SIDE_PANEL_WIDTH_KEY, normalized);
    return normalized;
}

export function saveSidePanelWidth(width) {
    const normalized = normalizeSidePanelWidth(width);
    userscriptApi.setValue(SIDE_PANEL_WIDTH_KEY, normalized);
    return normalized;
}

export function cloneDefaultShortcut() {
    return { ...DEFAULT_SHORTCUT };
}

export function loadShortcutSetting(normalizeShortcutCandidate) {
    const saved = userscriptApi.getValue(SHORTCUT_KEY, null);
    const previousDefault = saved && saved.ctrl === true && !saved.alt && !saved.shift && !saved.meta
        && (saved.code === 'KeyL' || (!saved.code && String(saved.key || '').toLowerCase() === 'l'));
    const normalized = normalizeShortcutCandidate(previousDefault ? cloneDefaultShortcut() : saved);
    if (!saved || JSON.stringify(saved) !== JSON.stringify(normalized)) {
        userscriptApi.setValue(SHORTCUT_KEY, normalized);
    }
    return normalized;
}

export function saveNormalizedShortcutSetting(shortcut) {
    userscriptApi.setValue(SHORTCUT_KEY, shortcut);
}

export function saveShortcutSetting(shortcut, normalizeShortcutCandidate) {
    const normalized = normalizeShortcutCandidate(shortcut);
    userscriptApi.setValue(SHORTCUT_KEY, normalized);
    return normalized;
}

export function loadBubbleBlacklist(normalizeHostname) {
    const stored = userscriptApi.getValue(BUBBLE_BLACKLIST_KEY, []);
    const list = Array.isArray(stored)
        ? stored
        : typeof stored === 'string'
            ? stored.split(',').map(value => value.trim())
            : [];
    const normalized = [...new Set(list.map(normalizeHostname).filter(Boolean))];
    userscriptApi.setValue(BUBBLE_BLACKLIST_KEY, normalized);
    return normalized;
}

export function saveBubbleBlacklist(blacklist) {
    userscriptApi.setValue(BUBBLE_BLACKLIST_KEY, blacklist);
}

export function loadDefaultTargetLanguage(defaultLanguage, isValidLanguage) {
    const saved = userscriptApi.getValue(DEFAULT_TARGET_LANGUAGE_KEY, defaultLanguage);
    if (!isValidLanguage(saved)) {
        userscriptApi.setValue(DEFAULT_TARGET_LANGUAGE_KEY, defaultLanguage);
        return defaultLanguage;
    }
    return saved;
}

export function readDefaultTargetLanguage(defaultLanguage) {
    return userscriptApi.getValue(DEFAULT_TARGET_LANGUAGE_KEY, defaultLanguage);
}

export function saveDefaultTargetLanguage(language, defaultLanguage, isValidLanguage) {
    const valueToPersist = isValidLanguage(language) ? language : defaultLanguage;
    userscriptApi.setValue(DEFAULT_TARGET_LANGUAGE_KEY, valueToPersist);
    return valueToPersist;
}

export function initializeStorage() {
    return userscriptApi.initialize([...Object.values(keys), TOOL_LANGUAGE_KEY, DEFAULT_TARGET_LANGUAGE_KEY, BUBBLE_ENABLED_KEY,
        BUBBLE_BLACKLIST_KEY, PANEL_THEME_KEY, SHORTCUT_KEY, SIDE_PANEL_WIDTH_KEY, POPUP_EXPANDED_KEY, DICTIONARY_POPUP_KEY, DICTIONARY_PANEL_KEY, DICTIONARY_SIDE_KEY, DICTIONARY_SIDE_ALWAYS_OPEN_KEY, DICTIONARY_HIGHLIGHT_KEY, DICTIONARY_LANGUAGE_KEY]);
}
