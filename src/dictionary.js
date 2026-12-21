import { showNotice } from './notice.js';
import { wiktionaryEdition } from './wiktionary-sites.js';
import { dictionaryLanguage, traditionalTitle, dictionaryExample, japaneseExample } from './dictionary-east-asian.js';
import { mandarinReading } from './mandarin.js';
import { isDictionaryWord, normalizeDictionaryWord } from './dictionary-selection.js';
import { freeDictionaryLemma, lemmaTitle } from './dictionary-lemmas.js';
import { fetchRelations, applyRelations } from './wikt-relations.js';
import { WIKTAPI_EDITIONS, wiktEditions, combineEditions, addWiktDetails } from './wikt-editions.js';
import { parseJisho } from './jisho.js';
import { parseOpenDictionary, openDictionaryEndpoint, openTranslations } from './open-dictionary.js';
import { serviceLabels } from './locales/services.js';
import { localeKey } from './locales/additional.js';
import { activeSources, tools, toolEnabled, dictionaryEnabled, onPreferenceChange, cacheTTL } from './privacy.js';
import { grammarLabel } from './locales/grammar.js';
import { userscriptApi } from './userscript-api.js';
import { dictionaryMessages, dictionaryExtraControls } from './locales/dictionary-locales.js';

export function lookupDictionary(word, request = userscriptApi.xmlHttpRequest) {
    if (!isDictionaryWord(word)) return Promise.reject(new Error('Invalid word'));
    return new Promise((resolve, reject) => {
        try {
            request({ method: 'GET', anonymous: true, timeout: 10000,
                url: `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
                onload(response) {
                    if (response.status === 404) { resolve([]); return; }
                    if (response.status < 200 || response.status >= 300) { reject(new Error('Dictionary unavailable')); return; }
                    try {
                        const entries = JSON.parse(response.responseText);
                        if (!Array.isArray(entries)) throw new Error('Invalid response');
                        resolve(entries);
                    } catch (error) { reject(error); }
                },
                onerror: () => reject(new Error('Network error')),
                ontimeout: () => reject(new Error('Timeout')),
                onabort: () => reject(new Error('Cancelled'))
            });
        } catch (error) { reject(error); }
    });
}

export function extractInflectionLemma(html, word) {
    if (typeof html !== 'string' || !/class="[^"]*\bform-of-definition\b/.test(html)) return null;
    const link = html.match(/class="[^"]*\bform-of-definition-link\b[^"]*"[\s\S]*?<a\b[^>]*\bhref="\/wiki\/([^"#?]+)(?:#[^"]*)?"/i);
    if (!link) return null;
    try {
        const lemma = decodeURIComponent(link[1]).replace(/_/g, ' ');
        return isDictionaryWord(lemma) && lemma.toLocaleLowerCase() !== word.toLocaleLowerCase() ? lemma : null;
    } catch { return null; }
}

export function parseWiktionary(data, word, language, stripHtml) {
    const base = (language || '').split('-')[0].toLowerCase();
    const languages = Object.keys(data).filter(code => Array.isArray(data[code]) && data[code].length);
    const key = data[base] ? base : ((!base || base === 'auto') && languages.length === 1 ? languages[0] : '');
    if (!key || !Array.isArray(data[key])) return [];
    return [{ word, sourceLanguage: key, source: 'wiktionary', meanings: data[key].slice(0, 4).map(meaning => ({
        partOfSpeech: meaning.partOfSpeech || '',
        definitions: (meaning.definitions || []).slice(0, 3).map(item => ({
            lemma: extractInflectionLemma(item.definition, word),
            definition: stripHtml(item.definition || ''),
            example: stripHtml(item.parsedExamples?.[0]?.example || item.examples?.[0] || '')
        }))
    })) }];
}

function lookupWiktionary(word, language, stripHtml, request = userscriptApi.xmlHttpRequest) {
    if (!isDictionaryWord(word)) return Promise.reject(new Error('Invalid word'));
    return new Promise((resolve, reject) => {
        try {
            request({ method: 'GET', anonymous: true, timeout: 10000,
                url: `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`,
                onload(response) {
                    if (response.status === 404) { resolve([]); return; }
                    if (response.status < 200 || response.status >= 300) { reject(new Error('Dictionary unavailable')); return; }
                    try { resolve(parseWiktionary(JSON.parse(response.responseText), word, language, stripHtml)); } catch (error) { reject(error); }
                },
                onerror: () => reject(new Error('Network error')),
                ontimeout: () => reject(new Error('Timeout')),
                onabort: () => reject(new Error('Cancelled'))
            });
        } catch (error) { reject(error); }
    });
}

export function parseWiktApi(data, word, source, edition, spelling = word) {
    if (!Array.isArray(data?.definitions)) throw new Error('Invalid dictionary response');
    const meanings = data.definitions.filter(item => !item.lang_code || item.lang_code === source).slice(0, 4).map(entry => ({
        partOfSpeech: entry.pos || '',
        definitions: (entry.senses || []).slice(0, 3).map(sense => ({
            definition: (sense.glosses || []).filter(value => typeof value === 'string').join('; '),
            ...dictionaryExample(sense, source === 'zh' ? spelling : null),
            isInflection: Array.isArray(sense.tags) && sense.tags.includes('form-of')
        })).filter(item => item.definition)
    })).filter(meaning => meaning.definitions.length);
    return meanings.length ? [{ word, sourceLanguage: source, definitionLanguage: edition, source: 'wiktapi', meanings }] : [];
}

function dictionaryJson(url, request) {
    return new Promise((resolve, reject) => {
        try {
            request({ method: 'GET', anonymous: true, timeout: 10000, url,
                onload(response) {
                    if (response.status === 404) { resolve(null); return; }
                    if (response.status < 200 || response.status >= 300) { reject(new Error('Dictionary unavailable')); return; }
                    try { resolve(JSON.parse(response.responseText)); } catch (error) { reject(error); }
                },
                onerror: () => reject(new Error('Network error')),
                ontimeout: () => reject(new Error('Timeout')),
                onabort: () => reject(new Error('Cancelled'))
            });
        } catch (error) { reject(error); }
    });
}

function detectedWiktLanguage(data) {
    if (!Array.isArray(data.definitions)) return null;
    const languages = new Set(data.definitions.map(item => item?.lang_code));
    const [code] = languages;
    return languages.size === 1 && /^[a-z]{2,3}$/.test(code || '') ? code : null;
}

export async function lookupWiktApi(word, source, edition, request = userscriptApi.xmlHttpRequest, spelling = word) {
    let lang = String(source || '').split('-')[0].toLowerCase();
    const dictEdition = String(edition || '').split('-')[0].toLowerCase();
    if (!isDictionaryWord(word) || (lang !== 'auto' && !/^[a-z]{2,3}$/.test(lang)) || !WIKTAPI_EDITIONS.has(dictEdition)) return [];
    const base = `https://api.wiktapi.dev/v1/${dictEdition}/word/${encodeURIComponent(word)}`;
    const query = lang === 'auto' ? '' : `?lang=${encodeURIComponent(lang)}`;
    const data = await dictionaryJson(`${base}/definitions${query}`, request);
    if (!data) return [];
    if (lang === 'auto') lang = detectedWiktLanguage(data);
    if (!lang) return [];
    const entries = parseWiktApi(data, word, lang, dictEdition, spelling);
    if (entries.some(hasInflection)) {
        try {
            const full = await dictionaryJson(`${base}?lang=${encodeURIComponent(lang)}`, request);
            addWiktDetails(entries[0], full);
        } catch { /* The original definition remains usable. */ }
    }
    return entries;
}

async function supplementEdition(entry, target, request) {
    const { localizedEntry, ...primary } = entry;
    const { sourceLanguage: language, definitionLanguage: edition } = primary;
    const word = entry.lookupWord || entry.word;
    if (edition !== language || hasInflection(entry)) return entry;
    const [native, display] = wiktEditions(language, target);
    const base = 'https://api.wiktapi.dev/v1/' + native + '/word/' + encodeURIComponent(word);
    const [details, localized] = await Promise.all([
        dictionaryJson(base + '?lang=' + encodeURIComponent(language), request).catch(() => null),
        localizedEntry ? [localizedEntry] : display ? lookupWiktApi(word, language, display, request, entry.word).catch(() => []) : []
    ]);
    if (details) addWiktDetails(primary, details);
    const result = combineEditions(primary, localized[0], toolEnabled('dictionaryGoogle'));
    return entry.lookupWord ? { ...result, word: entry.word, lookupWord: word } : result;
}

// The definitions endpoint omits pronunciation. Use the same edition and spelling
// that supplied the entry, and match IPA-only homographs by sound, not by index.
async function enrichPronunciation(entry, request, readings) {
    if (entry.sourceLanguage !== 'zh' || entry.pinyin || !toolEnabled('wiktApi')) return entry;
    const word = entry.lookupWord || entry.word;
    const edition = entry.source === 'wiktapi' ? entry.definitionLanguage : 'en';
    if (!isDictionaryWord(word) || !WIKTAPI_EDITIONS.has(edition)) return entry;
    const url = 'https://api.wiktapi.dev/v1/' + edition + '/word/' + encodeURIComponent(word) + '?lang=zh';
    if (!readings.has(url)) readings.set(url, dictionaryJson(url, request).catch(() => null));
    const data = await readings.get(url);
    const reading = mandarinReading(data?.entries, entry.phonetic);
    return reading ? { ...entry, ...reading, wiktPronunciation: true } : entry;
}

async function supplementJapanese(entry, request, target, stripHtml) {
    if (japaneseExample([entry])) return entry;
    if (!toolEnabled('wiktApi')) {
        if (!toolEnabled('wiktionary') || entry.source === 'wiktionary') return entry;
        const entries = await lookupWiktionary(entry.word, 'ja', stripHtml, request);
        const supplement = japaneseExample(entries);
        return supplement ? { ...entry, supplement: { ...supplement, definitionLanguage: 'en' } } : entry;
    }
    const candidates = [];
    if (entry.source !== 'wiktapi') candidates.push([entry.word, 'ja']);
    if (entry.source === 'jisho' && entry.phonetic !== entry.word && isDictionaryWord(entry.phonetic)) {
        candidates.push([entry.phonetic, 'ja']);
    }
    const triedEnglish = entry.source === 'wiktapi' && (entry.definitionLanguage === 'en' || target === 'en');
    if (!triedEnglish) candidates.push([entry.word, 'en']);
    for (const [title, edition] of candidates) {
        const entries = await lookupWiktApi(title, 'ja', edition, request).catch(() => []);
        const supplement = japaneseExample(entries);
        if (supplement) return { ...entry, supplement };
    }
    return entry;
}

async function supplementEntry(entry, target, request, readings, stripHtml) {
    if (entry.sourceLanguage === 'zh' && entry.definitionLanguage !== 'zh') {
        return enrichPronunciation(entry, request, readings);
    }
    const updated = entry.source === 'wiktapi' ? await supplementEdition(entry, target, request) : entry;
    if (updated.sourceLanguage === 'ja') return supplementJapanese(updated, request, target, stripHtml);
    return updated;
}

// Share the page across homonyms, irrespective of which provider answered first.
export async function enrichDictionaryEntries(entries, target, request, onIncomplete = () => {}, stripHtml = value => value.replace(/<[^>]*>/g, '')) {
    const pages = new Map();
    const readings = new Map();
    const counts = new Map();
    const jobs = entries.map(async entry => {
        const { word, sourceLanguage: language } = entry;
        const key = JSON.stringify([word, language]);
        if (toolEnabled('wiktionary') && isDictionaryWord(word)
            && usableEntry(entry) && !pages.has(key)) {
            pages.set(key, fetchRelations(word, language, request));
            counts.set(key, new Map());
        }
        const updated = await supplementEntry(entry, target, request, readings, stripHtml).catch(() => entry);
        return { updated, key, page: await pages.get(key) };
    });
    return (await Promise.all(jobs)).map(({ updated, key, page }) => {
        if (page === null) onIncomplete();
        const related = applyRelations(updated, page, counts.get(key));
        if (page?.pinyin && !updated.pinyin && !updated.phonetic && entries.length === 1) {
            return { ...related, pinyin: page.pinyin, relationEdition: page.edition };
        }
        return related;
    });
}

function hasInflection(entry) {
    return entry.meanings.some(meaning => meaning.definitions.some(item => item.isInflection));
}

export function exampleSegments(text, word, offsets = []) {
    const chars = Array.from(text);
    const ranges = Array.isArray(offsets) ? offsets.filter(range => Array.isArray(range) && Number.isInteger(range[0]) && Number.isInteger(range[1]) && range[0] >= 0 && range[1] > range[0] && range[1] <= chars.length).sort((a, b) => a[0] - b[0]) : [];
    if (!ranges.length && word) {
        const pattern = new RegExp(`(^|[^\\p{L}\\p{M}])(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=$|[^\\p{L}\\p{M}])`, 'giu');
        for (const match of text.matchAll(pattern)) {
            const start = Array.from(text.slice(0, match.index + match[1].length)).length;
            ranges.push([start, start + Array.from(match[2]).length]);
        }
    }
    const segments = [];
    let cursor = 0;
    for (const [start, end] of ranges) {
        if (start < cursor) continue;
        if (start > cursor) segments.push({ text: chars.slice(cursor, start).join(''), bold: false });
        segments.push({ text: chars.slice(start, end).join(''), bold: true });
        cursor = end;
    }
    if (cursor < chars.length) segments.push({ text: chars.slice(cursor).join(''), bold: false });
    return segments;
}

export async function lookupFreeDictionary(word, source, request = userscriptApi.xmlHttpRequest) {
    const lang = String(source || '').split('-')[0].toLowerCase();
    if (!isDictionaryWord(word) || !/^[a-z]{2,3}$/.test(lang)) return [];
    const data = await dictionaryJson(`https://freedictionaryapi.com/api/v1/entries/${encodeURIComponent(lang)}/${encodeURIComponent(word)}`, request);
    if (!data) return [];
    if (!Array.isArray(data.entries)) throw new Error('Invalid dictionary response');
    return data.entries.slice(0, 3).map(entry => ({
        word, sourceLanguage: lang, definitionLanguage: 'en', source: 'freedictionaryapi', sourceUrl: data.source?.url, license: data.source?.license,
        phonetic: entry.pronunciations?.find(item => item.type === 'ipa')?.text,
        meanings: [{ partOfSpeech: entry.partOfSpeech || '', synonyms: entry.synonyms || [], antonyms: entry.antonyms || [],
            definitions: (entry.senses || []).slice(0, 3).map(sense => ({ lemma: freeDictionaryLemma(sense), definition: sense.definition || '', example: sense.examples?.[0] || '', synonyms: sense.synonyms || [], antonyms: sense.antonyms || [] })).filter(item => item.definition) }]
    })).filter(entry => entry.meanings[0].definitions.length);
}

function isJapanese(text, language) {
    return /^ja(?:-|$)/i.test(language) || (language === 'auto' && /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text));
}

function dictionaryCandidates(word, source) {
    let lower;
    try { lower = word.toLocaleLowerCase(source && source !== 'auto' ? source : undefined); }
    catch { lower = word.toLowerCase(); }
    return lower === word ? [word] : [word, lower];
}

export function createDictionaryCache(limit = 80, ttl = 300000, now = Date.now) {
    const entries = new Map();
    const duration = () => typeof ttl === 'function' ? ttl() : ttl;
    const key = (word, source, target) => JSON.stringify([word, source, target]);
    return {
        clear: () => entries.clear(),
        get(word, source, target) {
            const id = key(word, source, target);
            const item = entries.get(id);
            if (!item) return null;
            if (now() - item.time >= duration()) { entries.delete(id); return null; }
            entries.delete(id); entries.set(id, item);
            return item.value;
        },
        set(word, source, target, value) {
            if (!duration() || !value.length) return;
            const id = key(word, source, target);
            entries.delete(id); entries.set(id, { value, time: now() });
            while (entries.size > limit) entries.delete(entries.keys().next().value);
        }
    };
}

const dictionaryCache = createDictionaryCache(80, cacheTTL);
let cacheRevision = 0;
onPreferenceChange(key => {
    if (key === 'trigger') return;
    cacheRevision++;
    dictionaryCache.clear();
});

export function createAbortableDictionaryRequest(signal, request = userscriptApi.xmlHttpRequest) {
    return options => {
        let handle;
        let settled = false;
        const finish = (type, response) => {
            if (settled) return;
            settled = true;
            signal.removeEventListener('abort', abort);
            options[type]?.(response);
        };
        const abort = () => { finish('onabort'); handle?.abort?.(); };
        if (signal.aborted) { abort(); return { abort() {} }; }
        signal.addEventListener('abort', abort, { once: true });
        try {
            handle = request({ ...options, onload: value => finish('onload', value), onerror: value => finish('onerror', value),
                ontimeout: value => finish('ontimeout', value), onabort: value => finish('onabort', value) });
            if (signal.aborted) handle?.abort?.();
        } catch (error) {
            signal.removeEventListener('abort', abort);
            throw error;
        }
        return { abort };
    };
}

export async function lookupOpenDictionary(word, request = userscriptApi.xmlHttpRequest) {
    if (!isDictionaryWord(word)) return [];
    return parseOpenDictionary(await dictionaryJson(openDictionaryEndpoint(word), request), word);
}

export async function lookupJisho(word, request = userscriptApi.xmlHttpRequest) {
    if (!isDictionaryWord(word)) return [];
    const data = await dictionaryJson('https://jisho.org/api/v1/search/words?keyword=' + encodeURIComponent(word), request);
    return parseJisho(data, word);
}

async function preferNativeEdition(entries, edition, word, request, lookup) {
    const detected = entries[0].sourceLanguage;
    if (detected === edition || !WIKTAPI_EDITIONS.has(detected)) return entries;
    try {
        const native = await lookup(word, detected, detected, request);
        if (native?.length) return [{ ...native[0], localizedEntry: entries[0] }];
    } catch { /* Keep the definition from the original edition. */ }
    return entries;
}

async function lookupEditions(word, source, target, request, lookup = lookupWiktApi, spelling = word) {
    let responded = false;
    const editions = wiktEditions(source, target);
    if (source !== 'auto' && !editions.includes('en')) editions.push('en');
    for (const edition of editions) {
        try {
            const entries = await lookup(word, source, edition, request, spelling);
            if (entries?.length) {
                if (source !== 'auto') return entries;
                return preferNativeEdition(entries, edition, word, request, lookup);
            }
            responded = true;
        } catch { /* Another edition may still be available. */ }
    }
    if (!responded) throw new Error('Dictionary unavailable');
    return [];
}

function usableEntry(entry) {
    return entry.meanings?.some(meaning => meaning.definitions?.some(item => item.definition && !item.lemma && !item.isInflection));
}

async function lookupBaseWord(word, language, target, request, stripHtml) {
    const providers = [];
    if (toolEnabled('wiktApi')) providers.push(() => lookupEditions(word, language, target, request));
    if (toolEnabled('freeDictionary')) providers.push(() => lookupFreeDictionary(word, language, request));
    if (toolEnabled('wiktionary')) providers.push(() => lookupWiktionary(word, language, stripHtml, request));
    for (const lookup of providers) {
        const results = await lookup().catch(() => []);
        const usable = results.filter(usableEntry);
        if (usable.length) return usable;
    }
    return [];
}

export async function lookupLemmaEntries(entries, source, target, request, stripHtml) {
    const known = new Set(entries.map(entry => lemmaTitle(entry.word || '')));
    const definitions = entries.flatMap(entry => (entry.meanings || []).flatMap(meaning => meaning.definitions || []));
    const candidates = definitions.map(item => item?.lemma).filter(isDictionaryWord).map(lemmaTitle);
    const lemmas = [...new Set(candidates)].filter(word => !known.has(word)).slice(0, 2);
    if (!lemmas.length) return entries;
    const language = entries[0].sourceLanguage || source;
    const baseEntries = await Promise.all(lemmas.map(word => lookupBaseWord(word, language, target, request, stripHtml)));
    // Keep the clicked spelling and pronunciation, reserving room for its base forms.
    const extra = baseEntries.flat().slice(0, 2);
    return [...entries.slice(0, 3 - extra.length), ...extra];
}

function dictionaryChecks(candidate, source, target, stripHtml, providers, request) {
    const checks = [];
    const language = source.split('-')[0].toLowerCase();
    if (isJapanese(candidate, language) && toolEnabled('jisho')) checks.push(() => (providers.jisho || lookupJisho)(candidate, request));
    if (language === 'en' && toolEnabled('openDictionary')) checks.push(() => (providers.openDictionary || lookupOpenDictionary)(candidate, request));
    if (language === 'en' && toolEnabled('dictionary')) checks.push(() => (providers.dictionary || lookupDictionary)(candidate, request));
    else if (toolEnabled('wiktApi')) {
        checks.push(() => lookupEditions(candidate, source, target, request, providers.wiktApi));
    }
    if (source !== 'auto' && toolEnabled('freeDictionary')) checks.push(() => (providers.freeDictionary || lookupFreeDictionary)(candidate, source, request));
    if (toolEnabled('wiktionary')) checks.push(() => (providers.wiktionary || lookupWiktionary)(candidate, source, stripHtml, request));
    return checks;
}

// Give the preferred provider a head start. Empty responses advance immediately.
function firstEntry(checks, isCurrent, controller) {
    if (!checks.length) return Promise.resolve([]);
    return new Promise(resolve => {
        let next = 0, pending = 0, timer;
        let result = null;
        function finish(value) {
            clearTimeout(timer);
            resolve(value);
            controller.abort();
        }
        function advance(entries) {
            if (controller.signal.aborted) return;
            pending--;
            if (!isCurrent()) return finish([]);
            if (entries?.length) return finish(entries);
            if (entries) result = [];
            if (next < checks.length) launch();
            else if (!pending) finish(result);
        }
        function launch() {
            clearTimeout(timer);
            if (!isCurrent()) return finish([]);
            const check = checks[next++];
            pending++;
            if (next < checks.length) timer = setTimeout(launch, 350);
            Promise.resolve().then(check).then(advance, () => advance(null));
        }
        controller.signal.addEventListener('abort', () => { clearTimeout(timer); resolve(result); }, { once: true });
        launch();
    });
}

async function boundedLookup(signal, request, run) {
    if (signal?.aborted) return [];
    const controller = new AbortController();
    const stop = () => controller.abort();
    signal?.addEventListener('abort', stop, { once: true });
    const deadline = setTimeout(stop, 4000);
    try {
        const scopedRequest = createAbortableDictionaryRequest(controller.signal, request);
        return await run(scopedRequest, controller);
    } finally {
        clearTimeout(deadline);
        signal?.removeEventListener('abort', stop);
    }
}

async function lookupChineseVariant(word, target, scoped, signal, stripHtml) {
    const title = await traditionalTitle(word, url => dictionaryJson(url, scoped)).catch(() => null);
    if (!title || signal.aborted) return [];
    let entries = [];
    if (toolEnabled('wiktApi')) entries = await lookupEditions(title, 'zh', target, scoped, lookupWiktApi, word).catch(() => []);
    if (!entries.length && !signal.aborted) entries = await lookupWiktionary(title, 'zh', stripHtml, scoped).catch(() => []);
    return entries.map(entry => ({ ...entry, word, lookupWord: title }));
}

export async function lookupWithCaseFallback(word, source, target, stripHtml, providers = {}, isCurrent = () => true, request = userscriptApi.xmlHttpRequest, signal) {
    const cancelled = () => signal?.aborted || !isCurrent();
    source = dictionaryLanguage(source, word);
    if (cancelled()) return [];
    let successful = false;
    for (const candidate of dictionaryCandidates(word, source)) {
        const entries = await boundedLookup(signal, request, (scoped, controller) =>
            firstEntry(dictionaryChecks(candidate, source, target, stripHtml, providers, scoped), isCurrent, controller));
        if (cancelled()) return [];
        if (entries?.length) return entries;
        if (entries) successful = true;
    }
    if (source === 'zh' && toolEnabled('wiktionary')) {
        const entries = await boundedLookup(signal, request, (scoped, controller) =>
            lookupChineseVariant(word, target, scoped, controller.signal, stripHtml));
        if (cancelled()) return [];
        if (entries.length) return entries;
    }
    if (!successful) throw new Error('Dictionary unavailable');
    return [];
}

export function createDictionaryPanel({ documentRef, container, getLanguage, getSourceLanguage = () => 'auto', getTargetLanguage = () => 'en', getWordTargetLanguage = getTargetLanguage, translateDictionary, speechApi, speakerId, isEnabled = () => true, onResultsChange = () => {}, onActivityChange = () => {}, onClear = () => {} }) {
    const area = documentRef.createElement('section');
    area.className = 'utst-dictionary';
    const title = documentRef.createElement('h3');
    title.className = 'utst-dictionary-title';
    const results = documentRef.createElement('div');
    results.className = 'utst-dictionary-results';
    results.setAttribute('aria-live', 'polite');
    area.append(title, results);
    container.appendChild(area);
    let generation = 0;
    let lastWord = '';
    let lastSource = '';
    let lastTarget = '';
    let lastOptions = null;
    let cancelTranslations = [];
    let lookupController = null;
    let clickTimer;
    function labels() {
        const code = localeKey(String(getLanguage() || 'en'));
        const [titleText, loading, missing, error, synonyms, antonyms, audio, wiki] = dictionaryMessages[code] || dictionaryMessages.en;
        return { title: titleText, loading, missing, error, synonyms, antonyms, audio, wiki };
    }
    function showDictionaryError(message) {
        const notice = documentRef.createElement('p');
        notice.className = 'utst-dictionary-hint';
        results.replaceChildren(notice);
        showNotice(notice, message, getLanguage(), { onDismiss: clear });
    }
    function refresh() {
        title.textContent = labels().title;
        if (lastWord && !activeSources().length) {
            showDictionaryError(serviceLabels(getLanguage()).noSources);
            return;
        }
        if (lastWord && lastTarget !== getTargetLanguage()) reload();
    }
    function clear() {
        clearTimeout(clickTimer);
        generation++;
        lookupController?.abort();
        lookupController = null;
        onClear();
        cancelTranslations.forEach(cancel => cancel());
        cancelTranslations = [];
        lastWord = '';
        lastOptions = null;
        const activeSpeaker = speechApi.getSpeechState()?.speakerId;
        if (activeSpeaker === speakerId || activeSpeaker === `${speakerId}-translated`) speechApi.stopSpeaking();
        results.replaceChildren();
        area.classList.add('utst-dictionary-empty');
        onActivityChange(false);
        onResultsChange(false);
    }
    function line(parent, tag, value, className = '') {
        const el = documentRef.createElement(tag); el.textContent = value; if (className) el.className = className; parent.appendChild(el); return el;
    }
    function addLink(parent, label, href) {
        const link = line(parent, 'a', label); link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
    }
    function makeSpeakerButton(label, className = '') {
        const button = documentRef.createElement('button');
        button.type = 'button'; button.className = `utst-dictionary-play ${className}`.trim();
        button.setAttribute('aria-label', label); button.title = label;
        const icon = documentRef.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.setAttribute('viewBox', '0 0 24 24'); icon.setAttribute('fill', 'none');
        icon.setAttribute('stroke', 'currentColor'); icon.setAttribute('stroke-width', '1.8');
        icon.setAttribute('stroke-linecap', 'round'); icon.setAttribute('stroke-linejoin', 'round');
        icon.setAttribute('aria-hidden', 'true');
        const path = documentRef.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12');
        icon.appendChild(path); button.appendChild(icon);
        return button;
    }
    function stripHtml(value) {
        const field = documentRef.createElement('textarea');
        field.innerHTML = String(value).replace(/<[^>]*>/g, '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return field.value.trim();
    }
    function translationFailed(id, error) {
        if (id !== generation) return true;
        if (error?.cause === 'HTTP 429' && !results.querySelector('.utst-quota-notice')) {
            const notice = documentRef.createElement('p');
            notice.className = 'utst-dictionary-hint utst-quota-notice';
            showNotice(notice, error.message, getLanguage());
            results.prepend(notice);
        }
        return Boolean(error);
    }

    function translateInto(element, text, source, target, id, onTranslated = () => {}) {
        if (!text || !translateDictionary || !target || source.toLowerCase() === target.toLowerCase()) return;
        const cancel = translateDictionary(text, source, target, (translated, _target, error) => {
            if (translationFailed(id, error) || !translated?.trim()) return;
            element.textContent = translated;
            onTranslated();
        });
        trackTranslation(cancel);
    }
    function reload() { if (lastWord) search(lastWord, lastOptions); }
    function refreshSource() { if (lastWord && !lastOptions && lastSource !== getSourceLanguage()) search(lastWord); }
    function trackTranslation(cancel) {
        if (typeof cancel === 'function') cancelTranslations.push(cancel);
    }

    function drawExample(element, text, highlight) {
        element.replaceChildren();
        for (const segment of exampleSegments(text, highlight)) {
            if (segment.bold) line(element, 'strong', segment.text);
            else element.appendChild(documentRef.createTextNode(segment.text));
        }
    }

    function needsTranslation(source, target) {
        return !!translateDictionary && source !== 'auto' && !!target && source.toLowerCase() !== target.toLowerCase();
    }

    function renderWordTranslation(header, entry, context) {
        const wordTarget = context.options?.getWordTargetLanguage?.() || getWordTargetLanguage() || context.target;
        const wordText = entry.word || context.word;
        const wordLang = entry.sourceLanguage || context.source;
        if (!needsTranslation(wordLang, wordTarget)) return;
        const subtitle = line(header, 'span', '', 'utst-dictionary-word-translation');
        trackTranslation(translateDictionary(wordText, wordLang, wordTarget, (translated, _resolved, error) => {
            if (translationFailed(context.id, error) || !translated?.trim()) return;
            const value = translated.trim();
            subtitle.appendChild(documentRef.createTextNode(value));
            const translatedPlay = makeSpeakerButton(`${context.messages.audio}: ${value}`, 'utst-dictionary-play-translated');
            translatedPlay.addEventListener('click', () => speechApi.speak(value, wordTarget, `${speakerId}-translated`));
            subtitle.appendChild(translatedPlay);
        }));
    }

    function translateExampleWord(entry, context, exampleState) {
        const wordLang = entry.sourceLanguage || context.source;
        if (!needsTranslation(wordLang, context.target)) return;
        trackTranslation(translateDictionary(entry.word || context.word, wordLang, context.target, (translated, _resolved, error) => {
            if (translationFailed(context.id, error) || !translated?.trim()) return;
            exampleState.word = translated.trim();
            exampleState.examples.forEach(({ element, text }) => drawExample(element, text, exampleState.word));
        }));
    }

    function renderExample(group, definition, entry, context, exampleState) {
        const example = line(group, 'p', '', 'utst-dictionary-example');
        for (const segment of exampleSegments(definition.example, entry.word || context.word, definition.exampleOffsets)) {
            if (segment.bold) line(example, 'strong', segment.text);
            else example.appendChild(documentRef.createTextNode(segment.text));
        }
        if (definition.exampleReference) line(group, 'cite', definition.exampleReference, 'utst-dictionary-example-reference');
        const exampleLang = entry.sourceLanguage || 'en';
        if (!translateDictionary || !context.target || exampleLang.toLowerCase() === context.target.toLowerCase()) return;
        trackTranslation(translateDictionary(definition.example, exampleLang, context.target, (translated, _resolved, error) => {
            if (translationFailed(context.id, error) || !translated?.trim()) return;
            const translatedEl = line(example, 'span', '', 'utst-dictionary-example-translation');
            exampleState.examples.push({ element: translatedEl, text: translated });
            drawExample(translatedEl, translated, exampleState.word);
            context.markTranslated();
        }));
    }

    function renderRelatedWords(group, meaning, messages) {
        for (const key of ['synonyms', 'antonyms']) {
            const values = [...(meaning[key] || []), ...(meaning.definitions || []).flatMap(item => item[key] || [])];
            const words = [...new Set(values.filter(value => typeof value === 'string' && value.trim()).map(value => value.trim()))];
            if (!words.length) continue;
            const row = line(group, 'div', '', 'utst-dictionary-related utst-' + key);
            line(row, 'strong', messages[key]);
            const list = line(row, 'ul', '');
            for (const word of words.slice(0, 8)) line(list, 'li', word);
            if (words.length > 8) {
                const more = line(row, 'details', '', 'utst-dictionary-detail');
                line(more, 'summary', '+' + (words.length - 8) + ' · ' + messages[key]);
                const rest = line(more, 'ul', '');
                for (const word of words.slice(8)) line(rest, 'li', word);
            }
        }
    }

    function renderMeanings(parent, entry, context, exampleState) {
        const meanings = (entry.meanings || []).slice(0, 4);
        const count = meanings.reduce((sum, meaning) => sum + Math.min(meaning.definitions?.length || 0, 3), 0);
        const state = { number: count > 1 ? 1 : 0, examples: [] };
        for (const meaning of meanings) renderMeaning(parent, meaning, entry, context, state);
        // Queue definitions before longer example sentences.
        if (state.examples.length && !exampleState.started) {
            exampleState.started = true;
            translateExampleWord(entry, context, exampleState);
        }
        for (const { body, definition } of state.examples) renderExample(body, definition, entry, context, exampleState);
    }

    function renderMeaning(parent, meaning, entry, context, state) {
        const group = line(parent, 'div', '', 'utst-dictionary-meaning');
        if (meaning.partOfSpeech) {
            const label = grammarLabel(meaning.partOfSpeech, context.target);
            const part = line(group, 'span', label.text, 'utst-dictionary-part');
            translateInto(part, label.text, label.source, context.target, context.id, context.markTranslated);
        }
        for (const definition of (meaning.definitions || []).slice(0, 3)) {
            const sense = line(group, 'div', '', 'utst-dictionary-sense');
            if (state.number) line(sense, 'span', String(state.number++), 'utst-sense-number');
            const body = line(sense, 'div', '', 'utst-sense-body');
            if (definition.definition) {
                const definitionEl = line(body, 'p', definition.definition, 'utst-dictionary-definition');
                translateInto(definitionEl, definition.definition, entry.definitionLanguage || 'en', context.target, context.id, context.markTranslated);
            }
            if (definition.example) state.examples.push({ body, definition });
        }
        const placement = meaning.definitions?.length === 1 ? group.querySelector('.utst-sense-body') : group;
        const relations = line(placement, 'div', '', 'utst-relation-list');
        renderRelatedWords(relations, meaning, context.messages);
    }

    function addDetail(heading, load, tag = 'p', parent = results) {
        const details = documentRef.createElement('details');
        details.className = 'utst-dictionary-detail';
        line(details, 'summary', heading);
        const body = line(details, tag, '');
        details.addEventListener('toggle', () => {
            if (details.open && !body.textContent) load(body);
        });
        parent.appendChild(details);
    }

    function editionLabel(context, code) {
        let language = code;
        try { language = new Intl.DisplayNames([getLanguage()], { type: 'language' }).of(code); }
        catch { /* The language code is also a usable label. */ }
        return context.messages.wiki + ' · ' + language;
    }

    function renderOpenDetails(entry, context) {
        if (entry.etymology) {
            addDetail(serviceLabels(getLanguage()).etymology, body => {
                if (context.id !== generation) return;
                body.textContent = entry.etymology;
                translateInto(body, entry.etymology, 'en', context.target, context.id, context.markTranslated);
            });
        }
        if (context.shownTranslations || context.target === 'en') return;
        context.shownTranslations = true;
        addDetail(editionLabel(context, context.target), async body => {
            if (context.signal.aborted || !toolEnabled('openDictionary')) return;
            body.textContent = context.messages.loading;
            try {
                if (!entry.translations) {
                    const request = createAbortableDictionaryRequest(context.signal);
                    const data = await dictionaryJson(openDictionaryEndpoint(entry.word, true), request);
                    if (context.signal.aborted) return;
                    entry.translations = openTranslations(data, context.target);
                }
                body.textContent = entry.translations.join(' · ') || context.messages.missing;
            } catch {
                if (!context.signal.aborted) body.textContent = context.messages.error;
            }
        });
    }

    function showPronunciation(element, entry) {
        const ipa = entry.phonetic || entry.phonetics?.find(item => item.text)?.text || '';
        element.textContent = entry.pinyin || ipa;
        if (entry.pinyin && ipa) element.title = ipa;
    }

    function renderEntry(entry, context) {
        const header = documentRef.createElement('div'); header.className = 'utst-dictionary-word'; results.appendChild(header);
        line(header, 'strong', entry.word || context.word);
        if (entry.word && entry.word.toLocaleLowerCase() !== context.word.toLocaleLowerCase()) header.classList.add('utst-dictionary-lemma');
        const pronunciation = line(header, 'span', '', 'utst-dictionary-phonetic');
        showPronunciation(pronunciation, entry);
        if (entry.source === 'jisho' && entry.jlpt) line(header, 'span', entry.jlpt, 'utst-dictionary-part');
        renderWordTranslation(header, entry, context);
        const exampleState = { word: '', examples: [] };
        const recording = entry.source === 'openDictionary' ? entry.audio : null;
        const play = makeSpeakerButton([context.messages.audio, recording?.accent].filter(Boolean).join(' · '));
        header.appendChild(play);
        play.addEventListener('click', () => speechApi.speak(entry.word || context.word, entry.sourceLanguage || (context.source === 'auto' ? 'en' : context.source), speakerId, recording?.url));
        const body = line(results, 'div', '', 'utst-dictionary-senses');
        renderMeanings(body, entry, context, exampleState);
        renderSupplement(body, entry.supplement, context, exampleState);
        renderAlternate(body, entry.alternate, context, exampleState);
        if (entry.source === 'openDictionary') renderOpenDetails(entry, context);
        return updated => {
            showPronunciation(pronunciation, updated);
            if (updated.definitionLanguage !== entry.definitionLanguage) {
                body.replaceChildren();
                renderMeanings(body, updated, context, exampleState);
            } else if (updated.relationEdition) {
                Array.from(body.children).forEach((group, index) => {
                    if (updated.meanings[index] === entry.meanings[index]) return;
                    const relations = group.querySelector('.utst-relation-list');
                    relations.replaceChildren();
                    renderRelatedWords(relations, updated.meanings[index], context.messages);
                });
            }
            renderSupplement(body, updated.supplement, context, exampleState);
            renderAlternate(body, updated.alternate, context, exampleState);
        };
    }

    function renderSupplement(parent, supplement, context, exampleState) {
        if (!supplement) return;
        const section = line(parent, 'div', '', 'utst-dictionary-supplement');
        line(section, 'strong', editionLabel(context, supplement.definitionLanguage), 'utst-dictionary-part');
        renderMeanings(section, supplement, context, exampleState);
    }

    function renderAlternate(parent, other, context, exampleState) {
        if (!other) return;
        addDetail(editionLabel(context, other.definitionLanguage), body => {
            if (context.id === generation) renderMeanings(body, other, context, exampleState);
        }, 'div', parent);
    }

    function sourceLink(entry, word) {
        const edition = entry.source === 'jisho' ? 'ja' : entry.source === 'wiktapi' && WIKTAPI_EDITIONS.has(entry.definitionLanguage) ? entry.definitionLanguage : 'en';
        let sourceUrl = `https://${edition}.wiktionary.org/wiki/${encodeURIComponent(entry.lookupWord || entry.word || word)}`;
        try {
            const parsed = new URL(entry.sourceUrl || entry.sourceUrls?.[0]);
            if (parsed.protocol === 'https:' && /^[a-z-]+\.wiktionary\.org$/.test(parsed.hostname) && parsed.pathname.startsWith('/wiki/')) sourceUrl = parsed.href;
        } catch { /* Use the derived Wiktionary URL. */ }
        return sourceUrl;
    }

    function licenseLink(entry) {
        let licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';
        try {
            const parsed = new URL(entry.license?.url);
            if (parsed.protocol === 'https:' && parsed.hostname === 'creativecommons.org' && /^\/licenses\/by-sa\/(?:3\.0|4\.0)\/?$/.test(parsed.pathname)) licenseUrl = parsed.href;
        } catch { /* Wiktionary content defaults to CC BY-SA 4.0. */ }
        return licenseUrl;
    }

    function renderProviderLinks(footer, entries) {
        if (entries.some(entry => entry.source === 'openDictionary')) addLink(footer, 'Open Dictionary', 'https://opendictionary.dev/');
        const credited = new Set();
        for (const { audio, source } of entries) {
            if (source !== 'openDictionary') continue;
            if (!audio?.source || credited.has(audio.source)) continue;
            credited.add(audio.source);
            addLink(footer, [audio.file || 'Wikimedia Commons', audio.author].filter(Boolean).join(' · '), audio.source);
            if (audio.licenseUrl) addLink(footer, audio.license || 'Creative Commons', audio.licenseUrl);
            else if (audio.license) line(footer, 'span', audio.license);
        }
        if (entries.some(entry => entry.source === 'wiktapi' || entry.wiktPronunciation || entry.supplement?.source === 'wiktapi')) addLink(footer, 'WiktAPI', 'https://wiktapi.dev/');
        if (entries.some(entry => entry.source === 'freedictionaryapi')) addLink(footer, 'freedictionaryapi.com', 'https://freedictionaryapi.com/');
        if (entries.some(entry => !entry.source)) addLink(footer, 'dictionaryapi.dev', 'https://dictionaryapi.dev/');
    }

    function renderJishoCredits(footer, entries, word) {
        addLink(footer, 'Jisho', 'https://jisho.org/search/' + encodeURIComponent(word));
        const dictionaries = new Set(entries.flatMap(entry => entry.dictionaries || []));
        if (dictionaries.has('jmdict')) addLink(footer, 'JMdict', 'https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project');
        if (dictionaries.has('jmnedict')) addLink(footer, 'JMnedict', 'https://www.edrdg.org/enamdict/enamdict_doc.html');
        if (dictionaries.size) addLink(footer, '© EDRDG · CC BY-SA 4.0', 'https://www.edrdg.org/edrdg/licence.html');
    }

    function renderCitations(footer, entries, context, language) {
        const citedSources = new Set();
        const citedLicenses = new Set();
        if (language !== 'en' || !entries.length) {
            const nativeUrl = 'https://' + language + '.wiktionary.org/wiki/' + encodeURIComponent(context.word);
            citedSources.add(nativeUrl);
            addLink(footer, context.messages.wiki + ' (' + language + '): ' + context.word, nativeUrl);
        }
        for (const entry of entries.flatMap(item => [item, item.alternate, item.supplement].filter(Boolean))) {
            if (entry.source === 'jisho' && !entry.relationEdition) continue;
            const sourceUrl = sourceLink(entry, context.word);
            if (!citedSources.has(sourceUrl)) {
                citedSources.add(sourceUrl);
                const label = entry.source === 'wiktapi' ? context.messages.wiki + ' (' + entry.definitionLanguage + ')' : context.messages.wiki;
                addLink(footer, `${label}: ${entry.lookupWord || entry.word || context.word}`, sourceUrl);
            }
            if (entry.relationEdition) {
                const url = 'https://' + entry.relationEdition + '.wiktionary.org/wiki/' + encodeURIComponent(entry.word);
                if (!citedSources.has(url)) addLink(footer, context.messages.wiki + ' (' + entry.relationEdition + ')', url);
                citedSources.add(url);
            }
            const licenseUrl = licenseLink(entry);
            if (!citedLicenses.has(licenseUrl)) {
                citedLicenses.add(licenseUrl);
                addLink(footer, licenseUrl.includes('/3.0') ? 'CC BY-SA 3.0' : 'CC BY-SA 4.0', licenseUrl);
            }
        }
    }

    function renderFooter(entries, context) {
        const footer = documentRef.createElement('div'); footer.className = 'utst-dictionary-footer'; results.appendChild(footer);
        renderProviderLinks(footer, entries);
        const language = wiktionaryEdition(dictionaryLanguage(entries[0]?.sourceLanguage || context.source, context.word));
        const jisho = entries.filter(entry => entry.source === 'jisho');
        if (jisho.length) renderJishoCredits(footer, jisho, context.word);
        renderCitations(footer, entries, context, language);
        if (entries.length) {
            const locale = localeKey(context.target);
            context.translationNotice = line(footer, 'span', (dictionaryExtraControls[locale] || dictionaryExtraControls.en)[5]);
            context.translationNotice.hidden = !context.translatedContent;
        }
        return footer;
    }

    function renderEntries(entries, context) {
        results.replaceChildren();
        if (!entries.length) showDictionaryError(context.messages.missing);
        if (context.quotaError) translationFailed(context.id, context.quotaError);
        const updates = entries.slice(0, 3).map(entry => renderEntry(entry, context));
        const footer = renderFooter(entries, context);
        onResultsChange(entries.some(entry => (entry.meanings || []).some(meaning => (meaning.definitions || []).some(item => item.definition))));
        return enriched => {
            updates.forEach((update, index) => {
                if (enriched[index] !== entries[index]) update(enriched[index]);
            });
            footer.remove();
            renderFooter(enriched, context);
            onResultsChange(true);
        };
    }

    function searchLanguage(options, method, fallback, defaultLanguage) {
        return options?.[method]?.() || fallback() || defaultLanguage;
    }

    function createSearchContext(word, options) {
        if (!isEnabled() || !dictionaryEnabled()) { clear(); return; }
        const source = searchLanguage(options, 'getSourceLanguage', getSourceLanguage, 'auto');
        word = normalizeDictionaryWord(word, source);
        if (!isDictionaryWord(word)) return;
        clear();
        lastWord = word;
        area.classList.remove('utst-dictionary-empty');
        onActivityChange(true);
        if (!activeSources().length) {
            showDictionaryError(serviceLabels(getLanguage()).noSources);
            return;
        }
        lastOptions = options;
        const target = searchLanguage(options, 'getTargetLanguage', getTargetLanguage, 'en');
        lastSource = source;
        lastTarget = target;
        const context = { word, source, target, options, messages: labels(), id: generation, translatedContent: false, translationNotice: null };
        context.markTranslated = () => {
            context.translatedContent = true;
            if (context.translationNotice) context.translationNotice.hidden = false;
        };
        results.textContent = context.messages.loading;
        return context;
    }

    function detectSourceLanguage(context) {
        if (context.source !== 'auto' || !translateDictionary) return Promise.resolve(context.source);
        return new Promise(resolve => {
            const stop = () => { finish('auto'); cancel?.(); };
            const timer = setTimeout(stop, 2000);
            function finish(value) {
                clearTimeout(timer);
                context.signal.removeEventListener('abort', stop);
                resolve(value);
            }
            context.signal.addEventListener('abort', stop, { once: true });
            const cancel = translateDictionary(context.word, 'auto', context.target, (_text, _target, error, detected) => {
                if (error?.cause === 'HTTP 429') context.quotaError = error;
                finish(!error && /^[a-z]{2,3}(?:-[a-zA-Z]{2,4})?$/.test(detected || '') ? detected : 'auto');
            });
        });
    }

    function search(word, options = null, delay = 0) {
        const context = createSearchContext(word, options);
        if (!context) return;
        lookupController = new AbortController();
        context.signal = lookupController.signal;
        context.cacheRevision = cacheRevision;
        const cached = dictionaryCache.get(context.word, context.source, context.target);
        if (cached) {
            context.source = cached[0].sourceLanguage || context.source;
            renderEntries(cached, context);
            return;
        }
        if (delay) clickTimer = setTimeout(() => runSearch(context), delay);
        else return runSearch(context);
    }

    async function enrichEntries(entries, context) {
        const controller = new AbortController();
        const stop = () => controller.abort();
        context.signal.addEventListener('abort', stop, { once: true });
        let deadline = setTimeout(stop, 2500);
        try {
            const request = createAbortableDictionaryRequest(controller.signal);
            const resolved = await lookupLemmaEntries(entries, context.source, context.target, request, stripHtml);
            if (context.signal.aborted || context.id !== generation) return [];
            const initial = resolved.map(entry => entry.sourceLanguage ? entry : { ...entry, sourceLanguage: context.source });
            const update = renderEntries(initial, context);
            clearTimeout(deadline);
            if (controller.signal.aborted) { context.incomplete = true; return initial; }
            deadline = setTimeout(stop, 4000);
            const complete = await enrichDictionaryEntries(initial, context.target, request, () => { context.incomplete = true; }, stripHtml);
            if (controller.signal.aborted) context.incomplete = true;
            if (!context.signal.aborted && context.id === generation && complete.some((entry, i) => entry !== initial[i])) update(complete);
            return complete;
        } finally {
            clearTimeout(deadline);
            context.signal.removeEventListener('abort', stop);
        }
    }

    async function runSearch(context) {
        try {
            const source = await detectSourceLanguage(context);
            if (context.signal.aborted || context.id !== generation) return;
            context.source = source;
            const entries = await lookupWithCaseFallback(context.word, source, context.target, stripHtml, {}, () => context.id === generation, userscriptApi.xmlHttpRequest, context.signal);
            if (context.signal.aborted || context.id !== generation) return;
            const completeEntries = await enrichEntries(entries, context);
            if (context.signal.aborted || context.id !== generation) return;
            if (!context.incomplete && context.cacheRevision === cacheRevision) dictionaryCache.set(context.word, lastSource, context.target, completeEntries);

        } catch { if (!context.signal.aborted && context.id === generation) showDictionaryError(context.messages.error); }
    }
    onPreferenceChange(key => {
        if (['global', 'trigger'].includes(key) || Object.hasOwn(tools, key)) clear();
    });
    documentRef.addEventListener('utst-dictionary-language-change', reload);
    documentRef.addEventListener('utst-dictionary-visibility-change', () => {
        area.hidden = !isEnabled();
        if (area.hidden) clear();
    });
    refresh();
    area.hidden = !isEnabled();
    area.classList.add('utst-dictionary-empty');
    const searchOnClick = (word, options) => search(word, options, 150);
    return { clear, refresh, search, searchOnClick, reload, refreshSource };
}
