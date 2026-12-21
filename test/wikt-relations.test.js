import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRelations, applyRelations } from '../src/wikt-relations.js';
import { enrichDictionaryEntries } from '../src/dictionary.js';
import { save } from '../src/privacy.js';

test('French lists keep synonyms and antonyms separate and ignore other languages', () => {
    const groups = parseRelations(`== {{langue|fr}} ==
=== {{S|adjectif|fr}} ===
==== {{S|synonymes}} ====
* [[prompt]]
* [[véloce]]
* [[prompt]]
==== {{S|antonymes}} ====
* [[lent]]
==== {{S|traductions}} ====
* [[fast]]
== {{langue|de}} ==
=== {{S|adjectif|de}} ===
==== {{S|synonymes}} ====
* [[schnell]]`, 'fr', 'fr');
    assert.equal(groups.length, 1);
    assert.deepEqual([...groups[0].synonyms], ['prompt', 'véloce']);
    assert.deepEqual([...groups[0].antonyms], ['lent']);
});

test('Spanish synonyms stay with their respective parts of speech', () => {
    const groups = parseRelations(`== {{lengua|es}} ==
==== {{adjetivo|es}} ====
{{sinónimo|bello|hermoso|nota=foo}}
{{antónimo|feo|horrible}}
==== {{sustantivo masculino|es}} ====
{{sinónimo|totumito}}`, 'es', 'es');
    const entry = { meanings: [{ partOfSpeech: 'noun' }, { partOfSpeech: 'adj' }] };
    const result = applyRelations(entry, { edition: 'es', groups });
    assert.deepEqual(result.meanings[0].synonyms, ['totumito']);
    assert.deepEqual(result.meanings[1].synonyms, ['bello', 'hermoso']);
    assert.deepEqual(result.meanings[1].antonyms, ['feo', 'horrible']);
});

test('English edition only supplies explicit relations for the requested language', () => {
    const groups = parseRelations('==German==\n===Adjective===\n#: {{syn|de|rasch}}\n#: {{syn|en|fast}}', 'en', 'de');
    assert.deepEqual([...groups[0].synonyms], ['rasch']);
});

test('disabling Wiktionary prevents supplemental requests, and failure keeps definitions', async () => {
    const entry = { word: 'bonito', source: 'wiktapi', sourceLanguage: 'es', definitionLanguage: 'es', meanings: [{ partOfSpeech: 'adj', definitions: [{ definition: 'Bello.' }] }] };
    const calls = [];
    const request = options => { calls.push(new URL(options.url).hostname); options.onerror(); };
    try {
        save('wiktionary', false);
        await enrichDictionaryEntries([entry], 'es', request);
        assert.deepEqual(calls, ['api.wiktapi.dev']);
        save('wiktionary', true);
        const [result] = await enrichDictionaryEntries([entry], 'es', request);
        assert.ok(calls.includes('es.wiktionary.org'));
        assert.deepEqual(result, entry);
    } finally { save('wiktionary', true); }
});

test('German entries include explicit synonyms but exclude abbreviated forms and examples', () => {
    const groups = parseRelations(`== Tastenkombination ({{Sprache|Deutsch}}) ==
=== {{Wortart|Substantiv|Deutsch}}, {{f}} ===
{{Synonyme}}
:[1] [[Tastenkürzel]], [[Tastaturbefehl]]
{{Kurzformen}}
:[1] [[Tastenkombi]]
{{Beispiele}}
:[1] [[Taste]]`, 'de', 'de');
    assert.deepEqual([...groups[0].synonyms], ['Tastenkürzel', 'Tastaturbefehl']);
});

test('native editions recognize different relation sections and list formats', () => {
    const cases = [
        ['it', '== {{-it-}} ==\n{{-agg-|it}}\n{{-pron-}}\n{{-sin-}}\n* [[celere]]', 'celere'],
        ['cs', '== čeština ==\n=== přídavné jméno ===\n==== synonyma ====\n# [[rapidní]]', 'rapidní'],
        ['pt', '={{-pt-}}=\n==Adjetivo==\n===Sinônimos===\n* [[alegre]]', 'alegre'],
        ['el', '=={{-el-}}==\n==={{επίθετο|el}}===\n===={{συνώνυμα}}====\n* [[ταχύς]]', 'ταχύς'],
        ['ko', '== 한국어 ==\n=== 형용사 ===\n*유의어: [[신속하다]]', '신속하다'],
        ['nl', '{{=nld=}}\n{{-adjc-|nld}}\n{{-syn-}}\n*[[vlug]]', 'vlug'],
        ['en', '==English==\n===Adjective===\n====Synonyms====\n* {{l|en|quick}}\n==Danish==\n===Adjective===\n#: {{syn|da|fast}}', 'quick']
    ];
    for (const [language, text, expected] of cases) {
        const groups = parseRelations(text, language, language);
        assert.equal(groups.length, 1, language);
        assert.deepEqual([...groups[0].synonyms], [expected], language);
    }
});

test('fallback providers share one native page and preserve distinct homonyms and existing synonyms', async () => {
    const page = `= {{-ru-}} =
== {{з|I}} ==
{{сущ ru f ina 7a
==== Синонимы ====
# [[пай]], [[доля]]
== {{з|II}} ==
{{сущ ru f ina 7a
==== Синонимы ====
# [[действие]], [[деяние]]
= {{-bg-}} =
==== Синонимы ====
# [[other]]`;
    const entries = ['freedictionaryapi', 'wiktionary'].map(source => ({
        word: 'акция', sourceLanguage: 'ru', source, meanings: [{ partOfSpeech: 'Noun', definitions: [{ definition: 'share' }] }]
    }));
    entries[0].meanings[0].synonyms = ['пай', 'часть'];
    const calls = [];
    const result = await enrichDictionaryEntries(entries, 'es', options => {
        calls.push(new URL(options.url).hostname);
        options.onload({ status: 200, responseText: page });
    });
    assert.deepEqual(calls, ['ru.wiktionary.org']);
    assert.deepEqual(result[0].meanings[0].synonyms, ['пай', 'часть', 'доля']);
    assert.deepEqual(result[1].meanings[0].synonyms, ['действие', 'деяние']);
});

test('temporary failures signal that partial results must not be cached', async () => {
    let incomplete = false;
    const entry = { word: 'fast', sourceLanguage: 'en', meanings: [{ partOfSpeech: 'adjective', definitions: [{ definition: 'quick' }] }] };
    const result = await enrichDictionaryEntries([entry], 'fr', options => options.ontimeout(), () => { incomplete = true; });
    assert.ok(incomplete);
    assert.deepEqual(result, [entry]);
});
