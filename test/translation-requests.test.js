import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildUrlSafeTranslationChunks } from '../src/text-segmentation.js';
import { translationLibrary } from '../src/locales/translation.js';
import { myMemoryChunks } from '../src/mymemory.js';
import { createTranslationService } from '../src/translation-service.js';

const texts = [
    '漢字かなカナ한국어'.repeat(250),
    'العربية مرحبا بالعالم '.repeat(180),
    'हिन्दी भाषा का परीक्षण '.repeat(180),
    'emoji 🧪 & punctuation !~*() '.repeat(150),
    'first line\r\nदूसरी पंक्ति\n最後の行'
];

test('translation chunks preserve text and bound form-encoded GET parameters', () => {
    for (const text of texts) {
        const chunks = buildUrlSafeTranslationChunks(text);
        assert.equal(chunks.join(''), text);
        for (const chunk of chunks) {
            assert.ok(new URLSearchParams({ q: chunk }).toString().length - 2 <= 1200);
            assert.ok(!/[\uD800-\uDBFF]$/.test(chunk));
        }
    }
});

test('translation service sends bounded requests and reconstructs multilingual input', async () => {
    const urls = [];
    const service = createTranslationService({
        request(options) {
            urls.push(options.url);
            const query = new URL(options.url).searchParams.get('q');
            queueMicrotask(() => options.onload({ status: 200, responseText: JSON.stringify([[[query, query]], null, 'en']) }));
            return { abort() {} };
        },
        getErrorMessages: () => ({ noText: 'empty', translation: 'error' }),
        isSupportedDetectedLanguage: () => true,
        onDetectedLanguage: () => {}
    });
    for (const text of texts) {
        const output = await new Promise((resolve, reject) => service.translateText(text, 'auto', 'fr', (translated, _target, error) => error ? reject(error) : resolve(translated)));
        assert.equal(output, text);
    }
    assert.ok(urls.length > texts.length);
    assert.ok(urls.every(url => url.length < 1400), Math.max(...urls.map(url => url.length)));
});


test('MyMemory preserves Unicode and whitespace with at most 500 UTF-8 bytes per request', async () => {
    const requests = [];
    const service = createTranslationService({
        getEngine: () => 'mymemory',
        request({ url, onload }) {
            const params = new URL(url).searchParams;
            const translatedText = params.get('q');
            requests.push(new URL(url));
            onload({ status: 200, responseText: JSON.stringify({
                responseStatus: 200, responseData: { translatedText, detectedLanguage: 'en' }
            }) });
        },
        isSupportedDetectedLanguage: () => true,
        onDetectedLanguage() {},
        getErrorMessages: () => ({ connection: 'network' })
    });
    for (const text of texts) {
        const parts = myMemoryChunks(text);
        assert.equal(parts.join(''), text);
        assert.ok(parts.every(part => Buffer.byteLength(part) <= 500));
    }
    const samples = texts.map(text => Array.from(text).slice(0, 1000).join(''));
    for (const text of [...samples, 'a'.repeat(500), ' ' + 'b'.repeat(499) + '𐐷']) {
        const result = await new Promise(resolve => service.translateText(text, 'auto', 'fr',
            (output, target, error, detected) => resolve({ output, target, error, detected })));
        assert.deepEqual(result, { output: text, target: 'fr', error: null, detected: 'en' });
    }
    assert.ok(requests.length > texts.length);
    for (const url of requests) {
        assert.equal(url.origin + url.pathname, 'https://api.mymemory.translated.net/get');
        assert.equal(url.searchParams.get('langpair'), 'autodetect|fr');
        assert.ok(Buffer.byteLength(url.searchParams.get('q')) <= 500);
    }
});

test('quota responses stop retries and let users switch to the other engine', async () => {
    for (const [provider, response] of [
        ['google', { status: 429 }],
        ['mymemory', { status: 429 }],
        ['mymemory', { status: 200, responseText: '{"quotaFinished":true}' }],
        ['mymemory', { status: 200, responseText: '{"responseStatus":"429"}' }]
    ]) {
        let engine = provider, calls = 0;
        const service = createTranslationService({
            getEngine: () => engine,
            getErrorMessages: () => ({ rateLimit: 'switch engine', connection: 'network' }),
            isSupportedDetectedLanguage: () => true,
            onDetectedLanguage() {},
            request({ onload }) {
                calls++;
                if (engine === provider) return onload(response);
                const responseText = engine === 'google' ? '[[["mot"]],null,"en"]'
                    : '{"responseStatus":200,"responseData":{"translatedText":"mot"}}';
                onload({ status: 200, responseText });
            }
        });
        const run = () => new Promise(resolve => service.translateText('word', 'en', 'fr',
            (output, _target, error) => resolve(error?.message || output)));
        assert.equal(await run(), 'switch engine');
        assert.equal(await run(), 'switch engine');
        assert.equal(calls, 1);
        engine = provider === 'google' ? 'mymemory' : 'google';
        assert.equal(await run(), 'mot');
        assert.equal(calls, 2);
    }
});

const messages = translationLibrary.languageNames.fr.errors;
function myMemoryClient(request, preferences = {}) {
    const service = createTranslationService({
        request, getEngine: () => 'mymemory', getErrorMessages: () => messages,
        isSupportedDetectedLanguage: () => true, onDetectedLanguage() {}, ...preferences
    });
    return input => new Promise(resolve => service.translateText(input, 'en', 'fr',
        (output, _target, error) => resolve(error?.message ?? output)));
}

test('MyMemory refuses oversized input before sending any segment', async () => {
    let calls = 0;
    const run = myMemoryClient(() => { calls++; throw new Error('unexpected request'); });
    assert.equal(await run('a'.repeat(1001)), messages.myMemory.tooLong);
    assert.equal(await run('𐐷'.repeat(1001)), messages.myMemory.tooLong);
    assert.equal(calls, 0);
});

test('MyMemory quota persists across sessions for 24 hours and stops remaining segments', async () => {
    let calls = 0, until = 0;
    const prefs = { getQuotaUntil: () => until, saveQuotaUntil: timestamp => { until = timestamp; } };
    const request = ({ onload }) => { calls++; onload({ status: 200, responseText: '{"quotaFinished":true}' }); };
    const start = Date.now();
    assert.equal(await myMemoryClient(request, prefs)('漢'.repeat(800)), messages.myMemory.quota);
    assert.ok(until >= start + 86400000 && until <= Date.now() + 86400000);
    assert.equal(await myMemoryClient(request, prefs)('hello'), messages.myMemory.quota);
    assert.equal(calls, 1);
    until = Date.now() - 1;
    await myMemoryClient(request, prefs)('hello');
    assert.equal(calls, 2);
});

test('MyMemory distinguishes service errors in HTTP 200 responses from network failures', async () => {
    for (const [body, key] of [
        [{ responseStatus: '400', responseDetails: 'INVALID LANGUAGE PAIR' }, 'pair'],
        [{ responseStatus: 403 }, 'rejected'],
        [{ responseStatus: 503 }, 'unavailable'],
        [{ responseStatus: 200, responseData: {} }, 'invalid'],
        [{ responseStatus: 429 }, 'quota']
    ]) {
        let calls = 0;
        const run = myMemoryClient(({ onload }) => {
            calls++;
            onload({ status: 200, responseText: JSON.stringify(body) });
        });
        assert.equal(await run('漢'.repeat(700)), messages.myMemory[key]);
        assert.equal(calls, 1);
    }
    assert.equal(await myMemoryClient(({ onerror }) => onerror())('hello'), messages.connection);
});

test('invalid translation inputs are reported locally without a connection error', async () => {
    const labels = translationLibrary.languageNames.fr.errors;
    let requests = 0;
    const service = createTranslationService({
        request() { requests++; },
        getErrorMessages: () => labels
    });
    function errorFor(text, target) {
        return new Promise(resolve => {
            service.translateText(text, 'en', target, (_output, _target, error) => resolve(error.message));
        });
    }
    assert.equal(await errorFor('hello', 'invalid'), labels.translation);
    assert.equal(await errorFor('  ', 'fr'), labels.noText);
    assert.equal(await errorFor('x'.repeat(50001), 'fr'), `${labels.translation} (> ${(50000).toLocaleString()})`);
    assert.equal(requests, 0);
});
