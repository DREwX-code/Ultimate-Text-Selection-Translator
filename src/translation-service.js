import { MY_MEMORY_LIMIT, MY_MEMORY_COOLDOWN, myMemoryChunks, myMemoryUrl, parseMyMemory } from './mymemory.js';
import { normalizeBrowserLanguage } from './utils.js';
import { userscriptApi } from './userscript-api.js';
import { buildUrlSafeTranslationChunks } from './text-segmentation.js';

const TRANSLATION_LIMITS = Object.freeze({ maxText: 50000, concurrency: 3, timeout: 12000, cacheEntries: 80, cacheTTL: 300000 });
const abortError = () => Object.assign(new Error('Cancelled'), { name: 'AbortError' });

function parseTranslationResponse(response, source) {
    if (response.status < 200 || response.status >= 300) throw new Error(`HTTP ${response.status}`);
    const data = JSON.parse(response.responseText);
    const parts = Array.isArray(data) ? data[0] : data.sentences?.map(part => [part.trans]);
    if (!Array.isArray(parts) || !parts.length || parts.some(part => !Array.isArray(part) || typeof part[0] !== 'string')) {
        throw new Error('Invalid translation response');
    }
    const text = parts.map(part => part[0]).join('');
    if (!text.trim()) throw new Error('Empty translation');
    const detected = source === 'auto' ? (Array.isArray(data) ? data[2] : data.src) : source;
    return { text, detected: typeof detected === 'string' && detected ? normalizeBrowserLanguage(detected) : null };
}

export function createTranslationService({ request = userscriptApi.xmlHttpRequest, getErrorMessages, isSupportedDetectedLanguage, onDetectedLanguage, limits = TRANSLATION_LIMITS, getTTL = () => limits.cacheTTL,
    getQuotaUntil = () => 0, saveQuotaUntil = () => {},
    cooldown = new Map(), getEngine = () => 'google', blockedMessage = () => '' }) {
    const cache = new Map();
    const pending = new Map();
    let revision = 0;
    function clearCache(cancel = false) {
        revision++;
        cache.clear();
        if (cancel) {
            for (const entry of [...pending.values()]) entry.controller.abort();
            pending.clear();
        }
    }
    let active = 0;
    function limited() {
        const engine = getEngine();
        return cooldown.get(engine) > Date.now() || (engine === 'mymemory' && getQuotaUntil() > Date.now());
    }
    function pause(engine) {
        const until = Date.now() + (engine === 'mymemory' ? MY_MEMORY_COOLDOWN : 60000);
        cooldown.set(engine, until);
        if (engine === 'mymemory') saveQuotaUntil(until);
    }
    const queue = [];
    function pump() {
        while (active < (getEngine() === 'mymemory' ? 1 : limits.concurrency) && queue.length) {
            const task = queue.shift();
            if (task.signal.aborted) { task.reject(abortError()); continue; }
            active++;
            task.run().then(task.resolve, task.reject).finally(() => { active--; pump(); });
        }
    }
    function attempt(text, source, target, signal, fallback) {
        return new Promise((resolve, reject) => {
            let handle, done = false;
            const finish = (error, value) => {
                if (done) return;
                done = true;
                clearTimeout(timer);
                signal.removeEventListener('abort', cancel);
                if (error) reject(error);
                else resolve(value);
            };
            const cancel = () => { finish(abortError()); handle?.abort?.(); };
            const timer = setTimeout(() => { finish(new Error('Timeout')); handle?.abort?.(); }, limits.timeout);
            signal.addEventListener('abort', cancel, { once: true });
            if (signal.aborted) { cancel(); return; }
            const engine = getEngine();
            const myMemory = engine === 'mymemory';
            const parse = myMemory ? parseMyMemory : parseTranslationResponse;
            const params = new URLSearchParams({ client: 'gtx', sl: source, tl: target, dt: 't', q: text });
            if (fallback) params.set('dj', '1');
            try {
                handle = request({ method: 'GET', anonymous: true, timeout: limits.timeout,
                    url: myMemory ? myMemoryUrl(text, source, target) : `https://translate.googleapis.com/translate_a/single?${params}`,
                    onload(response) {
                        if (done) return;
                        try { finish(null, parse(response, source)); }
                        catch (error) {
                            if (error.message === 'HTTP 429') pause(engine);
                            finish(error);
                        }
                    },
                    onerror: () => finish(new Error('Network error')),
                    ontimeout: () => finish(new Error('Timeout')), onabort: () => finish(abortError()) });
            } catch (error) { finish(error); }
        });
    }
    function chunk(text, source, target, signal) {
        if (!text.trim() || source === target) return Promise.resolve({ text, detected: source === 'auto' ? null : source });
        const leading = text.match(/^\s*/u)[0], trailing = text.match(/\s*$/u)[0];
        const body = text.slice(leading.length, text.length - trailing.length);
        const version = revision;
        const key = JSON.stringify([version, getEngine(), source, target, body]);
        const cached = cache.get(key);
        let entry = pending.get(key);
        if (cached && Date.now() - cached.time < getTTL()) {
            cache.delete(key); cache.set(key, cached);
            return Promise.resolve({ ...cached.value, text: leading + cached.value.text + trailing });
        }
        if (!entry) {
            const controller = new AbortController();
            entry = { controller, users: 0 };
            entry.promise = new Promise((resolve, reject) => {
                queue.push({ signal: controller.signal, resolve, reject, run: async () => {
                    if (blockedMessage()) throw abortError();
                    if (limited()) throw new Error('HTTP 429');
                    try { return await attempt(body, source, target, controller.signal, false); }
                    catch (error) {
                        if (controller.signal.aborted || blockedMessage() || getEngine() === 'mymemory' || error.message === 'HTTP 429' || error.message === 'HTTP 403') throw error;
                        return attempt(body, source, target, controller.signal, true);
                    }
                } });
                pump();
            }).then(value => {
                if (version === revision && getTTL() && !controller.signal.aborted) cache.set(key, { value, time: Date.now() });
                while (cache.size > limits.cacheEntries) cache.delete(cache.keys().next().value);
                return value;
            }).finally(() => { if (pending.get(key) === entry) pending.delete(key); });
            pending.set(key, entry);
        }
        entry.users++;
        return new Promise((resolve, reject) => {
            let settled = false;
            const finish = (error, value) => {
                if (settled) return;
                settled = true;
                signal.removeEventListener('abort', cancel);
                entry.users--;
                if (!entry.users && error?.name === 'AbortError') {
                    pending.delete(key); entry.controller.abort(); pump();
                }
                if (error) reject(error);
                else resolve({ ...value, text: leading + value.text + trailing });
            };
            const cancel = () => finish(abortError());
            signal.addEventListener('abort', cancel, { once: true });
            entry.promise.then(value => finish(null, value), error => finish(error));
            if (signal.aborted) cancel();
        });
    }
    function validateTranslation(text, target) {
        if (!text?.trim()) throw new Error(getErrorMessages().noText);
        if (getEngine() === 'mymemory' && Array.from(text).length > MY_MEMORY_LIMIT) throw new Error('tooLong');
        if (text.length > limits.maxText) throw new Error('textLimit');
        if (!/^[a-z]{2,3}(?:-[a-zA-Z]{2,4})?$/.test(target || '')) throw new Error(getErrorMessages().translation);
    }

    function translationError(error) {
        const messages = getErrorMessages();
        const cause = error?.message || 'Network error';
        const key = cause === 'HTTP 429' ? 'quota' : cause;
        const detail = getEngine() === 'mymemory' && messages.myMemory?.[key];
        let message = messages.connection;
        if (detail) message = detail;
        else if (key === 'quota') message = messages.rateLimit;
        else if (cause === 'textLimit') message = `${messages.translation} (> ${limits.maxText.toLocaleString()})`;
        else if (cause === messages.translation || cause === messages.noText) message = cause;
        return { message: blockedMessage() || message, cause };
    }

    function translateText(text, source = 'auto', target, callback) {
        const controller = new AbortController();
        source ||= 'auto';
        const blocked = blockedMessage();
        if (blocked) {
            callback('', target, { message: blocked });
            return () => {};
        }
        (async () => {
            try {
                validateTranslation(text, target);
                const translate = part => chunk(part, source, target, controller.signal);
                const results = [];
                if (getEngine() === 'mymemory') {
                    // Stop on the first failure without queueing the remaining segments.
                    for (const part of myMemoryChunks(text)) results.push(await translate(part));
                } else {
                    results.push(...await Promise.all(buildUrlSafeTranslationChunks(text).map(translate)));
                }
                if (controller.signal.aborted) return;
                const detected = results.find(result => result.detected && isSupportedDetectedLanguage(result.detected))?.detected || null;
                onDetectedLanguage(detected);
                callback(results.map(result => result.text).join(''), target, null, detected);
            } catch (error) {
                if (controller.signal.aborted) return;
                controller.abort();
                callback('', target, translationError(error));
            }
        })();
        return () => controller.abort();
    }
    return { translateText, clearCache };
}
