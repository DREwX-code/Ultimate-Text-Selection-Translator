import test from 'node:test';
import assert from 'node:assert/strict';
import { isDictionaryWord, lookupDictionary, wordAtOffset, createDictionaryPanel, parseWiktionary, extractInflectionLemma, parseWiktApi, lookupWiktApi, exampleSegments, normalizeDictionaryWord, lookupFreeDictionary, lookupWithCaseFallback } from '../src/dictionary.js';

test('dictionary accepts one bounded word and does not send arbitrary text', async () => {
    assert.equal(isDictionaryWord('mother-in-law'), true);
    assert.equal(isDictionaryWord('two words'), false);
    assert.equal(isDictionaryWord('a'.repeat(81)), false);
    await assert.rejects(lookupDictionary('private text', () => assert.fail('must not send')));
});

test('dictionary handles results, missing entries and service errors', async () => {
    const request = response => options => { assert.equal(options.anonymous, true); assert.match(options.url, /entries\/en\/hello$/); options.onload(response); };
    assert.deepEqual(await lookupDictionary('hello', request({ status: 200, responseText: '[{"word":"hello"}]' })), [{ word: 'hello' }]);
    assert.deepEqual(await lookupDictionary('hello', request({ status: 404 })), []);
    await assert.rejects(lookupDictionary('hello', request({ status: 500 })));
    await assert.rejects(lookupDictionary('hello', request({ status: 200, responseText: '{}' })));
});


test('word at the cursor uses the source position and excludes surrounding punctuation', () => {
    assert.equal(wordAtOffset('A lovely, small world!', 4), 'lovely');
    assert.equal(wordAtOffset('A lovely, small world!', 9), '');
    assert.equal(wordAtOffset("don't stop", 3), "don't");
    assert.equal(wordAtOffset('hello', 5), 'hello');
    assert.equal(wordAtOffset('hello', null), '');
});


test('dictionary initialization does not read speech state before it is ready', () => {
    const element = () => ({ classList: { add() {} }, setAttribute() {}, append() {}, appendChild() {}, replaceChildren() {} });
    const speechApi = { getSpeechState: () => { throw new Error('speech state not initialized'); } };
    assert.doesNotThrow(() => createDictionaryPanel({ documentRef: { createElement: element, addEventListener() {} }, container: element(), getLanguage: () => 'en', speechApi, speakerId: 'dictionary' }));
});


test('Wiktionary selects the requested language and preserves examples', () => {
    const data = { en: [{ partOfSpeech: 'Noun', definitions: [{ definition: 'wrong language' }] }], fr: [{ partOfSpeech: 'Noun', definitions: [{ definition: '<b>greeting</b>', parsedExamples: [{ example: '<b>Bonjour</b> !' }] }] }] };
    const result = parseWiktionary(data, 'bonjour', 'fr', value => value.replace(/<[^>]*>/g, ''));
    assert.equal(result[0].sourceLanguage, 'fr');
    assert.equal(result[0].meanings[0].definitions[0].definition, 'greeting');
    assert.equal(result[0].meanings[0].definitions[0].example, 'Bonjour !');
    assert.deepEqual(parseWiktionary(data, 'bonjour', 'de', value => value), []);
});

test('inflected entries use the explicit Wiktionary lemma link', () => {
    const html = '<span class="form-of-definition use-with-mention">plural of <span class="form-of-definition-link"><i><a href="/wiki/outil#French">outil</a></i></span></span>';
    assert.equal(extractInflectionLemma(html, 'outils'), 'outil');
    assert.equal(extractInflectionLemma(html, 'outil'), null);
    assert.equal(extractInflectionLemma('<a href="/wiki/outil">outil</a>', 'outils'), null);
    assert.equal(extractInflectionLemma(html.replace('/wiki/outil#French', '/wiki/%E0%A4%A'), 'outils'), null);
});


test('WiktAPI preserves the definition language, examples and structured inflections', async () => {
    const definitions = { definitions: [{ pos: 'noun', senses: [{ glosses: ['Pluriel de outil.'], tags: ['form-of'], examples: [{ text: 'Des outils utiles.', bold_text_offsets: [[4, 10]], ref: 'Nom, ouvrage, 2020' }] }] }] };
    const full = { entries: [{ senses: [{ tags: ['form-of'], glosses: ['Pluriel de outil.'], form_of: [{ word: 'outil' }] }] }] };
    const request = options => options.onload({ status: 200, responseText: JSON.stringify(options.url.includes('/definitions?') ? definitions : full) });
    const entries = await lookupWiktApi('outils', 'fr', 'fr', request);
    assert.equal(entries[0].definitionLanguage, 'fr');
    assert.equal(entries[0].meanings[0].definitions[0].lemma, 'outil');
    assert.deepEqual(entries[0].meanings[0].definitions[0].exampleOffsets, [[4, 10]]);
    assert.equal(entries[0].meanings[0].definitions[0].exampleReference, 'Nom, ouvrage, 2020');
    assert.throws(() => parseWiktApi({}, 'outils', 'fr', 'fr'));
});

test('example highlighting uses safe text segments and whole words', () => {
    assert.deepEqual(exampleSegments('😀 Des outils utiles.', 'outils', [[6, 12]]), [
        { text: '😀 Des ', bold: false }, { text: 'outils', bold: true }, { text: ' utiles.', bold: false }
    ]);
    assert.deepEqual(exampleSegments('Un outil et des outils.', 'outil').filter(part => part.bold).map(part => part.text), ['outil']);
    assert.equal(exampleSegments('<img src=x>', 'outil').some(part => part.bold), false);
});


test('word selection handles elision by language and preserves contractions and hyphens', () => {
    assert.equal(wordAtOffset('l’ingénierie', 5, 'fr'), 'ingénierie');
    assert.equal(wordAtOffset("l'ingénierie-logicielle", 8, 'fr'), 'ingénierie-logicielle');
    assert.equal(wordAtOffset("don't stop", 3, 'en'), "don't");
    assert.equal(wordAtOffset("I'm here", 1, 'en'), "I'm");
    assert.equal(wordAtOffset("aujourd'hui", 4, 'fr'), "aujourd'hui");
    assert.equal(wordAtOffset("l'amore", 4, 'it'), 'amore');
    assert.equal(normalizeDictionaryWord('d’art', 'fr'), 'art');
    assert.equal(wordAtOffset('cafe\u0301 noir', 3, 'fr'), 'cafe\u0301');
});

test('FreeDictionaryAPI data is parsed as a fallback with attribution', async () => {
    const data = { entries: [{ partOfSpeech: 'noun', pronunciations: [{ type: 'ipa', text: '/test/' }], senses: [{ definition: 'A test', examples: ['A test example'], synonyms: ['trial'] }] }] };
    const request = options => { assert.match(options.url, /freedictionaryapi\.com\/api\/v1\/entries\/en\/test$/); options.onload({ status: 200, responseText: JSON.stringify(data) }); };
    const entries = await lookupFreeDictionary('test', 'en', request);
    assert.equal(entries[0].source, 'freedictionaryapi');
    assert.equal(entries[0].phonetic, '/test/');
    assert.equal(entries[0].meanings[0].definitions[0].example, 'A test example');
    assert.deepEqual(entries[0].meanings[0].definitions[0].synonyms, ['trial']);
});


test('case fallback preserves exact matches and retries lowercase only if needed', async () => {
    const calls = [];
    const providers = {
        dictionary: async word => { calls.push(`dictionary:${word}`); return word === 'selection' ? [{ word }] : []; },
        freeDictionary: async word => { calls.push(`free:${word}`); return []; },
        wiktionary: async word => { calls.push(`wiki:${word}`); return []; }
    };
    assert.deepEqual(await lookupWithCaseFallback('Selection', 'en', 'fr', value => value, providers), [{ word: 'selection' }]);
    assert.deepEqual(calls, ['dictionary:Selection', 'free:Selection', 'wiki:Selection', 'dictionary:selection']);
    calls.length = 0;
    providers.dictionary = async word => { calls.push(word); return [{ word }]; };
    assert.deepEqual(await lookupWithCaseFallback('US', 'en', 'fr', value => value, providers), [{ word: 'US' }]);
    assert.deepEqual(calls, ['US']);
});

test('dictionary lookup stops after cancellation and distinguishes missing entries from service errors', async () => {
    let active = true;
    const calls = [];
    const providers = {
        dictionary: async () => { calls.push('dictionary'); active = false; return []; },
        freeDictionary: async () => { calls.push('fallback'); return []; },
        wiktionary: async () => { calls.push('wiktionary'); return []; }
    };
    assert.deepEqual(await lookupWithCaseFallback('hello', 'en', 'fr', value => value, providers, () => active), []);
    assert.deepEqual(calls, ['dictionary']);

    const unavailable = async () => { throw new Error('offline'); };
    await assert.rejects(lookupWithCaseFallback('hello', 'en', 'fr', value => value, {
        dictionary: unavailable, freeDictionary: unavailable, wiktionary: unavailable
    }), /Dictionary unavailable/);
    assert.deepEqual(await lookupWithCaseFallback('hello', 'en', 'fr', value => value, {
        dictionary: unavailable, freeDictionary: async () => [], wiktionary: unavailable
    }), []);
});
