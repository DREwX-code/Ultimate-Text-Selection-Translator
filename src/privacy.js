import { userscriptApi } from './userscript-api.js';

export const dictionarySources = {
    openDictionary: 'Open Dictionary',
    dictionary: 'dictionaryapi.dev',
    jisho: 'Jisho (日本語)',
    wiktApi: 'WiktAPI',
    freeDictionary: 'freedictionaryapi.com',
    wiktionary: 'Wiktionary'
};
export const tools = { ...dictionarySources, dictionaryGoogle: 'Google', ocr: 'Tesseract.js · OCR', documents: 'fflate · DOCX / ODT' };
export const toolEnabled = key => read(key, true) === true;
export const keys = {
    ...Object.fromEntries(Object.keys(tools).map(key => [key, 'utstTool:' + key])),
    quotaUntil: 'myMemoryQuotaUntil',
    global: 'privacyMode', trigger: 'dictionaryTrigger',
    cache: 'cacheMinutes', engine: 'translationEngine'
};
export const triggers = ['click', 'dblclick', 'selection', 'off'];
export const durations = [0, 1, 5, 15, 30, 60];
export const read = (key, fallback) => userscriptApi.getValue(keys[key], fallback);
export const blocked = () => read('global', false);
export const trigger = () => read('trigger', 'click');
export const dictionaryEnabled = () => !blocked() && trigger() !== 'off';
export const activeSources = () => Object.keys(dictionarySources).filter(toolEnabled);
export const cacheTTL = () => (durations.includes(read('cache')) ? read('cache') : 5) * 60000;
export const engine = () => read('engine') === 'mymemory' ? 'mymemory' : 'google';

const listeners = new Set();
export function onPreferenceChange(listener) {
    listeners.add(listener);
}
export function notifyPreference(key) {
    for (const listener of listeners) listener(key);
}
export function save(key, value) {
    userscriptApi.setValue(keys[key], value);
    notifyPreference(key);
}

export function bindDictionaryTrigger(element, lookup, selection, mobile = () => false) {
    const run = event => { if (dictionaryEnabled()) lookup(event); };
    element.addEventListener('click', event => { if (trigger() === 'click') run(event); });
    element.addEventListener('dblclick', event => { if (trigger() === 'dblclick') run(event); });
    const check = () => {
        if (element.getRootNode().activeElement !== element) return;
        if (trigger() === 'selection' || (mobile() && trigger() === 'click')) {
            if (selection()) run();
        }
    };
    if ('selectionStart' in element) element.addEventListener('select', check);
    else element.ownerDocument.addEventListener('selectionchange', check);
}
