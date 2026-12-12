import test from 'node:test';
import assert from 'node:assert/strict';
import { buildUrlSafeTranslationChunks } from '../src/text-segmentation.js';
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

