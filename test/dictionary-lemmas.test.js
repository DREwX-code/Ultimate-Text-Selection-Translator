import test from 'node:test';
import assert from 'node:assert/strict';
import { freeDictionaryLemma, lemmaTitle } from '../src/dictionary-lemmas.js';
import { lookupFreeDictionary, lookupLemmaEntries, lookupWithCaseFallback } from '../src/dictionary.js';
import { save } from '../src/privacy.js';

test('FreeDictionaryAPI form glosses retain lexical accents and case', () => {
    for (const [definition, word] of [
        ['plural of outils', 'outils'], ['plural of acción', 'acción'],
        ['nominative/accusative/genitive plural of Haus', 'Haus'],
        ['first-person singular present indicative of être', 'être']
    ]) assert.equal(freeDictionaryLemma({ definition, tags: ['form of'] }), word);
    assert.equal(lemmaTitle('а́кция'), 'акция');
    assert.equal(lemmaTitle('ёжик'), 'ёжик');
    assert.equal(lemmaTitle('чай'), 'чай');
    assert.equal(freeDictionaryLemma({ definition: 'a form of art' }), null);
    assert.equal(freeDictionaryLemma({ definition: 'plural of ../other' }), null);
});

function fixture() {
    const urls = [];
    function request(options) {
        const url = decodeURIComponent(options.url);
        urls.push(url);
        let body;
        if (url.endsWith('/entries/ru/акции')) {
            body = { entries: [{ partOfSpeech: 'noun', pronunciations: [{ type: 'ipa', text: '[ˈakt͡sɨɪ]' }],
                senses: [{ definition: 'inflection of а́кция (ákcija):', tags: [], subsenses: [{ tags: ['form of'] }] }] }] };
        }
        if (url.endsWith('/ru/word/акция/definitions?lang=ru')) {
            body = { definitions: ['ценная бумага', 'действие'].map(gloss => ({ pos: 'noun', lang_code: 'ru', senses: [{ glosses: [gloss] }] })) };
        }
        options.onload({ status: body ? 200 : 404, responseText: JSON.stringify(body) });
    }
    return { urls, request };
}

test('Russian forms from FreeDictionaryAPI lead to the Russian entry with Spanish UI', async () => {
    const { request, urls } = fixture();
    const entries = await lookupWithCaseFallback('акции', 'ru', 'es', String, {}, undefined, request);
    assert.equal(entries[0].source, 'freedictionaryapi');
    const result = await lookupLemmaEntries(entries, 'ru', 'es', request, String);
    assert.equal(result[0].phonetic, '[ˈakt͡sɨɪ]');
    assert.equal(result[1].word, 'акция');
    assert.equal(result[1].definitionLanguage, 'ru');
    assert.equal(result[1].meanings.length, 2);
    assert.equal(urls.filter(url => url.includes('/word/акция/')).length, 1);
});

test('English WiktAPI fallback handles multipart glosses and deduplicates stressed forms', async () => {
    const { request, urls } = fixture();
    const senses = ['genitive', 'plural'].map(form => ({ tags: ['form-of'], glosses: ['inflection of а́кция (ákcija):', form] }));
    const provider = options => {
        if (!decodeURIComponent(options.url).includes('/en/word/акции')) return request(options);
        const body = options.url.includes('/definitions')
            ? { definitions: [{ lang_code: 'ru', pos: 'noun', senses }] }
            : { entries: [{ senses: senses.map(sense => ({ ...sense, form_of: [{ word: 'а́кция' }] })) }] };
        options.onload({ status: 200, responseText: JSON.stringify(body) });
    };
    const entries = await lookupWithCaseFallback('акции', 'ru', 'es', String, {}, undefined, provider);
    const result = await lookupLemmaEntries(entries, 'ru', 'es', provider, String);
    assert.equal(result[1].word, 'акция');
    assert.equal(urls.filter(url => url.includes('/word/акция/')).length, 1);
});

test('failed base lookup retains the original entry and respects disabled providers', async () => {
    const { request, urls } = fixture();
    const entries = await lookupFreeDictionary('акции', 'ru', request);
    save('wiktApi', false);
    save('wiktionary', false);
    try {
        assert.deepEqual(await lookupLemmaEntries(entries, 'ru', 'es', request, String), entries);
        assert.equal(urls.length, 2);
        assert.ok(urls[1].endsWith('/entries/ru/акция'));
    } finally { save('wiktApi', true); save('wiktionary', true); }
});
