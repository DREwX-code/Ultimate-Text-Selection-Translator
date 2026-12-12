import { userscriptApi } from './userscript-api.js';
import { dictionaryMessages, dictionaryExtraControls } from './locales/dictionary-locales.js';

export function isDictionaryWord(text) {
    return typeof text === 'string' && text.length <= 80 && /^[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*$/u.test(text);
}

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
    const key = data[base] ? base : (!base || base === 'auto' ? (data.en ? 'en' : Object.keys(data).length === 1 ? Object.keys(data)[0] : '') : '');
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

export function lookupWiktionary(word, language, stripHtml, request = userscriptApi.xmlHttpRequest) {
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

const WIKTAPI_EDITIONS = new Set(['cs', 'de', 'el', 'en', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'ku', 'ms', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi', 'zh']);

export function parseWiktApi(data, word, source, edition) {
    if (!Array.isArray(data?.definitions)) throw new Error('Invalid dictionary response');
    const meanings = data.definitions.slice(0, 4).map(entry => ({
        partOfSpeech: entry.pos || '',
        definitions: (entry.senses || []).slice(0, 3).map(sense => ({
            definition: (sense.glosses || []).filter(value => typeof value === 'string').join('; '),
            example: sense.examples?.[0]?.text || '',
            exampleOffsets: sense.examples?.[0]?.bold_text_offsets || [],
            exampleReference: typeof sense.examples?.[0]?.ref === 'string' ? sense.examples[0].ref : '',
            isInflection: Array.isArray(sense.tags) && sense.tags.includes('form-of')
        })).filter(item => item.definition)
    })).filter(meaning => meaning.definitions.length);
    return meanings.length ? [{ word, sourceLanguage: source, definitionLanguage: edition, source: 'wiktapi', meanings }] : [];
}

function wiktApiRequest(url, request) {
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

export async function lookupWiktApi(word, source, edition, request = userscriptApi.xmlHttpRequest) {
    const lang = String(source || '').split('-')[0].toLowerCase();
    const dictEdition = String(edition || '').split('-')[0].toLowerCase();
    if (!isDictionaryWord(word) || !/^[a-z]{2,3}$/.test(lang) || !WIKTAPI_EDITIONS.has(dictEdition)) return [];
    const base = `https://api.wiktapi.dev/v1/${dictEdition}/word/${encodeURIComponent(word)}`;
    const data = await wiktApiRequest(`${base}/definitions?lang=${encodeURIComponent(lang)}`, request);
    if (!data) return [];
    const entries = parseWiktApi(data, word, lang, dictEdition);
    if (entries.some(entry => entry.meanings.some(meaning => meaning.definitions.some(item => item.isInflection)))) {
        try {
            const full = await wiktApiRequest(`${base}?lang=${encodeURIComponent(lang)}`, request);
            const lemmas = (full?.entries || []).flatMap(entry => entry.senses || []).filter(sense =>
                sense.tags?.includes('form-of') && (sense.glosses || []).some(gloss => /^(?:plural|singular|inflection|inflected|form|pluriel|féminin|masculin|forme)\b/i.test(gloss))
            ).flatMap(sense => (sense.form_of || []).map(item => item.word)).filter(lemma => isDictionaryWord(lemma) && lemma.toLocaleLowerCase() !== word.toLocaleLowerCase());
            if (lemmas.length) entries[0].meanings[0].definitions[0].lemma = lemmas[0];
        } catch { /* The original definition remains usable. */ }
    }
    return entries;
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

export function normalizeDictionaryWord(word, language = 'auto') {
    const code = String(language || 'auto').toLowerCase().split('-')[0];
    if (!['fr', 'it', 'ca', 'auto'].includes(code)) return word;
    const prefixes = code === 'it' ? /^(?:l|d|all|dall|dell|nell|sull|un)['’]/iu
        : code === 'ca' ? /^(?:l|d|s|n|m|t)['’]/iu
            : /^(?:l|d|j|m|n|s|t|c|qu|lorsqu|puisqu|jusqu|quoiqu)['’]/iu;
    return String(word).replace(prefixes, '');
}

export async function lookupFreeDictionary(word, source, request = userscriptApi.xmlHttpRequest) {
    const lang = String(source || '').split('-')[0].toLowerCase();
    if (!isDictionaryWord(word) || !/^[a-z]{2,3}$/.test(lang)) return [];
    const data = await wiktApiRequest(`https://freedictionaryapi.com/api/v1/entries/${encodeURIComponent(lang)}/${encodeURIComponent(word)}`, request);
    if (!data) return [];
    if (!Array.isArray(data.entries)) throw new Error('Invalid dictionary response');
    return data.entries.slice(0, 3).map(entry => ({
        word, sourceLanguage: lang, definitionLanguage: 'en', source: 'freedictionaryapi', sourceUrl: data.source?.url, license: data.source?.license,
        phonetic: entry.pronunciations?.find(item => item.type === 'ipa')?.text,
        meanings: [{ partOfSpeech: entry.partOfSpeech || '', synonyms: entry.synonyms || [], antonyms: entry.antonyms || [],
            definitions: (entry.senses || []).slice(0, 3).map(sense => ({ definition: sense.definition || '', example: sense.examples?.[0] || '', synonyms: sense.synonyms || [], antonyms: sense.antonyms || [] })).filter(item => item.definition) }]
    })).filter(entry => entry.meanings[0].definitions.length);
}

export function wordAtOffset(text, offset, language = 'auto') {
    if (typeof text !== 'string' || !Number.isInteger(offset) || offset < 0 || offset > text.length) return '';
    for (const match of text.matchAll(/[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*/gu)) {
        if (offset >= match.index && offset < match.index + match[0].length) return normalizeDictionaryWord(match[0], language);
        if (offset === text.length && offset === match.index + match[0].length) return normalizeDictionaryWord(match[0], language);
    }
    return '';
}

export async function lookupWithCaseFallback(word, source, target, stripHtml, providers = {}, isCurrent = () => true) {
    let lower;
    try { lower = word.toLocaleLowerCase(source && source !== 'auto' ? source : undefined); }
    catch { lower = word.toLowerCase(); }
    const candidates = lower === word ? [word] : [word, lower];
    const wiki = providers.wiktionary || lookupWiktionary;
    const rich = providers.wiktApi || lookupWiktApi;
    const english = providers.dictionary || lookupDictionary;
    const fallback = providers.freeDictionary || lookupFreeDictionary;
    let successful = false;
    for (const candidate of candidates) {
        const checks = [];
        if (source !== 'auto' && source.split('-')[0].toLowerCase() !== 'en') checks.push(() => rich(candidate, source, target));
        if (source.split('-')[0].toLowerCase() === 'en') checks.push(() => english(candidate));
        if (source !== 'auto') checks.push(() => fallback(candidate, source));
        checks.push(() => wiki(candidate, source, stripHtml));
        for (const check of checks) {
            if (!isCurrent()) return [];
            try {
                const entries = await check();
                successful = true;
                if (!isCurrent()) return [];
                if (entries.length) return entries;
            } catch { /* Continue with another service. */ }
        }
    }
    if (!successful) throw new Error('Dictionary unavailable');
    return [];
}

export function createDictionaryPanel({ documentRef, container, getLanguage, getSourceLanguage = () => 'auto', getTargetLanguage = () => 'en', getWordTargetLanguage = getTargetLanguage, translateDictionary, speechApi, speakerId, isEnabled = () => true, onResultsChange = () => {} }) {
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
    function labels() {
        const code = String(getLanguage() || 'en').toLowerCase().split('-')[0];
        const [titleText, loading, missing, error, synonyms, antonyms, audio, wiki] = dictionaryMessages[code] || dictionaryMessages.en;
        return { title: titleText, loading, missing, error, synonyms, antonyms, audio, wiki };
    }
    function refresh() {
        title.textContent = labels().title;
        if (lastWord && lastTarget !== getTargetLanguage()) reload();
    }
    function clear() {
        generation++;
        cancelTranslations.forEach(cancel => cancel());
        cancelTranslations = [];
        lastWord = '';
        lastOptions = null;
        const activeSpeaker = speechApi.getSpeechState()?.speakerId;
        if (activeSpeaker === speakerId || activeSpeaker === `${speakerId}-translated`) speechApi.stopSpeaking();
        results.replaceChildren();
        area.classList.add('utst-dictionary-empty');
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
    function translateInto(element, text, source, target, keepOriginal, id, onTranslated = () => {}) {
        if (!text || !translateDictionary || !target || source.toLowerCase() === target.toLowerCase()) return;
        const cancel = translateDictionary(text, source, target, (translated, _target, error) => {
            if (id !== generation || error || !translated?.trim()) return;
            if (keepOriginal) line(element, 'span', translated, 'utst-dictionary-example-translation');
            else element.textContent = translated;
            onTranslated();
        });
        if (typeof cancel === 'function') cancelTranslations.push(cancel);
    }
    function reload() { if (lastWord) search(lastWord, lastOptions); }
    function refreshSource() { if (lastWord && !lastOptions && lastSource !== getSourceLanguage()) search(lastWord); }
    async function search(word, options = null) {
        if (!isEnabled()) { clear(); return; }
        const source = options?.getSourceLanguage?.() || getSourceLanguage() || 'auto';
        word = normalizeDictionaryWord(word, source);
        if (!isDictionaryWord(word)) return;
        clear();
        lastWord = word;
        lastOptions = options;
        const target = options?.getTargetLanguage?.() || getTargetLanguage() || 'en';
        lastSource = source;
        lastTarget = target;
        const messages = labels();
        area.classList.remove('utst-dictionary-empty');
        const id = generation;
        let translatedContent = false;
        let translationNotice;
        const markTranslated = () => {
            translatedContent = true;
            if (translationNotice) translationNotice.hidden = false;
        };
        results.textContent = messages.loading;
        try {
            let entries = await lookupWithCaseFallback(word, source, target, stripHtml, {}, () => id === generation);
            if (id !== generation) return;
            const lemmas = [...new Set(entries.flatMap(entry => (entry.meanings || []).flatMap(meaning => (meaning.definitions || []).map(item => item.lemma).filter(Boolean))))].slice(0, 2);
            if (lemmas.length) {
                const baseEntries = await Promise.all(lemmas.map(async lemma => {
                    const language = entries[0].sourceLanguage || source;
                    if (entries[0].source === 'wiktapi') {
                        try { const rich = await lookupWiktApi(lemma, language, target); if (rich.length) return rich; } catch { /* Fall back to Wiktionary. */ }
                    }
                    return lookupWiktionary(lemma, language, stripHtml).catch(() => []);
                }));
                if (id !== generation) return;
                entries = [...entries, ...baseEntries.flat().filter(entry => entry.meanings?.some(meaning => meaning.definitions?.some(item => item.definition && !item.lemma)))];
            }
            results.replaceChildren();
            if (!entries.length) line(results, 'p', messages.missing, 'utst-dictionary-hint');
            for (const entry of entries.slice(0, 3)) {
                const header = documentRef.createElement('div'); header.className = 'utst-dictionary-word'; results.appendChild(header);
                line(header, 'strong', entry.word || word);
                if (entry.word && entry.word.toLocaleLowerCase() !== word.toLocaleLowerCase()) header.classList.add('utst-dictionary-lemma');
                const phonetic = entry.phonetic || entry.phonetics?.find(p => p.text)?.text;
                if (phonetic) line(header, 'span', phonetic, 'utst-dictionary-phonetic');
                const wordTarget = options?.getWordTargetLanguage?.() || getWordTargetLanguage() || target;
                const wordText = entry.word || word;
                const wordLang = entry.sourceLanguage || source;
                if (translateDictionary && wordLang !== 'auto' && wordTarget && wordLang.toLowerCase() !== wordTarget.toLowerCase()) {
                    const subtitle = line(header, 'span', '', 'utst-dictionary-word-translation');
                    const cancel = translateDictionary(wordText, wordLang, wordTarget, (translated, _resolved, error) => {
                        if (id !== generation || error || !translated?.trim()) return;
                        const value = translated.trim();
                        subtitle.appendChild(documentRef.createTextNode(value));
                        const translatedPlay = makeSpeakerButton(`${messages.audio}: ${value}`, 'utst-dictionary-play-translated');
                        translatedPlay.addEventListener('click', () => speechApi.speak(value, wordTarget, `${speakerId}-translated`));
                        subtitle.appendChild(translatedPlay);
                    });
                    if (typeof cancel === 'function') cancelTranslations.push(cancel);
                }
                let translatedExampleWord = '';
                const translatedExamples = [];
                const drawExample = (element, text, highlight) => {
                    element.replaceChildren();
                    for (const segment of exampleSegments(text, highlight)) {
                        if (segment.bold) line(element, 'strong', segment.text);
                        else element.appendChild(documentRef.createTextNode(segment.text));
                    }
                };
                if (translateDictionary && wordLang !== 'auto' && target && wordLang.toLowerCase() !== target.toLowerCase()) {
                    const cancel = translateDictionary(wordText, wordLang, target, (translated, _resolved, error) => {
                        if (id !== generation || error || !translated?.trim()) return;
                        translatedExampleWord = translated.trim();
                        translatedExamples.forEach(({ element, text }) => drawExample(element, text, translatedExampleWord));
                    });
                    if (typeof cancel === 'function') cancelTranslations.push(cancel);
                }
                const play = makeSpeakerButton(messages.audio);
                header.appendChild(play);
                play.addEventListener('click', () => speechApi.speak(entry.word || word, entry.sourceLanguage || (source === 'auto' ? 'en' : source), speakerId));
                for (const meaning of (entry.meanings || []).slice(0, 4)) {
                    const group = documentRef.createElement('div'); group.className = 'utst-dictionary-meaning'; results.appendChild(group);
                    if (meaning.partOfSpeech) {
                        const part = line(group, 'span', meaning.partOfSpeech, 'utst-dictionary-part');
                        translateInto(part, meaning.partOfSpeech, 'en', target, false, id, markTranslated);
                    }
                    for (const definition of (meaning.definitions || []).slice(0, 3)) {
                        if (definition.definition) {
                            const definitionEl = line(group, 'p', definition.definition, 'utst-dictionary-definition');
                            translateInto(definitionEl, definition.definition, entry.definitionLanguage || 'en', target, false, id, markTranslated);
                        }
                        if (definition.example) {
                            const example = line(group, 'p', '', 'utst-dictionary-example');
                            for (const segment of exampleSegments(definition.example, entry.word || word, definition.exampleOffsets)) {
                                if (segment.bold) line(example, 'strong', segment.text);
                                else example.appendChild(documentRef.createTextNode(segment.text));
                            }
                            if (definition.exampleReference) line(group, 'cite', definition.exampleReference, 'utst-dictionary-example-reference');
                            const exampleLang = entry.sourceLanguage || 'en';
                            if (translateDictionary && target && exampleLang.toLowerCase() !== target.toLowerCase()) {
                                const cancel = translateDictionary(definition.example, exampleLang, target, (translated, _resolved, error) => {
                                    if (id !== generation || error || !translated?.trim()) return;
                                    const translatedEl = line(example, 'span', '', 'utst-dictionary-example-translation');
                                    translatedExamples.push({ element: translatedEl, text: translated });
                                    drawExample(translatedEl, translated, translatedExampleWord);
                                    markTranslated();
                                });
                                if (typeof cancel === 'function') cancelTranslations.push(cancel);
                            }
                        }
                    }
                    for (const [key, label] of [['synonyms', messages.synonyms], ['antonyms', messages.antonyms]]) {
                        const words = [...new Set([...(meaning[key] || []), ...(meaning.definitions || []).flatMap(item => item[key] || [])])].slice(0, 8);
                        if (words.length) line(group, 'p', `${label}: ${words.join(', ')}`, 'utst-dictionary-related');
                    }
                }
            }
            const footer = documentRef.createElement('div'); footer.className = 'utst-dictionary-footer'; results.appendChild(footer);
            if (entries.some(entry => entry.source === 'wiktapi')) addLink(footer, 'WiktAPI', 'https://wiktapi.dev/');
            if (entries.some(entry => entry.source === 'freedictionaryapi')) addLink(footer, 'FreeDictionaryAPI.com', 'https://freedictionaryapi.com/');
            if (entries.some(entry => !entry.source)) addLink(footer, 'Free Dictionary API', 'https://dictionaryapi.dev/');
            const citedSources = new Set();
            const citedLicenses = new Set();
            for (const entry of entries) {
                const edition = entry.source === 'wiktapi' && WIKTAPI_EDITIONS.has(entry.definitionLanguage) ? entry.definitionLanguage : 'en';
                let sourceUrl = `https://${edition}.wiktionary.org/wiki/${encodeURIComponent(entry.word || word)}`;
                const proposed = entry.sourceUrl || entry.sourceUrls?.[0];
                try {
                    const parsed = new URL(proposed);
                    if (parsed.protocol === 'https:' && /^[a-z-]+\.wiktionary\.org$/.test(parsed.hostname) && parsed.pathname.startsWith('/wiki/')) sourceUrl = parsed.href;
                } catch { /* Use the derived Wiktionary URL. */ }
                if (!citedSources.has(sourceUrl)) {
                    citedSources.add(sourceUrl);
                    addLink(footer, `${messages.wiki}: ${entry.word || word}`, sourceUrl);
                }
                let licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';
                try {
                    const parsed = new URL(entry.license?.url);
                    if (parsed.protocol === 'https:' && parsed.hostname === 'creativecommons.org' && /^\/licenses\/by-sa\/(?:3\.0|4\.0)\/?$/.test(parsed.pathname)) licenseUrl = parsed.href;
                } catch { /* Wiktionary content defaults to CC BY-SA 4.0. */ }
                if (!citedLicenses.has(licenseUrl)) {
                    citedLicenses.add(licenseUrl);
                    addLink(footer, licenseUrl.includes('/3.0') ? 'CC BY-SA 3.0' : 'CC BY-SA 4.0', licenseUrl);
                }
            }
            if (!entries.length) addLink(footer, messages.wiki, `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}`);
            if (entries.length) {
                const locale = target.toLowerCase().split('-')[0];
                translationNotice = line(footer, 'span', (dictionaryExtraControls[locale] || dictionaryExtraControls.en)[5]);
                translationNotice.hidden = !translatedContent;
            }
            onResultsChange(entries.some(entry => (entry.meanings || []).some(meaning => (meaning.definitions || []).some(item => item.definition))));
        } catch { if (id === generation) results.textContent = messages.error; }
    }
    documentRef.addEventListener('utst-dictionary-visibility-change', () => {
        area.hidden = !isEnabled();
        if (area.hidden) clear();
    });
    refresh();
    area.hidden = !isEnabled();
    area.classList.add('utst-dictionary-empty');
    return { clear, refresh, search, reload, refreshSource };
}
