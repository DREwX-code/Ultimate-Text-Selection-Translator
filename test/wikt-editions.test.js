import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupWithCaseFallback, enrichDictionaryEntries, lookupWiktApi } from '../src/dictionary.js';
import { wiktEditions } from '../src/wikt-editions.js';
import { save } from '../src/privacy.js';

function response(...senses) {
    return { definitions: [{ lang_code: 'es', pos: 'noun', senses }] };
}

function fixture(status = 200) {
    const urls = [];
    function request(options) {
        const url = new URL(options.url);
        if (url.hostname.endsWith('.wiktionary.org')) return options.onload({ status: 404 });
        urls.push(url);
        const spanish = url.pathname.startsWith('/v1/es/');
        const data = spanish ? response(
            { glosses: ['Lugar de almacenamiento.'] },
            { glosses: ['Servidor de archivos.'], examples: [{ text: 'Un repositorio de datos.' }] },
            { glosses: ['Almacén de código fuente.'] }
        ) : response({ glosses: ['repository'] });
        const full = { entries: [{ sounds: [{ ipa: '[reposiˈt̪oɾjo]' }] }] };
        options.onload({ status: spanish ? status : 200, responseText: JSON.stringify(url.pathname.endsWith('/definitions') ? data : full) });
    }
    return { urls, request };
}

test('edition selection respects regional codes, missing editions and identical languages', () => {
    assert.deepEqual(wiktEditions('es-MX', 'fr-CA'), ['es', 'fr']);
    assert.deepEqual(wiktEditions('zh-TW', 'zh-CN'), ['zh']);
    assert.deepEqual(wiktEditions('hi', 'de'), ['de']);
    assert.deepEqual(wiktEditions('it', 'hi'), ['it']);
    assert.deepEqual(wiktEditions('hi', 'fi'), ['en']);
});

test('native senses and examples supplement the dictionary edition without mixing languages', async () => {
    for (const language of ['es', 'auto']) {
        const { urls, request } = fixture();
        const [entry] = await lookupWithCaseFallback('repositorio', language, 'en', String, {}, undefined, request);
        const [result] = await enrichDictionaryEntries([entry], 'en', request);
        assert.equal(result.definitionLanguage, 'es');
        assert.equal(result.phonetic, '[reposiˈt̪oɾjo]');
        assert.equal(result.meanings[0].definitions.length, 3);
        assert.equal(result.meanings[0].definitions[1].example, 'Un repositorio de datos.');
        assert.equal(result.alternate.definitionLanguage, 'en');
        assert.equal(urls.length, 3);
        assert.equal(urls[0].pathname, '/v1/' + (language === 'auto' ? 'en' : 'es') + '/word/repositorio/definitions');
        assert.ok(urls.slice(language === 'auto' ? 1 : 0).every(url => url.search === '?lang=es'));
    }
});

test('missing native entries fall back to the display edition without retrying', async () => {
    for (const status of [404, 503]) {
        const { urls, request } = fixture(status);
        const [entry] = await lookupWithCaseFallback('repositorio', 'es', 'en', String, {}, undefined, request);
        assert.equal((await enrichDictionaryEntries([entry], 'en', request))[0].definitionLanguage, 'en');
        assert.equal(urls.length, 2);
    }
});

test('dictionary translation disabled prefers local definitions and preserves native material', async () => {
    const { request } = fixture();
    save('dictionaryGoogle', false);
    try {
        const [entry] = await lookupWiktApi('repositorio', 'es', 'es', request);
        const [result] = await enrichDictionaryEntries([entry], 'en', request);
        assert.equal(result.definitionLanguage, 'en');
        assert.equal(result.alternate.definitionLanguage, 'es');
        assert.ok(result.phonetic);
    } finally { save('dictionaryGoogle', true); }
});

test('inflection lookup follows structured links independently of gloss language', async () => {
    const sense = { tags: ['form-of'], glosses: ['Forma del plural de repositorio.'] };
    const full = { entries: [{ senses: [{ ...sense, form_of: [{ word: 'repositorio' }] }] }] };
    const request = options => options.onload({ status: 200, responseText: JSON.stringify(options.url.includes('/definitions') ? response(sense) : full) });
    const [entry] = await lookupWiktApi('repositorios', 'es', 'es', request);
    assert.equal(entry.meanings[0].definitions[0].lemma, 'repositorio');
});
